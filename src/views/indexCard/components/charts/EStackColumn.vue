<template>
  <!-- 组件模板部分 -->
  <div>
    <!-- 卡片头部区域 -->
    <div class="card-header">
      <!-- 卡片标题，显示组件的标题信息 -->
      <div class="card-title">{{title}}</div>
    </div>
    <!-- 图表容器区域，使用 ref 引用和响应式高度 -->
    <div ref="barCardRef"  class="echart-card"  :style="{width: '100%', height: `${offsetHeight||200}px`}"></div>
  </div>
</template>
<script setup lang="ts">
/**
 * @description 依赖模块导入区域
 * 导入所需的依赖模块和类型定义
 */
import * as echarts from 'echarts'; // 导入 ECharts 图表库
import {ComponentInternalInstance, ref, computed, onMounted, watch} from "vue"; // 导入 Vue 3 核心 API

/**
 * @description 组件实例区域
 * 获取当前组件实例，用于访问组件的上下文信息
 * @type {ComponentInternalInstance|null} proxy - Vue 组件实例代理
 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

/**
 * @description 事件定义区域
 * 定义组件向父组件发送的自定义事件
 * @emits deleteComp - 删除组件事件
 */
const emits = defineEmits(['deleteComp']);

/**
 * @description 颜色配置区域
 * 定义图表使用的颜色调色板
 * @type {Array<string>} colors - 图表颜色数组
 */
const colors= ['#5B8FF9','#5AD8A6','#5E7092','#F6BD15','#6F5EF9','#6CC8EC','#945FB9','#FF9844','#1D9493','#FF99C3'];

/**
 * @description Props 属性定义区域
 * 定义组件接收的外部属性参数
 * @property {Object} cardInfo - 卡片信息对象，包含卡片配置
 * @property {Object} indexCardInfo - 索引卡片信息对象，包含卡片尺寸等信息
 */
const props = defineProps({
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  },
  indexCardInfo:  {
    type: Object,
    default: () => {
      return {}
    }
  }
})

/**
 * @description 计算属性定义区域
 * 基于 props 计算出的响应式属性
 */

/**
 * @description 标题计算属性
 * 从 cardInfo 中提取标题信息
 * @returns {string} 组件标题
 * @type {ComputedRef<string>} title - 组件标题的响应式引用
 */
const title = computed(() => props.cardInfo.title);

/**
 * @description DOM 引用定义区域
 * 用于引用模板中的 DOM 元素
 */

/**
 * @description 图表容器引用
 * 引用模板中的图表容器 div 元素
 * @type {Ref<HTMLDivElement | null>} barCardRef - 图表容器的响应式引用
 */
const barCardRef = ref<HTMLDivElement | null>(null);

/**
 * @description ECharts 实例
 * 存储 ECharts 图表实例对象
 * @type {echarts.ECharts | null} myChart - ECharts 图表实例
 */
let myChart: echarts.ECharts | null = null;

/**
 * @description Y轴配置区域
 * 定义 Y 轴的样式和格式化配置
 * @type {Ref<Object>} yAxisConfig - Y 轴配置的响应式引用
 */
const yAxisConfig=ref(
  {
    axisLabel: { // Y轴标签配置
      interval: 0, // 标签间隔
      rotate: 0, // 标签旋转角度
      textStyle: { // 文字样式
        color: '#a7abc3', // 文字颜色
        fontSize: '12', // 字体大小
        fontFamily:'PingFang SC', // 字体家族
        fontWeight:'normal', // 字体粗细
      },
      /**
       * @description Y轴标签格式化函数
       * 对 Y 轴标签值进行格式化，数值较大时添加 'k' 后缀
       * @param {any} value - Y轴标签的原始值
       * @param {number} index - 标签索引
       * @returns {string} 格式化后的标签文本
       */
      formatter: (value:any,index:number)=>{
        let newValue;
        if (value >=1000) {
          newValue = value/1000+'k'; // 大于等于1000时除以1000并添加'k'后缀
        }else if(value <1000){
          newValue = value; // 小于1000时保持原值
        }
        return newValue
      }
    },
    axisTick: 'none', // Y轴刻度线设置，'none' 表示不显示刻度线
    axisLine: { // Y轴轴线配置
      lineStyle: {
        color: '#e3e6eb' // 轴线颜色
      }
    },
    splitLine: { // Y轴分割线配置
      show: true, // 显示分割线
      lineStyle: {
        color: '#e3e6eb', // 分割线颜色
        type:'dashed', // 分割线样式为虚线
      }
    }
  }
)

/**
 * @description 获取空数据配置函数
 * 生成默认的空数据配置，用于初始化图表或显示空数据状态
 * @returns {Object} 包含 xAxis、yAxis 和 series 的默认配置对象
 */
