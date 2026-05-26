<template>
  <div class="card-chart-container" v-loading="dataLoading">
    <div class="card-header">
      <div class="card-title">{{ title }}</div>
      <slot></slot>
      <slot name="delete"></slot>
    </div>
    <div class="errorTip" v-if="isDataError" :style="{width: '100%', height: '90%'}">{{isDataErrorText}}</div>
    <div ref="barCardRef" class="echart-card" :style="{width: '100%', height: !isPhone ? `${offsetHeight||200}px`:'200px'}"></div>
  </div>
</template>
<script setup lang="ts">
// ========== 导入依赖模块 ==========
// ECharts图表库：用于创建和配置柱状图
import * as echarts from 'echarts';
// Vue 3核心API：响应式、生命周期、计算属性等
import {ComponentInternalInstance, ref, computed, onMounted, onUnmounted, watch, nextTick} from "vue";
// Vue路由：用于获取当前路由信息
import { useRoute } from 'vue-router';
// Lodash工具库：用于深度克隆等操作
import _ from "lodash";
// 事件总线：用于组件间通信
import eventBus from "@/utils/eventBus"
// 状态管理：索引卡设置store
import indexCardSettingStore from "@/store/modules/indexCardSetting";
// API接口：获取数据索引列表
import {getDataIndexList} from "@/api/dataIndex";
// 条件处理：获取查询条件的工具函数
import getCondition from "@/views/indexCard/components/charts/conditionIns";

// ========== 获取当前组件实例 ==========
// 获取当前Vue组件实例的代理对象，用于调用全局方法（如模态框）
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // proxy: any - Vue 组件实例代理对象

// 初始化状态管理store
const store = indexCardSettingStore();

// 定义组件可触发的事件
const emits = defineEmits(['deleteComp']);

// HTTP客户端：用于取消API请求
import axios from 'axios';
// 统计API：记录用户操作日志
import {addHomepageStatistics} from "@/api/marketManage/marketManage";
// ========== Props属性定义 ==========
// 组件接收的外部参数，用于配置柱状图的各种属性
const props = defineProps({
  // 卡片信息：包含图表配置、数据源、标题等核心信息
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  },
  // 查询条件：用于筛选数据的条件数组
  condition:{
    type: Array,
    default: () => [],
  },
  // 索引卡信息：包含布局位置、尺寸等布局相关信息
  indexCardInfo:{
    type: Object,
    default: () => {
    }
  },
  // 目标标识：用于标识组件的使用场景（如缩略图模式）
  target:{
    type: String,
    required: false,
  },
  // 父级布局：父容器的布局信息
  parentLayout:{
    type: Object,
    default: () => {
    }
  },
  // 是否为手机端：用于响应式适配
  isPhone:{
    type: Boolean,
    default: false
  }
})

// ========== 响应式数据 ==========
// 图表尺寸相关数据：用于存储图表容器的宽度和高度
const echartsWidth=ref(null) // 图表宽度：存储图表容器的宽度值
const echartsHeight=ref(null) // 图表高度：存储图表容器的高度值

// ========== 错误状态数据 ==========
// 错误状态标识：用于标识数据获取是否出现异常（如数据集被删除）
const isDataError=ref(false);//判断数据集是否删除等返回异常状态
// 错误状态文本：存储具体的错误信息内容
const isDataErrorText=ref('');//判断数据集是否删除等返回异常信息

// ========== 路由和页面状态 ==========
// Vue路由实例：用于获取当前路由信息，判断是否在设置页面
const route = useRoute()
// 是否为索引设置页面：基于当前路由名称判断，用于控制不同模式下的行为
const isIndexSetting = computed(() => route.name === 'indexCardSetting');

// ========== 数据源配置 ==========
// 数据集ID：从卡片信息中提取数据集标识，用于API调用
const dataSetId=computed(() => props.cardInfo.info.dataSetId);//数据集id
// 维度ID：从卡片信息中提取维度标识，用于数据分组
const dataDimId=computed(() => props.cardInfo.info.dimId);//维度id
// 维度名称：从卡片信息中提取维度名称，用于数据提取
const dataDimName=computed(() => props.cardInfo.info.dimName);//维度名称
// 是否倾斜：从卡片信息中提取是否需要倾斜显示X轴标签
const isRotate=computed(() => props.cardInfo.info.isRotate);//是否倾斜
// X轴文本数量：从卡片信息中提取倾斜时最多显示的字符数
const xAixsTextNum=computed(() => props.cardInfo.info.xAixsTextNum);//倾斜最多显示的字符串
// 是否显示标签：从卡片信息中提取是否显示数据标签
const isTags=computed(() => props.cardInfo.info.isTags);//是否显示数据标签

