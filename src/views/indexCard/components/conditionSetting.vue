

<template>
  <!-- ==================== 条件设置主容器 ==================== -->
  <div class="condition-set">
    <!-- 新增条件按钮 -->
    <el-button type="primary" class="addCondition" @click="addCondition">+ 新 增</el-button>
    
    <!-- 条件设置内容容器 -->
    <div class="condition-set-con">
      <!-- 折叠面板：遍历显示所有查询条件 -->
      <el-collapse v-model="activeNames" v-for="(item,index) in condition" :key="index">
        <el-collapse-item :name="index+1">
          <!-- 折叠面板标题：显示条件名称和删除按钮 -->
          <template #title>
            <div class="head-title">
              <div class="name">
                <!-- 展开折叠图标 -->
                <span class="icon iconfont icon-arrowDown"></span>
                查询条件{{index+1}}
              </div>
              <!-- 删除条件按钮 -->
              <span class="icon iconfont icon-del" @click="deleteCondition(index)" />
            </div>
          </template>
          
          <!-- 条件配置内容区域 -->
          <div class="search-con-set">
            <!-- ==================== 条件名称配置 ==================== -->
            <div class="choose-type">
              <!-- 注释掉的选择维度代码，原功能已替换为手动输入名称 -->
              <!--
              <div class="title">选择维度</div>
              <el-select v-model="item.dim" placeholder="请选择" @change="(value)=>changeDim(value,item,index)" @visible-change="dimVisible">
                <el-option v-for="i in dimList" :label="i.label" :value="i.value" :key="i.value"></el-option>
              </el-select>
              -->
              <!-- 手动输入条件名称 -->
              <div class="title">名称</div>
              <el-input v-model="item.dimName" placeholder="请输入名称" @input="(value)=>changeInputDim(value,item,index)"/>
            </div>
            
            <!-- ==================== 字段配置和下拉选项 ==================== -->
            <div>
              <!-- 作用字段配置 -->
              <div class="set-item set-field">
                <span class="title">作用字段：</span>
                <!-- 遍历数据集字段配置 -->
                <div class="set-item" v-for="(selectItem,selectKey) in datasetFiledSet">
                  <span class="title2" v-if="selectItem">{{selectItem.datasetName}}：</span>
                  <!-- 数据集字段下拉选择器 -->
                  <el-select 
                    v-if="item.functionField.length>0 && selectItem && item.functionField[selectKey]" 
                    v-model="item.functionField[selectKey].selectValue" 
                    placeholder="请选择" 
                    @change="val=>changeFunctionField(val,selectItem,index)" 
                    clearable>
                    <!-- 字段选项：支持长字段名截断显示 -->
                    <el-option v-if="selectItem.column" v-for="i in selectItem.column" :label="i.label" :value="i.value" :key="i.value">
                      <!-- 长标签名工具提示 -->
                      <el-tooltip placement="top" :content="i.label" v-if="i.label.length>10">
                        <span>{{ i.label.substring(0,10) }}...</span>
                      </el-tooltip>
                      <span v-else>{{ i.label }}</span>
                    </el-option>
                  </el-select>
                </div>
              </div>
              
              <!-- 下拉选项配置区域（加载状态控制） -->
              <div v-loading="item.sqlLoading">
                <span class="title">下拉选项：</span>
                <!-- SQL输入区域 -->
                <div class="sql-options">
                  <!-- SQL文本输入框 -->
                  <el-input 
                    type="textarea" 
                    :disabled="item.selectOptionsVisible" 
                    :autosize="{ minRows: 4, maxRows: 8 }" 
                    v-model="item.osql" 
                    placeholder="请输入"/>
                  <!-- SQL错误信息显示 -->
                  <div>{{item.errorMsg}}</div>
                </div>
                
                <!-- SQL编辑操作按钮组 -->
                <div class="edit-sql">
                  <!-- 编辑按钮（当SQL选项可见时显示） -->
                  <el-button type="primary" @click="editSelectOptions(item)" v-if="item.selectOptionsVisible">编辑</el-button>
                  <!-- 取消按钮（当SQL选项可编辑时显示） -->
                  <el-button plain @click="cancleEditSelectOptions('select',item)" v-if="!item.selectOptionsVisible">取消</el-button>
                  <!-- 提交按钮（当SQL选项可编辑时显示） -->
                  <el-button type="primary" @click="sumbitEditSelectOptions(item,index)" v-if="!item.selectOptionsVisible">提交</el-button>
                </div>
                
                <!-- 多选模式开关 -->
                <div class="multiple-choice">
                  是否多选：
                  <el-switch
                    v-model="item.isMultiple"
                    class="ml-2"
                    @change="changeIsMultiple"
                    style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
                  />
                </div>
              </div>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script setup lang="ts">