const  getEmptyData=()=>{
  return {
    series:[ // 图表系列数据配置
      {
        type:"bar", // 图表类型为柱状图
        stack: '总量', // 堆叠分组名称
        barWidth: 15, // 柱状图宽度
        name:"", // 系列名称
        label:{ // 数据标签配置
          show:true, // 显示数据标签
          position:"right", // 标签位置在柱子右侧
          distance:"", // 标签距离
          formater:"",  // 格式化函数
          color:"", // 标签颜色
        },
        data:  [320, 302, 301, 334, 390, 330, 320], // 系列数据
      },
      {
        type:"bar", // 图表类型为柱状图
        stack: '总量', // 堆叠分组名称
        barWidth: 15, // 柱状图宽度
        name:"", // 系列名称
        label:{ // 数据标签配置
          show:true, // 显示数据标签
          position:"right", // 标签位置在柱子右侧
          distance:"", // 标签距离
          formater:"",  // 格式化函数
          color:"" // 标签颜色
        },
        data: [220, 182, 191, 234, 290, 330, 310], // 系列数据
      },
      {
        type:"bar", // 图表类型为柱状图
        stack: '总量', // 堆叠分组名称
        barWidth: 15, // 柱状图宽度
        itemStyle: { // 图形样式
          borderRadius: [15, 15, 0, 0] // 柱子圆角，[上左,上右,下右,下左]
        },
        name:"", // 系列名称
        label:{ // 数据标签配置
          show:true, // 显示数据标签
          position:"right", // 标签位置在柱子右侧
          distance:"", // 标签距离
          formater:"",  // 格式化函数
          color:"", // 标签颜色
        },
        data:  [120, 132, 101, 134, 90, 230, 210], // 系列数据
      }
    ],
    xAxis:{      // X轴设置
      type:"category", // X轴类型为类目轴
      name:"", // X轴名称
      min:null, // X轴最小值
      max:null, // X轴最大值
      // data:[] // 可是对象{value:""}，可是字符串
      data: ['A', 'B', 'C', 'D', 'E', 'F', 'G'], // X轴数据
      axisLabel: { // X轴标签配置
        interval: 0, // 标签间隔
        rotate: 0, // 标签旋转角度
        textStyle: { // 文字样式
          color: '#a7abc3', // 文字颜色
          fontSize: '12', // 字体大小
          fontFamily:'PingFang SC', // 字体家族
          fontWeight:'normal' // 字体粗细
        },
      },
      axisTick: 'none', // X轴刻度线设置
      axisLine: { // X轴轴线配置
        lineStyle: {
          color: '#e3e6eb' // 轴线颜色
        }
      }
    },
    yAxis:[      // Y轴设置
      {
        type:"value", // Y轴类型为数值轴
        name:"单位", // Y轴名称
        field:"", // Y轴字段
        min:null, // Y轴最小值
        max:null, // Y轴最大值
        nameTextStyle:{color:'#666'}, // Y轴名称文字样式
        data:[], // Y轴数据
        axisLabel: yAxisConfig.value.axisLabel, // Y轴标签配置
        axisTick:  yAxisConfig.value.axisTick, // Y轴刻度线设置
        axisLine: yAxisConfig.value.axisLine, // Y轴轴线配置
        splitLine: yAxisConfig.value.splitLine // Y轴分割线设置
      }
    ]
  }
}

/**
 * @description ECharts图表配置选项区域
 * 定义图表的全局配置选项，包括颜色、网格、图例、提示框等
 */

/**
 * @description ECharts配置对象
 * 存储 ECharts 图表的完整配置
 * @type {Object} option - ECharts 图表配置对象
 */
let option = {
  title: {   // 标题设置
    text:"堆叠柱图", // 图表标题文本
    show:false , // 是否显示标题
    textStyle:{ // 标题文字样式
      color:"#333", // 文字颜色
      fontStyle:"normal", // 字体样式
      fontWeight:"normal", // 字体粗细
      fontFamily:"sans-serif", // 字体家族
      fontSize:18 // 字体大小
    }
  },
  color:colors, // 使用预定义的颜色调色板
  grid:{ // 网格配置
    top:40, // 网格距离容器顶部的距离
    left:20, // 网格距离容器左侧的距离
    right:20, // 网格距离容器右侧的距离
    bottom:20, // 网格距离容器底部的距离
    containLabel: true, // 网格是否包含坐标轴的刻度标签
  },
  legend:{    // 图形图例设置
    show:true, // 是否显示图例
    width: "70%", // 图例的宽度
    left: "center", // 图例的水平位置
    offset:[10,5], // 图例的偏移量
    textStyle: { // 图例文字样式
      color: "#646c9a", // 文字颜色
      fontSize: 12 // 字体大小
    },
    icon: "circle", // 图例图标形状
    itemWidth: 9, // 图例图标的宽度
    itemHeight: 9, // 图例图标的高度
    padding: [4, 22], // 图例的内边距
    itemGap: 20, // 图例项之间的间距
  },

  tooltip:{   // 鼠标悬浮提示框
    show:true, // 是否显示提示框
    trigger: 'item', // 提示框触发类型
    formatter: "{a} <br/>{b} : {c}", // 提示框内容格式化函数
    backgroundColor:'#fff', // 提示框背景色
    borderWidth:1, // 提示框边框宽度
    borderRadius:0, // 提示框边框圆角
    borderColor:'#ebebeb', // 提示框边框颜色
    padding:7, // 提示框内边距
    textStyle:{ // 提示框文字样式
      color:'#646c9a', // 文字颜色
      fontSize:12, // 字体大小
    },
    axisPointer: { // 坐标轴指示器配置
      type: 'none',  // 指示器类型，'none' 表示不显示指示器
      label: { // 指示器标签配置
        backgroundColor: '#333' // 标签背景色
      }
    }
  },

  xAxis: getEmptyData().xAxis, // X轴配置，使用 getEmptyData 函数返回的默认配置
  yAxis: getEmptyData().yAxis, // Y轴配置，使用 getEmptyData 函数返回的默认配置
  toolbox:{ // 工具箱配置
    right:"16", // 工具箱距离容器右侧的距离
  },
  series:getEmptyData().series // 图表系列数据，使用 getEmptyData 函数返回的默认配置
}