// ========== Y轴配置 ==========
// Y轴索引列表信息：从卡片信息中提取Y轴配置，包含多个Y轴的设置
const yAxisIndexListInfo=computed(() => props.cardInfo.info.yAxisIndexList);//y坐标轴数量

// ========== 度量配置 ==========
// 数据KPI：从卡片信息中提取选择的度量，用于数据聚合和展示
const dataKpi=computed(() => props.cardInfo.info.kpi);//选择的度量

// ========== 数据存储 ==========
// 所有索引列表：存储从API获取的完整数据列表
const allIndexList=ref([]);

// ========== 加载状态 ==========
// 数据加载状态：用于控制加载动画的显示和隐藏
const dataLoading=ref(false)

// ========== DOM引用 ==========
// 图表容器引用：指向图表的DOM元素，用于ECharts初始化
const barCardRef = ref<HTMLDivElement | null>(null);
// 图表实例：存储ECharts图表实例，用于后续操作和销毁
let myChart: echarts.ECharts | null = null;

// ========== 颜色调色板 ==========
// 图表颜色配置：为柱状图提供多种颜色选择，确保数据系列有良好的视觉区分度
const colors= ['#5B8FF9','#5AD8A6','#5E7092','#F6BD15','#6F5EF9','#6CC8EC','#945FB9','#FF9844','#1D9493','#FF99C3'];


// ========== 默认空数据配置 ==========
// 默认X轴数据：在没有真实数据时显示的示例数据，用于图表预览
const defalutXaxisData=ref(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
// X轴数据：存储从真实数据中提取的X轴分类数据
const xAxisData=ref([]);

// ========== 倾斜状态配置 ==========
// 是否倾斜：用于控制X轴标签是否倾斜显示，解决文字过长的问题
const isRoate=ref(false)//是否x坐标轴文字过多倾斜

// ========== 数据缩放配置 ==========
// 数据缩放列表：配置图表的缩放功能，支持鼠标滚轮和拖拽缩放
const dataZoomList=ref([
  {
    type: "inside", // 内置缩放：鼠标滚轮在图表区域内缩放
    show: true,
    // xAxisIndex: [0], // 关联的X轴索引
    start: 0, // 默认为1：缩放起始位置（百分比）
    end: 30, // 默认为100：缩放结束位置（百分比）
    zoomLock:true, // 锁定缩放：禁止通过拖拽改变缩放范围
    filterMode:"false", // 过滤模式：不过滤数据
    brushSelect:false, // 禁止框选：禁用数据框选功能
  },
  {
    // start: 0,//默认为0：底部滑块起始位置
    // end: 100,//默认为100：底部滑块结束位置
    left:'20px', // 左侧距离：滑块距离容器左侧的距离
    right:'30px', // 右侧距离：滑块距离容器右侧的距离
    show: true,
    height:18, // 滑块高度：底部缩放滑块的高度
    // xAxisIndex: [0], // 关联的X轴索引
    handleSize: 12, // 滑动条的 左右2个滑动条的大小
    filterMode:"none", // 过滤模式：不进行数据过滤
    handleStyle:{
      // 滑块样式配置
    },
    dataBackground:{
      // 数据背景线样式配置
      lineStyle: {
        //color: "#61b3d2",
      },
      areaStyle:{
        opacity: 1 , // 区域透明度
        //color: "#f8ebe9",
      }
    },
    moveHandleStyle:{
      color: '#2db1bd', // 移动手柄颜色
      opacity: 0, // 移动手柄透明度
    },
    selectedDataBackground:{
      // 已选择数据背景样式
      lineStyle:{
        //color: "#31b4b4",
      },
      areaStyle: {
        //color:'rgba(135,215,229,0.3)',
      }
    },
    showDetail: false, // 即拖拽时候是否显示详细数值信息 默认true
    realtime: true, // 是否实时更新：拖拽时实时更新图表
    brushSelect:false, // 禁止框选：禁用数据框选功能
  },
]);

// ========== 系列数据配置 ==========
// 实际数据系列：存储从API获取的真实数据系列
const seriesData=ref([]);

// ========== 默认系列数据配置 ==========
// 默认系列数据：在没有真实数据时显示的示例数据系列
const defaultSeriesData=ref(
  [
    {
      type:"bar", // 图表类型：柱状图
      lineStyle: { opacity: 0 },  // 完全透明线条：隐藏柱状图的边框线
      name:"数据1", // 数据系列名称
      symbolSize:8, // 符号大小：数据点的显示大小
      label: {
        show: isTags, // 是否显示标签：基于isTags配置
        position: 'top', // 标签位置：显示在柱子顶部
        valueAnimation: true, // 数值动画：数值变化时显示动画效果
        color:'#666', // 标签颜色：灰色文字
      },
      data: [150, 230, 224, 218, 135, 147, 260], // 示例数据：默认显示的柱状图数据
    },
    {
      type:"bar",
      name:"数据2",
      symbolSize:8,
      label: {
        show: isTags,
        position: 'top',
        valueAnimation: true,
        color:'#666' // 标签颜色：灰色文字
      },
      data: [50, 30, 24, 18, 35, 47, 60], // 示例数据：第二组柱状图数据
    }
  ]
)

// ========== Y轴默认配置 ==========
// 默认Y轴配置：在没有真实数据时显示的示例Y轴配置，支持左右双Y轴
const defalutYAxis=ref([
  {
    type: 'value', // Y轴类型：数值轴
    name: '万', // Y轴名称：显示在Y轴顶部的单位标识
    position: 'left', // Y轴位置：显示在左侧
    nameTextStyle: {
      padding: [0,10,0,10] // 名称文字内边距：上下左右内边距
    },
    alignTicks: true, // 对齐刻度：多Y轴时对齐刻度线
    axisLine: {
      show: true, // 显示Y轴线
      lineStyle: {
        color: colors[0] // Y轴线颜色：使用调色板第一个颜色
      }
    },
    axisLabel: {
      formatter: '{value}', // 标签格式化：显示原始数值
      fontSize:13, // 标签字体大小
    },
    splitLine: {
      show: true, // 显示分割线
      lineStyle: {
        color: '#e3e6eb', // 分割线颜色：浅灰色
        type:'dashed', // 分割线样式：虚线
      }
    },
  },
  {
    type: 'value',
    name: '元', // 第二Y轴名称：元
    position: 'right', // 第二Y轴位置：显示在右侧
    nameTextStyle: {
      padding: [0,10,0,10]
    },
    alignTicks: true,
    axisLine: {
      show: true,
      lineStyle: {
        color: colors[1] // 第二Y轴线颜色：使用调色板第二个颜色
      }
    },
    axisLabel: {
      formatter: '{value}',
      fontSize:13,
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: '#e3e6eb',
        type:'dashed',
      }
    },
    target:{
      type: String,
      required: true,
    }
  }
])