/*
========================================================================================
  脚本部分 - 导入和基础配置
========================================================================================
*/

// Element Plus类型导入
import type {CollapseModelValue} from 'element-plus'
// 工具函数：深度克隆
import {deepClone} from "@/utils";
// API服务导入
import {checkIndexSql, getDataSetList, listIndicatorDim, listSqlSelectField} from "@/api/dataIndex";
// Vue组件实例类型
import {ComponentInternalInstance} from "vue";
// Pinia状态管理
import indexCardSettingStore from "@/store/modules/indexCardSetting";
// 事件总线
import bus from "@/utils/eventBus"
// Lodash工具库
import _ from 'lodash';

/*
========================================================================================
  全局变量和常量定义
========================================================================================
*/

// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
// 初始化状态管理store
const store = indexCardSettingStore();
// 获取路由信息
const route = useRoute();

// 判断当前是否为编辑模式
const isEdit = route.query.type === 'edit';

// 定义组件事件发射器
const emits = defineEmits(['addCondition', 'deleteCondition', 'changeCondition']);

/*
========================================================================================
  Props属性定义
========================================================================================
*/

const props = defineProps({
  // 查询条件数组
  condition: {
    type: Array,
    default: []
  },
  // 布局基础信息对象
  layoutBaseInfo: {
    type: Object,
    default: () => {
    }
  }
})

/*
========================================================================================
  响应式数据定义
========================================================================================
*/

// 折叠面板激活状态数组
const activeNames: any = ref([]);
// 控制初始展开次数的计数器
let activeNamesFirst = 0;

/*
========================================================================================
  监听器定义
========================================================================================
*/

// 监听条件数据变化，自动展开所有条件项（仅在初始化时执行一次）
watch(() => props.condition, (newVal) => {
  if (activeNamesFirst <= 1) {
    activeNames.value = newVal.map((i, index) => index + 1);
    activeNamesFirst++;
  }
});

/*
========================================================================================
  数据结构定义
========================================================================================
*/

// 单个条件项的默认数据结构
let conditionItem = {
  dim: null,                        // 维度代码
  name: '',                         // 条件名称
  isMultiple: false,               // 是否多选
  functionField: [],               // 作用字段数组
  sql: '',                         // SQL语句
  indexId: null as any,            // 指标ID
  selectOptionsVisible: true,      // 下拉选项是否可见（编辑状态控制）
};

/*
========================================================================================
  核心功能函数定义
========================================================================================
*/

/**
 * 新增查询条件
 * - 生成唯一维度ID
 * - 设置指标ID
 * - 初始化作用字段
 * - 触发addCondition事件
 */
const addCondition = () => {
  activeNames.value.push(props.condition.length + 1);
  conditionItem.dim = new Date().getTime();
  conditionItem.indexId = store.getIndexId;
  conditionItem.functionField = datasetFiledSet.value.map((item:any) => ({datasetId: item.datasetId, selectValue: null}));
  emits('addCondition', deepClone(conditionItem));
};

/**
 * 删除查询条件
 * @param {number} index - 要删除的条件索引
 */
const deleteCondition = (index:number) => {
  emits('deleteCondition', index);
}

/**
 * 维度选择变化处理（已注释，原功能）
 * @param {string} val - 选择的维度值
 * @param {any} item - 当前条件项
 * @param {number} index - 条件索引
 */
const changeDim = (val: string, item: any, index: number) => {
  item.dim = val;
  item.dimName = dimList.value.find((i: any) => i.value === val).label;
  emits('changeCondition', {condition: props.condition, index});
};

/**
 * 条件名称输入变化处理
 * @param {string} val - 输入的名称值
 * @param {any} item - 当前条件项
 * @param {number} index - 条件索引
 */
const changeInputDim = (val: string, item: any, index: number) => {
  item.dimName = val;
  emits('changeCondition', {condition: props.condition, index});
};

