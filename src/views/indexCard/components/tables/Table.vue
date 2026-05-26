<template>
  <!-- 主容器：包含整个图表组件的布局 -->
  <div>
    <!-- 卡片头部区域：包含标题和删除按钮 -->
    <div class="card-header">
      <!-- 卡片标题：显示组件标题 -->
      <div class="card-title">{{title}}</div>
      <!-- 删除按钮：点击后弹出确认对话框 -->
      <span  @click="deleteComp(cardInfo.i)">删除</span>
    </div>
    
    <!-- ECharts图表容器：用于显示柱状图的DOM元素 -->
    <div 
      ref="barCardRef" 
      class="echart-card" 
      :style="{width: '100%', height: `${offsetHeight||200}px`}" 
    ></div>
  </div>
</template>
<script setup lang="ts">
/**
 * Table组件 - ECharts表格图表组件
 * 功能概述：
 * 1. 基于ECharts的柱状图展示组件
 * 2. 支持响应式设计和自动调整尺寸
 * 3. 提供删除确认功能和演示数据
 * 4. 支持图表配置和样式自定义
 * 5. 集成ResizeObserver监听容器大小变化
 */

// 导入ECharts图表库和相关API
import * as echarts from 'echarts'; // ECharts图表库，用于绘制各种图表
import {getEchartsData} from "@/api/system/home"; // 获取ECharts数据的API函数
import {ComponentInternalInstance, ref, computed, onMounted, getCurrentInstance} from "vue"; // Vue 3 Composition API相关模块

// 获取当前组件实例，用于访问组件内部属性和方法
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 组件事件定义 - 组件向外暴露的事件
const emits = defineEmits(['deleteComp']);

// Props定义 - 组件接收的外部参数
const props = defineProps({
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    },
    description: "卡片信息对象，包含配置和数据信息"
  },
  showCondition: {
    type: Boolean,
    default: false,
    description: "是否显示条件筛选"
  },
})

// 计算属性 - 从卡片信息中提取标题
const title = computed(() => props.cardInfo.title); // 卡片标题

// DOM元素引用 - 用于图表容器的DOM节点
const barCardRef = ref<HTMLDivElement | null>(null);

// ECharts图表实例
let myChart: echarts.ECharts | null = null;

// 图表颜色配置
const colors= ['#5691F5','#61DDA9','#EFB933']; // 图表系列颜色数组

// X轴配置对象 - 定义坐标轴样式和行为
const xAxisConfig=ref({
  axisLabel: {
    interval: 0, // 坐标轴标签显示间隔，0表示全部显示
      rotate: 0, // 坐标轴标签旋转角度
      textStyle: {
      color: '#a7abc3', // 文字颜色
        fontSize: '12', // 字体大小
        fontFamily:'PingFang SC', // 字体家族
        fontWeight:'normal' // 字体粗细
    },
    // 坐标轴标签格式化函数，用于数值格式化
    formatter: (value:any,index:number)=>{ 
      var newValue;
      // 数值大于等于1000时，显示为k单位
      if (value >=1000) {
        newValue = value/1000+'k';
      }else if(value <1000){ // 数值小于1000时，直接显示原值
        newValue = value;
      }
      return newValue
    }
  },
  axisTick: 'none', // 坐标轴刻度线设置
  axisLine: {
    lineStyle: {
      color: '#e3e6eb' // 坐标轴线颜色
    }
  },
  splitLine: {
    show: true, // 是否显示分割线
      lineStyle: {
      color: '#e3e6eb', // 分割线颜色
        type:'dashed', // 分割线样式为虚线
    }
  }
})

/**
 * 获取空数据配置函数
 * @description 返回默认的演示图表数据配置
 * @returns {Object} ECharts图表配置对象
 */
