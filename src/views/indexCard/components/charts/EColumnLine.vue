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
/**
 * @description 依赖模块导入区域
 * - echarts: ECharts图表库，用于渲染柱线组合图
 * - Vue核心功能: ref(响应式引用)、computed(计算属性)、onMounted/onUnmounted(生命周期)、watch(数据监听)
 * - Vue路由: useRoute用于获取当前路由信息
 * - 事件总线: eventBus用于组件间通信
 * - 状态管理: indexCardSettingStore用于管理索引卡设置
 * - API接口: getDataIndexList获取数据指标列表
 * - 条件处理: getCondition处理查询条件
 * - 工具库: lodash用于数据深拷贝和操作
 */
import * as echarts from 'echarts';
import {ComponentInternalInstance, ref, computed, onMounted, onUnmounted, watch, nextTick} from "vue";
import { useRoute } from 'vue-router';
import eventBus from "@/utils/eventBus"
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {getDataIndexList} from "@/api/dataIndex";
import getCondition from "@/views/indexCard/components/charts/conditionIns";
import _ from "lodash";

/**
 * @description 获取当前组件实例
 * @returns {ComponentInternalInstance} Vue组件内部实例，包含proxy等属性
 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // proxy: any - Vue 组件实例代理对象

/**
 * @description 状态管理store实例
 * @type {indexCardSettingStore} 用于管理索引卡设置的状态
 */
const store = indexCardSettingStore();

/**
 * @description 组件事件定义
 * @emits deleteComp 删除组件事件，传递组件索引
 */
const emits = defineEmits(['deleteComp']);

/**
 * @description 组件属性定义
 * @property {Object} cardInfo - 卡片信息对象，包含图表配置和数据
 * @property {Array} condition - 查询条件数组，用于数据筛选
 * @property {Object} indexCardInfo - 索引卡信息，包含位置和标识
 * @property {String} target - 目标类型，指定组件使用场景
 * @property {Boolean} isPhone - 是否为手机端显示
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

/**
 * @description 计算属性定义区域
 * 动态计算组件所需的各种配置参数和数据
 */

/**
 * @description 组件标题计算属性
 * @returns {String} 组件的显示标题
 */
const title = computed(() => props.cardInfo.title);//组件名称

/**
 * @description 数据集ID计算属性
 * @returns {String|undefined} 当前组件使用的数据集ID
 */
const dataSetId=computed(() => props.cardInfo.info.dataSetId);//数据集id

/**
 * @description 维度ID计算属性
 * @returns {String|undefined} 当前组件使用的维度ID
 */
const dataDimId=computed(() => props.cardInfo.info.dimId);//维度id

/**
 * @description 维度名称计算属性
 * @returns {String|undefined} 当前组件使用的维度名称
 */
const dataDimName=computed(() => props.cardInfo.info.dimName);//维度名称

/**
 * @description 是否倾斜计算属性
 * @returns {Boolean} 是否启用X轴标签倾斜显示
 */
const isRotate=computed(() => props.cardInfo.info.isRotate);//是否倾斜

/**
 * @description X轴文本数量计算属性
 * @returns {number} X轴倾斜时最多显示的字符串长度
 */
const xAixsTextNum=computed(() => props.cardInfo.info.xAixsTextNum);//倾斜最多显示的字符串

/**
 * @description 是否显示数据标签计算属性
 * @returns {Boolean} 是否在图表上显示数据数值标签
 */
const isTags=computed(() =>props.cardInfo.info.isTags);//是否 props.cardInfo.info显示数据标签

/**
 * @description Vue路由实例
 * 用于获取当前路由信息，判断组件使用场景
 */
const route = useRoute()

/**
 * @description 是否为索引设置页面计算属性
 * @returns {Boolean} 当前页面是否为索引卡设置页面
 */
const isIndexSetting = computed(() => route.name === 'indexCardSetting');

/**
 * @description 响应式数据定义区域
 * 存储组件状态、错误信息、图表配置等数据
 */

