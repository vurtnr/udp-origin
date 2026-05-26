<!-- 复选框按钮组件 -->
<template>
  <button class="checkbox-button" :class="{ 'checked': checked }">
    <slot></slot>
  </button>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'checkbox-button',
  props: {
    /** 是否选中状态 */
    checked: {
      type: Boolean,
      default: false,
    },
  },
})
</script>

<style lang="scss" scoped>
/* 复选框按钮样式 */
.checkbox-button {
  outline: 0;
  background-color: #fff;
  border: 1px solid #d9d9d9;
  font-size: 13px;
  padding: 0 15px;
  height: 32px;
  text-align: center;
  cursor: pointer;

  /* 鼠标悬停样式 */
  &:hover {
    color: var(--el-color-primary);
  }

  /* 选中状态样式 */
  &.checked {
    color: #fff;
    background-color: var(--el-color-primary);
    border-color: var(--el-color-primary);

    /* 选中状态下的鼠标悬停样式 */
    &:hover {
      background: var(--el-button-hover-color);
      border-color: var(--el-button-hover-color);
    }
  }
}
</style>
