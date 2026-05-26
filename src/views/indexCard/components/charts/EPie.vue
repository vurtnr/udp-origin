<template>
  <div class="card-chart-container" v-loading="dataLoading">
    <div class="card-header">
      <div class="card-title">{{title}}{{!!unit?`（${unit}）`:''}}</div>
      <slot></slot>
      <slot name="delete"></slot>
    </div>
    <div class="errorTip" v-if="isDataError" :style="{width: '100%', height: '90%'}">{{isDataErrorText}}</div>
    <div ref="barCardRef"  class="echart-card"  :style="{width: '100%', height: !isPhone ? `${offsetHeight||200}px`:'200px'}"></div>
  </div>
</template>
<script setup lang="ts">
import * as echarts from 'echarts';
import {ComponentInternalInstance, ref, computed, onMounted, onUnmounted, watch, nextTick} from "vue";
import { useRoute } from 'vue-router';
import eventBus from "@/utils/eventBus";
import getCondition from "@/views/indexCard/components/charts/conditionIns";
import {getDataIndexList} from "@/api/dataIndex";
import _ from "lodash";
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
const title = computed(() => props.cardInfo.title);
const unit=computed(() => props.cardInfo.info.unit);
const barCardRef = ref<HTMLDivElement | null>(null);
let myChart: echarts.ECharts | null = null;

const isTags=computed(() => props.cardInfo.info.isTags);//是否显示数据标签

const isDataError=ref(false);//判断数据集是否删除等返回异常状态
const isDataErrorText=ref('');//判断数据集是否删除等返回异常信息

const dataSetId=computed(() => props.cardInfo.info.dataSetId);//数据集id
const sectorGroupName=computed(() => props.cardInfo.info.sectorGroupName);//扇区分组名称
const sectorValueName=computed(() => props.cardInfo.info.sectorValueName);//扇区取值

const route = useRoute()
const isIndexSetting = computed(() => route.name === 'indexCardSetting');

const allIndexList=ref([]);
const xAxisData=ref([]);
const dataLoading=ref(false)

//const colors= ['#5482F0','#54C5EF','#23D9C0','#67CA5B','#C2D754','#EFCB55','#F3A245','#EB6D69','#E851A7','#D469D3','#935DE5','#676CDC','#86A0EF','#80A6EE','#80D3F3','#64E1CE','#8FD685','#C9E06C','#EBD385','#F0B66A','#EC8F8B','#E87CB9','#DB90DB','#A980ED','#7D82DE'];
const colors = ['#5B8FF9','#5AD8A6','#5E7092','#F6BD15','#6F5EF9','#6CC8EC','#945FB9','#FF9844','#1D9493','#FF99C3','#90C4FE','#95F6DA','#9CB0D0','#FDE729','#A997FE','#B0F3FD','#CB96E7','#FDC666','#02BDBC','#FCC2E2'];
const getEmptyData=ref(
  [
    {name:"A",value:120},
    {name:'B',value:200},
  ]
)

// 初始化echarts
let option = ref({
    title: {   // 标题设置
      text: "环形图",
      show: false,
      textStyle: {
        color: "#333",
        fontStyle: "normal",
        fontWeight: "normal",
        fontFamily: "sans-serif",
        fontSize: 18
      }
    },
    color: colors,
    legend: {    // 图形图例设置
    show: true,
    width: "90%",
    left: "center",
    borderWidth: 0,  // 边框宽度设为0
    textStyle: {
      color: "#646c9a",
      fontSize: 13
    },
    //icon: "circle",
    itemWidth: 14,
    itemHeight: 9,
    right: 0,
    top: 0,
    padding: [10, 162],
    itemGap: 8,
  },
    tooltip: {   // 鼠标悬浮
      show: true,
      trigger: 'item',
      //formatter: "{a} <br/>{b} : {c}",
      formatter: "{b} : {c}",
      position: 'inside',
      backgroundColor: '#fff',
      borderWidth: 1,
      borderRadius: 0,
      borderColor: '#ebebeb',
      padding: 7,
      textStyle: {
        color: '#646c9a',
        fontSize: 13,
      }
    },
    series:
      {
        type: "pie",
        //selectedMode: 'multiple',
        radius: '60%',
        center: ['50%', '57%'],
        //centerNoLegend: ['50%', '50%'],
        itemGap: 15,
        itemStyle: {
          normal: {
            borderColor: '#fff',
            borderWidth:0,
          }
        },
        name: "",
        label: {
          show: isTags,
          distance: "",
          formatter: '{b}：{c}',
          color: "#666",
          fontSize:13,
        },
        labelLine: {
          show: isTags,
          length:1
        },
        data: null
      }
  }
);

