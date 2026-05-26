<template>
  <!-- 服务布局组件：包含侧边栏菜单和主容器 -->
  <div class="service-layout">
    <!-- 侧边栏：包含服务菜单组件 -->
    <div class="service-layout__sidebar">
      <service-menu :data-source="serviceRoutes" />
    </div>
    <!-- 主容器：用于渲染微前端应用 -->
    <div class="service-layout__container">
      <!-- 微前端容器：WujieVue组件用于加载子应用
           保活模式，name相同则复用一个子应用实例，改变url无效，必须采用通信的方式告知路由变化 -->
      <WujieVue width="100%" height="100%" :url="url" :name="name" :props="props" />
    </div>
  </div>
</template>
<script setup>
import { getRouters } from '@/api/menu' // 导入获取路由的API
import { getToken } from '@/utils/auth' // 导入获取token的工具函数
import ServiceMenu from './ServiceMenu.vue' // 导入服务菜单组件
import hostMap from "@/views/child/hostMap"; // 导入主机映射配置
import { useRoute } from 'vue-router' // 导入路由钩子
import { computed, ref, onMounted } from 'vue' // 导入Vue 3组合式API

// 定义传递给微前端应用的属性
const props = {
  token: getToken(), // 认证token
  clientHeight: document.documentElement.clientHeight, // 客户端高度
}

// 获取当前路由信息
const route = useRoute();
// 计算微前端应用的URL：结合主机映射和当前路由路径
const url = computed(() => hostMap("//localhost:2048") + route.path)
// console.log('url' , url)
// 计算微前端应用的名称：使用当前路由名称
const name = computed(()=> route.name)

// 服务路由数据：用于渲染侧边栏菜单
const serviceRoutes = ref([])

// 获取服务路由的API函数
const getRoutesApi = async ()=> {
  const params = { localSystem: 'service'} // 请求参数：指定本地系统为service
  const { data } = await getRouters(params) // 调用API获取路由数据
  serviceRoutes.value = data // 更新服务路由数据
}

// 组件挂载时调用API获取服务路由
onMounted(()=>{
    getRoutesApi()
})
</script>

<style lang="scss">
.service-layout {
    margin:0 -100px;
    position: relative;
    // 侧边栏样式
    &__sidebar {
        position: fixed; // 固定定位
        top: 60px; // 距离顶部60px（避开顶部导航栏）
        z-index: 2; // 层级为2
        height: calc(100vh - 60px); // 高度：视口高度减去顶部导航栏高度
        width: 240px; // 宽度240px
        background-color: #fff; // 白色背景
        box-shadow: 0 0 12px rgba($color: #666, $alpha: 0.05); // 轻微阴影效果
    }
    // 主容器样式
    &__container {
        border-left: 1px solid #e5ebf2; // 左侧边框
        box-sizing: border-box; // 盒模型设置为border-box
        margin-left: 240px; // 左侧边距为侧边栏宽度
        width: calc(100vw - 241px); // 宽度：视口宽度减去侧边栏宽度和边框宽度
        height: calc(100vh - 60px); // 高度：视口高度减去顶部导航栏高度
    }
}
</style>
