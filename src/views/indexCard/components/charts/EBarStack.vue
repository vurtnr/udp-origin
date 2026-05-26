<template>
  <div>
    <!-- 卡片头部 -->
    <div class="card-header">
      <!-- 卡片标题 -->
      <div class="card-title">{{title}}</div>
    </div>
    <!-- ECharts图表容器 -->
    <div 
      ref="barCardRef" 
      class="echart-card" 
      :style="{width: '100%', height: `${offsetHeight||200}px`}"
    ></div>
  </div>
</template>
<script setup lang="ts">
// ========== 导入依赖模块 ==========
/**
 * ECharts图表库
 * @description 用于创建各种图表的可视化库，支持柱状图、折线图、饼图等多种图表类型
 */
import * as echarts from 'echarts';

/**
 * Vue响应式API和类型定义
 * @description Vue 3的响应式系统API和TypeScript类型定义，用于实现数据响应式和组件实例管理
 */
import {ComponentInternalInstance, ref} from "vue";

// ========== 获取当前组件实例 ==========
/**
 * 获取当前组件实例
 * @description 通过getCurrentInstance获取Vue组件实例，用于访问组件内部的方法和属性
 * @returns {ComponentInternalInstance} Vue组件内部实例对象，包含proxy等属性
 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ========== 事件定义 ==========
/**
 * 组件事件定义
 * @description 定义组件向父组件发送的事件类型
 */
const emits = defineEmits(['deleteComp']);

// ========== Props属性定义 ==========
/**
 * 组件属性定义
 * @description 定义组件接收的所有外部参数，用于配置图表数据和显示行为
 */
const props = defineProps({
  /**
   * 卡片信息数据
   * @description 包含图表的标题、数据、配置等信息的对象
   */
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  },
  /**
   * 指标卡信息数据
   * @description 指标卡的布局信息和基础配置数据
   */
  indexCardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  }
});

// ========== 响应式数据 ==========
/**
 * 响应式数据定义
 * @description 使用Vue 3的ref和computed创建的响应式数据，用于追踪数据变化并自动更新视图
 */

// 标题计算属性
const title = computed(() => props.cardInfo.title);

// ECharts容器引用
const barCardRef = ref<HTMLDivElement | null>(null);

// ECharts图表实例
let myChart: echarts.ECharts | null = null;

// ========== X轴配置 ==========
/**
 * X轴配置选项
 * @description ECharts图表X轴的配置选项，包含标签样式、刻度线、轴线、分隔线等配置
 */
const xAxisConfig = ref({
  axisLabel: {
    // 标签间隔
    interval: 0,
    // 标签旋转角度
    rotate: 0,
    // 文本样式
    textStyle: {
      color: '#a7abc3',
      fontSize: '12',
      fontFamily:'PingFang SC',
      fontWeight:'normal'
    },
    // 标签格式化函数
    formatter: function(value,index){
      var newValue;
      if (value >=1000) {
        newValue = value/1000+'k';
      }else if(value <1000){
        newValue = value;
      }
      return newValue
    }
  },
  // 刻度线设置
  axisTick: 'none',
  // 轴线样式
  axisLine: {
    lineStyle: {
      color: '#e3e6eb'
    }
  },
  // 分隔线设置
  splitLine: {
    show: true,
    lineStyle: {
      color: '#e3e6eb',
      type:'dashed',
    }
  }
})

// ========== 获取空数据配置函数 ==========
/**
 * 获取空的图表数据配置
 * @description 返回ECharts图表的默认数据结构，用于初始化图表或重置图表时的默认配置
 */