/**
 * @description 尺寸监听和响应式数据区域
 * 定义用于监听DOM元素尺寸变化的观察器和响应式数据
 */

/**
 * @description ResizeObserver实例
 * 用于监听图表容器尺寸变化的观察器
 * @type {ResizeObserver|null} resizeObserver - 监听DOM元素尺寸变化的API
 */
let resizeObserver: ResizeObserver | null = null;

/**
 * @description 偏移高度响应式数据
 * @type {Ref<number>} offsetHeight - 图表高度调整偏移值（像素）
 */
let offsetHeight = ref(200);

/**
 * @description 事件处理函数区域
 * 定义组件内部的事件处理函数
 */

/**
 * @description 删除组件事件处理函数
 * 处理用户确认删除组件的操作
 * @param {number} i - 组件在父组件数组中的索引位置
 */
const deleteComp = (i:number) => {
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    emits('deleteComp', i);
  });

};

/**
 * @description 尺寸监听配置区域
 * 监听组件属性变化，触发图表重新初始化
 */

/**
 * @description 监听组件宽度变化
 * 当卡片宽度改变时，自动重新初始化图表
 */
watch(() => props.cardInfo.w, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    if (barCardRef.value) {
      myChart = echarts.init(barCardRef.value);
      myChart.setOption(option);
      /**
       * @description 初始化 ResizeObserver
       * 监听图表容器尺寸变化，自动调整图表大小
       */
      resizeObserver = new ResizeObserver(() => {
        if (myChart) {
          offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-40;
          myChart.resize();
        }
      });

      /**
       * @description 开始监听图表容器尺寸变化
       * 观察DOM元素的尺寸变化，实时调整图表显示
       */
      resizeObserver.observe(barCardRef.value);
    }
  }
}, {deep: true})

/**
 * @description 监听组件高度变化
 * 当卡片高度改变时，自动重新初始化图表
 */
watch(() => props.cardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    if (barCardRef.value) {
      myChart = echarts.init(barCardRef.value);
      myChart.setOption(option);
      /**
       * @description 初始化 ResizeObserver
       * 监听图表容器尺寸变化，自动调整图表大小
       */
      resizeObserver = new ResizeObserver(() => {
        if (myChart) {
          offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-40;
          myChart.resize();
        }
      });

      /**
       * @description 开始监听图表容器尺寸变化
       * 观察DOM元素的尺寸变化，实时调整图表显示
       */
      resizeObserver.observe(barCardRef.value);
    }
  }
}, {deep: true})

/**
 * @description 监听索引卡高度变化
 * 当索引卡高度改变时，自动重新初始化图表
 */
watch(() => props.indexCardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    if (barCardRef.value) {
      myChart = echarts.init(barCardRef.value);
      myChart.setOption(option);
      /**
       * @description 初始化 ResizeObserver
       * 监听图表容器尺寸变化，自动调整图表大小
       */
      resizeObserver = new ResizeObserver(() => {
        if (myChart) {
          offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-40;
          myChart.resize();
        }
      });

      /**
       * @description 开始监听图表容器尺寸变化
       * 观察DOM元素的尺寸变化，实时调整图表显示
       */
      resizeObserver.observe(barCardRef.value);
    }
  }
}, {deep: true})

/**
 * @description 组件生命周期钩子区域
 * 组件挂载和卸载时的初始化和清理操作
 */

/**
 * @description 组件挂载时执行
 * 初始化图表，注册事件监听器，设置响应式监听
 */
onMounted(() => {
  if (barCardRef.value) {
    myChart = echarts.init(barCardRef.value);
    myChart.setOption(option);
    /**
     * @description 初始化 ResizeObserver
     * 监听图表容器尺寸变化，自动调整图表大小
     */
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-40;
        myChart.resize();
      }
    });

    /**
     * @description 开始监听图表容器尺寸变化
     * 观察DOM元素的尺寸变化，实时调整图表显示
     */
    resizeObserver.observe(barCardRef.value);
  }
})
</script>

<style scoped lang="scss">
.card-header{
  display: flex;
  justify-content: space-between;
  padding: 10px;
}

#main {
  width: 100%;
  height: 100%;
}
.echart-card{

}
</style>



