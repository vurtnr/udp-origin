<template>
  <div class="table-com" :style="{height: isPhone ? '440px':'100%'}">
    <div class="card-header">
      <div class="card-title">{{ title }}</div>
      <slot></slot>
      <slot name="delete"></slot>
    </div>
    <div class="errorTip" v-if="isDataError" :style="{width: '100%', height: '90%'}">{{isDataErrorText}}</div>
    <div class="table-wrap">
    <el-table :data="tableData" class="table-con" v-loading="dataLoading">
      {{tableColumns}}
    <el-table-column
      v-for="(column,index) in tableColumns"
      align="center"
      :label="column.fieldName.length>8?column.fieldName.substring(0,8)+'...'+(!!column.unit?'（ '+column.unit+' ）':''):column.fieldName+(!!column.unit?'（ '+column.unit+' ）':'')"
      :sortable="false"
      :prop="column.fieldName"
      :key="column.fieldName"
    >
      <template v-slot="scope">
        <div :class="!!scope.row[column.fieldName]?'':'hei32'">
          <el-tooltip  v-if="!!scope.row[column.fieldName]&&scope.row[column.fieldName].length>10">
            <template #content>
              <div style="width:220px">{{scope.row[column.fieldName]}}</div>
            </template>
            {{(scope.row[column.fieldName]).slice(0,10)+'...'}}
          </el-tooltip>
          <div v-else>
            {{scope.row[column.fieldName]}}
          </div>
        </div>
      </template>
    </el-table-column>
    </el-table>
    <pagination
      v-model:total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      layout="prev, pager, next"
      :pager-count="4"
      @pagination="getIndicatorLisInfoList"
    />
  </div>
  </div>
</template>
<script lang="ts" setup>
/**
 * ETable组件 - 高级数据表格组件
 * 功能概述：
 * 1. 基于Element Plus的增强型表格组件
 * 2. 支持分页、列配置、数据加载状态管理
 * 3. 集成条件查询和数据集配置
 * 4. 提供错误状态展示和demo数据支持
 * 5. 支持响应式设计和移动端适配
 */

// 导入Vue 3 Composition API相关模块
import {ComponentInternalInstance, ref, computed, onMounted, watch} from "vue";
import { useRoute } from 'vue-router'; // Vue路由相关功能
import eventBus from "@/utils/eventBus"; // 全局事件总线
import _ from "lodash"; // Lodash工具库，提供各种实用函数
import getCondition from "@/views/indexCard/components/charts/conditionIns"; // 条件查询工具函数
import {getDataIndexList} from "@/api/dataIndex"; // 数据指标列表API
import {addHomepageStatistics} from "@/api/marketManage/marketManage"; // 首页统计API

// 获取当前组件实例，用于访问组件内部属性和方法
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// Props定义 - 组件接收的外部参数
const props = defineProps({
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    },
    description: "卡片信息对象，包含配置和数据信息"
  },
  condition:{
    type: Array,
    default: () => [],
    description: "查询条件数组，用于数据过滤"
  },
  indexCardInfo:{
    type: Object,
    default: () => {
    },
    description: "索引卡片信息对象"
  },
  target:{
    type: String,
    required: false,
    description: "目标标识，可能为'thumbnail'等"
  },
  isPhone:{
    type: Boolean,
    default: false,
    description: "是否为移动端模式"
  }
})

// 响应式数据定义
const dataLoading=ref(false) // 数据加载状态标识
const dataSetId=computed(() => props.cardInfo.info.dataSetId); // 数据集ID，从卡片信息中提取
const total=ref(0) // 总数据条数，用于分页
const queryParams=ref<any>({pageSize:10,pageNum:1}) // 查询参数对象，包含页码和每页数量
const title = computed(() => props.cardInfo.title); // 卡片标题

// 路由和计算属性
const route = useRoute() // 当前路由信息
const isIndexSetting = computed(() => route.name === 'indexCardSetting'); // 判断是否为索引设置页面

