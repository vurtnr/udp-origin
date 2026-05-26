<template>
  <!-- 柱状图卡片组件容器 -->
  <div ref="barCardRef"  class="echart-card"  :style="{width: '100%', height: `${barCardRef?.parentElement?.parentElement?.offsetHeight||200}px`}"></div>
</template>
<script setup lang="ts">
/**
 * 柱状图卡片组件
 * 使用ECharts绘制柱状图，支持自适应高度和数据动态加载
 */
import { ref, onMounted } from 'vue';
import * as echarts from 'echarts';
import {getEchartsData} from "@/api/system/home";

/**
 * 组件属性定义
 */
const props = defineProps({
  /**
   * 卡片信息对象
   */
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  }
})

/**
 * 响应式变量定义
 */
const barCardRef = ref<HTMLDivElement | null>(null); // 柱状图容器引用
let myChart: echarts.ECharts | null = null; // ECharts实例

/**
 * 调试日志
 */
console.log('接收卡片信息', props.cardInfo);
//todo 开始调用后台api查询数据 未完成



/**
 * ECharts配置项
 */
let option = {
  title: {
    text: '图形指标卡', // 图表标题
  },
  xAxis: {
    type: 'category', // x轴类型为分类轴
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] // x轴数据
  },
  yAxis: {
    type: 'value' // y轴类型为数值轴
  },
  tooltip: {
    trigger: 'axis' // 提示框触发方式为坐标轴
  },
  series: [
    {
      data: [150, 230, 224, 218, 135, 147, 260], // 柱状图数据
      type: 'bar' // 图表类型为柱状图
    }
  ]
};
let resizeObserver: ResizeObserver | null = null; // 大小调整观察者

/**
 * 组件挂载后执行
 */
onMounted(() => {
  if (barCardRef.value) {
    // 初始化ECharts实例
    myChart = echarts.init(barCardRef.value);
    
    // 查询数据
    getEchartsData({indexId: props.cardInfo.indexId}).then((res) => {
      if (res.code === 200) {
        // 更新x轴和y轴数据
        option.xAxis.data = res.data.xdata;
        option.series[0].data = res.data.ydata;

        // 计算数据总和
        let reduce = option.series[0].data.reduce((pre, cur) => {
          return Number(pre) + Number(cur)
        });
        
        // 更新图表标题
        option.title = {
          text: `${props.cardInfo.indexCardName}(合计:${reduce})`
        }
        
        // 设置ECharts配置
        myChart.setOption(option);
      }
    })
    
    // 初始化ResizeObserver，监听容器大小变化
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        myChart.resize(); // 调整图表大小
      }
    });

    // 开始监听容器大小变化
    resizeObserver.observe(barCardRef.value);
  }
})
</script>

<style scoped lang="scss">
/* 主容器样式 */
#main {
  width: 100%;
  height: 100%;
}

/* ECharts卡片样式 */
.echart-card{
  border-radius: 6px;
  background: #fff;
  box-shadow: 0px 2px 8px rgba(223, 227, 235, 1);
}
</style>
