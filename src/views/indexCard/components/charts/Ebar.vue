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
 * - echarts: ECharts图表库，用于渲染横向柱状图
 * - Vue核心功能: ref(响应式引用)、computed(计算属性)、onMounted/onUnmounted(生命周期)、watch(数据监听)
 * - Vue路由: useRoute用于获取当前路由信息
 * - 事件总线: eventBus用于组件间通信
 * - 状态管理: indexCardSettingStore用于管理索引卡设置
 * - API接口: getDataIndexList获取数据指标列表
 * - 条件处理: getCondition处理查询条件
 * - 工具库: lodash用于数据深拷贝和操作
 * - 统计API: addHomepageStatistics用于记录用户操作统计
 */
import * as echarts from 'echarts';
import {ComponentInternalInstance, ref, computed, onMounted, onUnmounted, watch, nextTick} from "vue";
import { useRoute } from 'vue-router';
import eventBus from "@/utils/eventBus"
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {getDataIndexList} from "@/api/dataIndex";
import getCondition from "@/views/indexCard/components/charts/conditionIns";
import _ from "lodash";
import {addHomepageStatistics} from "@/api/marketManage/marketManage";

/**
 * @description 获取当前组件实例
 * @returns {ComponentInternalInstance} Vue组件内部实例，包含proxy等属性
 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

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
 * @description 维度单位计算属性
 * @returns {String|undefined} 当前组件使用的维度单位
 */
const unit=computed(() => props.cardInfo.info.unit);//维度名称

/**
 * @description 是否显示数据标签计算属性
 * @returns {Boolean} 是否在图表上显示数据数值标签
 */
const isTags=computed(() => props.cardInfo.info.isTags);//是否显示数据标签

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
 * @description DOM引用定义
 * 用于获取图表容器的DOM元素
 */

/**
 * @description 图表容器DOM引用
 * @type {Ref<HTMLDivElement|null>} 横向柱状图的容器DOM元素
 */
const barCardRef = ref<HTMLDivElement | null>(null);

/**
 * @description ECharts图表实例
 * @type {echarts.ECharts|null} ECharts图表对象，用于图表渲染和控制
 */
let myChart: echarts.ECharts | null = null;

/**
 * @description 颜色调色板定义
 * 预设的图表颜色序列，用于数据系列着色
 * @type {string[]} 包含10种预定义颜色
 */
const colors= ['#5B8FF9','#5AD8A6','#5E7092','#F6BD15','#6F5EF9','#6CC8EC','#945FB9','#FF9844','#1D9493','#FF99C3'];

/**
 * @description 默认X轴数据配置
 * 在无数据时的占位数据
 * @type {Ref<Array>} 默认的X轴类别数据
 */
const defalutXaxisData=ref([]);

/**
 * @description X轴数据配置
 * 实际使用的X轴数据，从API获取或使用默认值
 * @type {Ref<Array>} 动态更新的X轴数据
 */
const xAxisData=ref([]);

/**
 * @description 数据缩放配置定义
 * 用于处理大量数据的缩放显示
 * @type {Ref<Array>} 包含内置缩放和底部滑块两种缩放方式
 */
const dataZoomList=ref([
  {
    type: "inside",
    show: true,
    start: 0, //默认为1
    end: 30, //默认为100
    zoomLock:true,
    filterMode:"false",
    brushSelect:false,
  },
  {
    left:'20px',
    right:'30px',
    show: true,
    height:18,
    handleSize: 12, //滑动条的 左右2个滑动条的大小
    filterMode:"none",
    handleStyle:{
    },
    dataBackground:{
      lineStyle: {
      },
      areaStyle:{
        opacity: 1 ,
      }
    },
    moveHandleStyle:{
      color: '#2db1bd',
      opacity: 0,
    },
    selectedDataBackground:{
      lineStyle:{
      },
      areaStyle: {
      }
    },
    showDetail: false, //即拖拽时候是否显示详细数值信息 默认true
    realtime: true, //是否实时更新
    brushSelect:false,
  },
]);

/**
 * @description 系列数据配置
 * 存储图表的数据系列
 * @type {Ref<Array>} 动态更新的图表数据系列
 */
const seriesData=ref([]);

/**
 * @description 默认系列数据配置
 * 无数据时的示例数据，包含两个柱状图系列
 * @type {Ref<Array>} 包含两个默认柱状图系列的配置
 */
const defaultSeriesData=ref(
  [
    {
      type:"bar",
      lineStyle: { opacity: 0 },  // 完全透明线条
      name:"数据1",
      symbolSize:8,
       label: {
       show: isTags,
       position: 'right',
       valueAnimation: true,
       color:'#666',
       fontSize:13,
      },
      itemStyle: {
        borderRadius: [0, 20, 20, 0]
      },
      data: [150, 230, 224, 218, 135, 147, 260],
    },
    {
      type:"bar",
      name:"数据2",
      symbolSize:8,
      label: {
        show: isTags,
        position: 'right',
        valueAnimation: true,
        color:'#666',
        fontSize:13,
      },
      itemStyle: {
        borderRadius: [0, 20, 20, 0]
      },
      data: [50, 30, 24, 18, 35, 47, 60],
    }
  ]
)