// ========== 当前组件项 ==========
// 当前组件信息：从store中获取当前正在操作的组件信息
const currentItem = computed(() => {
  return store.getCurrentComp;
})

// ========== ECharts配置选项 ==========
// 初始化ECharts配置选项：定义柱状图的完整配置，包括颜色、提示框、图例、坐标轴等
const option =ref( {
  // ========== 颜色配置 ==========
  // 图表颜色：使用预定义的颜色调色板，确保数据系列有良好的视觉区分度
  color: colors,

  // ========== 提示框配置 ==========
  // 提示框设置：当鼠标悬停时显示详细数据信息
  tooltip: {
    trigger: 'axis', // 触发类型：坐标轴触发，在X轴分类上显示提示框
    zIndex: 9999, // 层级：确保提示框显示在最上层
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
      type: 'cross' // 坐标轴指示器：十字准星指示器
    }
  },

  // ========== 网格配置 ==========
  // 绘图网格：定义图表在画布中的位置和大小
  grid:{
    top:40, // 上边距：距离画布顶部的距离
    left:20, // 左边距：距离画布左侧的距离
    right:30, // 右边距：距离画布右侧的距离
    bottom:20, // 下边距：距离画布底部的距离
    containLabel: true, // 包含标签：自动调整边距以包含所有标签
  },

  // ========== 图例配置 ==========
  // 图例设置：显示数据系列的名称和颜色
  legend: {
    show:true, // 是否显示图例
    width: "70%", // 图例宽度：占容器宽度的70%
    // left: "center", // 图例位置：居中显示（被注释掉）
    textStyle: {
      color: "#646c9a", // 文字颜色：蓝灰色
      fontSize: 13 // 文字大小：13像素
    },
    icon: "circle", // 图例图标：圆形
    itemWidth: 9, // 图例项宽度：9像素
    itemHeight: 9, // 图例项高度：9像素
    padding: [4, 12], // 图例内边距：上下4像素，左右12像素
    itemGap: 20, // 图例项间距：20像素
  },

  // ========== X轴配置 ==========
  // X轴设置：定义类目轴的配置
  xAxis: [
    {
      type: 'category', // 轴类型：类目轴
      axisTick: {
        alignWithLabel: true // 刻度对齐标签：确保刻度与标签对齐
      },
      axisLabel: {
        interval: 0, // 标签间隔：显示所有标签
        fontSize:13, // 字体大小：13像素
        textStyle: {
          color: '#666', // 文字颜色：灰色
          fontSize: '13', // 字体大小：13像素
          fontFamily:'PingFang SC', // 字体家族：苹方
          fontWeight:'normal' // 字体粗细：正常
        },
        formatter: (value:string)=> { // 标签格式化：截断过长的文本
          // 如果文本长度超过限制，则截断并添加省略号
          return value.length>xAixsTextNum.value?value.slice(0,xAixsTextNum.value)+'...':value;
        }
      },
      axisLine: {
        lineStyle: {
          color: '#e3e6eb' // 轴线颜色：浅灰色
        }
      },
      // 根据是否有数据集ID决定使用真实数据还是默认数据
      data:!!dataSetId.value?xAxisData.value:defalutXaxisData.value,
    }
  ],

  // ========== Y轴配置 ==========
  // Y轴设置：在初始化时为null，后续会动态设置
  yAxis:null,

  // ========== 数据缩放配置 ==========
  // 数据缩放：控制图表的缩放功能，初始为空数组
  dataZoom: [],

  // ========== 数据系列配置 ==========
  // 数据系列：存储柱状图的数据系列
  series: seriesData.value
});