const getEmptyData = () => {
  return {
    // 数据系列配置
    series: [
      {
        // 柱状图类型
        type: "bar",
        // 堆叠名称
        stack: '总量',
        // 柱状图宽度
        barWidth: 10,
        // 系列名称
        name:"",
        // 数据标签配置
        label:{
          // 是否显示标签
          show:true,
          // 标签位置
          position:"top",
          // 距离
          distance:"",
          // 格式化函数
          formater:"",  // 格式化
          // 标签颜色
          color:"",
        },
        // 数据数组
        data:  [320, 302, 301, 334, 390, 330, 320],
      },
      {
        type:"bar",
        stack: '总量',
        name:"",
        label:{
          show:true,
          position:"top",
          distance:"",
          formater:"",  // 格式化
          color:"",

        },
        data: [220, 182, 191, 234, 290, 330, 310],
      },
      {
        type:"bar",
        stack: '总量',
        barWidth: 10,
        name:"",
        label:{
          show:true,
          position:"top",
          distance:"",
          formater:"",  // 格式化
          color:"",

        },
        data:  [120, 132, 101, 134, 90, 230, 210],
      }
    ],
    // X轴配置
    xAxis: [{
      // 轴类型：数值轴
      type:"value",
      // 轴名称
      name:"单位",
      // 名称文本样式
      nameTextStyle:{
        padding:[0,30,0,0],
        color:'#666'
      },
      // 数据数组
      data: [],
      // 标签配置
      axisLabel: xAxisConfig.value.axisLabel,
      // 刻度线配置
      axisTick: xAxisConfig.value.axisTick,
      // 轴线配置
      axisLine: xAxisConfig.value.axisLine,
      // 分隔线配置
      splitLine: xAxisConfig.value.splitLine
    }],
    // Y轴配置
    yAxis:{
      // 轴类型：类目轴
      type:"category",
      // 类目数据
      data:['A', 'B', 'C', 'D', 'E', 'F', 'G'],
      // 轴名称
      name:"",
      // 标签配置
      axisLabel: {
        interval: 0,
        rotate: 0,
        textStyle: {
          color: '#a7abc3',
          fontSize: '12',
          fontFamily:'PingFang SC',
          fontWeight:'normal'
        }
      },
      // 刻度线配置
      axisTick: 'none',
      // 轴线配置
      axisLine: {
        lineStyle: {
          color: '#e3e6eb'
        }
      },
    },
  }
}

// ========== 初始化ECharts配置选项 ==========
/**
 * ECharts图表的完整配置选项
 * @description ECharts图表的完整配置对象，包含标题、图例、提示框、坐标轴、工具箱、网格、数据系列等所有配置
 */
let option = {
  // 标题配置
  title: {
    // 是否显示标题
    show:false,
  },
  // 颜色调色板
  colors: ['#5B8FF9','#5AD8A6','#5E7092','#F6BD15','#6F5EF9','#6CC8EC','#945FB9','#FF9844','#1D9493','#FF99C3'], // echarts 图线颜色
  
  // 图例配置
  legend:{    
    // 是否显示图例
    show:true,
    // 图例宽度
    width: "70%",
    // 图例位置：居中
    left: "center",
    // 文本样式
    textStyle: {
      color: "#646c9a",
      fontSize: 12
    },
    // 图例图标样式
    icon: "circle",
    // 图例项宽度
    itemWidth: 9,
    // 图例项高度
    itemHeight: 9,
    // 图例内边距
    padding: [4, 22],
    // 图例项间距
    itemGap: 20,
    // 可以有位置信息：left,top,right,bottom,width,height
  },

  // 提示框配置
  tooltip:{   
    // 是否显示提示框
    show:true,
    // 触发类型：'item'项目触发
    trigger: 'item',
    // 背景颜色
    backgroundColor:'#fff',
    // 边框宽度
    borderWidth:1,
    // 边框圆角
    borderRadius:0,
    // 边框颜色
    borderColor:'#ebebeb',
    // 内边距
    padding:7,
    // 文本样式
    textStyle:{
      color:'#646c9a',
      fontSize:12,
    },
    // 坐标轴指示器
    axisPointer: {
      // 类型：'none'不显示十字准星线
      type: 'none',  // cross line shadow none
      // 标签配置
      label: {
        backgroundColor: '#333'
      }
    }
  },

  // X轴配置
  xAxis:getEmptyData().xAxis,
  
  // Y轴配置
  yAxis: getEmptyData().yAxis,

  // 工具箱配置
  toolbox:{
    // 距离右侧距离
    right:"16",
  },
  
  // 网格配置
  grid:{
    // 上边距
    top:40,
    // 左边距
    left:20,
    // 右边距
    right:30,
    // 下边距
    bottom:20,
    // 是否包含标签
    containLabel: true
  },
  
  // 数据系列配置
  series:getEmptyData().series
}

