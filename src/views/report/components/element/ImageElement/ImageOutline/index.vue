<template>
  <!-- 图片轮廓组件容器 - 根据裁剪形状渲染对应的轮廓组件 -->
  <div class="image-outline">
    <!-- 矩形轮廓 - 当裁剪形状为矩形时显示 -->
    <ImageRectOutline
      v-if="clipShape.type === 'rect'"
      :width="elementInfo.width"
      :height="elementInfo.height"
      :radius="clipShape.radius"
      :outline="elementInfo.outline"
    />
    <!-- 椭圆轮廓 - 当裁剪形状为椭圆时显示 -->
    <ImageEllipseOutline
      v-else-if="clipShape.type === 'ellipse'"
      :width="elementInfo.width"
      :height="elementInfo.height"
      :outline="elementInfo.outline"
    />
    <!-- 多边形轮廓 - 当裁剪形状为多边形时显示 -->
    <ImagePolygonOutline
      v-else-if="clipShape.type === 'polygon'"
      :width="elementInfo.width"
      :height="elementInfo.height"
      :outline="elementInfo.outline"
      :createPath="clipShape.createPath"
    />
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入计算属性、组件定义和类型定义
import { computed, defineComponent, PropType } from 'vue'
// PPT图片元素类型导入 - 定义图片元素的数据结构
import { PPTImageElement } from '@/types/report/slides'
// 图片裁剪相关Hook导入 - 用于获取裁剪形状信息
import useClipImage from '../useClipImage'

// 矩形轮廓组件导入
import ImageRectOutline from './ImageRectOutline.vue'
// 椭圆轮廓组件导入
import ImageEllipseOutline from './ImageEllipseOutline.vue'
// 多边形轮廓组件导入
import ImagePolygonOutline from './ImagePolygonOutline.vue'

export default defineComponent({
  name: 'image-outline',
  components: {
    ImageRectOutline,
    ImageEllipseOutline,
    ImagePolygonOutline,
  },
  props: {
    // 元素信息属性 - 包含图片元素的所有属性信息
    elementInfo: {
      type: Object as PropType<PPTImageElement>,
      required: true,
    },
  },
  setup(props) {
    // 从元素信息中提取裁剪数据
    const clip = computed(() => props.elementInfo.clip)
    // 使用裁剪图片Hook获取裁剪形状信息
    const { clipShape } = useClipImage(clip)

    return {
      clipShape, // 裁剪形状信息
    }
  },
})
</script>