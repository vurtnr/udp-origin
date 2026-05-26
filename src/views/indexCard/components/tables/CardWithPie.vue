<template>
  <div class="card-chart-container" :style="{height: isPhone ? '140px':'100%'}" v-loading="dataLoading">
    <h3>
      <p class="card-title">{{title}}{{!!unit?`(${unit})`:''}}</p>
      <slot></slot>
      <slot name="delete"></slot>
    </h3>
    <div class="errorTip" v-if="isDataError" :style="{width: '100%', height: '90%'}">{{isDataErrorText}}</div>
    <div class="card-chart-content">
      <div>
        <div class="card-chart-content__left">
          <p class="card-content__left-value" v-if="JSON.stringify(allIndexList) !== '[]'">{{!!mainFiledName?allIndexList[mainFiledName]:'--'}}<p :class="['hb', isUp.value ? 'hb-up' : 'hb-down']" v-if="isReference==='1'"> <span class="reference-title">{{referenceTitle}}</span>{{allIndexList[referenceFiledName]}}</p></p>
          <p v-else class="no-data-con">--</p>
        </div>
        <div class="card-chart-content__right">
          <div ref="pieCardRef" class="card-pie" :style="{width: '100%', height: `100%`}"></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import * as echarts from 'echarts'; // ECharts图表库，用于绘制饼图
import {ComponentInternalInstance, ref, computed, onMounted, watch, nextTick} from "vue";
import { useRoute } from 'vue-router'; // Vue路由，用于获取当前路由信息

import _ from "lodash"; // Lodash工具库，用于对象深拷贝等操作
import eventBus from "@/utils/eventBus" // 事件总线，用于组件间通信
import indexCardSettingStore from "@/store/modules/indexCardSetting"; // 指标卡片设置store
import {delDataSet, getComponentData, getDataSetList,getDataIndexList} from "@/api/dataIndex"; // 数据索引API
import {a} from "vitest/dist/types-94cfe4b4";
import getCondition from "@/views/indexCard/components/charts/conditionIns"; // 获取查询条件的工具函数
import {addHomepageStatistics} from "@/api/marketManage/marketManage"; // 首页统计API

const { proxy } = getCurrentInstance() as ComponentInternalInstance; // Vue组件实例代理
const emits = defineEmits(['deleteComp']); // 定义组件 emits 事件

/**
 * Props定义 - 组件接收的外部参数
 */
const props = defineProps({
  cardInfo: { // 卡片信息对象，包含卡片的所有配置和数据
    type: Object,
    default: () => {
      return {}
    }
  },
  condition:{ // 查询条件数组
    type: Array,
    default: () => [],
  },
  indexCardInfo:{ // 指标卡片信息
    type: Object,
    default: () => {
    }
  },
  target:{ // 目标标识（如thumbnail等）
    type: String,
    required: false,
  },
  isPhone:{ // 是否为手机端显示
    type: Boolean,
    default: false
  }
})

const isDelDataSet=ref(false) // 数据集删除状态标记

const route = useRoute() // 当前路由实例
const isIndexSetting = computed(() => route.name === 'indexCardSetting'); // 是否为指标设置页面
const title = computed(() => props.cardInfo.title);//组件名称
const dataSetId=computed(() => props.cardInfo.info.dataSetId);//数值数据集id
const dataSetChartId=computed(() => props.cardInfo.info.dataSetChartId);//图表数据集id
const mainFiledId=computed(() => props.cardInfo.info.mainFiled);//主指标id
const mainFiledName=computed(() => props.cardInfo.info.mainFiledName);//主指标name
const referenceFiledName=computed(() => props.cardInfo.info.referenceFiledName);//参考指标name

const sectorGroupName=computed(() => props.cardInfo.info.sectorGroupName);//扇区分组名称
const sectorValueName=computed(() => props.cardInfo.info.sectorValueName);//扇区取值

const referenceTitle=computed(() => props.cardInfo.info.referenceTitle);//参考指标名称

const isReference=computed(() => props.cardInfo.info.isReference);//是否显示参考指标

// 响应式数据 - 用于状态管理
const isDataError=ref(false);//判断数据集是否删除等返回异常状态
const isDataErrorText=ref('');//判断数据集是否删除等返回异常信息

const isUp=ref(false) // 参考指标是否为负值（下降）

