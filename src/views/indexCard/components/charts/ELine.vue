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
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // proxy: any - Vue 组件实例代理对象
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
const isTags=computed(() => props.cardInfo.info.isTags);//是否显示数据标签

const isRotate=computed(() => props.cardInfo.info.isRotate);//是否倾斜
const xAixsTextNum=computed(() => props.cardInfo.info.xAixsTextNum);//倾斜最多显示的字符串

const yAxisIndexListInfo=computed(() => props.cardInfo.info.yAxisIndexList);//y坐标轴数量

const isDataError=ref(false);//判断数据集是否删除等返回异常状态
const isDataErrorText=ref('');//判断数据集是否删除等返回异常信息

const echartsWidth=ref(null)//图表的实时宽度
const echartsHeight=ref(null)//图表的实时高度
const minxAxisWidth=ref(null)//横轴文字宽度超出省略号

const dataKpi=computed(() => props.cardInfo.info.kpi);//选择的度量

const allIndexList=ref([]);

const dataLoading=ref(false)

const route = useRoute()
const isIndexSetting = computed(() => route.name === 'indexCardSetting');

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
      type:"line",
      name:"数据1",
      symbolSize:8,
      //areaStyle: {opacity: 0.3},
      data: [150, 230, 224, 218, 135, 147, 260],
      label: {
      show:isTags,
        position: 'top',
        valueAnimation: true,
        color:'#a7abc3',
        fontSize:13,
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
    },
    {
      type:"line",
      name:"数据2",
      symbolSize:8,
      label: {
        show:isTags,
        position: 'top',
        valueAnimation: true,
        color:'#a7abc3',
        fontSize:13,
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: 'rgba(97,221,170,0.4)'
          },
          {
            offset: 1,
            color: 'rgba(255,255,255,0.1)'
          }
        ])
      },
      data: [50, 30, 24, 18, 35, 47, 60],
    }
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
      formatter: '{value}'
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
      formatter: '{value}'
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
const option =ref<any>( { // any - ECharts配置选项，用于初始化图表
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
      axisTick: {
        alignWithLabel: true
      },
      axisLabel: {
        interval: 0,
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

// ========== 组件删除函数 ==========
/**
 * 删除组件函数
 * @description 用于确认并删除当前图表组件，使用代理对象显示确认对话框，用户确认后触发删除事件
 * @param {number} i - 组件在父组件数组中的索引位置
 */
const deleteComp = (i:number) => {
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    emits('deleteComp', i);
  });
};

// ========== 组件数据更新函数 ==========
/**
 * 组件数据更新函数
 * @description 根据查询条件或数据集ID更新图表数据，处理加载状态和图表配置
 * @param {any} conditionItem - 查询条件项，包含过滤条件和参数信息
 */
const updateComponentData=async (conditionItem: any)=>{ 

  // 设置加载状态，显示加载动画
  dataLoading.value=true;
  
  // 配置X轴标签旋转角度
  option.value.xAxis[0].axisLabel.rotate=isRotate.value?45:0;
  
  // 判断是否有有效的数据集ID
  if(!!dataSetId.value){
    // 有数据集ID时，获取实际数据
    getIndexVal(conditionItem)
  }
  else{
    // 无数据集ID时，使用默认数据
    dataLoading.value=false;
    option.value.yAxis=defalutYAxis.value;
    option.value.xAxis[0].data=defalutXaxisData.value;
    option.value.series=defaultSeriesData.value;
    // 初始化图表显示默认内容
    initChart(option.value)
  }

}

// ========== 数据获取函数 ==========
/**
 * 数据获取函数
 * @description 根据查询条件获取数据指标值，处理API请求和数据响应
 * @param {any} conditionItem - 查询条件项，包含过滤条件和参数信息
 */
const getIndexVal=async (conditionItem: any)=>{ 
  // 构建查询条件
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  
  // 构建API请求参数
  const params=[{
    configOrNot:isIndexSetting.value?"1":'0',
    conditionList:condition,
    datasetId:dataSetId.value,
  }]

  // 发送API请求获取数据
  await getDataIndexList(params).then((res: any) => { 
    if(res.code == 200) {
      const {success,dataList}=res.data[0];
      if(success==='0'){
        // 数据获取失败，显示错误状态
        dataLoading.value=false;
        isDataError.value=true;
        isDataErrorText.value=dataList[0]['数据']
      }
      else{
        // 数据获取成功，更新数据并处理图表
        allIndexList.value = res.data[0]?.dataList || [];
        dataLoading.value=false;
        getAxisData()
      }
    }
  }).catch((err) => {
    console.log(err)
  })
}


// ========== 通用数据提取函数 ==========
/**
 * 通用数据提取函数（支持去重）
 * @description 从数组中提取指定键的值，支持去重和保留重复值两种模式
 * @param {any[]} arr - 数据数组，包含要提取的对象
 * @param {number} key - 要提取的键名或索引
 * @param {boolean} unique - 是否去重，true为去重（使用Set），false为保留重复（使用Array）
 * @returns {Array|Set} 提取后的值数组或集合
 */
const extractValues=(arr:any, key:number, unique = true)=> { 
  // 输入验证
  if (!Array.isArray(arr) || !key) return [];

  // 使用reduce函数遍历数组并提取值
  return arr.reduce((acc, obj) => { 
    // 安全访问对象属性
    const value = obj?.[key]; 
    if (value !== undefined) {
      // 根据unique参数决定使用Set（去重）还是Array（保留重复）
      unique ? acc.add(value) : acc.push(value);
    }
    return acc;
  }, unique ? new Set() : []);
}

// ========== 数据系列处理函数 ==========
/**
 * 数据系列处理函数
 * @description 根据KPI数据构建图表的数据系列，处理多个度量和Y轴配置
 */
const getSeriesList=()=>{
  // 获取Y轴索引列表
  getYAxisIndexList();
  
  // 检查是否有KPI数据
  if(dataKpi.value.length>0){
    // 清空现有数据系列
    option.value.series=[];
    
    // 遍历KPI列表构建数据系列
    dataKpi.value.map((kpiItem:any,k:number)=>{ 
      // 提取KPI数据值
      let obj={};
      obj=JSON.parse(JSON.stringify(extractValues(allIndexList.value, kpiItem.label, false)));
      
      // 构建数据系列配置对象
      let dataItem = {
        name: kpiItem.label, // 数据系列名称
        type: 'line', // 图表类型：折线图
        yAxisIndex: kpiItem.yAxisIndex, // 关联的Y轴索引
        label: {
          show:isTags,
          position: 'top',
          valueAnimation: true,
          color:'#a7abc3'
        },
        data: obj, // 数据值
      };
      
      // 如果指定了颜色，则设置数据项样式
      !!kpiItem.color && (dataItem.itemStyle = {color: kpiItem.color});
      
      // 添加到数据系列数组
      option.value.series.push(dataItem);
    })
    
    // 设置第一个数据系列的渐变填充样式
    option.value.series[0].areaStyle = {
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        {
          offset: 0,
          color: 'rgba(46,124,232,0.4)' // 顶部颜色：蓝色渐变
        },
        {
          offset: 1,
          color: 'rgba(255,255,255,0.1)' // 底部颜色：白色透明
        }
      ])
    };
    
    // 如果存在第二个数据系列，设置不同的渐变填充样式
    if (!!option.value.series[1]) {
      option.value.series[1].areaStyle = {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: 'rgba(97,221,170,0.4)' // 顶部颜色：绿色渐变
          },
          {
            offset: 1,
            color: 'rgba(255,255,255,0.1)' // 底部颜色：白色透明
          }
        ])
      };
    }
  }
}

