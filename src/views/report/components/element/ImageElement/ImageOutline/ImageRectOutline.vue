<template>
  <!-- 矩形轮廓SVG元素 - 用于绘制图片的矩形轮廓线 -->
  <svg
    class="image-rect-outline"
    v-if="outline"
    overflow="visible"
    :width="width"
    :height="height"
  >
    <!-- 矩形路径元素 - 根据元素尺寸和轮廓样式绘制矩形边框 -->
    <rect
      vector-effect="non-scaling-stroke"
      stroke-linecap="butt"
      stroke-miterlimit="8"
      stroke-linejoin
      fill="transparent"
      :rx="radius"
      :ry="radius"
      :width="width"
      :height="height"
      :stroke="outlineColor"
      :stroke-width="outlineWidth"
      :stroke-dasharray="outlineStyle === 'dashed' ? '10 6' : '0 0'"
    ></rect>
  </svg>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入类型定义、组件定义和响应式引用
import { PropType, defineComponent, toRef } from 'vue'
// PPT元素轮廓类型导入 - 定义元素轮廓的数据结构
import { PPTElementOutline } from '@/types/report/slides'
// 元素轮廓Hook导入 - 用于处理元素轮廓相关的逻辑
import useElementOutline from '@/views/report/components/element/hooks/useElementOutline'

export default defineComponent({
  name: 'image-rect-outline',
  props: {
    // 宽度属性 - 矩形轮廓的宽度
    width: {
      type: Number,
      required: true,
    },
    // 高度属性 - 矩形轮廓的高度
    height: {
      type: Number,
      required: true,
    },
    // 轮廓属性 - 包含轮廓样式、颜色、宽度等信息
    outline: {
      type: Object as PropType<PPTElementOutline>
    },
    // 圆角半径属性 - 矩形轮廓的圆角大小
    radius: {
      type: String,
      default: '0',
    },
  },
  setup(props) {
    // 使用元素轮廓Hook获取轮廓样式信息
    const {
      outlineWidth, // 轮廓线宽度
      outlineStyle, // 轮廓线样式（实线/虚线）
      outlineColor, // 轮廓线颜色
    } = useElementOutline(toRef(props, 'outline'))

    return {
      outlineWidth,   // 轮廓线宽度
      outlineStyle,   // 轮廓线样式
      outlineColor,   // 轮廓线颜色
    }
  },
})
</script>

<style lang="scss" scoped>
svg {
  overflow: visible;
  position: absolute;
  z-index: 2;
  top: 0;
  left: 0;
}
</style>