// ========== 响应式观察器配置 ==========
// ResizeObserver实例：用于监听图表容器尺寸变化，实现图表的自适应调整
let resizeObserver: ResizeObserver | null = null;

// ========== 偏移高度 ==========
// 偏移高度：用于动态调整图表的高度，适应容器变化
let offsetHeight = ref(200);

// ========== X轴最小宽度 ==========
// 横轴文字宽度超出省略号：存储X轴标签的最小显示宽度阈值
const minxAxisWidth=ref(null)//横轴文字宽度超出省略号

// ========== 事件定义 ==========
// 组件可触发的事件：用于与父组件通信

// ========== 事件处理函数 ==========

// 删除组件函数：弹出确认对话框，确认后触发删除事件
const deleteComp = (i:number) => { // i: number - 组件在父组件数组中的索引位置
  // 使用代理对象显示确认对话框，询问用户是否确认删除
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    // 用户确认后触发删除事件，通知父组件删除此组件
    emits('deleteComp', i);
  });
};

// ========== 组件数据更新函数 ==========
// 更新组件数据：根据查询条件更新图表数据，处理加载状态和数据显示
const updateComponentData=async (conditionItem: any)=>{ // conditionItem: any - 查询条件项，用于更新组件数据
  // 设置加载状态：显示加载动画
  dataLoading.value=true;
  
  // 设置X轴标签旋转角度：基于isRotate配置设置45度或0度
  option.value.xAxis[0].axisLabel.rotate=isRotate.value?45:0;
  
  // 判断是否有有效的数据集ID
  if(!!dataSetId.value){
    // 有数据集ID：调用API获取真实数据
    getIndexVal(conditionItem)
  }
  else{
    // 无数据集ID：显示默认数据状态
    dataLoading.value=false; // 关闭加载状态
    option.value.yAxis=defalutYAxis.value; // 设置默认Y轴配置
    option.value.xAxis[0].data=defalutXaxisData.value; // 设置默认X轴数据
    option.value.series=defaultSeriesData.value; // 设置默认系列数据
    initChart(option.value) // 使用默认配置初始化图表
  }
}

// ========== API请求管理 ==========
// 取消请求数组：用于管理多个API请求，支持取消之前的请求
let axiosSourceArr = [];

// ========== 数据获取函数 ==========
// 获取指标值：根据数据集ID和查询条件获取图表数据
const getIndexVal= (conditionItem: any)=>{ // conditionItem: any - 查询条件项，用于获取指标值
  // 构建查询条件：使用getCondition工具函数处理条件
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  
  // 构建API请求参数
  const params=[{
    configOrNot:isIndexSetting.value?"1":"0", // 是否为配置模式
    conditionList:condition, // 查询条件列表
    datasetId:dataSetId.value, // 数据集ID
  }]
  
  // 取消之前的请求：避免重复请求造成数据混乱
  axiosSourceArr.forEach(item => {
    item.cancel();
  });
  axiosSourceArr = [];
  
  // 创建新的取消令牌
  const source = axios.CancelToken.source();

  // 异步调用API获取数据
  getDataIndexList(params,source).then((res: any) => { // res: any - API响应结果，包含数据和状态信息
    if(res.code == 200) {
      const {success,dataList}=res.data[0];
      if(success==='0'){
        // 数据获取失败：设置错误状态
        isDataError.value=true;
        isDataErrorText.value=dataList[0]['数据']
      }
      else{
        // 数据获取成功：处理数据
        allIndexList.value = res.data[0]?.dataList || []; // 存储完整数据列表
        getAxisData() // 处理轴数据
      }
    }
  }).catch((err) => {
    // 请求错误处理
    if (axios.isCancel(err)) {
      console.error('请求被取消:', err.message);
    } else {
      console.error('请求失败:', err);
    }
  }).finally(() => {
    // 无论成功或失败都要关闭加载状态
    dataLoading.value=false;
  })
  
  // 将当前请求源添加到管理数组中
  axiosSourceArr.push(source);
}


