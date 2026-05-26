<template>
  <!-- 卡片图表容器 - 支持响应式高度设置 -->
  <div class="card-chart-container" :style="{height: isPhone ? '140px':'100%'}" v-loading="dataLoading">
    <!-- 卡片标题区域 -->
    <h3>
      <!-- 主标题展示，包含单位显示 -->
      <p class="card-title">{{title}}{{!!unit?`(${unit})`:''}}</p>
      <!-- 插槽用于插入自定义内容 -->
      <slot></slot>
      <!-- 删除按钮插槽 -->
      <slot name="delete"></slot>
    </h3>
    
    <!-- 错误提示区域 - 当数据集异常时显示 -->
    <div class="errorTip" v-if="isDataError" :style="{width: '100%', height: '100%'}">{{isDataErrorText}}</div>
    
    <!-- 卡片图表内容区域 -->
    <div class="card-chart-content">
      <div>
        <!-- 左侧内容区域 - 显示主要数值和参考指标 -->
        <div class="card-chart-content__left">
          <!-- 主指标数值展示区域 -->
          <p class="card-content__left-value" v-if="JSON.stringify(allIndexList) !== '[]'">
            <!-- 主指标值显示 -->
            {{!!mainFiledName?allIndexList[mainFiledName]:'--'}}
            <!-- 参考指标显示（如增长率等） -->
            <p :class="['hb', isUp.value ? 'hb-up' : 'hb-down']" v-if="isReference==='1'"> 
              <span class="reference-title">{{referenceTitle}}</span>{{allIndexList[referenceFiledName]}}
            </p>
          </p>
          <!-- 无数据时显示 -->
          <p v-else class="no-data-con">--</p>
        </div>
        
        <!-- 右侧图表区域 - 显示ECharts条形图 -->
        <div class="card-chart-content__right">
          <!-- 图表容器 - 使用ref引用用于ECharts初始化 -->
          <div ref="pieCardRef" class="card-pie" :style="{width: '100%', height: `100%`}"></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import * as echarts from 'echarts';
import {ComponentInternalInstance, ref, computed, onMounted, watch, nextTick} from "vue";
import { useRoute } from 'vue-router';

import _ from "lodash";
import eventBus from "@/utils/eventBus"
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {delDataSet, getComponentData, getDataSetList,getDataIndexList} from "@/api/dataIndex";
import {a} from "vitest/dist/types-94cfe4b4";
import getCondition from "@/views/indexCard/components/charts/conditionIns";
import {addHomepageStatistics} from "@/api/marketManage/marketManage";

/**
 * 卡片条形图组件 - 用于展示带条形图的指标卡片
 * 左侧显示主要数值和参考指标，右侧显示ECharts条形图
 * 支持数据加载状态、错误状态展示和响应式布局
 */

// 获取当前Vue组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // any - Vue 组件实例代理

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
 * 计算属性 - 获取数值数据集ID
 * @returns {String} 数值数据集ID
 */
const dataSetId=computed(() => props.cardInfo.info.dataSetId);//数值数据集id

/**
 * 计算属性 - 获取图表数据集ID
 * @returns {String} 图表数据集ID
 */
const dataSetChartId=computed(() => props.cardInfo.info.dataSetChartId);//图表数据集id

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
 * 计算属性 - 获取图表维度名称
 * @returns {String} 图表维度名称
 */
const chartDimName=computed(() => props.cardInfo.info.chartDimName);//维度名称

/**
 * 计算属性 - 获取选择的度量名称
 * @returns {String} 选择的度量名称
 */
const kpiLabel=computed(() => props.cardInfo.info.kpi.label);//选择的度量名称

/**
 * 计算属性 - 获取选择的度量数据
 * @returns {Object} 选择的度量数据
 */
const dataKpi=computed(() => props.cardInfo.info.kpi);//选择的度量

/**
 * 计算属性 - 获取扇区分组名称
 * @returns {String} 扇区分组名称
 */
const sectorGroupName=computed(() => props.cardInfo.info.sectorGroupName);//扇区分组名称

/**
 * 计算属性 - 获取扇区取值名称
 * @returns {String} 扇区取值名称
 */
const sectorValueName=computed(() => props.cardInfo.info.sectorValueName);//扇区取值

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
 * 响应式数据 - 存储所有指标数据列表（左侧数值显示）
 * @type {Ref<Array>}
 */
const allIndexList=ref([]);

/**
 * 响应式数据 - 存储图表指标数据列表（右侧图表显示）
 * @type {Ref<Array>}
 */
const allChartIndexList=ref([]);

/**
 * 响应式数据 - 数据加载状态
 * @type {Ref<boolean>}
 */
const dataLoading=ref(false);

/**
 * 响应式数据 - 图表数据系列
 * @type {Ref<any>}
 */
const seriesData=ref(null);

/**
 * 图表颜色配置
 * @type {Array<string>}
 */
const colors= ['#5691F5','#61DDA9','#EFB933'];

