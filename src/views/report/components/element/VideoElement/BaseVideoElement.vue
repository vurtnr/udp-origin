<template>
  <!-- 基础视频元素容器 - 绝对定位，包含视频的所有内容 -->
  <div class="base-element-video"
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
      <!-- 元素内容区域 - 显示视频封面图和播放图标 -->
<!--      <div class="element-content" :style="{ backgroundImage: `url(${elementInfo.poster})` }">-->
        <div class="element-content">
        <!-- 播放图标组件 -->
        <IconPlayOne class="icon" />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { PPTVideoElement } from '@/types/report/slides'

export default defineComponent({
  name: 'base-element-video',
  props: {
    // 视频元素信息，包含位置、尺寸、源文件等属性
    elementInfo: {
      type: Object as PropType<PPTVideoElement>,
      required: true,
    },
  },
})
</script>

<style lang="scss" scoped>
// 基础视频元素容器样式 - 绝对定位布局
.base-element-video {
  position: absolute;
}

// 旋转包装器样式 - 支持元素旋转
.rotate-wrapper {
  width: 100%;
  height: 100%;
}

// 元素内容区域样式 - 显示视频封面和播放图标
.element-content {
  width: 100%;
  height: 100%;
  background-color: #000;        // 黑色背景
  background-position: center;    // 背景图片居中显示
  background-size: contain;       // 背景图片完整显示
  background-repeat: no-repeat;   // 背景图片不重复
  display: flex;                  // 使用Flexbox布局
  justify-content: center;        // 水平居中对齐
  align-items: center;            // 垂直居中对齐
}

// 播放图标样式 - 大尺寸灰色播放按钮
.icon {
  font-size: 140px;               // 图标尺寸
  color: #aaa;                    // 图标颜色
}
</style>