// 表格相关数据
const tableData=ref([]) // 表格数据数组
const tableColumns=ref([]) // 表格列配置数组
const columnName=computed(() => props.cardInfo.info.columnName); // 选择的列名称数组
const columnList=computed(() => props.cardInfo.info.columnList); // 选择的列配置列表

const allIndexList=ref([]); // 所有指标列表（备用）

// 错误状态管理
const isDataError=ref(false); // 判断数据集是否删除等返回异常状态
const isDataErrorText=ref(''); // 判断数据集是否删除等返回异常信息

/**
 * 设置演示数据函数
 * @description 当数据集ID为空时，设置默认的demo数据用于展示
 */
const setDemoData=()=>{
  // 清空现有列配置
  ['A','B','C','D'].map(item=>{
    tableColumns.value.push({fieldName:item,title:item})
  });
  // 生成5行demo数据，每行包含A、B、C、D四个空字段
  for (let i = 0; i < 5; i++) {
    tableData.value.push({A:"", B:"", C:"", D:""});
  }
}

/**
 * 获取指标列表信息
 * @description 分页查询时调用的函数，更新组件数据
 * @param {any} conditionItem - 查询条件对象
 */
const getIndicatorLisInfoList=async ()=>{
  updateComponentData(null)
}

/**
 * 整理表格列配置
 * @description 根据列名称和列配置列表生成表格列定义
 * @param {any} conditionItem - 查询条件对象
 */
const getColums=(conditionItem: any)=>{ 
  console.log('columnName--',columnName.value,'columnList---',columnList.value)

  const checkedList=[];

  // 遍历选中的列名称和列配置列表，匹配生成表格列定义
  if(columnName.value.length>0){
    columnList.value.forEach((columnListItem:any)=>{ // 遍历列配置项
      columnName.value.forEach((clomenName:any)=>{ // 遍历选中的列名称
        if(clomenName==columnListItem.fieldName){
          // 匹配成功，添加到列定义列表
          checkedList.push({fieldName:clomenName,fieldCode:columnListItem.fieldCode,unit:columnListItem.unit})
        }
      })
    })
  }

  // 更新表格列配置
  tableColumns.value=[...checkedList];

  // 获取指标值数据
  getIndexVal(conditionItem)

  console.log('checkedList-111--',checkedList)
}

/**
 * 更新组件数据
 * @description 根据条件更新表格数据，包括列配置和数据内容
 * @param {any} conditionItem - 查询条件对象，为null时使用默认条件
 */
const updateComponentData=async (conditionItem: any)=>{ 
  // 设置加载状态
  dataLoading.value=true;

  // 如果存在数据集ID，则进行数据查询
  if(!!dataSetId.value){
    // 获取表格列配置
    getColums(conditionItem)
    // 获取指标数据值
    //getIndexVal(conditionItem)
  }
  else{
    // 数据集ID不存在，设置加载完成状态
    dataLoading.value=false;
    // 可选：设置演示数据
    //setDemoData()
  }
}

/**
 * 获取指标值数据
 * @description 调用API获取表格数据，支持分页和条件查询
 * @param {any} conditionItem - 查询条件对象
 */
const getIndexVal=async (conditionItem: any)=>{ 
  // 获取查询条件
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  
  // API请求参数
  const params=[{
    configOrNot:isIndexSetting.value?"1":'0', // 是否为配置模式
    conditionList:condition, // 条件列表
    datasetId:dataSetId.value, // 数据集ID
    needPage:1, // 是否需要分页
    pageNum:queryParams.value.pageNum, // 当前页码
    pageSize:queryParams.value.pageSize, // 每页数量
  }]

  // 调用数据接口
  await getDataIndexList(params).then((res: any) => { 
    if(res.code == 200) {
      const {success,dataList}=res.data[0];
      
      // 检查数据状态
      if(success==='0'){
        // 数据获取失败，显示错误状态
        dataLoading.value=false;
        isDataError.value=true;
        isDataErrorText.value=dataList[0]['数据']
      }
      else{
        // 数据获取成功，更新表格数据
        isDataError.value=false;
        tableData.value = res.data[0]?.dataList || [];
        total.value=res.data[0]?.total;
        dataLoading.value=false;
      }
    }
  }).catch((err) => {
    console.log(err) // 错误日志记录
  })
}