/**
 * @description 图表宽度响应式数据
 * @type {Ref<number|null>} 存储图表容器的宽度值
 */
const echartsWidth=ref(null)

/**
 * @description 图表高度响应式数据
 * @type {Ref<number|null>} 存储图表容器的高度值
 */
const echartsHeight=ref(null)

/**
 * @description 最小X轴宽度响应式数据
 * @type {Ref<number|null>} 横轴文字宽度超出省略号的最小宽度
 */
const minxAxisWidth=ref(null)//横轴文字宽度超出省略号

/**
 * @description 数据错误状态标识
 * @type {Ref<boolean>} 标记是否存在数据加载错误（如数据集被删除）
 */
const isDataError=ref(false);//判断数据集是否删除等返回异常状态

/**
 * @description 数据错误文本信息
 * @type {Ref<string>} 存储具体的错误信息内容
 */
const isDataErrorText=ref('');//判断数据集是否删除等返回异常信息

/**
 * @description Y轴索引列表信息计算属性
 * @returns {Array} Y坐标轴数量配置列表
 */
const yAxisIndexListInfo=computed(() => props.cardInfo.info.yAxisIndexList);//y坐标轴数量

/**
 * @description 选择的度量数据计算属性
 * @returns {Array} 当前组件选择的指标度量列表
 */
const dataKpi=computed(() => props.cardInfo.info.kpi);//选择的度量

/**
 * @description 所有指标列表数据
 * @type {Ref<Array>} 存储从API获取的所有指标数据
 */
const allIndexList=ref([]);

/**
 * @description 数据加载状态标识
 * @type {Ref<boolean>} 标记数据是否正在加载中
 */
const dataLoading=ref(false)

/**
 * @description DOM引用定义区域
 * 存储图表容器DOM元素和ECharts实例的引用
 */

/**
 * @description 图表容器DOM引用
 * @type {Ref<HTMLDivElement|null>} 图表挂载的DOM元素容器
 */
const barCardRef = ref<HTMLDivElement | null>(null);

/**
 * @description ECharts图表实例
 * @type {echarts.ECharts|null} ECharts图表实例对象
 */
let myChart: echarts.ECharts | null = null;

/**
 * @description 颜色调色板定义
 * @type {string[]} 图表系列颜色配置数组
 */
const colors= ['#5B8FF9','#5AD8A6','#5E7092','#F6BD15','#6F5EF9','#6CC8EC','#945FB9','#FF9844','#1D9493','#FF99C3'];

/**
 * @description 默认X轴数据配置
 * @type {Ref<string[]>} 图表默认的X轴类目数据
 */
const defalutXaxisData=ref(['A', 'B', 'C', 'D', 'E', 'F', 'G']);

/**
 * @description X轴数据配置
 * @type {Ref<Array>} 当前图表的X轴数据（响应式）
 */
const xAxisData=ref([]);

/**
 * @description 数据缩放配置定义
 * @type {Ref<Array>} ECharts数据缩放器配置选项
 */
