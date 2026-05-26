<template>
  <!-- 卡片图表容器：包含进度条展示的主要内容区域 -->
  <div class="card-chart-container" :style="{height: isPhone ? '140px':'100%'}" v-loading="dataLoading">
    <!-- 标题区域：显示卡片标题和操作按钮 -->
    <h3>
      <!-- 主标题：显示卡片标题文本 -->
      <p class="card-title">{{title}}</p>
      
      <!-- 自定义内容插槽：允许父组件插入自定义内容 -->
      <slot></slot>
      
      <!-- 删除按钮插槽：允许父组件插入删除按钮 -->
      <slot name="delete"></slot>
    </h3>
    
    <!-- 错误提示区域：当数据集错误时显示错误信息 -->
    <div class="errorTip" v-if="isDataError" :style="{width: '100%', height: '90%'}">{{isDataErrorText}}</div>
    
    <!-- 卡片图表内容区域：包含进度条和数据的展示区域 -->
    <div class="card-chart-content">
      <div>
        <!-- 悬浮提示组件：显示详细的数据信息 -->
        <el-tooltip content="" placement="top" effect="light">
          <!-- 提示内容模板：显示目标值、完成值和完成率 -->
          <template #content>
            <!-- 当有数据时显示具体的指标信息 -->
            <ul  v-if="allIndexList.length!==0">
              <!-- 目标值显示：显示目标字段名称和数值 -->
              <li> {{targetFieldName}}{{!!unit?`（${unit}）`:''}}：{{allIndexList[targetFieldName]}}</li>
              <!-- 完成值显示：显示完成字段名称和数值 -->
              <li>{{achieveFieldName}}{{!!unit?`（${unit}）`:''}}：{{allIndexList[achieveFieldName]}}</li>
              <!-- 完成率显示：当完成率字段存在时显示 -->
              <li v-if="!!allIndexList[achieveRateFieldName]">
                {{achieveRateFieldName}}：
                <!-- 如果是字符串类型，处理百分比显示 -->
                <span v-if="typeof allIndexList[achieveRateFieldName] === 'string'">
                  {{(allIndexList[achieveRateFieldName]).includes('%')?allIndexList[achieveRateFieldName]:(allIndexList[achieveRateFieldName]*100)+'%'}}
                </span>
                <!-- 如果是数字类型，直接显示百分比 -->
                <span v-else>{{allIndexList[achieveRateFieldName]}}%</span>
              </li>
            </ul>
          </template>
          
          <!-- 当存在完成率字段时显示进度条 -->
          <div v-if="!!achieveRateFieldName">
            <!-- 当数据存在时显示实际的进度条 -->
            <div v-if="allIndexList[achieveRateFieldName]!==undefined">
              <!-- 如果是字符串类型，根据是否包含%符号进行不同处理 -->
              <div v-if="typeof allIndexList[achieveRateFieldName] === 'string'">
                <!-- 包含%符号时：直接提取数字部分 -->
                <el-progress :percentage="!!(allIndexList[achieveRateFieldName])?(allIndexList[achieveRateFieldName]).replace('%',''):''" :show-text="false" v-if="(allIndexList[achieveRateFieldName]).includes('%')"/>
                <!-- 不包含%符号时：乘以100作为百分比 -->
                <el-progress :percentage="allIndexList[achieveRateFieldName]*100" :show-text="false" v-else/>
              </div>
              <!-- 如果是数字类型，直接使用该数值 -->
              <div v-else>
                <el-progress :percentage="allIndexList[achieveRateFieldName]" :show-text="false"/>
              </div>
            </div>
            <!-- 数据不存在时显示默认进度条 -->
            <div v-else>
              <el-progress percentage="50" :show-text="false"/>
            </div>
          </div>
          <!-- 当没有完成率字段时显示默认进度条 -->
          <div v-else>
            <el-progress :percentage="50" :show-text="false"/>
          </div>
        </el-tooltip>
        
        <!-- 完成率数值显示区域：当存在完成率字段时显示具体数值 -->
        <div v-if="!!achieveRateFieldName">
          <!-- 当有数据时显示实际的完成率 -->
          <div v-if="allIndexList.length!==0">
            <!-- 完成率字段名称显示 -->
            {{achieveRateFieldName}}
            <!-- 根据数据类型进行不同的显示处理 -->
            <span v-if="typeof allIndexList[achieveRateFieldName] === 'string'">
              {{(allIndexList[achieveRateFieldName]).includes('%')?allIndexList[achieveRateFieldName]:isNaN((allIndexList[achieveRateFieldName]*100))?allIndexList[achieveRateFieldName]:(allIndexList[achieveRateFieldName]*100)+'%'}}
            </span>
            <span v-else>{{allIndexList[achieveRateFieldName]!==undefined?allIndexList[achieveRateFieldName]+'%':'--'}}</span>
          </div>
          <!-- 当没有数据时显示默认完成率 -->
          <div v-else>
            <p>完成率 50%</p>
          </div>
        </div>
        <!-- 当没有完成率字段时显示默认完成率 -->
        <p v-else>完成率 50%</p>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
