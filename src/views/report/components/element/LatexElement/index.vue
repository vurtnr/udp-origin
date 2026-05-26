<template>
  <!-- 可编辑LaTeX元素容器 - 支持用户交互的LaTeX数学公式元素 -->
  <div
    class="editable-element-latex"
    :class="{ 'lock': elementInfo.lock }"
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
      <!-- 元素内容区域 - LaTeX内容的主要交互区域 -->
      <div
        class="element-content"
        v-contextmenu="contextmenus"
        @mousedown="$event => handleSelectElement($event)"
        @dblclick="openLatexEditor()"
      >
        <!-- LaTeX SVG渲染器 - 渲染数学公式为SVG图形 -->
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
          <!-- 图形变换组 - 应用缩放和变换矩阵 -->
          <g
            :transform="`scale(${elementInfo.width / elementInfo.viewBox[0]}, ${elementInfo.height / elementInfo.viewBox[1]}) translate(0,0) matrix(1,0,0,1,0,0)`"
          >
            <!-- LaTeX路径元素 - 渲染数学公式的路径 -->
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
// 右键菜单项类型导入 - 定义右键菜单的数据结构
import { ContextmenuItem } from '@/components/report/Contextmenu/types'
// 事件发射器导入 - 用于组件间通信
import emitter, { EmitterEvents } from '@/utils/report/emitter'

export default defineComponent({
  name: 'editable-element-latex',
  props: {
    // 元素信息属性 - 包含LaTeX元素的所有属性信息
    elementInfo: {
      type: Object as PropType<PPTLatexElement>,
      required: true,
    },
    // 选择元素函数 - 用于处理元素选择事件
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTLatexElement, canMove?: boolean) => void>,
      required: true,
    },
    // 右键菜单函数 - 返回右键菜单项列表
    contextmenus: {
      type: Function as PropType<() => ContextmenuItem[]>,
    },
  },
  setup(props) {
    // 处理元素选择事件 - 当用户点击元素时触发
    const handleSelectElement = (e: MouseEvent) => {
      // 如果元素被锁定，则不处理选择事件
      if (props.elementInfo.lock) return
      // 阻止事件冒泡
      e.stopPropagation()

      // 调用父组件的选择元素函数
      props.selectElement(e, props.elementInfo)
    }

    // 打开LaTeX编辑器 - 双击元素时触发
    const openLatexEditor = () => {
      // 发送打开LaTeX编辑器的事件
      emitter.emit(EmitterEvents.OPEN_LATEX_EDITOR)
    }

    return {
      handleSelectElement, // 处理元素选择事件
      openLatexEditor,     // 打开LaTeX编辑器
    }
  },
})
</script>

<style lang="scss" scoped>
// 可编辑LaTeX元素容器样式 - 绝对定位的元素容器
.editable-element-latex {
  position: absolute;

  // 锁定状态下的元素内容样式
  &.lock .element-content {
    cursor: default; // 锁定时鼠标样式为默认
  }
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
  cursor: move; // 鼠标样式为移动

  // SVG元素样式 - LaTeX渲染的SVG样式
  svg {
    transform-origin: 0 0; // 变换原点设置为左上角
    overflow: visible;     // SVG内容溢出时可见
  }
}
</style>