const unit=computed(() => props.cardInfo.info.unit);//主指标单位

const allIndexList=ref([]); // 主指标数据列表

const allChartIndexList=ref([]); // 图表数据列表

const dataLoading=ref(false); // 数据加载状态

const seriesData=ref([]); // 图表系列数据

/**
 * 默认空数据配置
 * 当无图表数据时使用的默认饼图数据
 */
const getEmptyData=ref(
  [
    { value: 1048, name: 'Search Engine' },
    { value: 735, name: 'Direct' },
    { value: 580, name: 'Email' },
    { value: 484, name: 'Union Ads' },
    { value: 300, name: 'Video Ads' }
  ]
)

const hb = ref<any>('+13'); // 百分比数据（参考指标值）
const pieCardRef = ref<HTMLDivElement | null>(null); // 图表容器引用
let myChart: echarts.ECharts | null = null; // ECharts实例

// ECharts图表配置选项
let pieOption = ref({
  tooltip: {   // 提示框配置
    show: true,
    trigger: 'item', // 触发类型：数据项
    //formatter: "{a} <br/>{b} : {c}",
    formatter: "{b} : {c}", // 提示框格式化：显示名称和数值
    position: 'inside', // 提示框位置：内部
    backgroundColor: '#fff', // 背景色
    borderWidth: 1, // 边框宽度
    borderRadius: 0, // 边框圆角
    borderColor: '#ebebeb', // 边框颜色
    padding: 7, // 内边距
    textStyle: { // 文本样式
      color: '#646c9a', // 文字颜色
      fontSize: 12, // 字体大小
    }
  },
  legend: { // 图例配置
    show: false // 不显示图例
  },
  color: ['#5683f4', '#efb72a', '#6bd5a4', '#6f7ad3'], // 颜色主题
  series: // 系列数据配置
    {
      name: "", // 系列名称
      type: 'pie', // 图表类型：饼图
      radius: ['80%', '93%'], // 饼图半径：内半径和外半径
      center: ['53%', '50%'], // 饼图圆心位置
      avoidLabelOverlap: false, // 是否避免标签重叠
      padAngle: 5, // 扇形之间的间隔角度
      itemStyle: { // 图形样式
        borderRadius: 16, // 圆角
        borderWidth: 1, // 边框宽度
        BorderColor: 'rgba(255, 255, 255, 0.01)', // 边框颜色
        shadowColor: 'rgba(255, 255, 255, 0.01)', // 阴影颜色
        shadowBlur: 1 // 阴影模糊度
      },
      label: { // 标签配置
        show: false, // 不显示标签
        position: 'center' // 标签位置：中心
      },
      emphasis: { // 高亮配置
        label: {
          show: false, // 高亮时不显示标签
          fontSize: 40, // 字体大小
          fontWeight: 'bold' // 字体粗细
        },
        scaleSize: 2, // 高亮时放大倍数
      },
      labelLine: { // 标签线配置
        show: false // 不显示标签线
      },
      data: null // 数据源
    }
});

let resizeObserver: ResizeObserver | null = null; // ResizeObserver实例，用于监听容器大小变化
let offsetHeight = ref(100); // 偏移高度值

/**
 * 通用提取json特定键值函数（支持去重）
 * @param arr - 要提取数据的数组
 * @param key - 要提取的键名
 * @param unique - 是否去重，默认为true
 * @returns 提取后的键值数组
 */
const extractValues2=(arr:any, key:number, unique = true)=> { 
  if (!Array.isArray(arr) || !key) return [];

  return arr.reduce((acc, obj: any) => { 
    const value = obj?.[key]; 
    if (value !== undefined) {
      unique ? acc.add(value) : acc.push({"name":obj[sectorGroupName.value],'value':obj[sectorValueName.value]});
    }
    return acc;
  }, unique ? new Set() : []);
}

/**
 * 获取和设置图表数据
 * 从图表数据中提取饼图数据，设置图表数据源，并初始化图表
 */
const getAxisData=()=>{
  seriesData.value=[];
  seriesData.value = JSON.stringify(extractValues2(allChartIndexList.value, sectorValueName.value, false)); // 保留重复
  pieOption.value.series.data=JSON.parse(seriesData.value);
  initChart(pieOption.value)
}