let resizeObserver: ResizeObserver | null = null;
let offsetHeight = ref(200);

const deleteComp = (i:number) => {
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    emits('deleteComp', i);
  });

};

//获取指标的值
const getIndexVal=async (conditionItem: any)=>{ // any - 查询条件对象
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
        allIndexList.value = res.data[0]?.dataList || [];
        dataLoading.value=false;
        getAxisData()
      }
    }
  }).catch((err) => {
    console.log(err)
  })
}

// 通用提取json特定键值函数（支持去重）
const extractValues=(arr:any, key:number, unique = true)=> { // any - 要提取数据的数组
  if (!Array.isArray(arr) || !key) return [];

  return arr.reduce((acc, obj: any) => { // any - 数组中的对象
    const value = obj?.[key]; // 安全访问
    if (value !== undefined) {
      unique ? acc.add(value) : acc.push(value);
    }
    return acc;
  }, unique ? new Set() : []);
}

const getAxisData=()=>{
  xAxisData.value=[];
  xAxisData.value = JSON.stringify(extractValues2(allIndexList.value, sectorValueName.value, false)); // 保留重复
  option.value.series.data=JSON.parse(xAxisData.value);
  initChart(option.value)

}

// 通用提取json特定键值函数（支持去重）
const extractValues2=(arr:any, key:number, unique = true)=> { // any - 数据数组 // any - 要提取数据的数组
  if (!Array.isArray(arr) || !key) return [];

  return arr.reduce((acc, obj: any) => { // any - 数组中的对象
    const value = obj?.[key]; // 安全访问
    if (value !== undefined) {
      unique ? acc.add(value) : acc.push({"name":obj[sectorGroupName.value],'value':obj[sectorValueName.value]});
    }
    return acc;
  }, unique ? new Set() : []);
}

//更新组件数据
const updateComponentData=async (conditionItem: any)=>{ // any - 查询条件对象

  dataLoading.value=true;

  if(!!dataSetId.value){
    getIndexVal(conditionItem)
  }
  else{
    dataLoading.value=false;
    option.value.series.data=getEmptyData.value;
    initChart(option.value)
  }

}

const initChart=(opts:any)=>{ // any - ECharts 配置项
  if (barCardRef.value) {
    if (!myChart) {
      myChart = echarts.init(barCardRef.value);
    }
    myChart.clear();
    nextTick(()=>{
      myChart?.setOption(opts, true);
    })
    // 初始化 ResizeObserver
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-60;
        myChart.resize();
      }
    });

    // 开始监听 lineCardRef 的大小变化
    resizeObserver.observe(barCardRef.value);
  }
}

watch(() => props.cardInfo.w, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    initChart(option.value)
  }
}, {deep: true})

watch(() => props.cardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    initChart(option.value)
  }
}, {deep: true})

watch(() => props.indexCardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    initChart(option.value)
  }
}, {deep: true})

// 防抖函数（可选优化）
const debounce = (fn: any, delay = 100) => { // any - 防抖函数
  let timer;
  return (...args: any[]) => { // any[] - 函数参数数组
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

// 定义尺寸更新方法（含防抖优化）
const updateWindowSize = () => {
  initChart(option.value)
};

// 绑定防抖后的更新方法
const debouncedUpdate = debounce(updateWindowSize);


let isInit = false;
const isViewReport = route.path.includes('viewReport');
onMounted(() => {
  window.addEventListener('resize', debouncedUpdate);
  if (isIndexSetting.value) {
    updateComponentData(null);
  }
  //情况1:变更查询条件后查询数据
  eventBus.on('doQuery', (param) => {
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    const {conditionItem, indexCardInfo} = param as any; // any - 事件总线传递的参数
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件变更====doQuery9999', conditionItem,indexCardInfo,props.indexCardInfo);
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
    const {indexCardInfo} = param as any; // any - 事件总线传递的参数
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件初始化完成',props.indexCardInfo.i);
      updateComponentData(null);
      isInit = true;
    }
  });
  let oldValue: any = _.cloneDeep(props.cardInfo.info); // any - 旧的卡片信息

  //监听数据变化
  watch(() => props.cardInfo.info, (newVal, oldVal) => {
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      updateComponentData(null);
      oldValue = _.cloneDeep(newVal);
    }
  }, {deep: true});

  window.addEventListener('resize', ()=>initChart(option.value));

})
onUnmounted(()=> {
  window.removeEventListener('resize', ()=>initChart(option.value));
})
</script>

<style scoped lang="scss">
.card-chart-container {
  height: calc(100% + 4px);
  width: calc(100% + 3px);
  overflow: auto;
}
.card-header{
  display: flex;
  justify-content: space-between;
  padding: 10px;
  //position: relative;
  z-index: 100;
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
