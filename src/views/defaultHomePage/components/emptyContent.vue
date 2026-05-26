<!-- 
 * 文件名称：emptyContent.vue
 * 文件描述：空内容提示组件
 * 创建时间：
 * 最后修改：
 -->
<template>
  <!-- 空内容容器 -->
  <div class="empty-content">
    <!-- 空内容图标 -->
    <img src="../assets/empty.png" />
    <!-- 空内容描述文本 -->
    <p>{{desc}}</p>
  </div>
</template>

<!-- 组件脚本部分 -->
<script lang="ts" setup>
// 导入Vue核心API
import { defineProps } from "vue";

// 定义组件属性
/**
 * 空内容描述文本
 * @type {String}
 * @default ""
 */
defineProps({
    desc:{
        type: String,
        default:""
    }
})
</script>

<!-- 组件样式部分 -->
<style lang="scss" scoped>
// 空内容容器样式
.empty-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  // 空内容图标样式
  img{
    width: 132px;
    margin-top: 40px;
  }
}
</style>
