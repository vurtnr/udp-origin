<template>
  <!-- 数据资源运营页面主容器 -->
  <!-- 保活模式：name相同则复用一个子应用实例，改变url无效，必须采用通信的方式告知路由变化 -->
  
  <!-- 注释掉的页面标题卡片 -->
  <!-- <TitleCard use-title="数据资源运营"></TitleCard> -->
  
  <!-- 自定义容器：调整边距并设置iframe类名 -->
  <div class="self-iframe" style="margin: 0 -100px;">
    <!-- 使用WujieVue组件加载数据资源运营子应用 -->
    <WujieVue 
      width="100%" 
      height="100%" 
      name="invoke" 
      :url="url" 
      :sync="true" 
      :props="props"
    ></WujieVue>
  </div>
</template>

<script setup lang="ts">
// 导入必要的模块
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { getToken } from '@/utils/auth'; // 导入获取令牌的工具函数
import hostMap from "../hostMap"; // 导入URL映射工具函数

// 获取路由实例
const route = useRoute();

// 注释掉的路由导航实例
// const router = useRouter();

// 计算属性：构建子应用的URL
// 使用hostMap函数处理基础URL（localhost:2048），添加当前路由路径
const url = computed(() => hostMap("//localhost:2048") + route.path);

// 注释掉的调试日志
// console.log('url:', url);

// 传递给子应用的属性
const props = {
  // 注释掉的路由跳转函数
  // jump: (location: string) => {
  //   router.push(location);
  // },
  token: getToken(), // 当前用户的认证令牌
  clientHeight: document.documentElement.clientHeight, // 当前浏览器窗口高度
};
</script>
