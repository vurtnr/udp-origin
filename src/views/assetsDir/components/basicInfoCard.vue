<template>
  <!-- 基本信息卡片组件，基于Element Plus的el-descriptions封装 -->
  <el-descriptions :column="num" :title="title">
    <!-- 插槽，用于自定义内容 -->
    <slot></slot>
  </el-descriptions>
</template>
<script setup>
// 定义组件属性
const props = defineProps({
  /** 卡片标题，默认值为'基本信息' */
  title: {
    type: String,
    default: '基本信息',
  },
  /** 列数，默认值为3列 */
  num: {
    type: Number,
    default: 3,
  }
})
</script>
<style lang="scss" scoped>
// 导入变量样式
@import '@/assets/styles/variables.module.scss';

// 信息描述组件样式
.el-descriptions {
    // 标题样式
    .el-descriptions__title {
      // 主标题样式
      >p:first-child {
        display: flex;
        align-items: center;
        margin: 0;
        font-size: 28px;
        color: #000;
        // 标签样式
        >span {
          line-height: 24px;
          padding: 0 8px;
          margin-left: 10px;
          border-radius: 0 5px 0 5px;
          background-color: #ffad14;
          font-size: 12px;
          color: #fff;
        }
      }
      // 副标题样式
      >p:last-child {
        margin: 8px 0 5px;
        color: var(--el-color-primary);
        // 图标样式
        .svg-icon {
          vertical-align: middle;
          margin-right: 5px;
          font-size: 20px;
        }
        // 链接按钮样式
        .el-button.is-link {
          margin-bottom: -2px;
          font-size: 14px;
          color: var(--el-color-primary);
        }
      }
    }
    
    // 内容区域背景色
    :deep(.el-descriptions__body) {
      background-color: transparent;
    }
    
    // 标签样式
    :deep(.el-descriptions__label) {
      display: inline-block;
      max-width: 126px;
      margin-right: 10px;
      font-size: 14px;
      color: #333;
    }
    
    // 内容样式
    :deep(.el-descriptions__content) {
      display: inline-block;
      width: calc(100% - 136px);
      vertical-align: top;
      word-break: break-all;
      font-size: 14px;
      color: #666;

      // 链接按钮样式
      .el-button--primary.is-link {
        font-size: 14px;
      }
    }
    
    // 内容区域边距
    :deep(.el-descriptions__body) {
      margin: 20px 0;
    }
    
    // 单元格边距
    :deep(.el-descriptions__cell) {
      padding-bottom: 15px;
    }
    
    // 子标题样式
    :deep(.sub-title) {
      display: inline-block;
      width: calc(100% + 64px);
      height: 32px;
      line-height: 32px;
      margin: 16px -30px;
      padding: 0 20px;
      background-color: rgba(245, 247, 250, 0.8);
      font-size: 14px;
      color: #333;
      font-weight: 500;
      font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
      // 特殊边距样式
      &.m-5 {
        margin-top: -20px;
      }
    }
    
    // 2列布局样式
    &.column-2 {
      :deep(.el-descriptions__cell) {
        width: 50%;
        vertical-align: top;
      }
    }
    
    // 3列布局样式
    &.column-3 {
      :deep(.el-descriptions__cell) {
        width: 33.33%;
        vertical-align: top;
      }
    }
}
</style>