/**
 * 响应式数据 - 默认X轴数据
 * @type {Ref<Array>}
 */
const defalutXaxisData=ref(['A', 'B', 'C', 'D', 'E', 'F', 'G']);

/**
 * 响应式数据 - X轴数据
 * @type {Ref<Array>}
 */
const xAxisData=ref([]);

/**
 * 计算属性 - 获取Y坐标轴数量信息
 * @returns {Array} Y坐标轴数量信息
 */
const yAxisIndexListInfo=computed(() => props.cardInfo.info.yAxisIndexList);//y坐标轴数量

/**
 * 响应式数据 - 百分比数据
 * @type {Ref<any>}
 */
const hb = ref<any>('+13'); // any - 百分比数据

/**
 * 响应式数据 - 图表容器引用
 * @type {Ref<HTMLDivElement | null>}
 */
const pieCardRef = ref<HTMLDivElement | null>(null);

/**
 * ECharts图表实例
 * @type {echarts.ECharts | null}
 */
let myChart: echarts.ECharts | null = null;

/**
 * 默认系列数据配置
 * @type {Ref<Object>}
 */
const defaultSeriesData=ref(
  {
    name: !!kpiLabel.value?kpiLabel.value:'数据1',
    showBackground: true,
    backgroundStyle: {
      color: '#eee',
      borderRadius: 5
    },
    itemStyle: {
      color: '#5683f4',
      borderRadius: 5
    },
    barCategoryGap: 30,
    barWidth: '6',
    //smooth: true,
    data: [150, 230, 224, 218, 135, 147, 260],
    type: 'bar'
  }
)

/**
 * ECharts图表配置项
 * @type {Ref<Object>}
 */
let pieOption = ref( {
  color: colors,
  legend: {
    show: false,
  },
  tooltip: {
    trigger: 'axis',
    zIndex: 9999,
    // 强制将 tooltip 限制在容器内（防止溢出被父元素 overflow 截断）
    confine: true,
    // 可选：自定义 tooltip 位置（根据业务场景调整）
    position: function (point, params, dom, rect, size) {
      // 示例：如果 tooltip 超出容器右侧，调整到左侧
      if (point[0] + size.contentSize[0] > size.viewSize[0]) {
        return [point[0] - size.contentSize[0], '10%'];
      }
      return [point[0], '10%'];
    },
    axisPointer: {
      type: 'cross',
    }
  },
  grid:{
    top:0,
    left:0,
    right:0,
    bottom:0,
  },
  xAxis: [
    {
      type: 'category',
      show: false,
      axisLabel: {
        interval: 0,
        textStyle: {
          color: '#a7abc3',
          fontSize: '12',
          fontFamily:'PingFang SC',
          fontWeight:'normal'
        },
      },
      axisTick: 'none',
      axisLine: {
        lineStyle: {
          color: '#e3e6eb'
        }
      },
      data:!!dataSetChartId.value?xAxisData.value:defalutXaxisData.value,
    }
  ],
  yAxis: [
    {
      type: 'value',
      show: false, // 在左侧显示Y轴1
    }
  ],
  series: defaultSeriesData.value
});

/**
 * ResizeObserver实例，用于监听图表容器大小变化
 * @type {ResizeObserver | null}
 */
let resizeObserver: ResizeObserver | null = null;

/**
 * 响应式数据 - 偏移高度
 * @type {Ref<number>}
 */
let offsetHeight = ref(100);

/**
 * 通用提取json特定键值函数（支持去重）
 * @description 从数组中提取指定键的值，支持是否去重
 * @param {Array} arr - 要提取数据的数组
 * @param {string|number} key - 要提取的键名
 * @param {boolean} unique - 是否去重，true为去重，false为保留重复
 * @returns {Array|Set} 提取的结果数组或Set
 */
const extractValues2=(arr:any, key:number, unique = true)=> { // any - 要提取数据的数组
  if (!Array.isArray(arr) || !key) return [];

  return arr.reduce((acc, obj: any) => { // any - 数组中的对象
    const value = obj?.[key]; // 安全访问
    if (value !== undefined) {
      unique ? acc.add(value) : acc.push(value);
    }
    return acc;
  }, unique ? new Set() : []);
}

/**
 * 获取Y轴度量的值
 * @description 从图表数据中提取Y轴度量数据并更新图表配置
 */
const getSeriesList=()=>{
  let obj={};
  obj=JSON.parse(JSON.stringify(extractValues2(allChartIndexList.value, dataKpi.value.label, false)));
  defaultSeriesData.value.data=obj

}

/**
 * 获取X轴数据并更新图表
 * @description 提取X轴数据并调用获取系列数据的方法
 */
const getAxisData=()=>{
  xAxisData.value=[];
  xAxisData.value = JSON.stringify(extractValues2(allChartIndexList.value, chartDimName.value, false)); // 保留重复
  pieOption.value.xAxis[0].data=JSON.parse(xAxisData.value);

  getSeriesList()
  initChart(pieOption.value)

}

