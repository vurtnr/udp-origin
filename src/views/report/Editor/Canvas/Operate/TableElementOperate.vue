<template>
  <!-- 表格元素操作器主容器 - 为表格元素提供缩放和旋转控制 -->
  <div class="table-element-operate">
    <!-- 边框线 - 显示表格元素的边界线 -->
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
      <!-- 旋转手柄 - 表格元素旋转控制点 -->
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
import { PPTTableElement } from '@/types/report/slides'
import { OperateResizeHandlers } from '@/types/report/edit'
import useCommonOperate from '../hooks/useCommonOperate'

import RotateHandler from './RotateHandler.vue'
import ResizeHandler from './ResizeHandler.vue'
import BorderLine from './BorderLine.vue'

export default defineComponent({
  name: 'table-element-operate',
  inheritAttrs: false,              // 不继承父组件属性
  components: {
    RotateHandler,               // 旋转手柄组件
    ResizeHandler,               // 缩放手柄组件
    BorderLine,                  // 边框线组件
  },
  props: {
    elementInfo: {                      // 表格元素信息对象
      type: Object as PropType<PPTTableElement>,
      required: true,
    },
    handlerVisible: {                   // 是否显示操作手柄
      type: Boolean,
      required: true,
    },
    rotateElement: {                    // 旋转元素功能函数
      type: Function as PropType<(element: PPTTableElement) => void>,
      required: true,
    },
    scaleElement: {                     // 缩放元素功能函数
      type: Function as PropType<(e: MouseEvent, element: PPTTableElement, command: OperateResizeHandlers) => void>,
      required: true,
    },
  },
  setup(props) {
    // 获取主store中的画布缩放比例
    const { canvasScale } = storeToRefs(useMainStore())

    // 获取表格元素的边框宽度，默认为1
    const outlineWidth = computed(() => props.elementInfo.outline.width || 1)

    // 计算表格元素缩放后的宽度（考虑画布缩放比例和边框宽度）
    const scaleWidth = computed(() => (props.elementInfo.width + outlineWidth.value) * canvasScale.value)
    // 计算表格元素缩放后的高度（考虑画布缩放比例）
    const scaleHeight = computed(() => props.elementInfo.height * canvasScale.value)

    // 使用通用操作Hook - 获取边框线、缩放手柄配置和文本元素缩放手柄
    const { textElementResizeHandlers, borderLines, resizeHandlers } = useCommonOperate(scaleWidth, scaleHeight)

    return {
      scaleWidth,                   // 缩放后的宽度
      textElementResizeHandlers,    // 文本元素缩放手柄配置
      borderLines,                  // 边框线配置
      resizeHandlers               // 缩放手柄配置
    }
  },
})
</script>