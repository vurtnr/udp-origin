<!-- 复选框按钮组组件 -->
<template>
  <div class="checkbox-button-group">
    <slot></slot>
  </div>
</template>

<script lang="ts">
export default {
  name: 'checkbox-button-group', // 组件名称
}
</script>

<style lang="scss" scoped>
/* 复选框按钮组样式 */
.checkbox-button-group {
  display: flex;
  align-items: center;

  /* 设置子复选框按钮的样式 */
  ::v-deep(.checkbox-button) {
    border-radius: 0;
    border-left-width: 0;
    border-right-width: 0;
    display: inline-block;

    /* 相邻按钮之间添加左边框 */
    & + .checkbox-button {
      border-left-width: 1px;
    }

    /* 第一个按钮添加左上角和左下角圆角 */
    &:first-child {
      border-top-left-radius: $borderRadius;
      border-bottom-left-radius: $borderRadius;
      border-left-width: 1px;
    }

    /* 最后一个按钮添加右上角和右下角圆角 */
    &:last-child {
      border-top-right-radius: $borderRadius;
      border-bottom-right-radius: $borderRadius;
      border-right-width: 1px;
    }
  }
}
</style>
