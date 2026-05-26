<template>
  <!-- 屏幕视频元素容器 - 绝对定位，包含可播放视频的所有内容 -->
  <div class="screen-element-video"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转包装器 - 应用元素的旋转变换 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容区域 - 包含可播放的视频组件 -->
      <div class="element-content">
        <!-- 视频播放器组件 - 仅在当前幻灯片中显示 -->
        <VideoPlayer
          v-if="inCurrentSlide"
          :width="elementInfo.width"
          :height="elementInfo.height"
          :src="elementInfo.src"
          :poster="elementInfo.poster"
          :scale="scale"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, inject, PropType, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { PPTVideoElement } from '@/types/report/slides'
import { injectKeySlideId, injectKeySlideScale } from '@/types/report/injectKey'

import VideoPlayer from './VideoPlayer/index.vue'

export default defineComponent({
  name: 'screen-element-video',
  components: {
    VideoPlayer,
  },
  props: {
    // 视频元素信息，包含位置、尺寸、源文件等属性
    elementInfo: {
      type: Object as PropType<PPTVideoElement>,
      required: true,
    },
  },
  setup() {
    // 获取当前幻灯片信息
    const { currentSlide } = storeToRefs(useSlidesStore())

    // 注入幻灯片缩放比例和ID
    const scale = inject(injectKeySlideScale) || ref(1)
    const slideId = inject(injectKeySlideId) || ref('')

    // 计算是否在当前幻灯片中 - 用于控制视频播放器的显示
    const inCurrentSlide = computed(() => currentSlide.value.id === slideId.value)

    return {
      scale,
      inCurrentSlide,
    }
  },
})
</script>

<style lang="scss" scoped>
// 屏幕视频元素容器样式 - 绝对定位布局
.screen-element-video {
  position: absolute;
}

// 旋转包装器样式 - 支持元素旋转
.rotate-wrapper {
  width: 100%;
  height: 100%;
}

// 元素内容区域样式 - 包含视频播放器组件
.element-content {
  width: 100%;
  height: 100%;
}
</style>