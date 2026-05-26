<template>
  <!-- 业务术语纠错页面主容器 -->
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
  // URL包含：术语系统基础路径 + 纠错页面路径 + 认证令牌
  code === 200 && (url.value = `${import.meta.env.VITE_APP_TERM_PATH}/correction?_portal_token=${data}`);
});

// 历史URL记录（仅供参考）
// 我的纠错：https://tmp.longi.com/correction
/* http://10.0.11.120/#/home/6a711a8a641f8b4c9c41b4960806b7ad814d49691da8358a69ea3dc2b02e810a
http://10.0.11.120/home/?sign=6a711a8a641f8b4c9c41b4960806b7ad814d49691da8358a69ea3dc2b02e810a */ 
/* 术语相关页面URL记录：
   - 术语检索：https://tm-dev.longi.com/home
   - 我的收藏：https://tm-dev.longi.com/favorite 
   - 我的纠错：https://tm-dev.longi.com/correction 
   - 术语统计：https://tm-dev.longi.com/stat 
*/
</script>
