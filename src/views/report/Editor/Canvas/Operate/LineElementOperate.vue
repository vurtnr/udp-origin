<template>
  <!-- 线条元素操作器主容器 - 为线条元素提供端点和控制点拖拽 -->
  <div class="line-element-operate">
    <!-- 操作手柄容器 - 当显示手柄时显示线条控制点 -->
    <template v-if="handlerVisible">
      <!-- 缩放手柄 - 线条的端点和控制点 -->
      <ResizeHandler
        class="operate-resize-handler"
        v-for="point in resizeHandlers"
        :key="point.handler"
        :style="point.style"
        @mousedown.stop="$event => dragLineElement($event, elementInfo, point.handler)"
      />

      <!-- SVG画布 - 用于绘制线条的锚点辅助线 -->
      <svg
        :width="svgWidth || 1"                 
        :height="svgHeight || 1"                 
        :stroke="elementInfo.color"              
        overflow="visible"                       
        :style="{ transform: `scale(${canvasScale})` }" 
      >
        <!-- 曲线控制线 - 显示曲线控制点与端点的连接线 -->
        <template v-if="elementInfo.curve">
          <g>
            <!-- 第一条锚点线：起点到曲线控制点 -->
            <line class="anchor-line" :x1="elementInfo.start[0]" :y1="elementInfo.start[1]" :x2="elementInfo.curve[0]" :y2="elementInfo.curve[1]"></line>
            <!-- 第二条锚点线：终点到曲线控制点 -->
            <line class="anchor-line" :x1="elementInfo.end[0]" :y1="elementInfo.end[1]" :x2="elementInfo.curve[0]" :y2="elementInfo.curve[1]"></line>
          </g>
        </template>

        <!-- 贝塞尔曲线控制线 - 显示贝塞尔曲线的两个控制点与端点的连接线 -->
        <template v-if="elementInfo.cubic">
          <g v-for="(item, index) in elementInfo.cubic" :key="index">
            <!-- 第一个控制点与起点连接 -->
            <line class="anchor-line" v-if="index === 0" :x1="elementInfo.start[0]" :y1="elementInfo.start[1]" :x2="item[0]" :y2="item[1]"></line>
            <!-- 第二个控制点与终点连接 -->
            <line class="anchor-line" v-if="index === 1" :x1="elementInfo.end[0]" :y1="elementInfo.end[1]" :x2="item[0]" :y2="item[1]"></line>
          </g>
        </template>
      </svg>
    </template>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'
import { PPTLineElement } from '@/types/report/slides'
import { OperateLineHandlers } from '@/types/report/edit'

import ResizeHandler from './ResizeHandler.vue'

export default defineComponent({
  name: 'line-element-operate',
  inheritAttrs: false,              // 不继承父组件属性
  components: {
    ResizeHandler,               // 缩放手柄组件
  },
  props: {
    elementInfo: {                      // 线条元素信息对象
      type: Object as PropType<PPTLineElement>,
      required: true,
    },
    handlerVisible: {                   // 是否显示操作手柄
      type: Boolean,
      required: true,
    },
    dragLineElement: {                  // 拖拽线条元素功能函数
      type: Function as PropType<(e: MouseEvent, element: PPTLineElement, command: OperateLineHandlers) => void>,
      required: true,
    },
  },
  setup(props) {
    // 获取主store中的画布缩放比例
    const { canvasScale } = storeToRefs(useMainStore())

    // 计算SVG画布宽度（取线条起点和终点的最大X坐标）
    const svgWidth = computed(() => Math.max(props.elementInfo.start[0], props.elementInfo.end[0]))
    // 计算SVG画布高度（取线条起点和终点的最大Y坐标）
    const svgHeight = computed(() => Math.max(props.elementInfo.start[1], props.elementInfo.end[1]))

    // 计算线条的控制手柄配置 - 根据线条类型显示不同的控制点
    const resizeHandlers = computed(() => {
      const handlers = [
        {
          handler: OperateLineHandlers.START,              // 线条起点
          style: {
            left: props.elementInfo.start[0] * canvasScale.value + 'px',
            top: props.elementInfo.start[1] * canvasScale.value + 'px',
          }
        },
        {
          handler: OperateLineHandlers.END,                // 线条终点
          style: {
            left: props.elementInfo.end[0] * canvasScale.value + 'px',
            top: props.elementInfo.end[1] * canvasScale.value + 'px',
          }
        },
      ]

      // 处理曲线或折线控制点
      if (props.elementInfo.curve || props.elementInfo.broken) {
        const ctrlHandler = (props.elementInfo.curve || props.elementInfo.broken) as [number, number]

        handlers.push({
          handler: OperateLineHandlers.C,                  // 曲线控制点
          style: {
            left: ctrlHandler[0] * canvasScale.value + 'px',
            top: ctrlHandler[1] * canvasScale.value + 'px',
          }
        })
      }
      // 处理贝塞尔曲线的两个控制点
      else if (props.elementInfo.cubic) {
        const [ctrlHandler1, ctrlHandler2] = props.elementInfo.cubic

        handlers.push({
          handler: OperateLineHandlers.C1,                 // 贝塞尔曲线第一个控制点
          style: {
            left: ctrlHandler1[0] * canvasScale.value + 'px',
            top: ctrlHandler1[1] * canvasScale.value + 'px',
          }
        })
        handlers.push({
          handler: OperateLineHandlers.C2,                 // 贝塞尔曲线第二个控制点
          style: {
            left: ctrlHandler2[0] * canvasScale.value + 'px',
            top: ctrlHandler2[1] * canvasScale.value + 'px',
          }
        })
      }

      return handlers
    })

    return {
      svgWidth,                // SVG画布宽度
      svgHeight,               // SVG画布高度
      canvasScale,             // 画布缩放比例
      resizeHandlers,          // 缩放手柄配置
    }
  },
})
</script>

<style lang="scss" scoped>
// SVG画布样式 - 用于绘制线条辅助线
svg {
  position: absolute;          // 绝对定位
  left: 0;                    // 左侧位置
  top: 0;                     // 顶部位置
  pointer-events: none;       // 禁用指针事件（只用于显示）
  transform-origin: 0 0;      // 变换原点（左上角）
}

// 锚点线样式 - 用于显示曲线控制点的辅助线
.anchor-line {
  stroke-width: 1px;          // 线宽1px
  stroke-dasharray: 5 5;      // 虚线样式（5px实线，5px空白）
  opacity: .5;                // 半透明
}
</style>