<template>
  <div class="card-chart-container" v-loading="dataLoading">
    <div class="card-header">
      <div class="card-title">{{title}}</div>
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
import eventBus from "@/utils/eventBus"
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {getDataIndexList} from "@/api/dataIndex";
import getCondition from "@/views/indexCard/components/charts/conditionIns";
import _ from "lodash";
import {addHomepageStatistics} from "@/api/marketManage/marketManage";
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // any - Vue 组件实例代理
const store = indexCardSettingStore();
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
const title = computed(() => props.cardInfo.title);//组件名称
const dataSetId=computed(() => props.cardInfo.info.dataSetId);//数据集id
const dataDimId=computed(() => props.cardInfo.info.dimId);//维度id
const dataDimName=computed(() => props.cardInfo.info.dimName);//维度名称

const isRotate=computed(() => props.cardInfo.info.isRotate);//是否倾斜
const xAixsTextNum=computed(() => props.cardInfo.info.xAixsTextNum);//倾斜最多显示的字符串
const isTags=computed(() => props.cardInfo.info.isTags);//是否显示数据标签

const route = useRoute()
const isIndexSetting = computed(() => route.name === 'indexCardSetting');

const yAxisIndexListInfo=computed(() => props.cardInfo.info.yAxisIndexList);//y坐标轴数量

const dataKpi=computed(() => props.cardInfo.info.kpi);//选择的度量

const allIndexList=ref([]);

const dataLoading=ref(false)

const isDataError=ref(false);//判断数据集是否删除等返回异常状态
const isDataErrorText=ref('');//判断数据集是否删除等返回异常信息

const echartsWidth=ref(null)//图表的实时宽度
const echartsHeight=ref(null)//图表的实时高度
const minxAxisWidth=ref(null)//横轴文字宽度超出省略号

const barCardRef = ref<HTMLDivElement | null>(null);
let myChart: echarts.ECharts | null = null;

const colors= ['#5B8FF9','#5AD8A6','#5E7092','#F6BD15','#6F5EF9','#6CC8EC','#945FB9','#FF9844','#1D9493','#FF99C3'];

const defalutXaxisData=ref(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
const xAxisData=ref([]);

const dataZoomList=ref([
  {
    type: "inside",
    show: true,
    // xAxisIndex: [0],
    start: 0, //默认为1
    end: 28, //默认为100
    zoomLock:true,
    filterMode:"false",
    brushSelect:false,
  },
  {
    // start: 0,//默认为0
    // end: 100,//默认为100
    left:'20px',
    right:'30px',
    show: true,
    height:18,
    // xAxisIndex: [0],
    handleSize: 12, //滑动条的 左右2个滑动条的大小
    filterMode:"none",
    handleStyle:{
    },
    dataBackground:{
      lineStyle: {
        //color: "#61b3d2",
      },
      areaStyle:{
        opacity: 1 ,
        //color: "#f8ebe9",
      }
    },
    moveHandleStyle:{
      color: '#2db1bd',
      opacity: 0,
    },
    selectedDataBackground:{
      lineStyle:{
        //color: "#31b4b4",
      },
      areaStyle: {
        //color:'rgba(135,215,229,0.3)',
      }
    },
    showDetail: false, //即拖拽时候是否显示详细数值信息 默认true
    realtime: true, //是否实时更新
    brushSelect:false,
  },
]);
const seriesData=ref([]);
const defaultSeriesData=ref(
  [
    {
      name: '数据2',
      type: 'line',
      stack: 'Total',
      areaStyle: {},
      symbolSize:0,
      emphasis: {focus: 'series'},
      label: {
      fontSize: '15',
      show: isTags,
      position: 'top',
      valueAnimation: true,
      color:'#a7abc3'
      },
      data: [220, 182, 191, 234, 290, 330, 310]
    },
    {
      name: '数据1',
      type: 'line',
      stack: 'Total',
      areaStyle: {},
      emphasis: {focus: 'series'},
      symbolSize:0,
      label: {
      show: isTags,
      position: 'top',
      valueAnimation: true,
      color:'#a7abc3',
      fontSize: '15',
      },
      data: [120, 132, 101, 134, 90, 230, 210]
    },
  ]
)

const defalutYAxis=ref([
  {
    type: 'value',
    name: '万',
    position: 'left',
    nameTextStyle: {
      padding: [0,10,0,10]
    },
    alignTicks: true,
    axisLine: {
      show: true,
      lineStyle: {
        color: colors[0]
      }
    },
    axisLabel: {
      formatter: '{value}',
      fontSize: 13
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: '#e3e6eb',
        type:'dashed',
      }
    },
  },
  {
    type: 'value',
    name: '元',
    position: 'right',
    nameTextStyle: {
      padding: [0,10,0,10]
    },
    alignTicks: true,
    axisLine: {
      show: true,
      lineStyle: {
        color: colors[1]
      }
    },
    axisLabel: {
      formatter: '{value}',
      fontSize: 13
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: '#e3e6eb',
        type:'dashed',
      }
    },
  }
])

