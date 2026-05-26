<template>
  <div class="preview-container">
    <div class="top-tip">预览</div>
    <index2view></index2view>
  </div>
</template>
<script lang="ts" setup>
import Index2view from "@/views/system/defaultconfig/index2view.vue";
</script>
<style lang="scss" scoped>
.preview-container {
  .index-page {
    margin: 0;
  }
  //居中
  justify-content: center;
  align-items: center;
  height: 100vh;
  position: relative;
}
.top-tip{
  position: absolute;
  top: 0;
  width: 100%;
  background-color: rgba(232, 234, 236, 0.2);
  color: #fff;
  font-weight: 500;
  height: 80px;
  z-index: 2000;
  text-align: center;
  line-height: 80px;
}
</style>
