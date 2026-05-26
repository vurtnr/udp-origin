<template>
  <!-- 基础图表元素组件 -->
  <div class="base-element-chart"
    :class="{ 'is-thumbnail': target === 'thumbnail' }"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转容器 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容容器 -->
      <div
        class="element-content"
        :style="{
          backgroundColor: elementInfo.fill,
        }"
      >
        <!-- 元素轮廓组件 -->
        <ElementOutline
          :width="elementInfo.width"
          :height="elementInfo.height"
          :outline="elementInfo.outline"
        />
        <!-- 图表组件 -->
        <Chart
          :width="elementInfo.width"
          :height="elementInfo.height"
          :type="elementInfo.chartType"
          :data="elementInfo.data"
          :themeColors="elementInfo.themeColors"
          :textColor="elementInfo.textColor"
          :options="elementInfo.options"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
// 导入图表元素类型定义
import type { PPTChartElement } from '@/types/report/slides'

// 导入元素轮廓组件
import ElementOutline from '@/views/report/components/element/ElementOutline.vue'
// 导入图表组件
import Chart from './Chart.vue'

// 定义组件属性
defineProps<{
  /**
   * 图表元素信息
   */
  elementInfo: PPTChartElement
  /**
   * 目标渲染类型，默认为undefined，thumbnail表示缩略图
   */
  target?: string
}>()
</script>

<style lang="scss" scoped>
/* 基础图表元素样式 */
.base-element-chart {
  position: absolute;

  /* 缩略图样式 */
  &.is-thumbnail {
    pointer-events: none;
  }
}

/* 旋转容器样式 */
.rotate-wrapper {
  width: 100%;
  height: 100%;
}

/* 元素内容容器样式 */
.element-content {
  width: 100%;
  height: 100%;
}
</style>