const currentItem = computed(() => {
  return store.getCurrentComp;
})

// 初始化echarts
const option =ref( {
  color: colors,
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
      type: 'cross'
    }
  },
  grid:{
    top:40,
    left:20,
    right:30,
    bottom:20,
    containLabel: true,
  },
  legend: {
    show:true,
    width: "70%",
    // left: "center",
    textStyle: {
      color: "#646c9a",
      fontSize: 13
    },
    icon: "circle",
    itemWidth: 9,
    itemHeight: 9,
    padding: [4, 12],
    itemGap: 20,
  },
  xAxis: [
    {
      type: 'category',
      boundaryGap: false,
      // axisTick: {
      //   alignWithLabel: true
      // },
      axisLabel: {
        interval: 0,
        fontSize: '13',
        textStyle: {
          color: '#666',
          fontSize: '13',
          fontFamily:'PingFang SC',
          fontWeight:'normal'
        },
        rotate:isRotate.value?45:0,
        formatter: (value:string)=> {
          return value.length>xAixsTextNum.value?value.slice(0,xAixsTextNum.value)+'...':value;
        }
      },
      axisLine: {
        lineStyle: {
          color: '#e3e6eb'
        }
      },
      data:!!dataSetId.value?xAxisData.value:defalutXaxisData.value,
    }
  ],
  yAxis:null,
  dataZoom: [],
  series: seriesData.value
});

let resizeObserver: ResizeObserver | null = null;
let offsetHeight = ref(200);

//删除组件
const deleteComp = (i:number) => {
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    emits('deleteComp', i);
  });
};

//更新组件数据
const updateComponentData=async (conditionItem:any)=>{ // any - 查询条件对象

  dataLoading.value=true;
  option.value.xAxis[0].axisLabel.rotate=isRotate.value?45:0;
  if(!!dataSetId.value){
    getIndexVal(conditionItem)
  }
  else{
    dataLoading.value=false;
    option.value.yAxis=defalutYAxis.value;
    option.value.xAxis[0].data=defalutXaxisData.value;
    option.value.series=defaultSeriesData.value;
    console.log("默认的柱图内容",option.value)
    initChart(option.value)
  }

}

//获取指标的值
const getIndexVal=async (conditionItem:any)=>{ // any - 查询条件项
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
        allIndexList.value=res.data[0].dataList;
        dataLoading.value=false;
        getAxisData()
      }

    }
  }).catch((err) => {
    console.log(err)
  })
}


// 通用提取json特定键值函数（支持去重）
const extractValues=(arr:any, key:number, unique = true)=> { // any - 数据数组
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
  getYAxisIndexList();

  if(dataKpi.value.length>0){
    option.value.series=[];
    dataKpi.value.map((kpiItem:object,k:number)=>{
      let obj={};
      obj=JSON.parse(JSON.stringify(extractValues(allIndexList.value, kpiItem.label, false)));
      let dataItem = {name: kpiItem.label,type: 'line',yAxisIndex: kpiItem.yAxisIndex,stack: 'Total',areaStyle: {},emphasis: {focus: 'series'}, symbolSize:0,
        label: {
          show: isTags,
          position: 'top',
          valueAnimation: true,
          color:'#a7abc3',
          fontSize: 13,
        },
        data: obj};
      !!kpiItem.color && (dataItem.itemStyle = {color: kpiItem.color});
      option.value.series.push(dataItem);
    })

    //setRoate(option.value)

  }
}

