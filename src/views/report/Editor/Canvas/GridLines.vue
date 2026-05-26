<template>
  <!-- SVG网格线容器 - 使用SVG绘制可缩放的网格线 -->
  <svg class="grid-lines">
    <!-- 网格线路径 - 根据画布缩放比例缩放，使用虚线样式绘制网格 -->
    <path
      :style="{
        transform: `scale(${canvasScale})`,
      }"
      :d="path"
      fill="none"
      :stroke="gridColor"
      stroke-width="0.3"
      stroke-dasharray="5"
    ></path>
  </svg>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import tinycolor from 'tinycolor2'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { VIEWPORT_SIZE } from '@/configs/canvas'
import { SlideBackground } from '@/types/report/slides'

export default defineComponent({
  name: 'grid-lines',
  setup() {
    // 获取画布缩放比例
    const { canvasScale } = storeToRefs(useMainStore())
    // 获取当前幻灯片和视口比例
    const { currentSlide, viewportRatio } = storeToRefs(useSlidesStore())

    // 计算当前幻灯片的背景对象
    const background = computed<SlideBackground | undefined>(() => currentSlide.value?.background)

    // 计算网格线的颜色，避免与背景的颜色太接近，提高可读性
    const gridColor = computed(() => {
      // 获取背景颜色，如果未设置则默认为白色
      const bgColor = background.value?.color || '#fff'
      // 定义网格线颜色候选列表（黑色和白色）
      const colorList = ['#000', '#fff']
      // 使用tinycolor库计算在当前背景下最易读的颜色，并设置为50%透明度
      return tinycolor.mostReadable(bgColor, colorList, { includeFallbackColors: true }).setAlpha(.5).toRgbString()
    })

    // 网格线间距大小（像素）
    const gridSize = 50

    // 计算网格路径 - 生成覆盖整个视口的水平和垂直网格线
    const getPath = () => {
      // 视口的最大X和Y坐标
      const maxX = VIEWPORT_SIZE
      const maxY = VIEWPORT_SIZE * viewportRatio.value

      let path = ''
      // 生成水平网格线
      for (let i = 0; i <= Math.floor(maxY / gridSize); i++) {
        path += `M0 ${i * gridSize} L${maxX} ${i * gridSize} `
      }
      // 生成垂直网格线
      for (let i = 0; i <= Math.floor(maxX / gridSize); i++) {
        path += `M${i * gridSize} 0 L${i * gridSize} ${maxY} `
      }
      return path
    }

    // 返回模板中使用的数据
    return {
      canvasScale,        // 画布缩放比例
      gridColor,          // 网格线颜色
      width: VIEWPORT_SIZE,                    // 视口宽度
      height: VIEWPORT_SIZE * viewportRatio.value,  // 视口高度
      path: getPath(),     // 网格线路径字符串
    }
  },
})
</script>

<style lang="scss" scoped>
// SVG网格线容器样式
.grid-lines {
  width: 100%;           // 宽度占满父容器
  height: 100%;          // 高度占满父容器
  overflow: visible;     // 允许SVG内容超出容器边界
  z-index: 999;          // 设置为高z-index，确保网格线在最上层
  pointer-events: none;  // 禁用鼠标事件，不影响元素交互

  // 使用mixin设置绝对定位，占满整个父容器
  @include absolute-0();
}
</style>