/**
 * 作用字段变化处理
 * @param {string} val - 选择的字段值
 * @param {any} selectItem - 选中的数据集项
 * @param {number} index - 条件索引
 */
const changeFunctionField = (val: string, item: any, index: number) => {
  emits('changeCondition', {condition:props.condition, index});
  bus.emit('reloadCondition', index)
};

/**
 * 编辑下拉选项
 * @param {any} item - 当前条件项
 */
const editSelectOptions=(item: any)=>{
  item.selectOptionsVisible=false
}

/**
 * 取消SQL编辑
 * @param {any} type - 编辑类型
 * @param {any} item - 当前条件项
 */
const cancleEditSelectOptions = (type: any, item: any) => {
  item.osql = item.sql;
  item.selectOptionsVisible = true
};

/**
 * 提交SQL编辑
 * - 验证数据源和SQL语句
 * - 调用API验证SQL
 * - 更新条件数据并触发重新加载
 * @param {any} item - 当前条件项
 * @param {number} index - 条件索引
 */
const sumbitEditSelectOptions = (item: any, index: number) => {
  // 验证数据源
  if (!props.layoutBaseInfo.dataSourceId) {
    proxy?.$modal.msgWarning('请配置数据源');
    console.error('dataSourceId为空');
    return;
  }
  // 验证SQL语句
  if (!item.osql) {
    proxy?.$modal.msgWarning('下拉选项sql为空');
    return;
  }
  // 设置加载状态
  item.sqlLoading = true;
  // 构建API参数
  const param = {
    "dataSourceId": props.layoutBaseInfo.dataSourceId,
    "sql": item.osql,
  };
  // 调用SQL验证API
  checkIndexSql(param).then((res: any) => {
    if (res.code === 200) {
      item.sql = item.osql;
      emits('changeCondition', {condition: props.condition, index});
      // 通知查询条件区域重新加载数据
      bus.emit('reloadCondition', index);
      proxy?.$modal.msgSuccess('提交成功');
      cancleEditSelectOptions('select', item);
    } else {
      item.errorMsg = res.msg;
    }
  }).finally(() => {
    item.sqlLoading = false;
  });
};

/*
========================================================================================
  API服务函数定义
========================================================================================
*/

// 维度列表数据
const dimList: any = ref([]);

/**
 * 监听关联指标变化，重新获取维度列表
 */
watch(() => props.layoutBaseInfo.indexTags, () => {
  getListIndicatorDim();
}, {deep: true});

/**
 * 获取指标维度列表
 * - 根据关联指标获取可用维度
 * - 转换数据格式为下拉选项
 */
const getListIndicatorDim = () => {
  // 检查是否有关联指标
  if (!props.layoutBaseInfo.indexTags || props.layoutBaseInfo.indexTags.length === 0) {
    dimList.value = [];
    return;
  }
  // 构建API参数
  const param = {
    "refIndicator": props.layoutBaseInfo.indexTags.map((item: any) => item.indNo).join(','),
  };
  // 调用API获取维度数据
  listIndicatorDim(param).then((res: any) => {
    if (res.code === 200) {
      dimList.value = res.data.filter((item: any) => !!item).map((item: any) => {
        return {value: item.dimCode, label: item.dimName}
      });
    } else {
      proxy?.$modal.msgError('获取维度失败！');
    }
  });
};

// 数据集字段集合
const datasetFiledSet: any = ref([]);

/**
 * 获取数据集字段列表
 * @param {any} datasetId - 数据集ID
 * @param {number} index - 数据集索引
 * @param {string} datasetName - 数据集名称
 */