const dataZoomList=ref([
  {
    type: "inside",
    show: true,
    // xAxisIndex: [0],
    start: 0, //默认为1
    end: 30, //默认为100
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

/**
 * @description 系列数据配置
 * @type {Ref<Array>} 当前图表的系列数据配置（响应式）
 */
const seriesData=ref([]);

/**
 * @description 默认系列数据配置
 * @type {Ref<Array>} 图表默认的系列配置数据
 */
const defaultSeriesData=ref(
  [
    {
      type:"bar",
      lineStyle: { opacity: 0 },  // 完全透明线条
      name:"数据1",
      symbolSize:8,
        label: {
        show:isTags,
        position: 'top',
        valueAnimation: true,
       color:'#6666'
      },
      data: [150, 230, 224, 218, 135, 147, 260],

    },
    {
      type:"bar",
      name:"数据2",
      symbolSize:8,
      label: {
        show:isTags,
        position: 'top',
        valueAnimation: true,
        color:'#666'
      },
      data: [50, 30, 24, 18, 35, 47, 60],
    },
    {
      type:"line",
      name:"数据3",
      symbolSize:8,
      label: {
        show:isTags,
        position: 'bottom',
        valueAnimation: true,
        color:'#666'
      },
      data: [50, 30, 24, 18, 35, 47, 60],
    }
  ]
)

/**
 * @description 默认Y轴配置
 * @type {Ref<Array>} 图表默认的Y轴配置选项
 */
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
      color:'#666'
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
/**
 * @description 当前组件信息计算属性
 * @returns {Object} 当前组件在store中的配置信息
 */
const currentItem = computed(() => {
  return store.getCurrentComp;
})

/**
 * @description ECharts图表配置选项
 * @type {Ref<Object>} ECharts图表的完整配置对象
 */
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
      axisTick: {
        alignWithLabel: true
      },
      axisLabel: {
        interval: 0,
        fontSize:13,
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

/**
 * @description ResizeObserver实例
 * @type {ResizeObserver|null} 用于监听DOM元素尺寸变化
 */
let resizeObserver: ResizeObserver | null = null;

/**
 * @description 偏移高度响应式数据
 * @type {Ref<number>} 图表高度偏移值
 */
let offsetHeight = ref(200);

/**
 * @description 事件处理函数区域
 * 包含组件交互和业务逻辑处理函数
 */

/**
 * @description 删除组件事件处理函数
 * 弹出确认对话框，执行组件删除操作
 * @param {number} i - 组件索引，用于标识要删除的组件
 */
const deleteComp = (i:number) => {
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    emits('deleteComp', i);
  });
};

/**
 * @description 更新组件数据函数
 * 根据查询条件获取并更新图表数据
 * @param {any} conditionItem - 查询条件项，用于数据筛选
 */
const updateComponentData=async (conditionItem: any)=>{ // conditionItem: any - 查询条件项，用于更新组件数据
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
    initChart(option.value)
  }
}

/**
 * @description 获取指标值函数
 * 调用API获取指标数据，处理响应和错误状态
 * @param {any} conditionItem - 查询条件项，用于数据筛选
 */
const getIndexVal=async (conditionItem: any)=>{ // conditionItem: any - 查询条件项，用于获取指标值
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  const params=[{
    configOrNot:isIndexSetting.value?"1":'0',
    conditionList:condition,
    datasetId:dataSetId.value,
  }]

  await getDataIndexList(params).then((res: any) => { // res: any - API响应结果，包含数据和状态信息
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


/**
 * @description 通用数据提取函数
 * 从JSON数组中提取指定键的值，支持去重选项
 * @param {any[]} arr - 数据数组，用于提取特定键值
 * @param {number} key - 要提取的键名
 * @param {boolean} unique - 是否去重，默认为true
 * @returns {Array|Set} 提取的值数组或集合
 */
const extractValues=(arr:any, key:number, unique = true)=> { // arr: any[] - 数据数组，用于提取特定键值
  if (!Array.isArray(arr) || !key) return [];

  return arr.reduce((acc, obj) => { // obj: any - 数组中的每个对象，用于提取键值
    const value = obj?.[key]; // 安全访问
    if (value !== undefined) {
      unique ? acc.add(value) : acc.push(value);
    }
    return acc;
  }, unique ? new Set() : []);
}

/**
 * @description 获取Y轴度量数据函数
 * 处理指标数据，构建图表的数据系列配置
 */
const getSeriesList=()=>{
  getYAxisIndexList();
  if(dataKpi.value.length>0){
    option.value.series=[];
    dataKpi.value.map((kpiItem:object,k:number)=>{ // kpiItem: object - 度量项，包含度量信息
      let obj={};
      obj=JSON.parse(JSON.stringify(extractValues(allIndexList.value, kpiItem.label, false)));

      if(kpiItem.type==='dot'){
        let dataItem = {name: kpiItem.label,type:'line',yAxisIndex: kpiItem.yAxisIndex,data: obj,barMaxWidth:48,lineStyle: { opacity: 0 },
          label: {
            show: isTags,
            position: 'right',
            color:'#a7abc3'
          }};
        !!kpiItem.color && (dataItem.itemStyle = {color: kpiItem.color});
        option.value.series.push(dataItem);
      }
      else{
        let dataItem = {name: kpiItem.label,type: kpiItem.type,yAxisIndex: kpiItem.yAxisIndex,data: obj,barMaxWidth:48,
          label: {
            show:isTags,
            position: kpiItem.type==='line'?'insideStartTop':'top',
            valueAnimation: true,
            color:'#a7abc3'
          }};
        !!kpiItem.color && (dataItem.itemStyle = {color: kpiItem.color});
        option.value.series.push(dataItem);
      }
    })
  }
}

/**
 * @description 获取X轴数据函数
 * 处理维度数据，更新图表的坐标轴配置和系列数据
 */
const getAxisData=()=>{
  xAxisData.value=[];
  xAxisData.value = JSON.stringify(extractValues(allIndexList.value, dataDimName.value, false)); // 保留重复
  option.value.xAxis[0].data=JSON.parse(xAxisData.value);
  option.value.dataZoom=option.value.xAxis[0].data.length>12?dataZoomList.value:[];
  option.value.grid.bottom=option.value.xAxis[0].data.length>12?50:20;
  option.value.dataZoom.end=xAxisData.value.length>10?28:100;
  getSeriesList()
  initChart(option.value)
}

/**
 * @description 计算倾斜后高度函数
 * 根据宽度和角度计算倾斜后的垂直高度
 * @param {number} width - 原始宽度值
 * @param {number} angle - 倾斜角度，默认为45度
 * @returns {number} 计算后的垂直高度值
 */
const calculateTiltHeight=(width, angle = 45)=> {
  // 角度转弧度
  const radian = (option.value.xAxis[0].axisLabel.rotate) * (Math.PI / 180);
  // 计算高度（宽度 × sin(弧度)）
  const height = width * Math.sin(radian);
  // 保留 4 位小数（避免浮点精度问题）
  return Number(height.toFixed(4));
}

/**
 * @description 获取横轴文字最长宽度函数
 * 测量X轴标签文本的最大宽度，用于自适应倾斜处理
 * @param {any} option - ECharts配置选项，用于获取最大类目宽度
 * @returns {number} 文本最大宽度值
 */
const getMaxCategoryWidth=(option:any)=> { // option: any - ECharts配置选项，用于获取最大类目宽度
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
 * @description 根据高度和倾斜角度计算宽度函数
 * 用于自适应处理X轴标签倾斜显示逻辑
 * @param {any} height - 垂直高度值
 * @param {any} angleDegrees - 倾斜角度值（度）
 * @returns {number} 计算后的水平宽度值
 * @throws {Error} 角度超出有效范围时抛出错误
 */
const  calculateWidth=(height, angleDegrees)=> { // height: any - 高度值；angleDegrees: any - 角度值，用于计算宽度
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

/**
 * @description 计算标签显示配置函数
 * 根据最小坐标轴宽度自动调整标签显示策略
 * @param {any} minxAxisWidth - 最小坐标轴宽度值
 * @returns {Object} 标签格式化配置对象
 */
const calculateLabelConfig = (minxAxisWidth) => { // minxAxisWidth: any - 最小坐标轴宽度，用于计算标签配置

  return {
    formatter: (value) => {
      // console.log('value---',value,value.length,minxAxisWidth/12)
      return value.length > minxAxisWidth/12
        ? `${value.slice(0, Math.floor( minxAxisWidth/12))}...`
        : value;
    }
  };
};

/**
 * @description 设置自动倾斜函数
 * 根据图表尺寸和文本宽度自动判断是否需要倾斜X轴标签
 * @param {any} options - ECharts配置选项，用于设置自动倾斜
 */
const setRoate=(options)=>{ // options: any - ECharts配置选项，用于设置自动倾斜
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

/**
 * @description 图表初始化函数
 * 初始化ECharts实例，设置图表配置，监听容器尺寸变化
 * @param {any} opts - ECharts配置选项，用于初始化图表
 */
const initChart=(opts:any)=>{ // opts: any - ECharts配置选项，用于初始化图表
  if (barCardRef.value) {
    if (!myChart) {
      myChart = echarts.init(barCardRef.value);
      chartInstance = myChart;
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

/**
 * @description 获取Y轴索引列表函数
 * 构建多Y轴配置，支持左右双Y轴显示
 * @param {any} item - Y轴索引项，包含Y轴配置信息
 * @param {number} key - 当前Y轴索引
 */
const getYAxisIndexList=()=>{
  option.value.yAxis=[];

  (yAxisIndexListInfo.value).forEach((item:any,key:number)=>{ // item: any - Y轴索引列表项，包含Y轴配置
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
          "fontSize": 13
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
  /**
   * @description 防抖函数
   * 延迟执行指定函数，避免频繁调用造成性能问题
   * @param {Function} func - 需要防抖执行的函数
   * @param {number} delay - 延迟时间（毫秒）
   * @returns {Function} 防抖处理后的函数
   */
  function debounce(func, delay) {
    let timerId;
    return function (...args) {
      clearTimeout(timerId);
      timerId = setTimeout(() => func.apply(this, args), delay);
    };
  }
  
  /**
   * @description 窗口尺寸更新方法
   * 更新图表容器尺寸并重新调整图表显示
   * @param {any} event - 窗口尺寸变化事件对象
   */
  const updateWindowSize=(event:any)=>{ // event: any - 窗口尺寸变化事件，用于更新图表尺寸
    if(myChart){
      echartsWidth.value=barCardRef.value.getBoundingClientRect().width;
      echartsHeight.value=barCardRef.value.getBoundingClientRect().height;
      myChart.resize();
      setRoate(option.value)
    }
  }
  
  /**
   * @description 防抖绑定方法
   * 将窗口尺寸更新函数绑定防抖处理，避免频繁触发
   */
  const debouncedUpdate=()=> {
    const handler = debounce(updateWindowSize, 100);
    window.addEventListener('resize', handler);
  }
  
  /**
   * @description 初始化组件状态函数
   * 设置组件初始化标志，准备接收数据查询请求
   */
  const isInit=()=>{ // isInit: any - 初始化标志，用于控制组件状态
    console.log('初始的',option.value);
    // isInit.value=true
  }
  
  /**
   * @description 查询报告视图状态函数
   * 检查当前是否处于报告查看模式
   * @returns {boolean} 是否处于报告查看模式的布尔值
   */
  const isViewReport=()=>{ // isViewReport: any - 是否在查看报告的状态
    return route.path.includes('/report');
  }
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
    const {conditionItem, indexCardInfo} = param as any; // param: any - 事件总线传递的参数，包含查询条件和索引卡信息
    if (indexCardInfo.i === props.indexCardInfo.i) {

      updateComponentData(conditionItem);
    }
  });
  //情况2:所有查询条件加载完 查询数据
  eventBus.on('initCondition', (param) => {
    if (isInit && (route.name==='reportEdit' || isViewReport)) {
      return;
    }
    const {indexCardInfo} = param as any; // param: any - 事件总线传递的参数，包含索引卡信息
    if (indexCardInfo.i === props.indexCardInfo.i) {

      updateComponentData(null);
      isInit = true;
    }
  });
  let oldValue: any = _.cloneDeep(props.cardInfo.info); // any - 旧的卡片信息，用于比较变化
  //监听数据变化
  watch(() => props.cardInfo.info, (newVal, oldVal) => { // newVal: any - 新的卡片信息；oldVal: any - 旧的卡片信息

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
.card-title{
  font-size: 16px;
  color: #666;
}
.card-title{
  text-align: center;
}
</style>











