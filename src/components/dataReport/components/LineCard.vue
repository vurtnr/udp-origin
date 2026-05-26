<template>
  <!-- ECharts折线图卡片容器 -->
  <div ref="lineCardRef" class="echart-card" :style="{width: '100%', height: `${lineCardRef?.parentElement?.parentElement?.offsetHeight||200}px`}"></div>
</template>
<script setup lang="ts">
// 导入ECharts库
import * as echarts from 'echarts';
// 导入获取ECharts数据的API
import {getEchartsData} from "@/api/system/home";
// 导入Vue组合式API
import {ref, onMounted} from 'vue';

/**
 * 折线图卡片组件
 * 使用ECharts绘制折线图的数据可视化组件
 */

// 定义组件属性
const props = defineProps({
  /**
   * 卡片信息对象，包含图表配置和数据指标信息
   */
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  }
})

// 打印接收的卡片信息
console.log('接收卡片信息', props.cardInfo);

// 组件状态管理
const unit = ref(''); // 数据单位
const lineCardRef = ref<HTMLDivElement | null>(null); // 折线图卡片DOM引用
let myChart: echarts.ECharts | null = null; // ECharts实例

// ECharts配置项
let option = {
  // backgroundColor: '#fff', // 背景色
  grid: {
    top: 65, // 图表距离容器顶部的距离
    left: 40, // 图表距离容器左侧的距离
    right: 40, // 图表距离容器右侧的距离
    bottom: 30, // 图表距离容器底部的距离
    containLabel: true, // 网格是否包含坐标轴的刻度标签
  },
  xAxis: {
    type: "category", // 坐标轴类型为类目轴
    name: "", // 坐标轴名称
    field: "weekend", // 字段名
    min: null, // 坐标轴最小值
    max: null, // 坐标轴最大值
    nameTextStyle: {
      color: '#666', // 坐标轴名称的颜色
      padding: [0, 0, 0, -5] // 坐标轴名称的内边距
    },
    axisLabel: {
      interval: 0, // 坐标轴刻度标签的显示间隔
      // rotate: this.compObj.properInfo.rotate, // 刻度标签旋转角度
      textStyle: {
        color: '#999', // 刻度标签的颜色
        fontSize: '14', // 刻度标签的字体大小
        fontFamily: 'PingFang SC', // 刻度标签的字体
        fontWeight: 'normal' // 刻度标签的字体粗细
      }
    },
    axisTick: 'none', // 坐标轴刻度
    axisLine: {
      lineStyle: {
        color: '#E1E8F3' // 坐标轴线的颜色
      }
    },
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] // 坐标轴数据
  },
  yAxis: {
    type: 'value', // 坐标轴类型为数值轴
    nameTextStyle: { color: '#666' }, // 坐标轴名称的样式
    axisLabel: {
      interval: 0, // 坐标轴刻度标签的显示间隔
      rotate: 0, // 刻度标签旋转角度
      textStyle: {
        color: '#999', // 刻度标签的颜色
        fontSize: '14', // 刻度标签的字体大小
        fontFamily: 'PingFang SC', // 刻度标签的字体
        fontWeight: 'normal', // 刻度标签的字体粗细
      },
    },
    axisTick: 'none', // 坐标轴刻度
    axisLine: {
      lineStyle: {
        color: '#e3e6eb' // 坐标轴线的颜色
      }
    },
    // axisLine: 'none', // 不显示坐标轴线
    splitLine: {
      show: true, // 显示分隔线
      lineStyle: {
        color: '#e3e6eb', // 分隔线的颜色
        type: 'dashed', // 分隔线的类型
      }
    }
  },
  tooltip: {
    trigger: 'axis' // 提示框触发方式为坐标轴触发
  },
  series: [
    {
      data: [150, 230, 224, 218, 135, 147, 260], // 系列数据
      type: 'line', // 系列类型为折线图
      name: "", // 系列名称
      symbolSize: 10, // 标记的大小
      itemStyle: {
        color: '#2C85FB' // 折线颜色
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
          offset: 0,
          color: '#c8dcfb' // 起始颜色
        }, {
          offset: 1,
          color: "rgba(255, 255, 255, 0.5)" // 结束颜色
        }])
      }
    }
  ]
};

/**
 * 简单计算横坐标的间隔
 * 根据容器宽度和数据长度动态计算横坐标刻度标签的显示间隔
 * @returns {Promise<void>}
 */
const calculateStep = async () => {
  if (!lineCardRef.value) return;
  
  let perWidth = lineCardRef.value.offsetWidth / 75; // 每个刻度标签的平均宽度
  let step = Math.floor(option.xAxis.data.length / perWidth); // 计算显示间隔
  option.xAxis.axisLabel.interval = step; // 设置间隔
}

// 窗口大小调整观察者，用于监听容器大小变化
let resizeObserver: ResizeObserver | null = null;

// 组件挂载后执行
onMounted(() => {
  if (lineCardRef.value) {
    // 初始化ECharts实例
    myChart = echarts.init(lineCardRef.value);
    
    // 打印卡片信息
    console.log(props.cardInfo);
    
    // 查询ECharts数据
    getEchartsData({indexId: props.cardInfo.indexId}).then((res) => {
      if (res.code === 200) {
        // 更新X轴数据
        option.xAxis.data = res.data.xdata;
        
        // 更新系列数据
        option.series[0].data = res.data.ydata;
        
        // 计算数据总和
        let reduce = option.series[0].data.reduce((pre, cur) => {
          return Number(pre) + Number(cur)
        });
        
        // 设置图表标题
        option.title = {
          padding: [18, 20, 20, 20],
          textStyle: {
            color: "#333",
            fontStyle: "normal",
            fontWeight: "normal",
            fontFamily: "sans-serif",
            fontSize: 16,
          },
          text: `${props.cardInfo.indexCardName}( 单位: ${res.data.unit} )`
        };
        
        // 计算横坐标间隔
        calculateStep();
        
        // 设置图表选项
        myChart?.setOption(option);
      }
    });
    
    // 初始化ResizeObserver
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        // 重新计算横坐标间隔
        calculateStep();
        
        // 更新图表选项
        myChart.setOption(option);
        
        // 调整图表大小
        myChart.resize();
      }
    });

    // 开始监听lineCardRef的大小变化
    resizeObserver.observe(lineCardRef.value);
  }
})
</script>

<style scoped lang="scss">
/** ECharts卡片样式 */
.echart-card {
  border-radius: 6px; // 圆角
  background: #fff; // 背景色
  box-shadow: 0px 2px 8px rgba(223, 227, 235, 1); // 阴影效果
}

/** 主容器样式 */
#main {
  width: 100%; // 宽度100%
  height: 100%; // 高度100%
}
</style>
