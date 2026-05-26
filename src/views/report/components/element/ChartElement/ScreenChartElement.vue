<template>
  <!-- 屏幕图表元素 - 基于BaseChartElement组件的屏幕显示版本 -->
  <BaseChartElement class="screen-element-chart" :elementInfo="elementInfo" />
</template>

<script lang="ts">
// Vue 3 组件定义和属性类型导入 - 用于组件定义和TypeScript类型检查
import { defineComponent, PropType } from 'vue'
// PPT图表元素类型导入 - 定义图表元素的数据结构
import { PPTChartElement } from '@/types/report/slides'

// 基础图表元素组件导入 - 屏幕图表元素继承基础图表元素的功能
import BaseChartElement from './BaseChartElement.vue'

export default defineComponent({
  name: 'screen-element-chart',
  components: {
    BaseChartElement,
  },
  props: {
    // 图表元素信息属性 - 包含图表的位置、大小、类型、数据等配置信息
    elementInfo: {
      type: Object as PropType<PPTChartElement>,
      required: true,
    },
  },
})
</script>