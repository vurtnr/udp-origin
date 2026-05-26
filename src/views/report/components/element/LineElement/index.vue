<template>
  <!-- 可编辑线条元素容器 - 支持用户交互的线条元素 -->
  <div
    class="editable-element-shape"
    :class="{ 'lock': elementInfo.lock }"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
    }"
  >
    <!-- 元素内容区域 - 线条内容的主要容器，支持阴影效果和交互 -->
    <div
      class="element-content"
      :style="{ filter: shadowStyle ? `drop-shadow(${shadowStyle})` : '' }"
      @mousedown="$event => handleSelectElement($event)"
    >

      <!--      <svg>-->
      <!--        &lt;!&ndash; 1. 定义可复用的 marker &ndash;&gt;-->
      <!--        <defs>-->
      <!--        -->
      <!--        </defs>-->

      <!--        &lt;!&ndash; 2. 使用 marker-end 引用 &ndash;&gt;-->
      <!--&lt;!&ndash;        <line&ndash;&gt;-->
      <!--&lt;!&ndash;          x1="50" y1="50" x2="200" y2="50"&ndash;&gt;-->
      <!--&lt;!&ndash;          stroke="red"&ndash;&gt;-->
      <!--&lt;!&ndash;          stroke-width="2"&ndash;&gt;-->
      <!--&lt;!&ndash;          :marker-end="`url(#${elementInfo.id})`"&ndash;&gt;-->
      <!--&lt;!&ndash;        />&ndash;&gt;-->
      <!--      </svg>-->

      <!-- 线条SVG渲染器 - 渲染线条和端点标记 -->
      <svg
        overflow="visible"
        :width="svgWidth"
        :height="svgHeight"
      >
        <!--        <defs>-->
        <!--          <LinePointMarker-->
        <!--            v-if="elementInfo.points[0]"-->
        <!--            :id="elementInfo.id"-->
        <!--            position="start"-->
        <!--            :type="elementInfo.points[0]"-->
        <!--            :color="elementInfo.color"-->
        <!--            :baseSize="elementInfo.width"-->
        <!--          />-->
        <!--          <LinePointMarker-->
        <!--            v-if="elementInfo.points[1]"-->
        <!--            :id="elementInfo.id"-->
        <!--            position="end"-->
        <!--            :type="elementInfo.points[1]"-->
        <!--            :color="elementInfo.color"-->
        <!--            :baseSize="elementInfo.width"-->
        <!--          />-->
        <!--        </defs>-->
<!--        <marker-->
<!--          v-if="elementInfo.points[0]"-->
<!--          :id="elementInfo.id"-->
<!--          :viewBox="'-5 -5 10 10'"-->
<!--          refX="0"-->
<!--          refY="0"-->
<!--          markerWidth="6"-->
<!--          markerHeight="6"-->
<!--          orient="auto-start-reverse"-->
<!--          fill="currentColor"-->
<!--        >-->
<!--          <path v-if="elementInfo.points[0]==='arrow'" d="M-5,-5 L0,0 L-5,5"  :fill="elementInfo.color"/>-->
<!--          <path v-else d="m0 5a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z" :transform="`scale(${size * 0.3}, ${size * 0.3}) rotate(0, 5, 5)`"  :fill="elementInfo.color"/>-->
<!--        </marker>-->
        <!-- 终点标记 - 定义线条终点的自定义标记 -->
        <marker
          v-if="elementInfo.points[1]"
          :id="elementInfo.id"
          viewBox="0 -5 10 10"
          refX="6"
          refY="0"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <!-- 箭头标记路径 - 如果终点是箭头类型 -->
          <path v-if="elementInfo.points[1]==='arrow'" d="M0,-5 L10,0 L0,5"  :fill="elementInfo.color"/>
          <!-- 圆点标记 - 如果终点是圆点类型 -->
          <circle v-else
            cx="6"
            cy="0"
            r="4"
            :fill="elementInfo.color"
          />
        </marker>
        <!-- 线条可见路径 - 渲染线条的主要可见部分 -->
        <path
          class="line-point"
          :d="path"
          :stroke="elementInfo.color"
          :stroke-width="elementInfo.width"
          :stroke-dasharray="lineDashArray"
          fill="none"
          stroke-linecap
          stroke-linejoin
          stroke-miterlimit
          :marker-start="elementInfo.points[0] ? `url(#${elementInfo.id}` : ''"
          :marker-end="elementInfo.points[1] ? `url(#${elementInfo.id}` : ''"
        ></path>
        <!-- 线条交互路径 - 透明的宽线条用于鼠标交互和右键菜单 -->
        <path
          class="line-path"
          :d="path"
          stroke="transparent"
          stroke-width="20"
          fill="none"
          v-contextmenu="contextmenus"
        ></path>
      </svg>
    </div>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入计算属性和组件定义