const getAxisData=()=>{
  xAxisData.value=[];
  xAxisData.value = JSON.stringify(extractValues(allIndexList.value, dataDimName.value, false)); // 保留重复
  option.value.xAxis[0].data=JSON.parse(xAxisData.value);
  option.value.dataZoom=option.value.xAxis[0].data.length>10?dataZoomList.value:[];
  option.value.grid.bottom=option.value.xAxis[0].data.length>10?50:20;
  option.value.dataZoom.end=xAxisData.value.length>10?28:100;

  getSeriesList()
  initChart(option.value)

}


//计算倾斜后的高度
const calculateTiltHeight=(width, angle = 45)=> {
  // 角度转弧度
  const radian = (option.value.xAxis[0].axisLabel.rotate) * (Math.PI / 180);
  // 计算高度（宽度 × sin(弧度)）
  const height = width * Math.sin(radian);
  // 保留 4 位小数（避免浮点精度问题）
  return Number(height.toFixed(4));
}

//获取横轴文字最长宽度
const getMaxCategoryWidth=(option:any)=> { // any - ECharts 配置项
  // 1. 获取类目轴数据（假设为第一个 x 轴，可根据索引调整）
  const xAxis = option.xAxis[0];
  // if (!xAxis || xAxis.type !== 'category' || !xAxis.data || xAxis.data.length === 0) {
  //   return 0; // 非类目轴或无数据时返回 0
  // }
  const categoryTexts = xAxis.data;

  // 2. 创建 Canvas 用于测量文本宽度
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // 3. 设置字体样式（需与 ECharts 配置一致，可从 xAxis.axisLabel.font 解析）
  const labelStyle = xAxis.axisLabel || {};
  const fontSize = labelStyle.fontSize || 13; // 默认 12px
  const fontWeight = labelStyle.fontWeight || 'normal';
  const fontFamily = labelStyle.fontFamily || 'sans-serif';
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;

  // 4. 测量每个文本的宽度并找最大值
  let maxWidth = 0;

  categoryTexts.forEach(text => {
    const width = ctx.measureText(text).width;

    if (width > maxWidth) {

      maxWidth = width;
    }
  });

  // console.log('倾斜后的高度呀--',calculateTiltHeight(maxWidth))

  return maxWidth;
}

/**
 * 根据高度和倾斜角度计算宽度（假设角度为斜边与水平方向的夹角）
 * @param {number} height - 垂直高度（单位：任意长度单位）
 * @param {number} angleDegrees - 倾斜角度（单位：度，范围：0 < angleDegrees < 90）
 * @returns {number} 水平宽度（单位与输入高度一致）
 * @throws {Error} 角度超出有效范围时抛出错误
 */
const calculateWidth=(height: any, angleDegrees: any)=> { // any - 高度值，any - 角度值
  // 校验角度范围（0到90度之间，不包含0和90）
  if (angleDegrees <= 0 || angleDegrees >= 99.9999) {
    throw new Error("角度需满足 0° < 角度 < 90°");
  }

  // 将角度转换为弧度（JavaScript Math 函数使用弧度）
  const angleRadians = angleDegrees * Math.PI / 180;

  // 计算正切值（tanθ = 对边/邻边 = 高度/宽度 → 宽度 = 高度 / tanθ）
  const tanTheta = Math.tan(angleRadians);
  return height / tanTheta;
}

