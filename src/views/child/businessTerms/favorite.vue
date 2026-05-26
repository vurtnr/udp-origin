<template>
  <!-- 业务术语我的收藏页面主容器 -->
  <!-- 条件渲染iframe：仅当url存在时加载 -->
  <!-- 自定义样式：设置负边距和自定义类名 -->
  <i-frame 
    v-if="url" 
    style="margin: 0 -100px" 
    class="self-iframe" 
    v-model:src="url" 
  />
</template>
<script setup>
// 导入必要的模块
import { ref, onMounted } from 'vue';
import { aesAuth } from '@/api/login'; // 导入AES加密认证接口

// 定义响应式数据
const url = ref(''); // iframe的URL地址

// 页面挂载时执行的逻辑
onMounted( async () => {
  // 调用AES加密认证接口获取认证信息
  const { code, data } = await aesAuth();
  // 认证成功后，构建并设置iframe的URL
  // URL包含：术语系统基础路径 + 收藏页面路径 + 认证令牌
  code === 200 && (url.value = `${import.meta.env.VITE_APP_TERM_PATH}/favorite?_portal_token=${data}`);
});

// 调试用URL：我的收藏页面
// 我的收藏：https://tmp.longi.com/favorite
</script>
