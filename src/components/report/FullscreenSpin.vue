<!-- 全屏加载动画组件 -->
<template>
  <div class="fullscreen-spin" v-if="loading"><Spin :tip="tip" size="large" /></div> <!-- 条件渲染：加载状态下显示全屏加载动画 -->
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'fullscreen-spin',
  props: {
    /** 加载状态 */
    loading: {
      type: Boolean,
      default: false,
    },
    /** 加载提示文本 */
    tip: {
      type: String,
      default: '',
    },
  },
})
</script>

<style lang="scss" scoped>
/* 全屏加载动画样式 */
.fullscreen-spin {
  position: fixed; /* 固定定位 */
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100; /* 高层级确保显示在最上层 */
  display: flex;
  justify-content: center; /* 水平居中 */
  align-items: center; /* 垂直居中 */
  background-color: rgba($color: #f1f1f1, $alpha: .7); /* 半透明背景 */
}
</style>