// ========== 通用数据提取函数 ==========
// 通用提取json特定键值函数（支持去重）：从数据数组中提取指定键的值，支持去重或保留重复
const extractValues=(arr:any, key:number, unique = true)=> { // arr: any[] - 数据数组，用于提取特定键值；key: number - 要提取的键名；unique: boolean - 是否去重，true为去重，false为保留重复
  // 输入验证：确保输入是有效的数组且key存在
  if (!Array.isArray(arr) || !key) return [];

  // 使用reduce函数遍历数组并提取值
  return arr.reduce((acc, obj) => { // obj: any - 数组中的每个对象，用于提取键值
    // 安全访问对象属性：避免访问undefined属性时报错
    const value = obj?.[key]; 
    // 检查值是否有效：只有当值不是undefined时才处理
    if (value !== undefined) {
      // 根据unique参数决定去重逻辑
      unique ? acc.add(value) : acc.push(value); // unique为true时使用Set去重，false时使用数组保留重复
    }
    // 返回累积器：继续处理下一个元素
    return acc;
  }, unique ? new Set() : []); // 初始化累积器：Set用于去重，数组用于保留重复
}

// ========== 数据系列处理函数 ==========
// 获取Y轴度量的值：处理数据KPI，构建图表的数据系列
const getSeriesList=()=>{
  // 获取Y轴索引列表：构建Y轴配置
  getYAxisIndexList();
  
  // 记录日志：输出当前KPI配置（用于调试）
  console.log('dataKpi.value---',dataKpi.value)
  
  // 检查是否有KPI数据：确保有数据时才处理
  if(dataKpi.value.length>0){
    // 清空现有数据系列
    option.value.series=[];
    
    // 遍历每个KPI项，构建对应的数据系列
    dataKpi.value.map((kpiItem:object,k:number)=>{ // kpiItem: object - 度量项，包含度量信息；k: number - 当前项的索引
      // 初始化数据对象
      let obj={};
      
      // 提取数据：使用extractValues函数获取当前KPI的数据，不去重（保留所有数据点）
      obj=JSON.parse(JSON.stringify(extractValues(allIndexList.value, kpiItem.label, false)));
      
      // 构建数据系列项：包含名称、类型、Y轴索引、数据等配置
      let dataItem = {
        name: kpiItem.label, // 数据系列名称：使用KPI标签作为系列名称
        type: 'bar', // 图表类型：柱状图
        yAxisIndex: kpiItem.yAxisIndex, // 关联的Y轴索引：支持多Y轴
        data: obj, // 数据：提取的数值数组
        barMaxWidth:48, // 柱状图最大宽度：限制柱子的最大显示宽度
        label: {
          show: isTags, // 是否显示标签：基于isTags配置
          position: 'top', // 标签位置：显示在柱子顶部
          valueAnimation: true, // 数值动画：数值变化时显示动画效果
          color:'#a7abc3', // 标签颜色：浅灰色文字
          fontSize:13, // 标签字体大小：13像素
        }
      };
      
      // 如果KPI项指定了颜色，则应用自定义颜色
      !!kpiItem.color && (dataItem.itemStyle = {color: kpiItem.color});
      
      // 将构建好的数据系列项添加到配置中
      option.value.series.push(dataItem);
    })
    
    // 自动设置倾斜：根据数据长度决定是否需要倾斜X轴标签（此功能被注释掉）
    //setRoate(option.value)
  }
}

