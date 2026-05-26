<template>
  <!-- 文本元素操作容器：显示文本元素的边框线和操作手柄 -->
  <div class="text-element-operate">
    <!-- 边框线组件：根据borderLines数组渲染四个方向的边框线 -->
    <BorderLine
      class="operate-border-line"
      v-for="line in borderLines"
      :key="line.type"
      :type="line.type"
      :style="line.style"
    />
    <!-- 操作手柄：显示缩放和旋转控制手柄 -->
    <template v-if="handlerVisible">
      <!-- 缩放手柄：根据文本元素尺寸动态生成八个方向的缩放控制点 -->
      <ResizeHandler
        class="operate-resize-handler"
        v-for="point in textElementResizeHandlers"
        :key="point.direction"
        :type="point.direction"
        :rotate="elementInfo.rotate"
        :style="point.style"
        @mousedown.stop="$event => scaleElement($event, elementInfo, point.direction)"
      />
      <!-- 旋转手柄：位于文本元素顶部中央，用于旋转文本元素 -->
      <RotateHandler
        class="operate-rotate-handler"
        :style="{ left: scaleWidth / 2 + 'px' }"
        @mousedown.stop="rotateElement(elementInfo)"
      />
    </template>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'
import { PPTTextElement } from '@/types/report/slides'
import { OperateResizeHandlers } from '@/types/report/edit'
import useCommonOperate from '../hooks/useCommonOperate'

import RotateHandler from './RotateHandler.vue'
import ResizeHandler from './ResizeHandler.vue'
import BorderLine from './BorderLine.vue'

export default defineComponent({
  name: 'text-element-operate',
  inheritAttrs: false,
  components: {
    RotateHandler,
    ResizeHandler,
    BorderLine,
  },
  props: {
    // 文本元素信息：包含元素的完整属性（位置、尺寸、样式等）
    elementInfo: {
      type: Object as PropType<PPTTextElement>,
      required: true,
    },
    // 操作手柄显示状态：控制是否显示缩放和旋转手柄
    handlerVisible: {
      type: Boolean,
      required: true,
    },
    // 旋转元素函数：用于处理文本元素的旋转操作
    rotateElement: {
      type: Function as PropType<(element: PPTTextElement) => void>,
      required: true,
    },
    // 缩放元素函数：用于处理文本元素的缩放操作
    scaleElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTTextElement, command: OperateResizeHandlers) => void>,
      required: true,
    },
  },
  setup(props) {
    const { canvasScale } = storeToRefs(useMainStore())

    // 计算缩放后的宽度：根据元素原始宽度乘以画布缩放比例
    const scaleWidth = computed(() => props.elementInfo.width * canvasScale.value)
    // 计算缩放后的高度：根据元素原始高度乘以画布缩放比例
    const scaleHeight = computed(() => props.elementInfo.height * canvasScale.value)

    // 使用通用操作Hook获取文本元素专用的缩放手柄和边框线配置
    const { textElementResizeHandlers, borderLines } = useCommonOperate(scaleWidth, scaleHeight)

    return {
      scaleWidth,
      textElementResizeHandlers,
      borderLines,
    }
  },
})
</script>