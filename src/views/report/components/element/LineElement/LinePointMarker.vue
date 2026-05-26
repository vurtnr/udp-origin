<template>
  <!-- SVG标记定义 - 定义线条端点的自定义标记 -->
  <marker
    :id="`${id}-${type}-${position}`"
    markerUnits="userSpaceOnUse"
    orient="auto"
    :markerWidth="size * 3"
    :markerHeight="size * 3"
    :refX="size * 1.5"
    :refY="size * 1.5"
  >
		<!-- 标记路径元素 - 渲染端点标记的形状（点或箭头） -->
		<path
      :d="path"
      :fill="color"
      :transform="`scale(${size * 0.3}, ${size * 0.3}) rotate(${rotate}, 5, 5)`"
    ></path>
	</marker>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入计算属性和组件定义
import { computed, defineComponent, PropType } from 'vue'

// 标记路径映射 - 定义不同类型标记的SVG路径
const pathMap = {
  dot: 'm0 5a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z',    // 圆点路径
  arrow: 'M0,0 L10,5 0,10 Z',                      // 箭头路径
}
// 旋转角度映射 - 定义不同位置标记的旋转角度
const rotateMap = {
  'arrow-start': 180, // 起始箭头旋转180度
  'arrow-end': 0,     // 结束箭头不旋转
}

export default defineComponent({
  name: 'line-point-marker',
  props: {
    // 标记ID - 用于唯一标识标记
    id: {
      type: String,
      required: true,
    },
    // 标记位置 - 指定是起始标记还是结束标记
    position: {
      type: String as PropType<'start' | 'end'>,
      required: true,
    },
    // 标记类型 - 指定标记的形状类型
    type: {
      type: String as PropType<'dot' | 'arrow'>,
      required: true,
    },
    // 标记颜色 - 控制标记的填充颜色
    color: {
      type: String,
    },
    // 基础尺寸 - 用于计算标记的实际尺寸
    baseSize: {
      type: Number,
      required: true,
    },
  },
  setup(props) {
    // 标记路径计算属性 - 根据标记类型返回对应的SVG路径
    const path = computed(() => pathMap[props.type])
    // 旋转角度计算属性 - 根据标记类型和位置返回旋转角度
    const rotate = computed(() => rotateMap[`${props.type}-${props.position}`] || 0)
    // 标记尺寸计算属性 - 根据基础尺寸计算实际尺寸，最小值为2
    const size = computed(() => props.baseSize < 2 ? 2 : props.baseSize)

    return {
      path,    // 标记路径
      rotate,  // 旋转角度
      size,    // 标记尺寸
    }
  },
})
</script>