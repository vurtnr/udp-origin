<template>
  <!-- 元素轮廓SVG组件 - 显示元素的选择边框和样式 -->
  <svg
    class="element-outline"
    v-if="outline"
    overflow="visible"
    :width="width"
    :height="height"
  >
    <!-- 轮廓路径元素 - 绘制矩形边框 -->
    <path
      vector-effect="non-scaling-stroke"
      stroke-linecap="butt"
      stroke-miterlimit="8"
      fill="transparent"
      :d="`M0,0 L${width},0 L${width},${height} L0,${height} Z`"
      :stroke="outlineColor"
      :stroke-width="outlineWidth"
      :stroke-dasharray="outlineStyle === 'dashed' ? '10 6' : '0 0'"
    ></path>
	</svg>
</template>

<script lang="ts">
// Vue 3 API导入 - 引入属性类型、组件定义和响应式引用
import { PropType, defineComponent, toRef } from 'vue'
// PPT元素轮廓类型导入 - 定义元素轮廓的数据结构
import { PPTElementOutline } from '@/types/report/slides'
// 元素轮廓钩子导入 - 负责处理元素轮廓的逻辑和样式
import useElementOutline from '@/views/report/components/element/hooks/useElementOutline'

export default defineComponent({
  name: 'element-outline',
  props: {
    // 轮廓宽度属性 - 元素的宽度，用于计算轮廓路径
    width: {
      type: Number,
      required: true,
    },
    // 轮廓高度属性 - 元素的高度，用于计算轮廓路径
    height: {
      type: Number,
      required: true,
    },
    // 轮廓配置对象属性 - 包含轮廓的颜色、宽度、样式等配置信息
    outline: {
      type: Object as PropType<PPTElementOutline>
    },
  },
  setup(props) {
    // 使用元素轮廓钩子 - 处理轮廓的样式和行为逻辑
    const {
      outlineWidth,
      outlineStyle,
      outlineColor,
    } = useElementOutline(toRef(props, 'outline'))

    return {
      outlineWidth,
      outlineStyle,
      outlineColor,
    }
  },
})
</script>

<style lang="scss" scoped>
svg {
  // SVG元素样式 - 设置绝对定位和可见性
  overflow: visible;
  position: absolute;
  top: 0;
  left: 0;
}
</style>