/**
 * Progress组件 - 进度条展示组件
 * 功能概述：
 * 1. 基于Element Plus的进度条展示组件
 * 2. 支持目标值、完成值、完成率的动态展示
 * 3. 集成条件查询和数据集配置
 * 4. 提供Tooltip悬浮提示和数据展示
 * 5. 支持错误状态展示和演示数据
 * 6. 支持响应式设计和移动端适配
 */

// 导入Vue 3 Composition API相关模块
import {ComponentInternalInstance, ref, computed, onMounted, watch} from "vue";
import { useRoute } from 'vue-router'; // Vue路由相关功能
import getCondition from "@/views/indexCard/components/charts/conditionIns"; // 条件查询工具函数
import {getDataIndexList} from "@/api/dataIndex"; // 数据指标列表API
import eventBus from "@/utils/eventBus"; // 全局事件总线
import _ from "lodash"; // Lodash工具库，提供各种实用函数
import {addHomepageStatistics} from "@/api/marketManage/marketManage"; // 首页统计API

// 获取当前组件实例，用于访问组件内部属性和方法
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 组件事件定义 - 组件向外暴露的事件
const emits = defineEmits(['deleteComp']);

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

// 响应式数据定义 - 从卡片信息中提取各种字段配置
const dataSetId=computed(() => props.cardInfo.info.dataSetId); // 数据集ID
const targetFieldName=computed(() => props.cardInfo.info.targetFieldName); // 目标字段名称
const achieveFieldName=computed(() => props.cardInfo.info.achieveFieldName); // 完成值字段名称
const achieveRateFieldName=computed(() => props.cardInfo.info.achieveRateFieldName); // 完成率字段名称

// 错误状态管理
const isDataError=ref(false); // 判断数据集是否删除等返回异常状态
const isDataErrorText=ref(''); // 判断数据集是否删除等返回异常信息

// 路由和计算属性
const route = useRoute() // 当前路由信息
const isIndexSetting = computed(() => route.name === 'indexCardSetting'); // 判断是否为索引设置页面

// 进度条相关数据
const percentageVal=ref(0) // 进度条百分比值
const allIndexList=ref([]); // 获取所有指标数据内容
const dataLoading=ref(false) // 数据加载状态标识

// 展示相关计算属性
const title = computed(() => props.cardInfo.title); // 卡片标题
const unit=computed(() => props.cardInfo.info.unit); // 数据单位

/**
 * 获取指标值数据
 * @description 调用API获取进度条数据，计算完成率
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
        // 数据获取成功，更新指标数据
        allIndexList.value = res.data[0]?.dataList[0] || [];
        // 计算进度条百分比：目标值/完成值*100
        percentageVal.value=!!allIndexList.value[achieveFieldName.value]?allIndexList.value[targetFieldName.value]/allIndexList.value[achieveFieldName.value]*100:0;
        dataLoading.value=false;
      }
    }
  }).catch((err) => {
    console.log(err) // 错误日志记录
  })
}

/**
 * 更新组件数据
 * @description 根据条件更新进度条数据，包括指标数据获取和百分比计算
 * @param {any} conditionItem - 查询条件对象，为null时使用默认条件
 */
const updateComponentData=async (conditionItem: any)=>{ 
  // 设置加载状态
  dataLoading.value=true;

  // 如果存在数据集ID，则进行数据查询
  if(!!dataSetId.value){
    getIndexVal(conditionItem)
  }
  else{
    // 数据集ID不存在，设置默认进度条百分比和空数据
    percentageVal.value=50;
    allIndexList.value=[];
    dataLoading.value=false;
  }
}

// 组件状态变量
let isInit = false; // 初始化状态标识
const isViewReport = route.path.includes('viewReport'); // 是否为报告查看页面

/**
 * 组件挂载后的初始化逻辑
 * @description 设置事件监听器和初始化数据
 */
onMounted(() => {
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
      console.log('查询条件变更====doQuery2020', conditionItem,indexCardInfo,props.indexCardInfo);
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
    }
  });
  
  // 保存卡片信息的初始状态
  let oldValue: any = _.cloneDeep(props.cardInfo.info); 
  
  // 监听卡片信息变化，当配置变更时重新加载数据
  watch(() => props.cardInfo.info, (newVal: any, oldVal: any) => { 
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      console.log('监听变了的值--',newVal,oldValue)
      updateComponentData(null);
      oldValue = _.cloneDeep(newVal);
    }
  }, {deep: true});
})
</script>
<style lang="scss" scoped>
.card-chart-container {
  height: calc(100% + 4px);
  width: calc(100% + 3px);
  overflow: auto;
  >h3 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px;
    margin: 0;
    //position: relative;
    z-index: 100;
    >p {
      width: 100%;
      margin: 0;
    }
  }
  .card-chart-content {
    height: calc(100% - 48px);
    display: flex;
    justify-content: center;
    align-items: center;
    >div {
      width: 100%;
      padding: 0 12px;
      >p {
        width: 100%;
        margin: 0;
        line-height: 28px;
        font-size: 14px;
        color: #171a1d99;
      }
      .el-progress {
        width: 100%;
        margin-top: 10px;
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