const getEmptyData=()=>{
  return {
    // 图表系列配置
    series:[
      {
        type:"bar", // 图表类型为柱状图
        barWidth: 10, // 柱状图宽度
        name:"", // 系列名称
        itemStyle: {
          borderRadius: [0, 20, 20, 0] // 柱状图圆角设置
        },
        label:{
          show:true, // 是否显示标签
          position:"right", // 标签位置
          distance:"", // 标签距离
          formater:"",  // 标签格式化函数
          color:"", // 标签颜色
        },
        // 演示数据：7个柱状图数据项
        data: [120, 200, 150, 80, 70, 110, 130],
      }
    ],
    // X轴配置
    xAxis:[{
      type:"value", // X轴类型为数值轴
      name:"单位", // X轴名称
      // nameLocation:"center", // X轴名称位置（已注释）
      nameTextStyle:{
        padding:[0,30,0,0], // 名称内边距
        color:'#666' // 名称颜色
      },
      axisLabel: xAxisConfig.value.axisLabel, // X轴标签配置
      axisTick: xAxisConfig.value.axisTick, // X轴刻度配置
      axisLine: xAxisConfig.value.axisLine, // X轴线配置
      splitLine: xAxisConfig.value.splitLine // X轴分割线配置
    }],
    // Y轴配置
    yAxis:{
      type:"category", // Y轴类型为类目轴
      data:['A', 'B', 'C', 'D', 'E', 'F', 'G'], // Y轴类目数据
      axisLabel: {
        interval: 0, // Y轴标签显示间隔
        rotate: 0, // Y轴标签旋转角度
        textStyle: {
          color: '#a7abc3', // Y轴标签文字颜色
          fontSize: '12', // Y轴标签字体大小
          fontFamily:'PingFang SC', // Y轴标签字体家族
          fontWeight:'normal' // Y轴标签字体粗细
        }
      },
      axisTick: 'none', // Y轴刻度线设置
      axisLine: {
        lineStyle: {
          color: '#e3e6eb' // Y轴线颜色
        }
      },
    }
  }
}

// 图表配置对象 - 包含图表的基本样式和行为配置
let option = {
  color: colors, // 图表颜色数组
  tooltip: {
    trigger: 'axis', // 提示框触发类型
    axisPointer: {
      type: 'cross' // 坐标轴指示器类型
    }
  },
  // 图表网格配置
  grid:{
    top:20, // 图表上边距
    left:20, // 图表左边距
    right:60, // 图表右边距
    bottom:20, // 图表下边距
    containLabel: true, // 是否包含坐标轴的标签
  },
  // 图例配置（已注释）
  // legend: {
  //   data: ['数据1',]
  // },
  xAxis: getEmptyData().xAxis, // X轴配置
  yAxis: getEmptyData().yAxis, // Y轴配置
  series: getEmptyData().series // 图表系列配置
};

// 响应式调整相关变量
let resizeObserver: ResizeObserver | null = null; // ResizeObserver实例，用于监听容器大小变化
let offsetHeight = ref(200); // 图表高度值

/**
 * 删除组件函数
 * @description 弹出确认对话框，确认后触发删除事件
 * @param {number} i - 组件索引
 */
const deleteComp = (i:number) => {
  // 显示确认对话框
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    // 确认后触发删除事件
    emits('deleteComp', i);
  });
};

/**
 * 组件挂载后的初始化逻辑
 * @description 初始化ECharts图表实例和响应式监听
 */
onMounted(() => {
  // 检查DOM元素是否存在
  if (barCardRef.value) {
    // 初始化ECharts图表实例
    myChart = echarts.init(barCardRef.value);
    // 设置图表配置
    myChart.setOption(option);
    
    // 初始化 ResizeObserver，用于监听容器大小变化
    resizeObserver = new ResizeObserver(() => {
      // 调整图表高度
      if (myChart) {
        // 计算新的高度值
        offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-40;
        // 重新调整图表尺寸
        myChart.resize();
      }
    });

    // 开始监听 barCardRef 的大小变化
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
</style>


