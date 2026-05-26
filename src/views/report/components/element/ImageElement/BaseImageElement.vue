<template>
  <!-- 基础图片元素容器 - 绝对定位的图片元素容器 -->
  <div
    class="base-element-image"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转包装器 - 处理图片元素的旋转 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容区域 - 图片的渲染区域 -->
      <div
        class="element-content"
        :style="{
          filter: shadowStyle ? `drop-shadow(${shadowStyle})` : '',
          transform: flipStyle,
        }"
      >
        <!-- 图片轮廓组件 - 显示图片的边框和选择状态 -->
        <ImageOutline :elementInfo="elementInfo" />

        <!-- 图片内容区域 - 图片裁剪和显示区域 -->
        <div class="image-content" :style="{ clipPath: clipShape.style }">
          <!-- 图片元素 - 实际的图片内容 -->
          <img
            :src="elementInfo.src"
            :draggable="false"
            :style="{
              top: imgPosition.top,
              left: imgPosition.left,
              width: imgPosition.width,
              height: imgPosition.height,
              filter: filter,
            }"
            alt=""
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入计算属性、组件定义和属性类型
import { computed, defineComponent, PropType } from 'vue'
// PPT图片元素类型导入 - 定义图片元素的数据结构
import { PPTImageElement } from '@/types/report/slides'
// 元素阴影钩子导入 - 用于处理图片元素的阴影效果
import useElementShadow from '@/views/report/components/element/hooks/useElementShadow'
// 元素翻转钩子导入 - 用于处理图片元素的水平/垂直翻转
import useElementFlip from '@/views/report/components/element/hooks/useElementFlip'
// 图片裁剪逻辑钩子导入 - 用于处理图片的裁剪形状和位置
import useClipImage from './useClipImage'
// 图片滤镜钩子导入 - 用于处理图片的滤镜效果
import useFilter from './useFilter'

// 图片轮廓组件导入 - 用于显示图片的边框和选择状态
import ImageOutline from './ImageOutline/index.vue'

export default defineComponent({
  name: 'base-element-image',
  components: {
    ImageOutline,
  },
  props: {
    // 图片元素信息属性 - 包含图片的位置、大小、源、裁剪、滤镜等配置信息
    elementInfo: {
      type: Object as PropType<PPTImageElement>,
      required: true,
    },
  },
  setup(props) {
    // 阴影效果计算 - 从元素信息中获取阴影配置
    const shadow = computed(() => props.elementInfo.shadow)
    const { shadowStyle } = useElementShadow(shadow)

    // 水平翻转计算 - 从元素信息中获取水平翻转状态
    const flipH = computed(() => props.elementInfo.flipH)
    // 垂直翻转计算 - 从元素信息中获取垂直翻转状态
    const flipV = computed(() => props.elementInfo.flipV)
    const { flipStyle } = useElementFlip(flipH, flipV)

    // 裁剪配置计算 - 从元素信息中获取裁剪配置
    const clip = computed(() => props.elementInfo.clip)
    const { clipShape, imgPosition } = useClipImage(clip)

    // 滤镜配置计算 - 从元素信息中获取滤镜配置
    const filters = computed(() => props.elementInfo.filters)
    const { filter } = useFilter(filters)

    return {
      imgPosition,
      filter,
      flipStyle,
      shadowStyle,
      clipShape,
    }
  },
})
</script>

<style lang="scss" scoped>
.base-element-image {
  // 基础图片元素容器 - 绝对定位
  position: absolute;
}
.rotate-wrapper {
  // 旋转包装器 - 占满容器
  width: 100%;
  height: 100%;
}
.element-content {
  // 元素内容区域 - 占满容器，相对定位
  width: 100%;
  height: 100%;
  position: relative;

  .image-content {
    // 图片内容区域 - 占满容器，隐藏溢出，相对定位
    width: 100%;
    height: 100%;
    overflow: hidden;
    position: relative;
  }

  img {
    // 图片元素 - 绝对定位
    position: absolute;
  }
}
</style>