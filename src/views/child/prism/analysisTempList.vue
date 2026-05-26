<template>
  <!-- 分析模板列表页面主容器 -->
  <!-- 条件渲染：当url有值时显示i-frame组件 -->
  <!-- 设置边距为0 -100px，添加自定义类名self-iframe，使用双向绑定绑定src属性 -->
  <i-frame v-if="url" style="margin: 0 -100px" class="self-iframe" v-model:src="url" />
</template>
<script setup>
// 导入必要的模块
import { ref, onMounted } from 'vue';

// 定义URL响应式数据，初始值为空字符串
const url = ref('');

// 页面挂载时执行的生命周期钩子
onMounted(() => {
  // 设置i-frame的URL为PrismManager页面地址
  url.value = `/epm-prismweb/PrismManager`;
});
</script>
