<template>
  <!-- 管理员监控页面容器组件 -->
  <div>
    <!-- 
      i-frame 组件：用于嵌入外部管理员监控系统的 iframe 容器
      v-model:src：动态绑定 iframe 的源地址，通过环境变量配置
      该组件提供了管理员监控功能的页面入口和展示容器
    -->
    <i-frame v-model:src="url"></i-frame>
  </div>
</template>

<script setup lang="ts">
/**
 * 管理员监控页面脚本部分
 * 使用 Vue 3 Composition API 和 TypeScript
 * 主要功能：提供管理员监控系统的iframe容器
 */

// 环境变量配置：管理员监控系统地址
// 动态导入环境变量 VITE_APP_MONITRO_ADMIN（注意：原文有拼写错误 MONITRO）
const url = ref(import.meta.env.VITE_APP_MONITRO_ADMIN);
</script>

<style scoped>
/* 样式部分 - 使用scoped作用域样式 */

/* 
  管理员监控页面样式容器
  为iframe嵌入的外部监控系统提供样式支持和布局控制
  使用scoped确保样式仅作用于当前组件，避免样式冲突
*/
</style>