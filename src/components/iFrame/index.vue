<template>
  <!-- iFrame组件容器：带有加载状态和自适应高度 -->
  <div v-loading="loading" :style="'height:' + height">
    <!-- iFrame元素：用于嵌入外部网页 -->
    <iframe :src="url" frameborder="no" style="width: 100%; height: 100%" scrolling="auto" class="iframe1"/>
  </div>
</template>

<script setup lang="ts">
// 导入Vue组合式API
import { ref, computed, onMounted } from 'vue'

// 定义组件属性
const props = defineProps({
  /**
   * 嵌入的网页URL
   */
  src: {
    type: String,
    required: true
  }
})

/**
 * iFrame高度：自适应浏览器窗口高度
 * 减去94.5px是为了适配页面其他元素的高度
 */
const height = ref(document.documentElement.clientHeight - 94.5 + "px;")

/**
 * 加载状态：控制加载动画的显示
 */
const loading = ref(true)

/**
 * 计算属性：获取嵌入的网页URL
 */
const url = computed(() => props.src)

/**
 * 组件挂载后的生命周期钩子
 */
onMounted(() => {
  // 300毫秒后隐藏加载动画
  setTimeout(() => {
    loading.value = false;
  }, 300);
  
  // 监听窗口大小变化，动态调整iFrame高度
  window.onresize = function temp() {
    height.value = document.documentElement.clientHeight - 94.5 + "px;";
  };
})
</script>