// ========== 响应式观察器 ==========
/**
 * 响应式观察器定义
 * @description 使用ResizeObserver和ref创建的响应式数据，用于监听元素尺寸变化和图表高度管理
 */

// ResizeObserver实例，用于监听元素尺寸变化
let resizeObserver: ResizeObserver | null = null;

// 图表高度响应式数据
let offsetHeight = ref(200);

// ========== 事件处理函数 ==========
/**
 * 事件处理函数定义
 * @description 定义组件内部的事件处理函数，用于处理用户交互和组件状态变更
 */

/**
 * 删除组件
 * @param {number} i - 组件索引
 */
const deleteComp = (i:number) => {
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    emits('deleteComp', i);
  });
};

// ========== 尺寸变化监听器 ==========
/**
 * 尺寸变化监听器定义
 * @description 使用Vue的watch功能监听组件尺寸变化，自动调整图表大小和重新初始化图表实例
 */

/**
 * 监听卡片宽度变化
 * @description 当卡片宽度发生变化时，重新初始化图表和尺寸监听器
 */
watch(() => props.cardInfo.w, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    if (barCardRef.value) {
      // 重新初始化ECharts实例
      myChart = echarts.init(barCardRef.value);
      myChart.setOption(option);
      // 初始化 ResizeObserver
      resizeObserver = new ResizeObserver(() => {
        if (myChart) {
          // 计算新的图表高度
          offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-40;
          // 重新调整图表尺寸
          myChart.resize();
        }
      });

      // 开始监听 barCardRef 的大小变化
      resizeObserver.observe(barCardRef.value);
    }
  }
}, {deep: true})

/**
 * 监听卡片高度变化
 * 当卡片高度发生变化时，重新初始化图表和尺寸监听器
 */
watch(() => props.cardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    if (barCardRef.value) {
      // 重新初始化ECharts实例
      myChart = echarts.init(barCardRef.value);
      myChart.setOption(option);
      // 初始化 ResizeObserver
      resizeObserver = new ResizeObserver(() => {
        if (myChart) {
          // 计算新的图表高度
          offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-40;
          // 重新调整图表尺寸
          myChart.resize();
        }
      });

      // 开始监听 barCardRef 的大小变化
      resizeObserver.observe(barCardRef.value);
    }
  }
}, {deep: true})

/**
 * 监听指标卡高度变化
 * 当指标卡高度发生变化时，重新初始化图表和尺寸监听器
 */
watch(() => props.indexCardInfo.h, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    if (barCardRef.value) {
      // 重新初始化ECharts实例
      myChart = echarts.init(barCardRef.value);
      myChart.setOption(option);
      // 初始化 ResizeObserver
      resizeObserver = new ResizeObserver(() => {
        if (myChart) {
          // 计算新的图表高度
          offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-40;
          // 重新调整图表尺寸
          myChart.resize();
        }
      });

      // 开始监听 barCardRef 的大小变化
      resizeObserver.observe(barCardRef.value);
    }
  }
}, {deep: true})

// ========== 生命周期钩子 ==========
/**
 * Vue生命周期钩子定义
 * @description 在组件生命周期的不同阶段执行相应的初始化和清理操作
 */

/**
 * 组件挂载后执行
 * @description 在组件挂载完成后初始化ECharts图表和尺寸监听器
 */
onMounted(() => {
  if (barCardRef.value) {
    // 初始化ECharts实例
    myChart = echarts.init(barCardRef.value);
    // 设置图表配置
    myChart.setOption(option);
    // 初始化 ResizeObserver
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        // 计算新的图表高度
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
// ========== 卡片头部样式 ==========
/**
 * 卡片头部样式定义
 * @description 使用SCSS定义的卡片头部样式，控制头部布局和对齐方式
 */
.card-header{
  display: flex;
  justify-content: space-between;
  padding:0 10px;
  align-items: center;
}
</style>