// 组件状态变量
let isInit = false; // 初始化状态标识
const isViewReport = route.path.includes('viewReport'); // 是否为报告查看页面

/**
 * 组件挂载后的初始化逻辑
 * @description 设置事件监听器和初始化数据
 */
onMounted(() => {
  // 设置演示数据
  setDemoData()
  
  // 如果是索引设置页面，立即更新组件数据
  if (isIndexSetting.value) {
    updateComponentData(null);
  }
  
  // 情况1: 监听查询条件变更事件
  eventBus.on('doQuery', (param) => {
    // 缩略图模式下不执行查询
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    
    const {conditionItem, indexCardInfo} = param as any; // 事件总线传递的参数
    // 检查是否为当前卡片的条件变更
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件变更====doQuery2121', conditionItem,indexCardInfo,props.indexCardInfo);
      updateComponentData(conditionItem);

      // 记录操作日志
      addHomepageStatistics({busiType:'2',opType:'3',busiId:indexCardInfo.id})
    }
  });
  
  // 情况2: 监听条件初始化完成事件
  eventBus.on('initCondition', (param) => {
    // 已初始化且在报告编辑页面时不重复执行
    if (isInit && (route.name==='reportEdit' || isViewReport)) {
      return;
    }
    
    const {indexCardInfo} = param as any; // 事件总线传递的参数
    // 检查是否为当前卡片的初始化
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件初始化完成',props.indexCardInfo.i);
      updateComponentData(null);
      isInit = true;
    }
  });
  
  // 保存卡片信息的初始状态
  let oldValue: any = _.cloneDeep(props.cardInfo.info); 
  
  // 监听卡片信息变化，当配置变更时重新加载数据
  watch(() => props.cardInfo.info, (newVal: any, oldVal: any) => { 
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      oldValue = _.cloneDeep(newVal);
      updateComponentData(null);
    }
  }, {deep: true});
})

/**
 * 数据集变更事件监听
 * @description 当数据集发生变更时清空表格并重置演示数据
 */
eventBus.on('changeDataSet',() => {
  // 清空表格列配置
  tableColumns.value=[]
  // 重置演示数据
  setDemoData()
});
</script>
<style lang="scss">
.card-header{
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  //position: relative;
  z-index: 100;
  .top-head-con {
    //width: calc(100% - 100px);
    justify-content: flex-end;
  }
}

.table-com{
  height: 100%;
  width: 100%;
  //overflow: auto;
  padding: 0 10px;
  .pagination-container .page-total{ display: none }
  .table-wrap{
    height:calc(100% - 110px)
  }
  .el-table{
    .el-table__header .cell{
      color:#6C757D;
      font-weight: bold;
    }
    td.el-table__cell div{
      color:#676F7E;
    }
    &.table-con{
      width: 100%;
      height: 100%;
      //overflow-y: auto;
    }
    .el-table__header{
      height: 32px;
      .el-table__cell{padding:0;}
    }
    .el-table__body-wrapper .el-table__cell{
      padding: 4px 0 4px 0;
      .hei32{
        padding: 12px 0 11px 0;
      }
    }
  }
}
::-webkit-scrollbar {
  background-color: transparent;
  border-radius: 20px;
}
::-webkit-scrollbar-track {
  margin: 5px 0;
  background-color: transparent;
}
::-webkit-scrollbar-thumb {
  background-color: #c1c1c1;
}
.errorTip{
  position: absolute;
  left:0;
  top:0;
  z-index: 99;
  width: 100%;
  height: 100%;
  background: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
}
.card-title{
  font-size: 16px;
  color: #666;
}
</style>
