<template>
  <!-- 折线图卡片组件 -->
  <div ref="lineCardRef" class="echart-card" :style="{width: '100%', height: `${lineCardRef?.parentElement?.parentElement?.offsetHeight||200}px`}"></div>
</template>
<script setup lang="ts">
/**
 * 折线图卡片组件
 * 使用ECharts绘制折线图，支持动态数据加载和自适应大小
 */
import * as echarts from 'echarts';
import {ref, onMounted} from 'vue';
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
console.log('接收卡片信息', props.cardInfo);

const unit=ref(''); // 单位
const lineCardRef = ref<HTMLDivElement | null>(null); // 折线图DOM引用
let myChart: echarts.ECharts | null = null; // ECharts实例

/**
 * ECharts配置项
 */
let option = {
  //backgroundColor: '#fff', // 背景色
  grid:{ // 图表网格配置
    top:65, // 上间距
    left:40, // 左间距
    right:40, // 右间距
    bottom:30, // 下间距
    containLabel: true, // 是否包含坐标轴标签
  },
  xAxis: { // X轴配置
    type:"category", // 轴类型
    name:"", // 轴名称
    field:"weekend", // 字段名
    min:null, // 最小值
    max:null, // 最大值
    nameTextStyle:{ // 坐标轴名称样式
      color:'#666',
      padding:[0,0,0,-5]
    },
    axisLabel: { // 坐标轴标签配置
      interval: 0, // 标签间隔
      //rotate: this.compObj.properInfo.rotate,
      textStyle: {
        color: '#999',
        fontSize: '14',
        fontFamily:'PingFang SC',
        fontWeight:'normal'
      }

    },
    axisTick: 'none', // 坐标轴刻度线
    axisLine: { // 坐标轴轴线
      lineStyle: {
        color: '#E1E8F3'
      }
    },
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] // X轴数据
  },
  yAxis: { // Y轴配置
    type: 'value', // 轴类型
    nameTextStyle:{color:'#666'}, // 轴名称样式
    axisLabel: {
      interval: 0, // 标签间隔
      rotate: 0, // 旋转角度
      textStyle: {
        color: '#999',
        fontSize: '14',
        fontFamily:'PingFang SC',
        fontWeight:'normal',
      },
    },
    axisTick: 'none', // 坐标轴刻度线
    axisLine: {
      lineStyle: {
        color: '#e3e6eb'
      }
    },
    // axisLine: 'none',
    splitLine: {
      show: true, // 是否显示分割线
      lineStyle: {
        color: '#e3e6eb',
        type:'dashed', // 虚线
      }
    }
  },
  tooltip: {
    trigger: 'axis' // 触发类型
  },
  series: [ // 系列配置
    {
      data: [150, 230, 224, 218, 135, 147, 260], // 数据
      type: 'line', // 图表类型
      name:"", // 系列名称
      symbolSize:10, // 标记大小
      itemStyle: {
        color: '#2C85FB' // 直接设置折线颜色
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
 * @returns {Promise<void>}
 */
const calculateStep = async () => {
  let perWidth = lineCardRef.value.offsetWidth / 75;
  let step = Math.floor(option.xAxis.data.length / perWidth);
  option.xAxis.axisLabel.interval = step;
}

/**
 * 窗口大小调整观察器
 */
let resizeObserver: ResizeObserver | null = null;

/**
 * 组件挂载后执行
 */
onMounted(() => {
  if (lineCardRef.value) {
    // 初始化ECharts实例
    myChart = echarts.init(lineCardRef.value);
    console.log(props.cardInfo)
    
    // 查询数据
    getEchartsData({indexId: props.cardInfo.indexId}).then((res) => {
      if (res.code === 200) {
        // 更新X轴数据
        option.xAxis.data =res.data.xdata;
        
        // 更新Y轴数据
        option.series[0].data = res.data.ydata;
        
        // 计算数据总和
        let reduce = option.series[0].data.reduce((pre, cur) => {
          return Number(pre) + Number(cur)
        });
        
        // 设置图表标题
        option.title = {
          padding:[18,20,20,20],
          textStyle:{
            color:"#333",
            fontStyle:"normal",
            fontWeight:"normal",
            fontFamily:"sans-serif",
            fontSize:16,
          },
          text: `${props.cardInfo.indexCardName}( 单位: ${res.data.unit} )`
        }
        
        // 计算X轴间隔
        calculateStep();
        
        // 设置图表配置
        myChart.setOption(option);
      }
    })
    
    // 初始化 ResizeObserver
    resizeObserver = new ResizeObserver(() => {
      if (myChart) {
        // 重新计算X轴间隔
        calculateStep();
        myChart.setOption(option);
        myChart.resize(); // 调整图表大小
      }
    });

    // 开始监听 lineCardRef 的大小变化
    resizeObserver.observe(lineCardRef.value);
  }
})
</script>

<style scoped lang="scss">
/* ECharts卡片样式 */
.echart-card{
  border-radius: 6px;
  background: #fff;
  box-shadow: 0px 2px 8px rgba(223, 227, 235, 1);
}

/* 主容器样式 */
#main {
  width: 100%;
  height: 100%;
}
</style>
