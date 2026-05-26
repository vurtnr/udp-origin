<template>
  <!-- 基础LaTeX元素容器 - 包含LaTeX元素的所有显示和定位功能 -->
  <div
    class="base-element-latex"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转包装器 - 处理LaTeX元素的旋转功能 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容区域 - 包含LaTeX渲染的SVG内容 -->
      <div class="element-content">
        <!-- LaTeX SVG渲染器 - 将LaTeX数学公式渲染为SVG图形 -->
        <svg
          overflow="visible"
          :width="elementInfo.width"
          :height="elementInfo.height"
          :stroke="elementInfo.color"
          :stroke-width="elementInfo.strokeWidth"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <!-- 图形变换组 - 应用缩放和变换矩阵到LaTeX路径 -->
          <g
            :transform="`scale(${elementInfo.width / elementInfo.viewBox[0]}, ${elementInfo.height / elementInfo.viewBox[1]}) translate(0,0) matrix(1,0,0,1,0,0)`"
          >
            <!-- LaTeX路径元素 - 渲染LaTeX数学公式的路径 -->
            <path :d="elementInfo.path"></path>
          </g>
        </svg>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入组件定义和类型定义
import { defineComponent, PropType } from 'vue'
// PPT LaTeX元素类型导入 - 定义LaTeX元素的数据结构
import { PPTLatexElement } from '@/types/report/slides'

export default defineComponent({
  name: 'base-element-latex',
  props: {
    // 元素信息属性 - 包含LaTeX元素的所有属性信息
    elementInfo: {
      type: Object as PropType<PPTLatexElement>,
      required: true,
    },
  },
})
</script>

<style lang="scss" scoped>
// 基础LaTeX元素容器样式 - 绝对定位的元素容器
.base-element-latex {
  position: absolute;
}

// 旋转包装器样式 - 处理元素旋转的容器
.rotate-wrapper {
  width: 100%;
  height: 100%;
}

// 元素内容区域样式 - LaTeX内容的主要容器
.element-content {
  width: 100%;
  height: 100%;
  position: relative;

  // SVG元素样式 - LaTeX渲染的SVG样式
  svg {
    transform-origin: 0 0; // 变换原点设置为左上角
    overflow: visible;     // SVG内容溢出时可见
  }
}
</style>