<template>
  <!-- 卡片图表容器 -->
  <div class="card-chart-container" :style="{height: isPhone ? '140px':'100%'}" v-loading="dataLoading">
    <!-- 卡片标题 -->
    <h3>
      <!-- 主标题 -->
      <p class="card-title">{{title}}{{!!unit?`(${unit})`:''}}</p>
      <!-- 插槽用于插入自定义内容 -->
      <slot></slot>
      <!-- 删除按钮插槽 -->
      <slot name="delete"></slot>
    </h3>
    
    <!-- 错误提示 -->
    <div class="errorTip" v-if="isDataError" :style="{width: '100%', height: '90%'}">{{isDataErrorText}}</div>
    
    <!-- 卡片图表内容区 -->
    <div class="card-chart-content" :class="{ 'card-border': isIndexSetting }">
      <div>
        <!-- 左侧内容区 -->
        <div class="card-chart-content__left">
          <!-- 主要数值展示区 -->
          <div class="card-content__left-value" v-if="JSON.stringify(allIndexList) !== '[]'">
            <!-- 主指标值 -->
            {{!!mainFiledName?(typeof allIndexList[mainFiledName])!=='undefined'?allIndexList[mainFiledName]:'--':'--'}}
            <!-- 参考指标展示区（增长率等） -->
            <p :class="['hb', isUp ? 'hb-up' : 'hb-down']" v-if="isReference==='1'"> 
              <span class="reference-title">{{referenceTitle}}</span>{{allIndexList[referenceFiledName]}}
            </p>
          </div>
          <!-- 无数据展示区 -->
          <p v-else class="no-data-con">--</p>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import {ComponentInternalInstance, ref, computed, onMounted, watch} from "vue";
import { useRoute } from 'vue-router';
import _ from "lodash";
import eventBus from "@/utils/eventBus"
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {getDataIndexList} from "@/api/dataIndex";
import getCondition from "@/views/indexCard/components/charts/conditionIns";
import {addHomepageStatistics} from "@/api/marketManage/marketManage";

/**
 * 卡片组件 - 用于展示单个指标数据的卡片式图表组件
 * 支持显示主指标值和可选的参考指标（如增长率）
 * 支持数据加载状态、错误状态展示和响应式布局
 */

// 获取当前Vue组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // any - Vue 组件实例代理

// 状态管理store
const store = indexCardSettingStore();

// 组件事件定义
const emits = defineEmits(['deleteComp']);

/**
 * 组件Props定义
 * @property {Object} cardInfo - 卡片信息对象，包含标题、数据集ID、指标配置等
 * @property {Array} condition - 查询条件数组
 * @property {Object} indexCardInfo - 指标卡信息对象
 * @property {String} target - 目标标识（用于区分不同使用场景）
 * @property {Boolean} isPhone - 是否为移动端模式
 */
const props = defineProps({
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  },
  condition:{
    type: Array,
    default: () => [],
  },
  indexCardInfo:{
    type: Object,
    default: () => {
    }
  },
  target:{
    type: String,
    required: false,
  },
  isPhone:{
    type: Boolean,
    default: false
  }
})

// Vue路由实例
const route = useRoute()

/**
 * 计算属性 - 判断当前是否为指标设置模式
 * @returns {Boolean} 是否在指标设置页面
 */
const isIndexSetting = computed(() => route.name === 'indexCardSetting');

/**
 * 计算属性 - 获取卡片标题
 * @returns {String} 卡片标题
 */
const title = computed(() => props.cardInfo.title);//组件名称

/**
 * 计算属性 - 获取数据集ID
 * @returns {String} 数据集ID
 */
const dataSetId=computed(() => props.cardInfo.info.dataSetId);//数据集id

/**
 * 计算属性 - 获取主指标ID
 * @returns {String} 主指标ID
 */
const mainFiledId=computed(() => props.cardInfo.info.mainFiled);//主指标id

/**
 * 计算属性 - 获取主指标名称
 * @returns {String} 主指标名称
 */
const mainFiledName=computed(() => props.cardInfo.info.mainFiledName);//主指标name

/**
 * 计算属性 - 获取参考指标名称
 * @returns {String} 参考指标名称
 */
const referenceFiledName=computed(() => props.cardInfo.info.referenceFiledName);//参考指标name

/**
 * 响应式数据 - 判断数据集是否异常
 * @type {Ref<boolean>}
 */
const isDataError=ref(false);//判断数据集是否删除等返回异常状态

/**
 * 响应式数据 - 数据集异常信息
 * @type {Ref<string>}
 */
const isDataErrorText=ref('');//判断数据集是否删除等返回异常信息

/**
 * 计算属性 - 获取参考指标标题
 * @returns {String} 参考指标标题
 */
const referenceTitle=computed(() => props.cardInfo.info.referenceTitle);//参考指标名称

/**
 * 计算属性 - 是否启用参考指标
 * @returns {String} 是否启用参考指标
 */
const isReference=computed(() => props.cardInfo.info.isReference);//参考指标名称

/**
 * 响应式数据 - 判断是否为上升趋势
 * @type {Ref<boolean>}
 */
const isUp=ref(false)

/**
 * 计算属性 - 获取指标单位
 * @returns {String} 指标单位
 */
