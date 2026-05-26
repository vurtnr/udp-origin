<template>
  <!-- ECharts柱状图卡片容器 -->
  <div ref="barCardRef"  class="echart-card"  :style="{width: '100%', height: `${barCardRef?.parentElement?.parentElement?.offsetHeight||200}px`}"></div>
</template>
<script setup lang="ts">
/**
 * 柱状图卡片组件
 * @description 使用ECharts绘制的柱状图卡片组件，用于展示指标数据
 */
import * as echarts from 'echarts';
import {getEchartsData} from "@/api/system/home";
import { ref, onMounted } from 'vue';

/**
 * 组件属性
 */
const props = defineProps({
  /**
   * 卡片信息
   */
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  }
})

/**
 * 柱状图卡片引用
 */
const barCardRef = ref<HTMLDivElement | null>(null);

/**
 * ECharts实例
 */
let myChart: echarts.ECharts | null = null;

/**
 * 打印接收的卡片信息
 */
console.log('接收卡片信息', props.cardInfo);

//todo 开始调用后台api查询数据 未完成

/**
 * ECharts配置项
 */
let option = {
  title: {
    text: '图形指标卡',
  },
  xAxis: {
    type: 'category',
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  yAxis: {
    type: 'value'
  },
  tooltip: {
    trigger: 'axis'
  },
  series: [
    {
      data: [150, 230, 224, 218, 135, 147, 260],
      type: 'bar'
    }
  ]
};
/**
 * 窗口大小调整观察者
 */
let resizeObserver: ResizeObserver | null = null;
/**
 * 组件挂载时的生命周期钩子
 */
onMounted(() => {
  if (barCardRef.value) {
    // 初始化ECharts实例
    myChart = echarts.init(barCardRef.value);
    // 查询数据
    getEchartsData({indexId: props.cardInfo.indexId}).then((res) => {
      if (res.code === 200) {
        // 更新X轴数据
        option.xAxis.data = res.data.xdata;
        // 更新Y轴数据
        option.series[0].data = res.data.ydata;

        // 计算数据总和
        let reduce = option.series[0].data.reduce((pre, cur) => {
          return Number(pre) + Number(cur)
        });
        // 更新标题
        option.title = {
          text: `${props.cardInfo.indexCardName}(合计:${reduce})`
        }
        // 设置ECharts配置
        myChart.setOption(option);
      }
    })
    // 初始化窗口大小调整观察者
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        // 调整ECharts图表大小
        myChart.resize();
      }
    });

    // 开始监听图表容器大小变化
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