/**
 * 配置Y轴
 * @description 设置图表的Y轴配置，包括样式、颜色、网格线等
 */
const getYAxisIndexList=()=>{
  pieOption.value.yAxis=[ {
    "type": 'value',
    "name": '',
    "position": 'left',
    "alignTicks": true,
    "axisLine": {
      "show": true,
      "lineStyle": {
        "color": colors[0]
      }
    },
    "axisLabel": {
      "formatter": '{value}'
    },
    "splitLine": {
      "show": true,
      "lineStyle": {
        "color": '#e3e6eb',
        "type":'dashed',
      }
    },
  }];
}

/**
 * 获取数值指标的值
 * @description 通过API获取指定数据集的数值指标数据
 * @param {Object} conditionItem - 查询条件项
 * @returns {Promise<void>}
 */
const getIndexVal=async (conditionItem: any)=>{ // any - 查询条件项
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  const params=[{
    configOrNot:isIndexSetting.value?"1":'0',
    conditionList:condition,
    datasetId:dataSetId.value,
  }]

  await getDataIndexList(params).then((res: any) => { // any - API 响应结果
    if(res.code == 200) {
      const {success,dataList}=res.data[0];
      if(success==='0'){
        dataLoading.value=false;
        isDataError.value=true;
        isDataErrorText.value=dataList[0]['数据']
      }
      else{
        isDataError.value=false;
        allIndexList.value = res.data[0]?.dataList[0] || [];
        if(allIndexList.value.length>0){
          isUp.value=(allIndexList.value[referenceFiledName.value]).includes('-');
        }
        dataLoading.value=false;
      }
    }
  }).catch((err) => {
    console.log(err)
  })
}

/**
 * 获取图表指标的值
 * @description 通过API获取指定数据集的图表指标数据
 * @param {Object} conditionItem - 查询条件项
 * @returns {Promise<void>}
 */
const getChartVal=async (conditionItem: any)=>{ // any - 查询条件项
  let condition = getCondition(props.condition, conditionItem, dataSetChartId.value, props.cardInfo);
  const params=[{
    configOrNot:"1",
    conditionList:condition,
    datasetId:dataSetChartId.value,
  }]

  await getDataIndexList(params).then((res: any) => {
    if(res.code == 200) {

      const {success,dataList}=res.data[0];
      if(success==='0'){
        dataLoading.value=false;
        isDataError.value=true;
        isDataErrorText.value=dataList[0]['数据']
      }
      else{
        allChartIndexList.value = res.data[0]?.dataList || [];
        dataLoading.value=false;
        getAxisData()
      }

    }
  }).catch((err) => {
    dataLoading.value=false;
    console.log(err)
  })
}

/**
 * 更新组件数据
 * @description 触发数据获取流程，同时获取数值和图表数据
 * @param {Object} conditionItem - 查询条件项
 * @returns {Promise<void>}
 */
const updateComponentData=async (conditionItem: any)=>{ // any - 查询条件项
  dataLoading.value=true;

  if(!!dataSetId.value){
    getIndexVal(conditionItem)
  }
  if(!!dataSetChartId.value){
    getChartVal(conditionItem)
  }
  else{
    dataLoading.value=false;
    allIndexList.value=[]
    pieOption.value.xAxis[0].data=defalutXaxisData.value;
    defaultSeriesData.value.data=[150, 230, 224, 218, 135, 147, 260];
    pieOption.value.series=defaultSeriesData.value;
    initChart(pieOption.value)
    return
  }

}

/**
 * 初始化ECharts图表
 * @description 创建或更新ECharts图表实例，设置配置选项
 * @param {Object} opts - ECharts配置选项
 */
const initChart=(opts:any)=>{ // any - ECharts 配置项
  if (pieCardRef.value) {
    if (!myChart) {
      myChart = echarts.init(pieCardRef.value);
    }

    myChart.clear();
    nextTick(()=>{
      myChart.setOption(opts, true);
    })
    // 初始化 ResizeObserver
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        offsetHeight.value = <number>pieCardRef.value?.parentElement?.parentElement?.offsetHeight-40;
        myChart.resize();
      }
    });

    // 开始监听 pieCardRef 的大小变化
    resizeObserver.observe(pieCardRef.value);
  }
}

/**
 * 监听卡片宽度变化，重新调整图表尺寸
 */
watch(() => props.cardInfo.w, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    myChart?.resize();
  }
}, {deep: true})

/**
 * 监听卡片高度变化，重新调整图表尺寸
 */
watch(() => props.cardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    myChart?.resize();
  }
}, {deep: true})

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
      console.log('查询条件变更====doQuery222', conditionItem,indexCardInfo,props.indexCardInfo);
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

/**
 * 删除组件
 * @description 弹出确认对话框，确认后触发删除事件
 * @param {number} i - 组件索引
 */
const deleteComp = (i:number) => {
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    emits('deleteComp', i);
  });
};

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
    >div {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 12px;
    }
    &__left {
      >p:first-of-type {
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
    &__right {
      width: 60%;
      height: 100%;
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