const getListSqlSelectField = async (datasetId: any, index: number, datasetName: string) => {
  return await listSqlSelectField({datasetId}).then((res: any) => {
    if (res.code === 200) {
      // 转换字段数据格式
      let column = res.data.map((item: any) => {
        return {value: item.fieldCode, label: item.fieldName}
      });
      // 清理无效的字段选择
      props.condition.forEach((item: any)=>{
        let find = item.functionField.find((i: any) => i.datasetId === datasetId);
        if (!!find && !column.map((i: any) => i.value).includes(find.selectValue)) {
          find.selectValue = null;
        }
      });
      // 更新数据集字段集合
      let functionField = props.condition[0]?.functionField;
      if (functionField) {
        let findIndex = functionField.findIndex((i: any) => i.datasetId === datasetId);
        if (findIndex > -1) {
          if (datasetFiledSet.value[findIndex]) {
            datasetFiledSet.value.push(_.cloneDeep(datasetFiledSet.value[findIndex]));
            datasetFiledSet.value[findIndex] = {datasetId, datasetName, column: column};
          } else {
            datasetFiledSet.value.push({datasetId, datasetName, column: column});
          }
        } else {
          datasetFiledSet.value.push({datasetId, datasetName, column: column});
        }
      } else {
        datasetFiledSet.value.push({datasetId, datasetName, column: column});
      }
    }
  })
};

/**
 * 获取数据集列表
 * @param {number} indexId - 指标ID
 */
const getDatasetList = async (indexId?: any) => {
  const index = indexId || store.getIndexId;
  return await getDataSetList({indexId: index}).then((res: any) => {
    if (res.code === 200 && res.data && res.data.length > 0) {
      return res.data;
    } else {
      return [];
    }
  });
};

/**
 * 维度选择器显示状态处理
 * @param {boolean} visible - 是否显示
 */
const dimVisible = (visible: boolean) => {
  if (visible && dimList.value.length === 0) {
    proxy?.$modal.msgWarning('请选择关联指标！');
  }
};

/*
========================================================================================
  初始化和数据处理函数
========================================================================================
*/

/**
 * 监听指标ID变化，重新初始化数据源和字段
 */
watch(() => store.getIndexId, (newVal, oldVal) => {
  initDataSourceId();
  initSqlSelectField();
});

/**
 * 初始化SQL选择字段
 * - 获取数据集列表
 * - 并行获取各数据集的字段信息
 * - 更新条件项的作用字段
 */
const initSqlSelectField = async () => {
  if (!store.getIndexId) {
    return;
  }
  // 清空数据集字段集合
  datasetFiledSet.value = [];
  // 获取数据集列表
  const dataSetList = await getDatasetList();
  // 并行获取各数据集的字段信息
  const selectPromise =dataSetList.map((item: any, index: number) => {
    return getListSqlSelectField(item.id, index, item.datasetName);
  });
  // 等待所有字段获取完成后，更新条件项
  Promise.all(selectPromise).then((res)=>{
    props.condition.forEach((item: any, index: number) => {
      item.functionField = datasetFiledSet.value.map((_item:any) => ({datasetId: _item.datasetId,
        selectValue: item.functionField?.find((i:any)=>i?.datasetId === _item.datasetId)?.selectValue || null}));
    });
  })
};

/**
 * 多选模式变化处理
 */
const changeIsMultiple = () => {
  bus.emit('reloadCondition');
};

/**
 * 监听当前标签页变化，在条件标签页时初始化数据
 */
watch(() => store.getCurrentTab, (newVal, oldVal) => {
  if (newVal === 'condition') {
    initDataSourceId();
    initSqlSelectField();
  }
})

// 计算属性：布局基础信息（确保响应式）
const layoutBaseInfoCpu = computed(() => props.layoutBaseInfo || {});

/**
 * 初始化数据源ID
 */
const initDataSourceId = ()=>{
  const params={
    "indexId": store.indexId,
  }
  if(!!store.indexId && !props.layoutBaseInfo.dataSourceId){
    getDataSetList(params).then((res: any) => {
      if(res.code == 200) {
        layoutBaseInfoCpu.value.dataSourceId= res.data[0]?.dataSourceId || '';
      }
    }).catch((err) => {
      console.log(err)
    })
  }
}

/*
========================================================================================
  生命周期钩子
========================================================================================
*/

/**
 * 组件挂载时的初始化处理
 */
onMounted(() => {
  if (isEdit) {
    // 获取维度列表
    getListIndicatorDim();
    // 初始化SQL选择字段
    initSqlSelectField();
  }
  
  // 延迟1秒后初始化SQL选项状态
  setTimeout(() => {
    props.condition.forEach((item: any, index: number) => {
      item.osql = item.sql;
      item.selectOptionsVisible = true;
    });
  }, 1000);
  
  // 监听数据集变化事件
  bus.on('changeDataSet', () => {
    initSqlSelectField();
  });
  bus.on('changeDataSet2Condition', () => {
    initSqlSelectField();
  });
});
</script>

