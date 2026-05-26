<template>
  <!-- 可编辑卡片元素容器 - 绝对定位，包含位置、尺寸和锁定状态 -->
  <div class="editable-element-video"
    :class="{ 'lock': elementInfo.lock }"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转包装器 - 支持边框宽度设置和元素旋转 -->
    <div
      class="rotate-wrapper"
      :class="{boderWidth:outlineWidth!==0}"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容区域 - 支持右键菜单和元素选择 -->
      <div
        class="element-content"
        v-contextmenu="contextmenus"
        @mousedown="$event => handleSelectElement($event, false)"
      >
        <!-- 卡片包装器组件 - 渲染实际的卡片内容 -->
        <CardWrap
          :width="elementInfo.width"
          :height="elementInfo.height"
          :src="elementInfo.src"
          :scale="canvasScale"
          :cardInfo="elementInfo"
        />
        <!-- 边框处理器 - 用于调整元素大小（上下左右四个方向） -->
        <div
          :class="['handler-border', item]"
          v-for="item in ['t', 'b', 'l', 'r']"
          :key="item"
          @mousedown="$event => handleSelectElement($event)"
        ></div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'
import { PPTCardElement } from '@/types/report/slides'
import { ContextmenuItem } from '@/components/report/Contextmenu/types'

import CardWrap from './CardWrap/index.vue'
import useElementOutline from "@/views/report/components/element/hooks/useElementOutline";

export default defineComponent({
  name: 'editable-element-card',
  components: {
    CardWrap,
  },
  props: {
    // 卡片元素信息 - 包含位置、尺寸、旋转角度、锁定状态等属性
    elementInfo: {
      type: Object as PropType<PPTCardElement>,
      required: true,
    },
    // 元素选择处理函数 - 用于处理元素的选中、移动和大小调整
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTCardElement, canMove?: boolean) => void>,
      required: true,
    },
    // 右键菜单配置函数 - 返回菜单项列表
    contextmenus: {
      type: Function as PropType<() => ContextmenuItem[]>,
    },
  },
  setup(props) {
    // 从主存储获取画布缩放比例
    const { canvasScale } = storeToRefs(useMainStore())

    /**
     * 处理元素选择事件
     * @param e - 鼠标事件
     * @param canMove - 是否可以移动（调整大小时设为false）
     */
    const handleSelectElement = (e: MouseEvent, canMove = true) => {
      console.log('是选中吗==',props.elementInfo)
      // 如果元素被锁定，则不响应选择事件
      if (props.elementInfo.lock) return
      // 阻止事件冒泡
      e.stopPropagation()

      props.selectElement(e, props.elementInfo, canMove)
    }

    // 获取元素轮廓配置
    const outline = computed(() => props.elementInfo.outline)
    // 使用元素轮廓钩子获取轮廓相关样式
    const { outlineWidth, outlineStyle, outlineColor } = useElementOutline(outline)

    return {
      canvasScale,          // 画布缩放比例
      handleSelectElement,  // 元素选择处理函数
      outlineWidth,         // 轮廓宽度
      outlineStyle,         // 轮廓样式
      outlineColor,         // 轮廓颜色
    }
  },
})
</script>

<style lang="scss" scoped>
/* 可编辑元素视频样式 - 绝对定位用于精确布局 */
.editable-element-video {
  position: absolute;

  /* 锁定状态样式 - 边框处理器默认光标 */
  &.lock .handler-border {
    cursor: default;
  }
}

/* 旋转包装器样式 - 占满父容器实现旋转效果 */
.rotate-wrapper {
  width: 100%;
  height: 100%;
  
  /* 边框宽度设置样式 - 为iframe添加边框 */
  &.boderWidth{
    iframe{
      border:1px solid #c9c9c9;
      width: calc(100% - 2px);
      height: calc(100% - 2px);
    }
  }
}

/* 元素内容样式 - 占满包装器空间，相对定位 */
.element-content {
  width: 100%;
  height: 100%;
  position: relative;
}

/* 边框处理器样式 - 用于调整元素大小，绝对定位，可拖拽光标 */
.handler-border {
  position: absolute;
  cursor: move;

  /* 上边框处理器 - 100%宽度，15px高度，顶部对齐 */
  &.t {
    width: 100%;
    height: 15px;
    top: 0;
    left: 0;
  }
  
  /* 下边框处理器 - 100%宽度，5px高度，底部对齐 */
  &.b {
    width: 100%;
    height: 5px;
    bottom: 0;
    left: 0;
  }
  
  /* 左边框处理器 - 10px宽度，100%高度，左侧对齐 */
  &.l {
    width: 10px;
    height: 100%;
    left: 0;
    top: 0;
  }
  
  /* 右边框处理器 - 10px宽度，100%高度，右侧对齐 */
  &.r {
    width: 10px;
    height: 100%;
    right: 0;
    top: 0;
  }
}
</style>