/**
 * @description 默认Y轴配置
 * 横向柱状图的Y轴（类别轴）默认配置
 * @type {Ref<Array>} 包含Y轴样式、单位、标签等配置
 */
const defalutYAxis=ref([
  {
    type: 'category',
    name: '单位',
    position: 'left',
    alignTicks: true,
    axisLine: {
      show: true,
      lineStyle: {
        color: "#9db0cd"
      }
    },
    axisLabel: {
      formatter: '{value}',
      fontSize:13,
      color:'#666',
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: '#e3e6eb',
        type:'dashed',
      }
    },
    data:['A', 'B', 'C', 'D', 'E', 'F', 'G']
  }
])

/**
 * @description 当前组件信息计算属性
 * 从store中获取当前选中的组件信息
 * @returns {Object} 当前组件的配置信息
 */
const currentItem = computed(() => {
  return store.getCurrentComp;
})

/**
 * @description ECharts图表配置选项
 * 横向柱状图的完整配置对象，包含颜色、提示框、网格、图例、坐标轴、数据缩放、数据系列等
 * @type {Ref<Object>} ECharts配置对象
 */
const option =ref( {
  color: colors,
  tooltip: {
    trigger: 'axis',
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
      type: 'value',
      axisTick: {
        alignWithLabel: true
      },
      axisLabel: {
        interval: 0,
        fontSize: '13',
        textStyle: {
          color: '#666',
          fontSize: '13',
          fontFamily:'PingFang SC',
          fontWeight:'normal'
        },
      },
      axisLine: {
        lineStyle: {
          color: '#e3e6eb'
        }
      },
      data:!!dataSetId.value?xAxisData.value:defalutXaxisData.value,
    }
  ],
  yAxis: [
    {
      type: 'category',
      name: '万',
      position: 'left',
      alignTicks: true,
      axisLine: {
        show: true,
        lineStyle: {
          color: "#9db0cd"
        }
      },
      axisLabel: {
        formatter: '{value}',
        fontSize:13,
        color:'#666',
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#e3e6eb',
          type:'dashed',
        }
      },
      data:null
    }
  ],
  dataZoom: [],
  series: seriesData.value
});

/**
 * @description ResizeObserver实例
 * 用于监听图表容器尺寸变化，自动调整图表大小
 * @type {ResizeObserver|null} 尺寸变化观察器
 */
let resizeObserver: ResizeObserver | null = null;

/**
 * @description 偏移高度响应式数据
 * 存储图表相对于容器的高度偏移值
 * @type {Ref<number>} 高度偏移值，用于响应式布局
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
const updateComponentData=async (conditionItem: any)=>{ // any - 查询条件项

  dataLoading.value=true;

  if(!!dataSetId.value){
    getIndexVal(conditionItem)
  }
  else{
    dataLoading.value=false;
    option.value.yAxis=defalutYAxis.value;
    option.value.xAxis[0].data=defalutXaxisData.value;
    option.value.series=defaultSeriesData.value;
    // console.log("默认的柱图内容", JSON.stringify(option.value));
    initChart(option.value)
  }

}

/**
 * @description 获取指标值函数
 * 调用API获取指标数据，处理响应和错误状态
 * @param {any} conditionItem - 查询条件项，用于数据筛选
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
 * 从JSON数组中提取指定键的值，支持去重或保留重复
 * @param {any[]} arr - 数据数组，用于提取特定键值
 * @param {number} key - 键名，用于指定要提取的字段
 * @param {boolean} unique - 是否去重，默认为true
 * @returns {Array|Set} 提取的值数组或Set集合
 */
const extractValues=(arr:any, key:number, unique = true)=> { // any - 数据数组
  if (!Array.isArray(arr) || !key) return [];

  return arr.reduce((acc, obj) => {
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
  console.log('dataKpi---',dataKpi)
  //getYAxisIndexList();
  if(dataKpi.value.length>0){
    option.value.series=[];
    dataKpi.value.map((kpiItem:object,k:number)=>{
      let obj={};
      obj=JSON.parse(JSON.stringify(extractValues(allIndexList.value, kpiItem.label, false)));
      let dataItem = {name: kpiItem.label,type: 'bar',data: obj,itemStyle: {borderRadius: [0, 20, 20, 0]},barMaxWidth:48,
        label: {
          show: isTags,
          position: 'right',
          valueAnimation: true,
          color:'#666',
          fontSize:13
        }};
      !!kpiItem.color && (dataItem.itemStyle = {color: kpiItem.color});
      option.value.series.push(dataItem);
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
  option.value.yAxis[0].data=JSON.parse(xAxisData.value);
  option.value.yAxis[0].name=unit;
  option.value.dataZoom=option.value.xAxis[0].data.length>12?dataZoomList.value:[];
  option.value.grid.bottom=option.value.xAxis[0].data.length>12?50:20;
  option.value.dataZoom.end=xAxisData.value.length>10?28:100;


  getSeriesList()
  initChart(option.value)

  // console.log('option.value-sssssssssssssssssssssss--', JSON.stringify(option.value));

}

/**
 * @description 图表初始化函数
 * 初始化ECharts实例，设置图表配置，监听容器尺寸变化
 * @param {any} opts - ECharts配置选项，用于初始化图表
 */
const initChart=(opts:any)=>{ // any - ECharts配置项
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

/**
 * @description 尺寸变化监听器
 * 监听卡片宽高变化，重新初始化图表
 */

// 监听卡片宽度变化
watch(() => props.cardInfo.w, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    initChart(option.value)
  }
}, {deep: true})

// 监听卡片高度变化
watch(() => props.cardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    initChart(option.value)
  }
}, {deep: true})

// 监听索引卡高度变化
watch(() => props.indexCardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    initChart(option.value)
  }
}, {deep: true})