// ========== X轴数据处理函数 ==========
// 获取X轴数据：提取数据列表中的X轴标签值并处理图表配置
const getAxisData=()=>{
  // 清空X轴数据数组：重置X轴数据存储
  xAxisData.value=[];
  
  // 提取X轴标签数据：使用extractValues函数提取X轴标签，不去重（保留所有标签）
  xAxisData.value = JSON.stringify(extractValues(allIndexList.value, dataDimName.value, false)); // 保留重复
  
  // 设置X轴数据：将提取的数据转换为JSON格式并重新解析，设置到图表配置中
  option.value.xAxis[0].data=JSON.parse(xAxisData.value);
  
  // 配置数据缩放：根据X轴数据长度决定是否启用缩放功能
  option.value.dataZoom=option.value.xAxis[0].data.length>12?dataZoomList.value:[]; // 数据超过12个时启用缩放
  
  // 调整图表底部边距：根据X轴数据长度动态调整底部空间
  option.value.grid.bottom=option.value.xAxis[0].data.length>12?50:20; // 数据超过12个时增加底部边距
  
  // 设置缩放结束位置：根据数据长度调整缩放范围
  option.value.dataZoom.end=xAxisData.value.length>10?28:100; // 数据超过10个时缩放到28%

  // let isRoateFlag=(option.value.xAxis[0].data).some(element => !!element?element.length > 10:null)//文字是否需要倾斜

  // 处理数据系列：构建图表的数据系列配置
  getSeriesList()
  
  // 初始化图表：使用更新后的配置重新渲染图表
  initChart(option.value)

  // console.log('option.value-sssssssssssssssssssssss--', JSON.stringify(option.value));

}

// ========== 倾斜高度计算函数 ==========
// 计算倾斜后的高度：根据X轴标签倾斜角度计算所需的高度空间
const calculateTiltHeight=(width, angle = 45)=> { // width: number - X轴标签的宽度；angle: number - 倾斜角度（度）
  // 将倾斜角度转换为弧度：ECharts使用弧度进行三角函数计算
  const radian = (option.value.xAxis[0].axisLabel.rotate) * (Math.PI / 180);
  
  // 计算倾斜后的高度增量：使用正弦函数计算高度（宽度 × sin(弧度)）
  const height = width * Math.sin(radian);
  
  // 保留 4 位小数：避免浮点数精度问题，确保高度计算的准确性
  return Number(height.toFixed(4));
}

//获取横轴文字最长宽度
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
 * 根据高度和倾斜角度计算宽度（假设角度为斜边与水平方向的夹角）
 * @param {number} height - 垂直高度（单位：任意长度单位）
 * @param {number} angleDegrees - 倾斜角度（单位：度，范围：0 < angleDegrees < 90）
 * @returns {number} 水平宽度（单位与输入高度一致）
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

// 计算标签显示配置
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

// ========== X轴自动倾斜配置函数 ==========
// 设置X轴自动倾斜并根据宽高截取字符串：根据容器大小和内容长度智能调整X轴标签显示
const setRoate=(options)=>{ // options: any - ECharts配置选项，用于设置自动倾斜
  // 获取图表容器尺寸：测量当前图表容器的宽度和高度
  echartsWidth.value=barCardRef.value.getBoundingClientRect().width;
  echartsHeight.value=barCardRef.value.getBoundingClientRect().height;
  
  // 计算图表相关参数：数据数量、单个柱状图宽度等
  const dataLen=option.value.xAxis[0].data.length; // X轴数据长度
  const barWidth=(echartsWidth.value)/dataLen; // 单个柱状图平均宽度
  const maxWidth = getMaxCategoryWidth(option.value); // X轴标签最大宽度

  // 计算最小标签宽度：根据图表高度和45度倾斜角度计算所需的最小宽度
  minxAxisWidth.value=calculateWidth((echartsHeight.value)/4, 45);

  // 判断是否需要倾斜显示：根据单个柱宽度和最大标签宽度决定倾斜角度
  if(barWidth<maxWidth){ // 如果柱宽度小于标签最大宽度，需要倾斜显示
    option.value.xAxis[0].axisLabel.rotate=45 // 45度倾斜显示
  }
  else{ // 如果空间足够，保持水平显示
    option.value.xAxis[0].axisLabel.rotate=0 // 0度（水平显示）
  }

  // 获取标签格式化函数：根据最小宽度配置标签截断规则
  const { formatter} = calculateLabelConfig(minxAxisWidth.value);
  
  // 应用标签配置：如果启用倾斜，则设置截断和省略号
  if(option.value.xAxis[0].axisLabel.rotate===45){ // 当启用45度倾斜时
    options.xAxis[0].axisLabel.formatter=formatter; // 设置标签格式化函数
    options.xAxis[0].axisLabel.overflow='truncate'; // 启用文本溢出截断
    options.xAxis[0].axisLabel.ellipsis='...'; // 设置省略号样式
    myChart?.setOption(options, true); // 应用配置到图表实例
  }
  else { // 水平显示时清除截断配置
    options.xAxis[0].axisLabel.formatter=null; // 清除自定义格式化函数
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
// ========== 图表初始化函数 ==========
// 初始化ECharts图表：创建图表实例并配置响应式监听
const initChart=(opts:any)=>{ // opts: any - ECharts配置选项，用于初始化图表
  // 检查图表容器是否存在：确保DOM元素已渲染
  if (barCardRef.value) {
    // 初始化图表实例：如果图表实例不存在，则创建新的ECharts实例
    if (!myChart) {
      myChart = echarts.init(barCardRef.value); // 初始化ECharts实例
      chartInstance = myChart; // 保存图表实例引用
      //setRoate(opts) // 设置自动倾斜（注释掉）
    }
    
    // 清空图表内容：清除之前的数据和配置，准备重新渲染
    myChart.clear();
    
    // 等待DOM更新后设置选项：确保在下一个tick时DOM已更新
    nextTick(()=>{
      myChart?.setOption(opts, true); // 应用新的图表配置，notMerge=true表示完全替换
      //setRoate(opts) // 设置自动倾斜（注释掉）
    })
    
    // 初始化 ResizeObserver：监听容器尺寸变化，实现图表自适应
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        // 计算偏移高度：获取父容器高度并减去60像素的偏移量
        offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-60;
        myChart.resize(); // 调整图表尺寸以适应容器变化
        //setRoate(opts) // 设置自动倾斜（注释掉）
      }
    });

    // 开始监听图表容器的大小变化：启用响应式监听
    resizeObserver.observe(barCardRef.value);
  }
}

