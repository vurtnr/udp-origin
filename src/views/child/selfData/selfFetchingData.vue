<template>
  <!-- 自助取数页面主容器 -->
  <!-- 标题卡片组件，显示页面标题 -->
  <TitleCard use-title="自助取数"></TitleCard>
  <!-- 条件渲染i-frame组件，当url存在时加载外部页面 -->
  <!-- class指定样式类名，style设置高度为视口高度减去240px -->
  <!-- v-model:src双向绑定url地址 -->
  <i-frame v-if="url" class="self-iframe self" style="height: calc(100vh - 240px);" v-model:src="url" />
</template>

<script setup>
// 导入必要的Vue组合式API和路由钩子
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

// 定义响应式变量url，用于存储外部页面地址
const url = ref('')

// 获取当前路由实例，用于访问路由参数
const route = useRoute()

// 调试日志：打印路由查询参数
console.log(route.query, 'params-------')

// 组件挂载时执行的生命周期钩子
onMounted(() => {
  // 根据路由参数flag的值决定加载哪个URL
  if (route.query.flag == '2') {
    // 如果flag为2，加载自助取数管理页面版本2
    url.value = `/epm-selfFetchWeb/SelffectchManager/2`
  } else {
    // 默认加载自助取数管理页面版本1
    url.value = `/epm-selfFetchWeb/SelffectchManager/1`
  }
})
</script>
