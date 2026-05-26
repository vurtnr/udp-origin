<template>
  <!-- 基础卡片元素容器 - 绝对定位，包含位置、尺寸和旋转信息 -->
  <div class="base-element-card"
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
      <!-- 元素内容区域 - 使用背景图片作为卡片海报 -->
<!--      <div class="element-content" :style="{ backgroundImage: `url(${elementInfo.poster})` }">-->
        <div class="element-content">
       <!-- 卡片包装组件 - 负责实际的卡片内容渲染 -->
       <CardWrap
        :width="elementInfo.width"
        :height="elementInfo.height"
        :src="elementInfo.src"
        :scale="canvasScale"
        :cardInfo="elementInfo"
      />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { PPTCardElement } from '@/types/report/slides'
import CardWrap from './CardWrap/index.vue'
import {storeToRefs} from "pinia";
import {useMainStore} from "@/store/report";

export default defineComponent({
  name: 'base-element-card',
  components: {
    CardWrap,
  },
  props: {
    // 卡片元素信息 - 包含位置、尺寸、旋转角度、海报图片和源地址等属性
    elementInfo: {
      type: Object as PropType<PPTCardElement>,
      required: true,
    },
  },
  setup(props) {
    // 从主存储获取画布缩放比例，用于响应式调整卡片显示
    const { canvasScale } = storeToRefs(useMainStore())

    return {
      canvasScale
    }
  }
})




</script>

<style lang="scss" scoped>
/* 基础卡片元素样式 - 绝对定位用于精确布局 */
.base-element-card {
  position: absolute;
}
/* 旋转包装器样式 - 占满父容器实现旋转效果 */
.rotate-wrapper {
  width: 100%;
  height: 100%;
}
/* 元素内容样式 - 居中对齐，使用背景图片作为海报 */
.element-content {
  width: 100%;
  height: 100%;
  //background-color: #000;
  //background-position: center;
  //background-size: contain;
  //background-repeat: no-repeat;
  display: flex;
  justify-content: center;
  align-items: center;
}
/* 图标样式 - 灰色大号图标用于占位显示 */
.icon {
  font-size: 140px;
  color: #aaa;
}
</style>