// ========== Y轴配置构建函数 ==========
// 获取Y轴配置：构建多Y轴配置，支持左右双Y轴显示
const getYAxisIndexList=()=>{
  // 清空现有Y轴配置：重置Y轴数组，准备重新构建
  option.value.yAxis=[];
  
  // 遍历Y轴索引列表：为每个Y轴项构建配置
  (yAxisIndexListInfo.value).forEach((item:any,key:number)=>{ // item: any - Y轴索引列表项，包含Y轴配置；key: number - 当前项的索引
    // 构建Y轴配置对象：包含类型、名称、位置、样式等配置
    option.value.yAxis.push(
      {
        "type": 'value', // Y轴类型：数值轴
        "name": item.unit, // Y轴名称：显示在Y轴顶部的单位标识
        "position": item.value===0?'left':'right', // Y轴位置：主轴在左，次轴在右
        "nameTextStyle": {
          "padding": [0,10,0,10] // 名称文本样式：设置名称的内边距
        },
        "alignTicks": true, // 刻度对齐：确保双Y轴刻度对齐
        "axisLine": {
          "show": true, // 显示轴线：Y轴轴线可见
          "lineStyle": {
            "color": colors[item.value] // 轴线颜色：使用配置的颜色
          }
        },
        "axisLabel": {
          "formatter": '{value}', // 标签格式化：显示原始数值
          fontSize:13, // 标签字体大小：13像素
        },
        "splitLine": {
          "show": true, // 显示分隔线：Y轴网格线可见
          "lineStyle": {
            "color": '#e3e6eb', // 分隔线颜色：浅灰色
            "type":'dashed', // 分隔线类型：虚线
          }
        },
      }
    )
  })
}


// ========== 尺寸变化监听器 ==========
// 监听卡片宽度变化：当卡片宽度属性发生变化时，重新初始化图表以适应新的宽度
watch(() => props.cardInfo.w, (newVal, oldVal) => { // props.cardInfo.w: number - 卡片宽度属性；newVal: any - 新的宽度值；oldVal: any - 旧的宽度值
  // 只有在值真正改变时才重新初始化图表：避免不必要的重绘，提升性能
  if (newVal !== oldVal) {
    // 重新初始化图表：确保图表在新宽度下正确显示和布局
    initChart(option.value);
  }
}, {deep: true}); // deep: true - 深度监听对象属性变化

// 监听卡片高度变化：当卡片高度属性发生变化时，重新初始化图表以适应新的高度
watch(() => props.cardInfo.h, (newVal, oldVal) => { // props.cardInfo.h: number - 卡片高度属性；newVal: any - 新的高度值；oldVal: any - 旧的高度值
  // 只有在值真正改变时才重新初始化图表：避免不必要的重绘，提升性能
  if (newVal !== oldVal) {
    // 重新初始化图表：确保图表在新高度下正确显示和布局
    initChart(option.value);
  }
}, {deep: true}); // deep: true - 深度监听对象属性变化

