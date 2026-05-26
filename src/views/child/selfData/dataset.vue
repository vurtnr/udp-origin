<template>
  <!-- 数据集管理页面主容器 -->
  <!-- 标题卡片组件，显示页面标题 -->
  <TitleCard use-title="数据集管理"></TitleCard>
  <!-- 条件渲染i-frame组件，当url存在时加载外部页面 -->
  <!-- class指定样式类名，style设置高度为视口高度减去240px -->
  <!-- v-model:src双向绑定url地址 -->
  <i-frame v-if="url" class="self-iframe self" style="height: calc(100vh - 240px);" v-model:src="url" />
</template>

<script setup>
// 导入必要的Vue组合式API
import { ref, onMounted } from 'vue'

// 定义响应式变量url，用于存储外部页面地址
const url = ref('')

// 组件挂载时执行的生命周期钩子
onMounted(() => {
  // 设置url地址为数据集管理页面
  url.value = `/epm-databrokerweb/dataset/datasetListNew`
})
</script>