/**
 * @description 防抖函数
 * 用于优化窗口尺寸变化的处理性能，避免频繁触发
 * @param {Function} fn - 需要防抖的函数
 * @param {number} delay - 延迟时间，默认为100毫秒
 * @returns {Function} 防抖处理后的函数
 */
const debounce = (fn, delay = 100) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

/**
 * @description 定义尺寸更新方法
 * 用于响应窗口尺寸变化，重新调整图表大小
 */
const updateWindowSize = () => {
  initChart(option.value)
};

/**
 * @description 绑定防抖后的更新方法
 * 防止窗口尺寸变化时频繁触发图表更新
 */
const debouncedUpdate = debounce(updateWindowSize);

/**
 * @description 初始化状态标识和页面状态
 * 用于控制组件初始化逻辑和判断当前页面类型
 */
let isInit = false;
const isViewReport = route.path.includes('viewReport');
/**
 * @description 组件挂载生命周期
 * 在组件挂载时执行初始化逻辑，设置事件监听和数据加载
 */
onMounted(() => {
  // 添加窗口尺寸变化监听器：使用防抖优化性能
  window.addEventListener('resize', debouncedUpdate);
  
  // 在索引设置页面直接加载数据：如果是设置页面，则立即获取数据
  if (isIndexSetting.value) {
    updateComponentData(null);
  }
  
  // ========== 事件总线监听：查询条件变更 ==========
  // 情况1：变更查询条件后查询数据：响应用户修改查询条件的事件
  eventBus.on('doQuery', (param) => {
    // 报告中只缩略图不执行：缩略图模式下不执行查询
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    const {conditionItem, indexCardInfo} = param as any; // param: any - 事件总线参数，包含查询条件和索引卡信息
    // 检查是否是当前组件的查询条件：确保只处理本组件的数据
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件变更====doQuery1010', conditionItem,indexCardInfo,props.indexCardInfo);
      // 更新组件数据：使用新的查询条件重新获取数据
      updateComponentData(conditionItem);
      // 记录操作日志：统计用户操作行为
      addHomepageStatistics({busiType:'2',opType:'3',busiId:indexCardInfo.id})
    }
  });
  
  // ========== 事件总线监听：条件初始化 ==========
  // 情况2：所有查询条件加载完查询数据：响应条件初始化完成事件
  eventBus.on('initCondition', (param) => {
    // 避免重复初始化：在编辑模式和查看模式下不重复执行
    if (isInit && (route.name==='reportEdit' || isViewReport)) {
      return;
    }
    const {indexCardInfo} = param as any; // param: any - 事件总线参数，包含索引卡信息
    // 检查是否是当前组件的条件：确保只处理本组件的条件
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件初始化完成',props.indexCardInfo.i);
      // 更新组件数据：使用初始化后的条件加载数据
      updateComponentData(null);
      // 标记已初始化：避免重复执行
      isInit = true;
    }
  });
  
  // ========== 数据变化监听 ==========
  // 保存初始值：用于比较数据变化，避免不必要的更新
  let oldValue: any = _.cloneDeep(props.cardInfo.info); // any - 旧的卡片信息，用于比较变化
  
  // 监听数据变化：当卡片信息发生变化时重新加载数据
  watch(() => props.cardInfo.info, (newVal, oldVal) => {
    console.info('监听到数据变化了吗---', newVal);
    // 检查数据是否真正发生变化：避免不必要的API调用
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      // 更新组件数据：使用新数据重新获取图表数据
      updateComponentData(null);
      // 更新旧值：保存当前数据作为比较基准
      oldValue = _.cloneDeep(newVal);
    }
  }, {deep: true});

  // 添加窗口尺寸变化监听器：用于响应式图表调整
  window.addEventListener('resize', ()=>initChart(option.value));

})

/**
 * @description 组件卸载生命周期
 * 在组件卸载时清理资源和事件监听器
 */
onUnmounted(()=> {
  // 移除窗口尺寸变化监听器：避免内存泄漏
  window.removeEventListener('resize', ()=>initChart(option.value));
  // 清理ResizeObserver：停止监听容器尺寸变化
  resizeObserver?.disconnect();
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