<style scoped lang="scss">
/*
========================================================================================
  样式定义 - 条件设置组件样式
========================================================================================
*/

// 引入全局样式变量
@import '@/assets/styles/variables.module.scss';

// 条件设置主容器样式
.condition-set{
  padding: 2px 10px;
  background: #fff;
  height: 100%;
  
  // 条件设置内容容器
  .condition-set-con{
    height: calc(100% - 40px);
    overflow-y: auto;
    
    // 搜索条件配置区域
    .search-con-set{ 
      padding: 10px;  
    }
  }
  
  // 新增条件按钮样式
  .addCondition{
    width: 100%;
    margin-bottom: 10px;
    border-color: var(--el-color-primary);
    background-color: var(--el-color-primary);
    border-radius: 6px;
    
    &:hover{
      border-color: var(--el-button-hover-color);
      background-color: var(--el-button-hover-color);
    }
  }

  // 折叠面板标题样式
  .head-title{
    display: flex;
    justify-content: space-between;
    padding: 0 5px;
    background: var(--el-color-bg-light);
    align-items: center;
    width: 100%;
    height: 100%;
    
    // 删除按钮样式
    .icon-del{
      color: var(--el-color-primary);
      cursor: pointer;
    }
    
    // 名称显示样式
    .name{
      display: flex;
      align-items: center;
      
      // 展开折叠图标
      .icon{
        margin-right: 3px;
        font-size: 20px;
      }
    }
  }
  
  // 通用设置项样式
  .set-item{
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    
    // 参考项样式（暂未使用）
    &.setReferenceItem{
      justify-content: space-between;
      margin-bottom: 20px;
      background: #fbfbfb;
      padding: 20px;
      
      .reference-setItem{
        width:90%
      }
      
      .reference-title,.reference-con{
        display: flex;
        margin-bottom: 10px;
      }
    }
    
    // 二级标题样式
    .title2{
      width: 110px;
    }
  }
  
  // 选择类型区域样式
  .choose-type{
    margin-bottom: 10px;
  }
  
  // 字段设置区域样式
  .set-field{
    display: block;
    border: 1px solid #EBEEF3;
    border-left:2px solid var(--el-color-primary);
    padding: 10px 10px 0 10px;
  }
  
  // SQL选项区域样式
  .sql-options{
    margin:10px 6px;
  }
  
  // SQL编辑按钮组样式
  .edit-sql{
    text-align: right;
    
    // 按钮深度样式重写
    :deep(.el-button){
      background-color: var(--el-color-primary);
      border:1px solid var(--el-color-primary);
      
      // 朴素按钮样式
      &.is-plain{
        border-color: var(--el-button-hover-color);
        color: var(--el-button-hover-color);
        background-color: #fff;
        
        &:hover{
          background: #f1f5fb;
        }
      }
      
      &:hover{
        background: var(--el-color-primary);
        border:1px solid var(--el-color-primary);
      }
    }
  }
  
  // 周期类型样式（暂未使用）
  .period-type{
    width:400px;
    
    span{
      width: 90px;
      display: block;
    }
    
    .period-type-list{
      display: flex;
      align-items: center;
      margin-bottom: 8px;
      
      .type-title{
        width:90px;
        text-align: right;
    
      }
    }
  }
  
  // Element Plus组件深度样式重写
  :deep(.el-tab-pane){
    height: 100%;
  }
  
  // 折叠面板样式重写
  :deep(.el-collapse){
    border: 1px solid #d9d9d9;
    margin-bottom: 8px;
    
    .el-collapse-item__header{
      height: 32px;
      border-bottom: 1px solid #D9D9D9;
      
     .el-icon{ 
       display: none 
     }
    }
    
    // 最后一项激活时的底部边距
    .el-collapse-item.is-active:last-child{ 
      margin-bottom: 0 
    }
  }
  
  // 折叠面板内容区域样式重写
  :deep(.el-collapse-item__wrap){
    border: 0;
  }
  
  // 通用标题样式
  .title{
    font-size: 14px;
    color: #333333;
  }

  // 字段设置区域的标题样式
  .set-field {
    .title {
      display: inline-block;
      margin-bottom: 10px;
    }
  }
}
</style>