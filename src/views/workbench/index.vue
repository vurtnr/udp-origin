<template>
  <div class="workbench-page">
    <p>workbench</p>
    <el-button @click="goTo('/data-service/market')">服务市场</el-button>
    <el-button @click="goTo('/data-service/publication')">服务发布管理</el-button>
    <el-button @click="goTo('/data-service/configure/classes')">服务标签管理</el-button>
  </div>
</template>

<script setup>
const router = useRouter();
    const goTo = path => router.push(path)
</script>
<style lang="scss" scoped>
.workbench-page {
  margin: 0 -100px;
}
</style>
