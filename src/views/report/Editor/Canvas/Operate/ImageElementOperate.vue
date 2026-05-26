<template>
  <!-- 图片元素操作器主容器 - 为图片元素提供缩放和旋转控制 -->
  <div class="image-element-operate" :class="{ 'cliping': isCliping }">
    <!-- 边框线 - 显示图片元素的边界线 -->
    <BorderLine
      class="operate-border-line"
      v-for="line in borderLines"
      :key="line.type"
      :type="line.type"
      :style="line.style"
    />
    <!-- 操作手柄容器 - 当显示手柄时显示缩放和旋转控制 -->
    <template v-if="handlerVisible">
      <!-- 缩放手柄 - 8个方向的缩放控制点 -->
      <ResizeHandler
        class="operate-resize-handler"
        v-for="point in resizeHandlers"
        :key="point.direction"
        :type="point.direction"
        :rotate="elementInfo.rotate"
        :style="point.style"
        @mousedown.stop="$event => scaleElement($event, elementInfo, point.direction)"
      />
      <!-- 旋转手柄 - 图片元素旋转控制点 -->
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
import { PPTImageElement } from '@/types/report/slides'
import { OperateResizeHandlers } from '@/types/report/edit'
import useCommonOperate from '../hooks/useCommonOperate'

import RotateHandler from './RotateHandler.vue'
import ResizeHandler from './ResizeHandler.vue'
import BorderLine from './BorderLine.vue'

export default defineComponent({
  name: 'image-element-operate',
  inheritAttrs: false,              // 不继承父组件属性
  components: {
    RotateHandler,               // 旋转手柄组件
    ResizeHandler,               // 缩放手柄组件
    BorderLine,                  // 边框线组件
  },
  props: {
    elementInfo: {                      // 图片元素信息对象
      type: Object as PropType<PPTImageElement>,
      required: true,
    },
    handlerVisible: {                   // 是否显示操作手柄
      type: Boolean,
      required: true,
    },
    rotateElement: {                    // 旋转元素功能函数
      type: Function as PropType<(element: PPTImageElement) => void>,
      required: true,
    },
    scaleElement: {                     // 缩放元素功能函数
      type: Function as PropType<(e: MouseEvent, element: PPTImageElement, command: OperateResizeHandlers) => void>,
      required: true,
    },
  },
  setup(props) {
    // 获取主store中的画布缩放比例和裁剪中的图片元素ID
    const { canvasScale, clipingImageElementId } = storeToRefs(useMainStore())

    // 判断当前图片元素是否处于裁剪状态
    const isCliping = computed(() => clipingImageElementId.value === props.elementInfo.id)

    // 计算图片元素缩放后的宽度（考虑画布缩放比例）
    const scaleWidth = computed(() => props.elementInfo.width * canvasScale.value)
    // 计算图片元素缩放后的高度（考虑画布缩放比例）
    const scaleHeight = computed(() => props.elementInfo.height * canvasScale.value)

    // 使用通用操作Hook - 获取边框线和缩放手柄配置
    const { resizeHandlers, borderLines } = useCommonOperate(scaleWidth, scaleHeight)

    return {
      isCliping,                // 是否处于裁剪状态
      scaleWidth,               // 缩放后的宽度
      resizeHandlers,           // 缩放手柄配置
      borderLines,              // 边框线配置
    }
  },
})
</script>

<style lang="scss" scoped>
// 图片元素操作器裁剪状态样式 - 裁剪时隐藏操作器
.image-element-operate.cliping {
  visibility: hidden;           // 隐藏元素（保持空间）
}
</style>