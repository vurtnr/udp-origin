<template>
  <!-- 重定向页面容器：空模板，通过脚本逻辑实现路由重定向功能 -->
  <div></div>
</template>

<script setup>
// 导入 Vue Router 相关函数：用于获取当前路由和路由器实例
import { useRoute, useRouter } from 'vue-router'

// 获取当前路由信息：包含路径参数和查询参数
const route = useRoute();

// 获取路由器实例：用于执行路由跳转操作
const router = useRouter();

// 从当前路由中解构出参数和查询参数
const { params, query } = route

// 从路径参数中获取目标路径
const { path } = params

/**
 * 执行路由重定向操作
 * 将当前路由重定向到基于路径参数构建的新路径
 * 保持原有的查询参数
 */
router.replace({ path: '/' + path, query })
</script>