const unit=computed(() => props.cardInfo.info.unit);//主指标单位

/**
 * 响应式数据 - 存储所有指标数据列表
 * @type {Ref<Array>}
 */
const allIndexList=ref([]);

/**
 * 响应式数据 - 数据加载状态
 * @type {Ref<boolean>}
 */
const dataLoading=ref(false)

/**
 * 获取指标数据的核心方法
 * @description 通过API获取指定数据集的指标数据，支持条件查询
 * @param {Object} conditionItem - 查询条件项
 * @returns {Promise<void>}
 */
const getIndexVal=async (conditionItem: any)=>{ // any - 查询条件项
  // 获取查询条件
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  
  // API请求参数
  const params=[{
    configOrNot:isIndexSetting.value?"1":'0',
    conditionList:condition,
    datasetId:dataSetId.value,
  }]

  // 调用API获取数据
  await getDataIndexList(params).then((res: any) => { // any - API 响应结果
    if(res.code == 200) {
      const {success,dataList}=res.data[0];
      // 数据获取失败处理
      if(success==='0'){
        dataLoading.value=false;
        isDataError.value=true;
        isDataErrorText.value=dataList[0]['数据']
      }
      else{
        // 数据获取成功，更新组件数据
        allIndexList.value = res.data[0]?.dataList[0] || [];
        // 判断参考指标是否为上升趋势
        if(allIndexList.value.length>0){
          isUp.value=(allIndexList.value[referenceFiledName.value]).includes('-');
          console.log('isUp.value---',isUp.value)
        }
        dataLoading.value=false;
      }

    }
  }).catch((err) => {
    console.log(err)
  })
}

/**
 * 更新组件数据方法
 * @description 触发数据获取流程，支持加载状态管理
 * @param {Object} conditionItem - 查询条件项
 * @returns {Promise<void>}
 */
const updateComponentData=async (conditionItem: any)=>{ // any - 查询条件项
  // 显示加载状态
  dataLoading.value=true;

  // 如果有数据集ID，则获取数据
  if(!!dataSetId.value){
    getIndexVal(conditionItem)
  }
  else{
    // 无数据集ID，清空数据
    dataLoading.value=false;
    allIndexList.value=[]
    return
  }

}

// 初始化标记
let isInit = false;
// 是否为查看报告模式
const isViewReport = route.path.includes('viewReport');

/**
 * 组件挂载时的初始化逻辑
 * @description 设置事件监听器，监听查询条件变更和初始化完成事件
 */
onMounted(() => {
  // 如果在指标设置模式，立即更新数据
  if (isIndexSetting.value) {
    updateComponentData(null);
  }
  
  // 情况1: 监听查询条件变更事件
  eventBus.on('doQuery', (param) => {
    // 如果是缩略图模式且在报告编辑或查看页面，不执行查询
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    const {conditionItem, indexCardInfo} = param as any; // any - 事件总线参数
    // 如果是当前指标卡，则更新数据
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件变更====doQuery111', conditionItem,indexCardInfo,props.indexCardInfo);
      updateComponentData(conditionItem);

      // 记录操作日志
      addHomepageStatistics({busiType:'2',opType:'3',busiId:indexCardInfo.id})
    }
  });
  
  // 情况2: 监听所有查询条件初始化完成事件
  eventBus.on('initCondition', (param) => {
    // 如果已初始化且在报告编辑或查看页面，不执行初始化
    if (isInit && (route.name==='reportEdit' || isViewReport)) {
      return;
    }
    const {indexCardInfo} = param as any; // any - 事件总线参数
    // 如果是当前指标卡，则初始化数据
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件初始化完成',props.indexCardInfo.i);
      updateComponentData(null);
      isInit = true;
    }
  });
  
  // 保存旧的卡片信息值
  let oldValue: any = _.cloneDeep(props.cardInfo.info); // any - 旧的卡片信息
  
  // 监听卡片信息变化，自动更新数据
  watch(() => props.cardInfo.info, (newVal: any, oldVal: any) => { // any - 新的卡片信息，any - 旧的卡片信息
    // 如果新旧值不相等，则更新数据
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      oldValue = _.cloneDeep(newVal);
      updateComponentData(null);
    }
  }, {deep: true});

})

</script>
<style lang="scss" scoped>
.card-chart-container {
  height: 100%;
  width: 100%;
  overflow: auto;
  //padding-bottom: 10px;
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
    height: calc(100% - 62px);
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 8px;
    &.card-border {
      border: 1px dashed #2e7ce8;
    }
    >div {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      padding: 0 12px;
    }
    &__left {
      >div:first-of-type {
        margin-bottom: 10px;
        font-size: 28px;
        font-weight: 700;
        color: #333;
      }
      .hb {
        //margin-top: 22px;
        margin: 0;
        padding: 0 8px;
        font-weight: 500;
        border: none;
        border-radius: 16px;
        font-size: 13px;
        &-up {
          color: #3a7646;
          background-color: #ddf4e9;
        }
        &-down {
          color: #c23526;
          background-color: #f9eceb;
        }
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
.no-data-con{
  font-size: 28px;
  font-weight: 700;
  color: #333;
}
.card-title{
  font-size: 16px;
  color: #666;
}
</style>


