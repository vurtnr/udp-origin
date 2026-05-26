<template>
  <!-- 数据服务页面主容器 -->
  <!-- 保活模式：name相同则复用一个子应用实例，改变url无效，必须采用通信的方式告知路由变化 -->
  <!-- 使用WujieVue组件加载数据服务子应用，设置100%宽高填充父容器 -->
  <WujieVue 
    width="100%" 
    height="100%" 
    name="dataService" 
    :url="url" 
    :sync="true" 
    :props="props"
  ></WujieVue>
</template>

<script setup lang="ts">
// 导入必要的模块
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { getToken } from '@/utils/auth';
import hostMap from "./hostMap";

// 获取路由实例
const route = useRoute();

// 计算属性：构建子应用的URL
// 使用hostMap函数处理基础URL，添加当前路由路径
const url = computed(() => hostMap("//localhost:2048") + route.path);

// 调试日志：输出当前路由名称和计算得到的子应用URL
console.log('url:', route.name, url);

// 传递给子应用的属性
const props = {
  // jump: (name: string) => {
  //   router.push({ name });
  // },
  token: getToken(), // 当前用户的认证令牌
  clientHeight: document.documentElement.clientHeight, // 当前浏览器窗口高度
}
</script>
