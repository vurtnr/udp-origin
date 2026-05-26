<template>
  <!-- 基础线条元素容器 - 包含线条元素的所有显示和定位功能 -->
  <div
    class="base-element-line"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
    }"
  >
    <!-- 元素内容区域 - 线条内容的主要容器，支持阴影效果 -->
    <div
      class="element-content"
      :style="{ filter: shadowStyle ? `drop-shadow(${shadowStyle})` : '' }"
    >
      <!-- 线条SVG渲染器 - 渲染线条和端点标记 -->
      <svg
        overflow="visible"
        :width="svgWidth"
        :height="svgHeight"
      >
        <!-- SVG定义区域 - 定义线条的端点标记 -->
        <defs>
          <!-- 起点标记 - 如果线条有起点标记，则显示 -->
          <LinePointMarker
            v-if="elementInfo.points[0]"
            :id="elementInfo.id"
            position="start"
            :type="elementInfo.points[0]"
            :color="elementInfo.color"
            :baseSize="elementInfo.width"
          />
          <!-- 终点标记 - 如果线条有终点标记，则显示 -->
          <LinePointMarker
            v-if="elementInfo.points[1]"
            :id="elementInfo.id"
            position="end"
            :type="elementInfo.points[1]"
            :color="elementInfo.color"
            :baseSize="elementInfo.width"
          />
        </defs>
				<!-- 线条路径元素 - 渲染线条的主要部分 -->
				<path
          :d="path"
          :stroke="elementInfo.color"
          :stroke-width="elementInfo.width"
          :stroke-dasharray="lineDashArray"
          fill="none"
          stroke-linecap
          stroke-linejoin
          stroke-miterlimit
          :marker-start="elementInfo.points[0] ? `url(#${elementInfo.id}-${elementInfo.points[0]}-start)` : ''"
          :marker-end="elementInfo.points[1] ? `url(#${elementInfo.id}-${elementInfo.points[1]}-end)` : ''"
        ></path>
			</svg>
    </div>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入计算属性和组件定义
import { computed, defineComponent, PropType } from 'vue'
// PPT 线条元素类型导入 - 定义线条元素的数据结构
import { PPTLineElement } from '@/types/report/slides'
// 线条路径工具函数导入 - 用于计算线条的路径
import { getLineElementPath } from '@/utils/report/element'
// 元素阴影Hook导入 - 用于处理元素阴影效果
import useElementShadow from '@/views/report/components/element/hooks/useElementShadow'

// 线条端点标记组件导入
import LinePointMarker from './LinePointMarker.vue'

export default defineComponent({
  name: 'base-element-line',
  components: {
    LinePointMarker, // 线条端点标记组件
  },
  props: {
    // 元素信息属性 - 包含线条元素的所有属性信息
    elementInfo: {
      type: Object as PropType<PPTLineElement>,
      required: true,
    },
  },
  setup(props) {
    // 计算阴影效果 - 监听元素的阴影属性变化
    const shadow = computed(() => props.elementInfo.shadow)
    // 使用元素阴影Hook获取阴影样式
    const { shadowStyle } = useElementShadow(shadow)

    // SVG宽度计算属性 - 根据线条起点和终点计算SVG宽度，最小24px
    const svgWidth = computed(() => {
      const width = Math.abs(props.elementInfo.start[0] - props.elementInfo.end[0])
      return width < 24 ? 24 : width
    })
    // SVG高度计算属性 - 根据线条起点和终点计算SVG高度，最小24px
    const svgHeight = computed(() => {
      const height = Math.abs(props.elementInfo.start[1] - props.elementInfo.end[1])
      return height < 24 ? 24 : height
    })

    // 线条虚线样式数组 - 根据线条样式返回虚线数组
    const lineDashArray = computed(() => props.elementInfo.style === 'dashed' ? '10, 5' : '0, 0')

    // 线条路径计算属性 - 使用工具函数计算线条的实际路径
    const path = computed(() => {
      return getLineElementPath(props.elementInfo)
    })

    return {
      shadowStyle,    // 阴影样式
      svgWidth,       // SVG宽度
      svgHeight,      // SVG高度
      lineDashArray,  // 线条虚线样式
      path,           // 线条路径
    }
  },
})
</script>

<style lang="scss" scoped>
// 基础线条元素容器样式 - 绝对定位的元素容器
.base-element-line {
  position: absolute;
}

// 元素内容区域样式 - 线条内容的主要容器
.element-content {
  width: 100%;
  height: 100%;
  position: relative;

  // SVG元素样式 - 线条渲染的SVG样式
  svg {
    transform-origin: 0 0; // 变换原点设置为左上角
    overflow: visible;     // SVG内容溢出时可见
  }
}
</style>