// ========== X轴数据处理函数 ==========
/**
 * X轴数据处理函数
 * @description 处理X轴数据，包括提取标签、配置缩放和网格参数，然后初始化图表
 */
const getAxisData=()=>{
  // 清空X轴数据数组
  xAxisData.value=[];
  
  // 提取X轴标签数据（保留重复值）
  xAxisData.value = JSON.stringify(extractValues(allIndexList.value, dataDimName.value, false)); 
  
  // 设置X轴数据
  option.value.xAxis[0].data=JSON.parse(xAxisData.value);
  
  // 配置数据缩放（数据量大于10时启用）
  option.value.dataZoom=option.value.xAxis[0].data.length>10?dataZoomList.value:[];
  
  // 调整网格底部边距（数据量大于10时增加空间）
  option.value.grid.bottom=option.value.xAxis[0].data.length>10?50:20;
  
  // 设置缩放结束位置
  option.value.dataZoom.end=xAxisData.value.length>10?28:100;

  // 获取数据系列并初始化图表
  getSeriesList()
  initChart(option.value)
}


// ========== 倾斜高度计算函数 ==========
/**
 * 倾斜高度计算函数
 * @description 根据文本宽度和倾斜角度计算倾斜后的高度
 * @param {number} width - 文本宽度
 * @param {number} angle - 倾斜角度，默认45度
 * @returns {number} 计算后的高度值
 */