import { computed, defineComponent, PropType, ref } from 'vue'
// PPT 线条元素类型导入 - 定义线条元素的数据结构
import { PPTLineElement } from '@/types/report/slides'
// 线条路径工具函数导入 - 用于计算线条的路径
import { getLineElementPath } from '@/utils/report/element'
// 右键菜单项类型导入 - 定义右键菜单的数据结构
import { ContextmenuItem } from '@/components/report/Contextmenu/types'
// 元素阴影Hook导入 - 用于处理元素阴影效果
import useElementShadow from '@/views/report/components/element/hooks/useElementShadow'

// 线条端点标记组件导入
import LinePointMarker from './LinePointMarker.vue'

export default defineComponent({
  name: 'editable-element-shape',
  components: {
    LinePointMarker, // 线条端点标记组件
  },
  props: {
    // 元素信息属性 - 包含线条元素的所有属性信息
    elementInfo: {
      type: Object as PropType<PPTLineElement>,
      required: true,
    },
    // 选择元素函数 - 用于处理元素选择事件
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTLineElement, canMove?: boolean) => void>,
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
    const lineDashArray = computed(() => props.elementInfo.style === 'dashed' ? '10 6' : '0 0')

    // 线条路径计算属性 - 使用工具函数计算线条的实际路径
    const path = computed(() => {
      return getLineElementPath(props.elementInfo)
    })

    // 旋转角度映射 - 定义不同位置标记的旋转角度
    const rotateMap = {
      'arrow-start': 180, // 起始箭头旋转180度
      'arrow-end': 0,     // 结束箭头不旋转
    }

    // 标记尺寸计算属性 - 根据基础尺寸计算实际尺寸，最小值为2
    const size = computed(() => props.elementInfo.width < 2 ? 2 : props.elementInfo.width)

    // 圆心坐标（示例用 50,50）
    const centerX = 50;
    const centerY = 50;
    // 半径 2px
    const radius = 2;

    // 计算 path 的 d 属性值 - 用于圆点标记的路径
    const dotD = ref(`
  M ${centerX} ${centerY}
  m -${radius} 0
  a ${radius} ${radius} 0 1 0 ${radius * 2} 0
  a ${radius} ${radius} 0 1 0 -${radius * 2} 0
`);

    // SVG 视图范围（覆盖圆心和圆点）
    const viewBox = ref(`0 0 ${centerX + radius * 2} ${centerY + radius * 2}`);

    return {
      handleSelectElement, // 处理元素选择事件
      shadowStyle,         // 阴影样式
      svgWidth,            // SVG宽度
      svgHeight,           // SVG高度
      lineDashArray,       // 线条虚线样式
      path,                // 线条路径
      size,                // 标记尺寸
      dotD                 // 圆点标记路径
    }
  },
})
</script>

<style lang="scss" scoped>
// 可编辑线条元素容器样式 - 绝对定位的元素容器
.editable-element-shape {
  position: absolute;
  pointer-events: none; // 禁用默认指针事件，使用子元素的事件

  // 锁定状态下的线条样式
  &.lock {
    .line-path, .line-point {
      cursor: default; // 锁定时鼠标样式为默认
    }
  }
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

// 线条路径和线条点样式 - 启用指针事件和移动光标
.line-path, .line-point {
  pointer-events: all; // 启用所有指针事件
  cursor: move;        // 鼠标样式为移动
}
</style>