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

const { proxy } = getCurrentInstance() as ComponentInternalInstance; // any - Vue 组件实例代理
const emits = defineEmits(['deleteComp']);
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

const route = useRoute()
const isIndexSetting = computed(() => route.name === 'indexCardSetting');
const title = computed(() => props.cardInfo.title);//组件名称
const dataSetId=computed(() => props.cardInfo.info.dataSetId);//数值数据集id
const dataSetChartId=computed(() => props.cardInfo.info.dataSetChartId);//数值数据集id
const mainFiledId=computed(() => props.cardInfo.info.mainFiled);//主指标id
const mainFiledName=computed(() => props.cardInfo.info.mainFiledName);//主指标name
const referenceFiledName=computed(() => props.cardInfo.info.referenceFiledName);//参考指标name
const chartDimName=computed(() => props.cardInfo.info.chartDimName);//维度名称

const kpiLabel=computed(() => props.cardInfo.info.kpi.label);//选择的度量名称


const isDataError=ref(false);//判断数据集是否删除等返回异常状态
const isDataErrorText=ref('');//判断数据集是否删除等返回异常信息

const dataKpi=computed(() => props.cardInfo.info.kpi);//选择的度量

const sectorGroupName=computed(() => props.cardInfo.info.sectorGroupName);//扇区分组名称
const sectorValueName=computed(() => props.cardInfo.info.sectorValueName);//扇区取值

const referenceTitle=computed(() => props.cardInfo.info.referenceTitle);//参考指标名称

const isReference=computed(() => props.cardInfo.info.isReference);//参考指标名称


const isUp=ref(false)

const unit=computed(() => props.cardInfo.info.unit);//主指标单位

const allIndexList=ref([]);

const allChartIndexList=ref([]);

const dataLoading=ref(false);

const seriesData=ref(null);

const colors= ['#5691F5','#61DDA9','#EFB933'];
const defalutXaxisData=ref(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
const xAxisData=ref([]);

const yAxisIndexListInfo=computed(() => props.cardInfo.info.yAxisIndexList);//y坐标轴数量

const hb = ref<any>('+13'); // any - 百分比数据
const pieCardRef = ref<HTMLDivElement | null>(null);
let myChart: echarts.ECharts | null = null;

const defaultSeriesData=ref(
    {
      name: !!kpiLabel.value?kpiLabel.value:'数据1',
      symbolSize:1,
      lineStyle: {
        color: '#5683f4',
        width: 2
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: 'rgba(46,124,232,0.4)'
          },
          {
            offset: 1,
            color: 'rgba(255,255,255,0.1)'
          }
        ])
      },
      //smooth: true,
      data: [150, 230, 224, 218, 135, 147, 260],
      type: 'line'
    }
)

// 初始化echarts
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

let resizeObserver: ResizeObserver | null = null;
let offsetHeight = ref(100);
// 通用提取json特定键值函数（支持去重）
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

//获取Y轴度量的值
const getSeriesList=()=>{
  let obj={};
  obj=JSON.parse(JSON.stringify(extractValues2(allChartIndexList.value, dataKpi.value.label, false)));
  defaultSeriesData.value.data=obj
}

const getAxisData=()=>{
  xAxisData.value=[];
  xAxisData.value = JSON.stringify(extractValues2(allChartIndexList.value, chartDimName.value, false)); // 保留重复
  pieOption.value.xAxis[0].data=JSON.parse(xAxisData.value);

  getSeriesList()
  initChart(pieOption.value)

}

//获取有一个y坐标轴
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


//获取数值指标的值
const getIndexVal=async (conditionItem: any)=>{ // any - 查询条件项
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  const params=[{
    configOrNot:isIndexSetting.value?"1":'0',
    conditionList:condition,
    datasetId:dataSetId.value,
  }]

  await getDataIndexList(params).then((res: any) => { // any - API 响应结果 // any - API 响应结果
    if(res.code == 200) {

      const {success,dataList}=res.data[0];
      if(success==='0'){
        dataLoading.value=false;
        isDataError.value=true;
        isDataErrorText.value=dataList[0]['数据']
      }
      else{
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

//获取图表指标的值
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
        isDataError.value=false;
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


//更新组件数据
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
    defaultSeriesData.value.data=[150, 230, 224, 218, 135, 147, 260]
    pieOption.value.series=defaultSeriesData.value;
    console.log('默认的图表值---')
    initChart(pieOption.value)
    return
  }

}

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

    // 开始监听 lineCardRef 的大小变化
    resizeObserver.observe(pieCardRef.value);
  }
}

watch(() => props.cardInfo.w, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    myChart?.resize();
  }
}, {deep: true})
watch(() => props.cardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    myChart?.resize();
  }
}, {deep: true})
let isInit = false;
const isViewReport = route.path.includes('viewReport');
onMounted(() => {

  if (isIndexSetting.value) {
    updateComponentData(null);
  }
  //情况1:变更查询条件后查询数据
  eventBus.on('doQuery', (param) => {
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    const {conditionItem, indexCardInfo} = param as any; // any - 事件总线参数
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件变更====doQuery333', conditionItem,indexCardInfo,props.indexCardInfo);
      updateComponentData(conditionItem);

      //记录操作日志
      addHomepageStatistics({busiType:'2',opType:'3',busiId:indexCardInfo.id})
    }
  });
  //情况2:所有查询条件加载完 查询数据
  eventBus.on('initCondition', (param) => {
    if (isInit && (route.name==='reportEdit' || isViewReport)) {
      return;
    }
    const {indexCardInfo} = param as any; // any - 事件总线参数
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件初始化完成',props.indexCardInfo.i);
      updateComponentData(null);
      isInit = true;
    }
  });
  let oldValue: any = _.cloneDeep(props.cardInfo.info); // any - 旧的卡片信息
  //监听数据变化
  watch(() => props.cardInfo.info, (newVal: any, oldVal: any) => { // any - 新的卡片信息，any - 旧的卡片信息
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      oldValue = _.cloneDeep(newVal);
      updateComponentData(null);
    }
  }, {deep: true});

})
const deleteComp = (i:number) => {
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    emits('deleteComp', i);
  });
};

eventBus.on('changeDataSet',(id: any) => { // any - 数据集ID
  updateComponentData(null);
});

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