const calculateTiltHeight=(width, angle = 45)=> {
  // 将角度转换为弧度（Math.sin函数使用弧度）
  const radian = (option.value.xAxis[0].axisLabel.rotate) * (Math.PI / 180);
  
  // 计算高度（宽度 × sin(弧度)）
  const height = width * Math.sin(radian);
  
  // 保留4位小数，避免浮点精度问题
  return Number(height.toFixed(4));
}

// ========== 最大类目宽度计算函数 ==========
/**
 * 获取横轴文字最长宽度
 * @description 使用Canvas API测量X轴标签文本的最大宽度，为自动倾斜计算提供依据
 * @param {any} option - ECharts配置选项，包含轴标签样式信息
 * @returns {number} 最大文本宽度值
 */
const getMaxCategoryWidth=(option:any)=> { 
  // 1. 获取类目轴数据（第一个X轴）
  const xAxis = option.xAxis[0];
  const categoryTexts = xAxis.data;

  // 2. 创建Canvas元素用于文本宽度测量
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // 3. 设置字体样式（与ECharts配置保持一致）
  const labelStyle = xAxis.axisLabel || {};
  const fontSize = labelStyle.fontSize || 13; // 默认字体大小
  const fontWeight = labelStyle.fontWeight || 'normal';
  const fontFamily = labelStyle.fontFamily || 'sans-serif';
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;

  // 4. 遍历测量每个文本的宽度并找出最大值
  let maxWidth = 0;

  categoryTexts.forEach(text => {
    const width = ctx.measureText(text).width;

    if (width > maxWidth) {
      maxWidth = width;
    }
  });

  return maxWidth;
}

// ========== 宽度计算函数 ==========
/**
 * 根据高度和倾斜角度计算宽度
 * @description 基于三角函数计算倾斜文本对应的水平宽度，用于自动倾斜判断
 * @param {number} height - 垂直高度
 * @param {number} angleDegrees - 倾斜角度（度）
 * @returns {number} 计算出的水平宽度
 * @throws {Error} 角度超出有效范围时抛出错误
 */
const calculateWidth=(height, angleDegrees)=> { 
  // 校验角度范围（0到90度之间）
  if (angleDegrees <= 0 || angleDegrees >= 99.9999) {
    throw new Error("角度需满足 0° < 角度 < 90°");
  }

  // 将角度转换为弧度（Math.tan函数使用弧度）
  const angleRadians = angleDegrees * Math.PI / 180;

  // 计算正切值并返回宽度（tanθ = 对边/邻边 = 高度/宽度 → 宽度 = 高度 / tanθ）
  const tanTheta = Math.tan(angleRadians);
  return height / tanTheta;
}

// ========== 标签配置计算函数 ==========
/**
 * 计算标签显示配置
 * @description 根据最小宽度阈值计算标签的截断配置，实现自适应文本长度控制
 * @param {number} minxAxisWidth - 最小坐标轴宽度阈值
 * @returns {Object} 格式化函数配置对象
 */
const calculateLabelConfig = (minxAxisWidth) => { 
  return {
    formatter: (value) => {
      // 根据字符数量和宽度阈值决定是否截断
      return value.length > minxAxisWidth/12
        ? `${value.slice(0, Math.floor( minxAxisWidth/12))}...` // 截断并添加省略号
        : value; // 保持原文本
    }
  };
};

// ========== X轴自动倾斜配置函数 ==========
/**
 * X轴自动倾斜配置函数
 * @description 根据容器尺寸和文本宽度自动判断是否需要倾斜X轴标签，实现自适应显示
 * @param {any} options - ECharts配置选项，将被修改以应用倾斜设置
 */
