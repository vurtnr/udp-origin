<template>
  <!-- 
    面包屑导航组件
    功能：显示当前页面的导航路径，支持点击导航项跳转
    使用：在页面顶部或侧边栏等需要显示导航路径的位置使用
   -->
  <el-breadcrumb class="app-breadcrumb" separator="/">
    <!-- 使用transition-group实现面包屑项的过渡动画 -->
    <transition-group name="breadcrumb">
      <!-- 遍历levelList数组生成面包屑项 -->
      <el-breadcrumb-item v-for="(item, index) in levelList" :key="item.path">
        <!-- 判断是否为最后一项或不可重定向的项，如果是则显示为普通文本 -->
        <span v-if="item.redirect === 'noRedirect' || index == levelList.length - 1" class="no-redirect">{{
          item.meta?.title }}</span>
        <!-- 否则显示为可点击的链接 -->
        <a v-else @click.prevent="handleLink(item)">{{ item.meta?.title }}</a>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script setup lang="ts">
// 导入Vue组合式API和响应式工具
import { ref, onMounted, watchEffect } from 'vue';
// 导入Vue Router的类型定义
import { RouteLocationMatched, useRoute, useRouter } from 'vue-router';
// 导入Vue I18n国际化功能
import { useI18n } from 'vue-i18n';

// 获取国际化翻译函数
const { t } = useI18n();
// 获取当前路由信息
const route = useRoute();
// 获取路由器实例
const router = useRouter();
// 定义响应式变量，存储面包屑导航列表
const levelList = ref<RouteLocationMatched[]>([])

/**
 * 获取面包屑导航列表
 * @description 过滤掉没有meta.title或meta.breadcrumb为false的路由
 * @returns {void}
 */
const getBreadcrumb = () => {
  // only show routes with meta.title
  let matched = route.matched.filter(item => item.meta && item.meta.title);
  const first = matched[0]
  // 判断是否为首页
  if (!isDashboard(first)) {
    /**创建临时首页路由对象，与RouteLocationMatched类型兼容 */
    matched = ([{ path: '/index', meta: { title: t('route.dashboard') } }] as any).concat(matched) // 'route.dashboard': 首页
  }
  levelList.value = matched.filter(item => item.meta && item.meta.title && item.meta.breadcrumb !== false)
}
/**
 * 判断是否为首页路由
 * @param {RouteLocationMatched} route - 路由对象
 * @returns {boolean} 是否为首页
 */
const isDashboard = (route: RouteLocationMatched) => {
  const name = route && route.name as string
  if (!name) {
    return false
  }
  return name.trim() === 'Index'
}
/**
 * 处理面包屑项的点击事件
 * @param {RouteLocationMatched} item - 面包屑项对应的路由对象
 * @returns {void}
 */
const handleLink = (item: RouteLocationMatched) => {
  const { redirect, path } = item
  redirect ? router.push(redirect as string) : router.push(path)
}

/**
 * 监听路由变化，实时更新面包屑导航
 * @description 当路由路径以/redirect/开头时，不更新面包屑
 */
watchEffect(() => {
  if (route.path.startsWith('/redirect/')) return
  getBreadcrumb()
})

/**
 * 组件挂载完成后初始化面包屑导航
 */
onMounted(() => {
  getBreadcrumb();
})
</script>

<style lang="scss" scoped>
.app-breadcrumb.el-breadcrumb {
  display: inline-block;
  font-size: 14px;
  line-height: 50px;
  margin-left: 8px;

  .no-redirect {
    color: #97a8be;
    cursor: text;
  }
}
</style>
