<template>
  <!-- 图表元素组件主容器 -->
  <div class="editable-element-chart"
    :class="{ 'lock': elementInfo.lock }" 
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
        v-contextmenu="contextmenus"
        @mousedown="$event => handleSelectElement($event)"
        @touchstart="$event => handleSelectElement($event)"
        @dblclick="openDataEditor()"
      >
        <!-- 元素边框组件 -->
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
// 导入类型定义
import type { PPTChartElement } from '@/types/report/slides'
import type { ContextmenuItem } from '@/components/report/Contextmenu/types'
// 导入事件发射器
import emitter, { EmitterEvents } from '@/utils/report/emitter'

// 导入组件
import ElementOutline from '@/views/report/components/element/ElementOutline.vue'
import Chart from './Chart.vue'

// 定义组件属性
const props = defineProps<{
  /**
   * 图表元素信息
   */
  elementInfo: PPTChartElement
  /**
   * 选择元素的回调函数
   */
  selectElement: (e: MouseEvent | TouchEvent, element: PPTChartElement, canMove?: boolean) => void
  /**
   * 上下文菜单
   */
  contextmenus: () => ContextmenuItem[] | null
}>()

/**
 * 处理选择元素事件
 */
const handleSelectElement = (e: MouseEvent | TouchEvent) => {
  if (props.elementInfo.lock) return
  e.stopPropagation()

  props.selectElement(e, props.elementInfo)
}

/**
 * 打开数据编辑器
 */
const openDataEditor = () => {
  emitter.emit(EmitterEvents.OPEN_CHART_DATA_EDITOR)
}
</script>

<style lang="scss" scoped>
/* 图表元素容器样式 */
.editable-element-chart {
  position: absolute;

  /* 锁定状态样式 */
  &.lock .element-content {
    cursor: default;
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
  overflow: hidden;
  cursor: move;
}
</style>