const setRoate=(options)=>{ 
  // 获取容器尺寸
  echartsWidth.value=barCardRef.value.getBoundingClientRect().width;
  echartsHeight.value=barCardRef.value.getBoundingClientRect().height;
  
  // 计算相关参数
  const dataLen=option.value.xAxis[0].data.length; // 数据点数量
  const barWidth=(echartsWidth.value)/dataLen; // 每个数据点占用的宽度
  const maxWidth = getMaxCategoryWidth(option.value); // 最长文本宽度

  // 计算最小宽度阈值
  minxAxisWidth.value=calculateWidth((echartsHeight.value)/4, 45);

  // 判断是否需要倾斜（如果单个数据点宽度小于最长文本宽度）
  if(barWidth<maxWidth){
    option.value.xAxis[0].axisLabel.rotate=45 // 启用45度倾斜
  }
  else{
    option.value.xAxis[0].axisLabel.rotate=0 // 不倾斜
  }

  // 获取标签格式化配置
  const { formatter} = calculateLabelConfig(minxAxisWidth.value);
  
  // 根据倾斜角度设置不同的标签处理方式
  if(option.value.xAxis[0].axisLabel.rotate===45){
    // 倾斜时：启用文本截断和格式化
    options.xAxis[0].axisLabel.formatter=formatter;
    options.xAxis[0].axisLabel.overflow='truncate';
    options.xAxis[0].axisLabel.ellipsis='...';
    myChart?.setOption(options, true);
  }
  else {
    // 不倾斜时：清除格式化函数
    options.xAxis[0].axisLabel.formatter=null;
  }
}
// 生命周期处理
let chartInstance = null;

// ========== 图表初始化函数 ==========
/**
 * 图表初始化函数
 * @description 初始化或更新ECharts图表实例，配置ResizeObserver监听容器尺寸变化
 * @param {any} opts - ECharts配置选项，包含图表的所有设置
 */
const initChart=(opts:any)=>{ 
  // 检查图表容器是否存在
  if (barCardRef.value) {
    // 创建新的图表实例（如果不存在）
    if (!myChart) {
      myChart = echarts.init(barCardRef.value);
    }
    
    // 清空现有图表内容
    myChart.clear();
    
    // 等待DOM更新后设置图表选项
    nextTick(()=>{
      myChart?.setOption(opts, true);
    })
    
    // 初始化ResizeObserver监听器
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        // 动态调整图表高度
        offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-60;
        // 调整图表尺寸以适应容器变化
        myChart.resize();
      }
    });

    // 开始监听容器的大小变化
    resizeObserver.observe(barCardRef.value);
  }
}

// ========== Y轴配置构建函数 ==========
/**
 * Y轴配置构建函数
 * @description 根据Y轴索引列表信息构建Y轴配置，支持多Y轴显示
 */
const getYAxisIndexList=()=>{
  // 清空现有Y轴配置
  option.value.yAxis=[];
  
  // 遍历Y轴索引列表构建Y轴配置
  (yAxisIndexListInfo.value).forEach((item:any,key:number)=>{ 
    option.value.yAxis.push(
      {
        "type": 'value', // Y轴类型：数值轴
        "name": item.unit, // Y轴名称：单位
        "position": item.value===0?'left':'right', // Y轴位置：主轴在左，次轴在右
        "nameTextStyle": {
          padding: [0,10,0,10] // 名称文本内边距
        },
        "alignTicks": true, // 对齐刻度线
        "axisLine": {
          "show": true, // 显示轴线
          "lineStyle": {
            "color": colors[item.value] // 轴线颜色
          }
        },
        "axisLabel": {
          "formatter": '{value}', // 标签格式化函数
          fontSize: '13', // 标签字体大小
        },
        "splitLine": {
          "show": true, // 显示分割线
          "lineStyle": {
            "color": '#e3e6eb', // 分割线颜色
            "type":'dashed', // 分割线样式：虚线
          }
        },
      }
    )
  })
}

// ========== 尺寸变化监听器 ==========
/**
 * 监听卡片宽度变化
 * @description 当卡片宽度改变时重新初始化图表以适应新的宽度
 */
watch(() => props.cardInfo.w, (newVal, oldVal) => {
  // 只有在值真正改变时才重新初始化图表
  if (newVal !== oldVal) {
    initChart(option.value)
  }
}, {deep: true})

/**
 * 监听卡片高度变化
 * @description 当卡片高度改变时重新初始化图表以适应新的高度
 */
watch(() => props.cardInfo.h, (newVal, oldVal) => {
  // 只有在值真正改变时才重新初始化图表
  if (newVal !== oldVal) {
    initChart(option.value)
  }
}, {deep: true})

/**
 * 监听索引卡高度变化
 * @description 当索引卡高度改变时重新初始化图表以适应新的高度
 */