// 监听索引卡高度变化：当索引卡高度属性发生变化时，重新初始化图表以适应新的高度
watch(() => props.indexCardInfo.h, (newVal, oldVal) => { // props.indexCardInfo.h: number - 索引卡高度属性；newVal: any - 新的高度值；oldVal: any - 旧的高度值
  // 只有在值真正改变时才重新初始化图表：避免不必要的重绘，提升性能
  if (newVal !== oldVal) {
    // 重新初始化图表：确保图表在新的索引卡高度下正确显示和布局
    initChart(option.value);
  }
}, {deep: true}); // deep: true - 深度监听对象属性变化

// ========== 防抖函数（性能优化） ==========
// 防抖函数：限制函数执行频率，优化性能，防止频繁调用
const debounce = (fn: any, delay = 100) => { // fn: any - 需要防抖的函数；delay: number - 延迟时间（毫秒）
  let timer; // 定时器标识符，用于清除定时器
  return (...args: any[]) => { // args: any[] - 函数参数数组
    // 清除之前的定时器：取消之前的延迟执行
    clearTimeout(timer);
    // 设置新的定时器：在指定延迟后执行函数
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

// ========== 窗口尺寸更新方法 ==========
// 定义尺寸更新方法（含防抖优化）：响应窗口尺寸变化，重新渲染图表
const updateWindowSize = () => {
  // 重新初始化图表以适应新的窗口尺寸：确保图表在窗口大小变化时正确显示
  initChart(option.value);
};

// ========== 绑定防抖后的更新方法 ==========
// 绑定防抖后的更新方法：将updateWindowSize函数包装成防抖版本
const debouncedUpdate = debounce(updateWindowSize);

// ========== 组件状态变量 ==========
// 初始化状态标识：标记组件是否已初始化完成
let isInit = false;
// 判断是否在报表查看页面：用于区别编辑模式和查看模式
const isViewReport = route.path.includes('viewReport');

// ========== 组件挂载生命周期 ==========
onMounted(() => {
  // 添加窗口尺寸变化监听器：使用防抖优化，避免频繁触发
  window.addEventListener('resize', debouncedUpdate);
  
  // 如果是索引设置页面，则立即加载数据：初始数据加载
  if (isIndexSetting.value) {
    updateComponentData(null); // 传入null表示使用默认查询条件
  }
  
  // ========== 事件总线监听：查询条件变更 ==========
  // 情况1：变更查询条件后查询数据：响应用户修改查询条件的事件
  eventBus.on('doQuery', (param) => {
    // 报告中只缩略图不执行：缩略图模式下不执行查询
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    const {conditionItem, indexCardInfo} = param as any; // param: any - 事件总线传递的参数，包含查询条件和索引卡信息
    // 检查是否是当前组件的查询条件：确保只处理本组件的数据
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件变更====doQuery6666', conditionItem,indexCardInfo,props.indexCardInfo);
      // 更新组件数据：使用新的查询条件重新获取数据
      updateComponentData(conditionItem);
      
      // 记录操作日志：统计用户操作行为
      addHomepageStatistics({busiType:'2',opType:'3',busiId:indexCardInfo.id});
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
  let oldValue: any = _.cloneDeep(props.cardInfo.info); // oldValue: any - 旧的卡片信息，用于比较变化
  
  // ========== 监听数据变化 ==========
  // 监听卡片信息变化：当卡片数据发生变化时重新加载数据
  watch(() => props.cardInfo.info, (newVal, oldVal) => { // newVal: any - 新的卡片信息；oldVal: any - 旧的卡片信息
    console.info('监听到数据变化了吗---', newVal);
    // 使用JSON.stringify比较对象内容：深度比较新旧数据是否不同
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      // 更新保存的旧值：保存当前值作为下次比较的基准
      oldValue = _.cloneDeep(newVal);
      // 重新更新组件数据：使用新的卡片信息重新获取数据
      updateComponentData(null);
    }
  }, {deep: true}); // deep: true - 深度监听，检测对象内部属性变化
  
  // 添加原始窗口尺寸监听器：用于紧急情况下的尺寸调整（未使用防抖）
  window.addEventListener('resize', ()=>initChart(option.value));
})

// ========== 组件卸载生命周期 ==========
onUnmounted(()=> {
  // 移除窗口尺寸监听器：清理资源，防止内存泄漏
  window.removeEventListener('resize', ()=>initChart(option.value));
  // 销毁图表实例：释放ECharts资源
  chartInstance?.dispose();
  // 移除防抖窗口监听器：清理防抖优化相关的监听器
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
