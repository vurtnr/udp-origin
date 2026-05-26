<template>
  <!-- 屏幕卡片元素容器 - 绝对定位，包含位置、尺寸和旋转信息 -->
  <div class="screen-element-video"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转包装器 - 用于实现元素的旋转效果 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容区域 - 包含屏幕卡片包装器 -->
      <div class="element-content ss">
        <!-- 卡片包装器组件 - 只有在当前幻灯片中才渲染 -->
        <CardWrap
          v-if="inCurrentSlide"
          :width="elementInfo.width"
          :height="elementInfo.height"
          :scale="scale"
          :cardInfo="elementInfo"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, inject, PropType, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { PPTCardElement } from '@/types/report/slides'
import { injectKeySlideId, injectKeySlideScale } from '@/types/report/injectKey'

import CardWrap from './CardWrap/index.vue'

export default defineComponent({
  name: 'screen-element-card',
  components: {
    CardWrap,
  },
  props: {
    // 卡片元素信息 - 包含位置、尺寸、旋转角度和卡片数据等属性
    elementInfo: {
      type: Object as PropType<PPTCardElement>,
      required: true,
    },
  },
  setup() {
    // 从幻灯片存储获取当前幻灯片信息
    const { currentSlide } = storeToRefs(useSlidesStore())

    // 注入幻灯片缩放比例（默认值为1）
    const scale = inject(injectKeySlideScale) || ref(1)
    // 注入幻灯片ID（默认为空字符串）
    const slideId = inject(injectKeySlideId) || ref('')

    // 计算属性：判断当前卡片是否在当前幻灯片中
    const inCurrentSlide = computed(() => currentSlide.value.id === slideId.value)

    return {
      scale,              // 幻灯片缩放比例
      inCurrentSlide,     // 是否在当前幻灯片中
    }
  },
})
</script>

<style lang="scss" scoped>
/* 屏幕元素视频样式 - 绝对定位用于精确布局 */
.screen-element-video {
  position: absolute;
}
/* 旋转包装器样式 - 占满父容器实现旋转效果 */
.rotate-wrapper {
  width: 100%;
  height: 100%;
}
/* 元素内容样式 - 占满包装器空间 */
.element-content {
  width: 100%;
  height: 100%;
}
</style>