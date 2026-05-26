<template>
  <!-- 图表组件容器 -->
  <div class="chart" ref="chartRef"></div>
</template>

<script lang="ts" setup>
// 导入Vue组合式API
import { onMounted, ref, computed, watch } from 'vue'
// 导入颜色处理工具
import tinycolor from 'tinycolor2'
// 导入图表类型定义
import type { ChartData, ChartOptions, ChartType } from '@/types/report/slides'
// 导入图表配置获取函数
import { getChartOption } from './chartOption'

// 导入ECharts核心模块
import * as echarts from 'echarts/core'
// 导入ECharts图表组件
import { BarChart, LineChart, PieChart, ScatterChart, RadarChart } from 'echarts/charts'
// 导入ECharts组件
import { LegendComponent } from 'echarts/components'
// 导入ECharts渲染器
import { SVGRenderer } from 'echarts/renderers'

// 注册ECharts组件
 echarts.use([
  BarChart,
  LineChart,
  PieChart,
  ScatterChart,
  RadarChart,
  LegendComponent,
  SVGRenderer,
])

// 定义组件属性
const props = defineProps<{
  /**
   * 图表宽度
   */
  width: number
  /**
   * 图表高度
   */
  height: number
  /**
   * 图表类型
   */
  type: ChartType
  /**
   * 图表数据
   */
  data: ChartData
  /**
   * 主题颜色列表
   */
  themeColors: string[]
  /**
   * 文本颜色
   */
  textColor?: string
  /**
   * 图表配置选项
   */
  options?: ChartOptions
}>()

// 图表实例
let chart: echarts.ECharts | null = null
// 图表DOM引用
const chartRef = ref<HTMLElement>()

// 计算主题颜色
const themeColors = computed(() => {

  console.log('props.themeColors---',props)

  // let colors: string[] = []
  // if (props.themeColors.length >= 10) colors = props.themeColors
  // else if (props.themeColors.length === 1) colors = tinycolor(props.themeColors[0]).analogous(10).map(color => color.toRgbString())
  // else {
  //   const len = props.themeColors.length
  //   const supplement = tinycolor(props.themeColors[len - 1]).analogous(10 + 1 - len).map(color => color.toRgbString())
  //   colors = [...props.themeColors.slice(0, len - 1), ...supplement]
  // }
  return ['#5b9bd5', '#ed7d31', '#a5a5a5', '#ffc000', '#4472c4', '#70ad47']
})

// 更新图表选项
const updateOption = () => {
  const option = getChartOption({
    type: props.type,
    data: props.data,
    themeColors: themeColors.value,
    textColor: props.textColor,
    lineSmooth: props.options?.lineSmooth || false,
    stack: props.options?.stack || false,
  })
  if (option) chart!.setOption(option, true)
}

// 组件挂载时初始化图表
onMounted(() => {
  // 创建ECharts实例
  chart = echarts.init(chartRef.value, null, { renderer: 'svg' })
  // 更新图表选项
  updateOption()

  // 监听图表容器大小变化
  const resizeListener = () => chart!.resize()
  const resizeObserver = new ResizeObserver(resizeListener)
  resizeObserver.observe(chartRef.value!)
})

// 监听图表类型变化
watch(() => props.type, updateOption)
// 监听图表数据变化
watch(() => props.data, updateOption)
// 监听主题颜色变化
watch(() => props.themeColors, updateOption)
// 监听文本颜色变化
watch(() => props.textColor, updateOption)
</script>

<style lang="scss" scoped>
/* 图表容器样式 */
.chart {
  width: 100%;
  height: 100%;
}
</style>