// 计算标签显示配置
const calculateLabelConfig = (minxAxisWidth: any) => { // any - 最小坐标轴宽度

  return {
    formatter: (value) => {
      // console.log('value---',value,value.length,minxAxisWidth/12)
      return value.length > minxAxisWidth/12
        ? `${value.slice(0, Math.floor( minxAxisWidth/12))}...`
        : value;
    }
  };
};

const setRoate=(options: any)=>{ // any - ECharts配置选项
  echartsWidth.value=barCardRef.value.getBoundingClientRect().width;
  echartsHeight.value=barCardRef.value.getBoundingClientRect().height;
  const dataLen=option.value.xAxis[0].data.length;
  const barWidth=(echartsWidth.value)/dataLen;
  const maxWidth = getMaxCategoryWidth(option.value);

  minxAxisWidth.value=calculateWidth((echartsHeight.value)/4, 45);

  console.log('柱线图--barWidth---',barWidth,'maxWidth---',maxWidth)
  if(barWidth<maxWidth){
    option.value.xAxis[0].axisLabel.rotate=45
  }
  else{
    option.value.xAxis[0].axisLabel.rotate=0
  }

  const { formatter} = calculateLabelConfig(minxAxisWidth.value);
  if(option.value.xAxis[0].axisLabel.rotate===45){
    options.xAxis[0].axisLabel.formatter=formatter;
    options.xAxis[0].axisLabel.overflow='truncate';
    options.xAxis[0].axisLabel.ellipsis='...';
    myChart?.setOption(options, true);
  }
  else {
    options.xAxis[0].axisLabel.formatter=null;
  }

  /*  console.log('option.value---', options.xAxis[0].axisLabel)

    console.log('maxChars---',barCardRef.value.getBoundingClientRect())
    console.log('最小宽度--',calculateWidth((echartsHeight.value)/4, 45))

    console.log('图表的宽度---',echartsWidth.value,'图表的高度--', echartsHeight.value,'横轴最佳高度---',(echartsHeight.value)/4)
    console.log('横轴的数量---',dataLen,'每个图占的宽度---',(echartsWidth.value)/dataLen)

    console.log('横轴最长内容宽度：', maxWidth);*/

}
// 生命周期处理
let chartInstance = null;

const initChart=(opts:any)=>{ // any - ECharts 配置项
  if (barCardRef.value) {
    if (!myChart) {
      myChart = echarts.init(barCardRef.value);
      //setRoate(opts)
    }
    myChart.clear();
    nextTick(()=>{
      myChart?.setOption(opts, true);
      //setRoate(opts)
    })
    // 初始化 ResizeObserver
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-60;
        myChart.resize();
        //setRoate(opts)
      }
    });

    // 开始监听 lineCardRef 的大小变化
    resizeObserver.observe(barCardRef.value);
  }
}

//获取有一个y坐标轴
const getYAxisIndexList=()=>{
  option.value.yAxis=[];
  (yAxisIndexListInfo.value).forEach((item:any,key:number)=>{ // any - Y轴配置项
    option.value.yAxis.push(
      {
        "type": 'value',
        "name": item.unit,
        "position": item.value===0?'left':'right',
        "nameTextStyle": {
          padding: [0,10,0,10]
        },
        "alignTicks": true,
        "axisLine": {
          "show": true,
          "lineStyle": {
            "color": colors[item.value]
          }
        },
        "axisLabel": {
          "formatter": '{value}',
          "fontSize": 13,
        },
        "splitLine": {
          "show": true,
          "lineStyle": {
            "color": '#e3e6eb',
            "type":'dashed',
          }
        },
      }
    )
  })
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
      console.log('查询条件变更====doQuery8888', conditionItem,indexCardInfo,props.indexCardInfo);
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
    console.info('监听到数据变化了吗---', newVal);
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      updateComponentData(null);
      oldValue = _.cloneDeep(newVal);
    }
  }, {deep: true});

  window.addEventListener('resize', ()=>initChart(option.value));

})
onUnmounted(()=> {
  window.removeEventListener('resize', ()=>initChart(option.value));
  chartInstance?.dispose();
  window.removeEventListener('resize', debouncedUpdate);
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
</style>
