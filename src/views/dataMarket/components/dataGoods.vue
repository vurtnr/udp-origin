<template>
  <div class="content-body">
    <el-empty description="暂未开放，敬请期待">
      <template #image>
        <img src="../../../assets/images/tianhe/u2383.png" />
      </template>
<!--
      <el-button @click="pageBack" type="primary">首页 >></el-button>
-->
    </el-empty>
  </div>
</template>

<script lang="ts" setup>
// 导入Vue Router
import { useRouter } from 'vue-router';

// 初始化路由
const router = useRouter();

// 返回首页
const pageBack = () => {
  router.push({path: '/index'});
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.content-body {
  width: 100%;
  height: calc(100vh - 330px);
  margin: 20px 0;
  border-radius: 6px;
  background-color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}
.el-empty {
  :deep(.el-empty__image) {
    width: 200px;
    height: 156px;
  }
  :deep(.el-empty__description p) {
    font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
    font-weight: 600;
    font-size: 20px;
    color: #171a1d;
    line-height: 30px;
  }
  :deep(.el-empty__bottom) {
    margin-top: 10px;
    .el-button--primary {
      width: 158px;
      background-color: var(--el-color-primary);
      font-size: 14px;
    }
  }
}
</style>