/**
 * 获取数值指标的值
 * @param conditionItem - 查询条件项
 * 调用API获取主指标数据，并处理异常情况
 */
const getIndexVal=async (conditionItem: any)=>{ 
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  const params=[{
    configOrNot:isIndexSetting.value?"1":'0',
    conditionList:condition,
    datasetId:dataSetId.value,
  }]

  await getDataIndexList(params).then((res: any) => { 
    if(res.code == 200) {

      const {success,dataList}=res.data[0];
      if(success==='0'){ // 数据获取失败
        dataLoading.value=false;
        isDataError.value=true;
        isDataErrorText.value=dataList[0]['数据']
      }
      else{ // 数据获取成功
        isDataError.value=false;
        allIndexList.value = res.data[0]?.dataList[0] || [];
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
 * 获取图表指标的值
 * @param conditionItem - 查询条件项
 * 调用API获取图表数据，并处理异常情况
 */
const getChartVal=async (conditionItem: any)=>{ 
  let condition = getCondition(props.condition, conditionItem, dataSetChartId.value, props.cardInfo);
  const params=[{
    configOrNot:"1",
    conditionList:condition,
    datasetId:dataSetChartId.value,
  }]

  await getDataIndexList(params).then((res: any) => {
    if(res.code == 200) {

      const {success,dataList}=res.data[0];
      if(success==='0'){ // 图表数据获取失败
        dataLoading.value=false;
        isDataError.value=true;
        isDataErrorText.value=dataList[0]['数据']
      }
      else{ // 图表数据获取成功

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
 * @param conditionItem - 查询条件项
 * 根据条件获取主指标数据和图表数据，或使用默认数据
 */
const updateComponentData=async (conditionItem: any)=>{ 
  dataLoading.value=true;
  isDelDataSet.value=false
  if(!!dataSetId.value){
    getIndexVal(conditionItem)
  }
  if(!!dataSetChartId.value){
    getChartVal(conditionItem)
  }
  else{ // 无图表数据时使用默认数据
    dataLoading.value=false;
    allIndexList.value=[]
    pieOption.value.series.data=getEmptyData.value;
    initChart(pieOption.value)
    return
  }

}

/**
 * 初始化ECharts图表
 * @param opts - ECharts配置选项
 * 创建图表实例，设置配置，并监听容器大小变化
 */
const initChart=(opts:any)=>{ 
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
 * 删除组件
 * @param i - 组件索引
 * 弹出确认对话框，确认后触发删除事件
 */
const deleteComp = (i:number) => {
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    emits('deleteComp', i);
  });
};

/**
 * 监听卡片宽度变化，自动调整图表大小
 */
watch(() => props.cardInfo.w, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    myChart?.resize();
  }
}, {deep: true})

/**
 * 监听卡片高度变化，自动调整图表大小
 */
watch(() => props.cardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    myChart?.resize();
  }
}, {deep: true})

let isInit = false; // 是否已初始化
const isViewReport = route.path.includes('viewReport'); // 是否为查看报告页面

/**
 * 组件挂载时的初始化逻辑
 * 1. 绑定查询条件变更事件
 * 2. 绑定初始化条件事件  
 * 3. 监听卡片信息变化
 */
onMounted(() => {
  if (isIndexSetting.value) {
    updateComponentData(null);
  }
  
  // 情况1:变更查询条件后查询数据
  eventBus.on('doQuery', (param) => {
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    const {conditionItem, indexCardInfo} = param as any; 
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件变更====doQuery4444', conditionItem,indexCardInfo,props.indexCardInfo);
      updateComponentData(conditionItem);

      // 记录操作日志
      addHomepageStatistics({busiType:'2',opType:'3',busiId:indexCardInfo.id})
    }
  });
  
  // 情况2:所有查询条件加载完 查询数据
  eventBus.on('initCondition', (param) => {
    if (isInit && (route.name==='reportEdit' || isViewReport)) {
      return;
    }
    const {indexCardInfo} = param as any; 
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件初始化完成',props.indexCardInfo.i);
      updateComponentData(null);
    }
  });
  
  let oldValue: any = _.cloneDeep(props.cardInfo.info); 
  // 监听数据变化
  watch(() => props.cardInfo.info, (newVal: any, oldVal: any) => { 
    console.info('监听到数据变化了吗---', newVal);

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
