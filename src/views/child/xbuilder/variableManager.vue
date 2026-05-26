<template>
  <!-- 变量管理器页面主容器 -->
  <!-- 条件渲染i-frame组件，当url存在时加载外部变量管理页面 -->
  <!-- style设置外边距为0 -100px，调整组件位置 -->
  <!-- class指定样式类名 -->
  <!-- v-model:src双向绑定url地址 -->
  <i-frame v-if="url" style="margin: 0 -100px" class="self-iframe" v-model:src="url" />
</template>

<script setup>
// 导入必要的Vue组合式API
import { ref, onMounted } from 'vue'

// 定义响应式变量url，用于存储外部页面地址
const url = ref('')

// 组件挂载时执行的生命周期钩子
onMounted(() => {
  // 设置url地址为变量管理器页面
  url.value = `/xbuilder/VariableManager`
})
</script>
