<template>
  <!-- 业务术语检索页面主容器 -->
  <!-- 使用i-frame组件加载外部业务术语检索系统，仅当url存在时显示 -->
  <i-frame v-if="url" style="margin: 0 -100px" v-model:src="url" />
</template>
<script setup>
// 导入必要的模块
import { ref, onMounted } from 'vue';
import { aesAuth } from '@/api/login';

// 响应式数据定义
const url = ref(''); // 业务术语检索系统的URL

// 页面挂载时执行
onMounted(async () => {
  // 调用认证接口获取令牌
  const { code, data } = await aesAuth();
  // 认证成功后，构建完整的业务术语检索系统URL
  code === 200 && (url.value = `${import.meta.env.VITE_APP_TERM_PATH}/search?_portal_token=${data}`);
});
</script>
