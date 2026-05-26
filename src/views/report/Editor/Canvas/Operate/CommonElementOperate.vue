<template>
  <!-- 通用元素操作器主容器 - 为图表、LaTeX、视频、音频等通用元素提供操作功能 -->
  <div class="common-element-operate">
    <!-- 边框线 - 显示元素边界线，提供视觉参考 -->
    <BorderLine
      class="operate-border-line"
      v-for="line in borderLines"
      :key="line.type"
      :type="line.type"
      :style="line.style"
    />
    
    <!-- 操作手柄容器 - 当手柄可见时显示缩放和旋转手柄 -->
    <template v-if="handlerVisible">
      <!-- 缩放手柄 - 显示8个方向的缩放控制点 -->
      <ResizeHandler
        class="operate-resize-handler"
        v-for="point in resizeHandlers"
        :key="point.direction"
        :type="point.direction"
        :rotate="elementInfo.rotate"
        :style="point.style"
        @mousedown.stop="$event => scaleElement($event, elementInfo, point.direction)"
      />
      
      <!-- 旋转手柄 - 显示在顶部中心的旋转控制点（视频和音频元素不支持旋转） -->
      <RotateHandler
        class="operate-rotate-handler"
        v-if="!cannotRotate"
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
import { PPTShapeElement, PPTVideoElement, PPTLatexElement, PPTAudioElement } from '@/types/report/slides'
import { OperateResizeHandlers } from '@/types/report/edit'
import useCommonOperate from '../hooks/useCommonOperate'

import RotateHandler from './RotateHandler.vue'
import ResizeHandler from './ResizeHandler.vue'
import BorderLine from './BorderLine.vue'

// 通用元素类型定义 - 包括形状、视频、LaTeX、音频等元素
type PPTElement = PPTShapeElement | PPTVideoElement | PPTLatexElement | PPTAudioElement

export default defineComponent({
  name: 'common-element-operate',
  inheritAttrs: false,  // 禁用属性继承，避免不必要的属性传递
  components: {
    RotateHandler,    // 旋转手柄组件
    ResizeHandler,    // 缩放手柄组件
    BorderLine,       // 边框线组件
  },
  props: {
    elementInfo: {                    // 元素信息对象
      type: Object as PropType<PPTElement>,
      required: true,
    },
    handlerVisible: {                 // 操作手柄是否可见
      type: Boolean,
      required: true,
    },
    rotateElement: {                  // 元素旋转功能函数
      type: Function as PropType<(element: PPTElement) => void>,
      required: true,
    },
    scaleElement: {                   // 元素缩放功能函数
      type: Function as PropType<(e: MouseEvent, element: PPTElement, command: OperateResizeHandlers) => void>,
      required: true,
    },
  },
  setup(props) {
    // 获取画布缩放比例
    const { canvasScale } = storeToRefs(useMainStore())

    // 计算缩放后的宽度 - 考虑画布缩放比例
    const scaleWidth = computed(() => props.elementInfo.width * canvasScale.value)
    
    // 计算缩放后的高度 - 考虑画布缩放比例
    const scaleHeight = computed(() => props.elementInfo.height * canvasScale.value)
    
    // 使用通用操作Hook - 获取缩放手柄和边框线配置
    const { resizeHandlers, borderLines } = useCommonOperate(scaleWidth, scaleHeight)

    // 计算是否不能旋转 - 视频和音频元素不支持旋转
    const cannotRotate = computed(() => ['video', 'audio'].includes(props.elementInfo.type))

    // 返回模板中使用的数据
    return {
      scaleWidth,        // 缩放后的宽度
      resizeHandlers,    // 缩放手柄配置
      borderLines,       // 边框线配置
      cannotRotate,      // 是否不能旋转
    }
  },
})
</script>