watch(() => props.indexCardInfo.h, (newVal, oldVal) => {
  // 只有在值真正改变时才重新初始化图表
  if (newVal !== oldVal) {
    initChart(option.value)
  }
}, {deep: true})

// ========== 防抖函数（性能优化） ==========
/**
 * 防抖函数
 * @description 通过延迟执行来减少函数调用频率，优化性能
 * @param {Function} fn - 需要防抖的函数
 * @param {number} delay - 延迟时间（毫秒），默认100ms
 * @returns {Function} 防抖处理后的函数
 */
const debounce = (fn: any, delay = 100) => { 
  let timer;
  return (...args: any[]) => { 
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

// ========== 窗口尺寸更新方法 ==========
/**
 * 窗口尺寸更新方法
 * @description 响应窗口尺寸变化，重新初始化图表以适应新尺寸
 */
const updateWindowSize = () => {
  initChart(option.value)
};

// ========== 绑定防抖后的更新方法 ==========
/**
 * 绑定防抖后的更新方法
 * @description 将updateWindowSize方法与防抖功能结合，减少频繁调用
 */
const debouncedUpdate = debounce(updateWindowSize);

// ========== 组件状态变量 ==========
/**
 * 组件初始化状态标识
 * @description 标记组件是否已完成初始加载
 */
let isInit = false;

/**
 * 视图报告标识
 * @description 判断当前路由是否为视图报告页面
 */
const isViewReport = route.path.includes('viewReport');
// ========== 组件挂载生命周期 ==========
/**
 * 组件挂载时执行的生命周期钩子
 * @description 初始化事件监听器、窗口尺寸监听和组件数据加载
 */
onMounted(() => {
  // 添加窗口尺寸变化监听器（防抖优化）
  window.addEventListener('resize', debouncedUpdate);
  
  // 如果在索引设置页面，立即更新组件数据
  if (isIndexSetting.value) {
    updateComponentData(null);
  }
  
  // ========== 事件总线监听：查询条件变更 ==========
  /**
   * 监听查询条件变更事件
   * @description 情况1：变更查询条件后查询数据
   */
  eventBus.on('doQuery', (param) => {
    // 如果是缩略图模式且在报告编辑或视图报告页面，则不处理
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    
    const {conditionItem, indexCardInfo} = param as any; 
    // 检查是否是当前组件的条件变更
    if (indexCardInfo.i === props.indexCardInfo.i) {
      // 更新组件数据
      updateComponentData(conditionItem);
      // 记录操作日志
      addHomepageStatistics({busiType:'2',opType:'3',busiId:indexCardInfo.id})
    }
  });
  
  // ========== 事件总线监听：条件初始化 ==========
  /**
   * 监听查询条件初始化完成事件
   * @description 情况2：所有查询条件加载完成后查询数据
   */
  eventBus.on('initCondition', (param) => {
    // 如果已经初始化且在报告编辑或视图报告页面，则不处理
    if (isInit && (route.name==='reportEdit' || isViewReport)) {
      return;
    }
    
    const {indexCardInfo} = param as any; 
    // 检查是否是当前组件的条件初始化
    if (indexCardInfo.i === props.indexCardInfo.i) {
      // 更新组件数据并标记为已初始化
      updateComponentData(null);
      isInit = true;
    }
  });
  
  // 保存组件信息的初始快照，用于变化检测
  let oldValue: any = _.cloneDeep(props.cardInfo.info); 
  
  // ========== 监听数据变化 ==========
  /**
   * 监听组件信息变化
   * @description 使用JSON.stringify比较对象内容，检测数据变化
   */
  watch(() => props.cardInfo.info, (newVal, oldVal) => { 
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      updateComponentData(null);
      oldValue = _.cloneDeep(newVal);
    }
  }, {deep: true});

  // 监听窗口尺寸变化（直接调用，无防抖）
  window.addEventListener('resize', ()=>initChart(option.value));
})
// ========== 组件卸载生命周期 ==========
/**
 * 组件卸载时执行的生命周期钩子
 * @description 清理事件监听器、释放图表实例，防止内存泄漏
 */
onUnmounted(()=> {
  // 移除窗口尺寸变化监听器（普通版本）
  window.removeEventListener('resize', ()=>initChart(option.value));
  // 销毁图表实例
  chartInstance?.dispose();
  // 移除窗口尺寸变化监听器（防抖版本）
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
.card-title{
  font-size: 16px;
  color: #666;
}
</style>
