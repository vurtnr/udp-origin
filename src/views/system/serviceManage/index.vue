<template>
  <!-- 服务管理页面 - 页面根容器 -->
  <div class="my-subscription">
    <!-- 页面标题卡片 - 显示页面标题和描述 -->
    <TitleCard :use-title="route.meta.title" title-desc></TitleCard>
    
    <!-- 用户表格合并面板 - 主要内容区域容器 -->
    <div class="user-table merge-panel">
      <!-- 内容容器 - 包含页面所有内容 -->
      <div class="content">
        <!-- 内容分类容器 - 导航和主体内容区域 -->
        <div class="content-class">
          <!-- 内容主体区域 - 包含statement组件 -->
          <div class="content-body">
            <!-- 声明管理组件 - 实现服务管理相关功能 -->
            <statement :counter="counter"/>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// ===== Vue组件相关导入 =====
import statement from "../../mySubscription/components/statement.vue"; // 声明管理组件

// ===== 路由和状态管理 =====
const route = useRoute(); // Vue路由实例，用于获取当前路由信息

// ===== 计数器相关状态 =====
const counter = ref(0); // 计数器状态，用于组件刷新控制

// ===== 页面激活状态管理 =====
/**
 * 页面激活时的回调函数
 * 控制计数器逻辑，确保首次加载不增加计数
 */
onActivated(() => {
  if(!isFirst.value){
    counter.value += 1; // 非首次激活时增加计数器
  }else{
    isFirst.value = false; // 首次激活时设置标志为false
  }
})

const isFirst = ref(false) // 首次加载标志位

/**
 * 组件挂载完成后的回调函数
 * 设置首次加载标志为true
 */
onMounted(() => {
  isFirst.value = true
})
</script>

<script lang="ts">
// ===== 组件配置导出 =====
export default {
  name:'Service-manage' // 组件名称定义
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module';

// ===== 标题卡片样式重写 =====

// 深度选择器 - 重写TitleCard组件样式
:deep(.title-card) {
  width: unset; // 取消固定宽度
  background-image: unset !important; // 移除背景图片

  // 标题样式
  h5 {
    font-weight: 650;
    color: #171A1D;
  }
}

// ===== 合并面板样式定义 =====

// 合并面板容器样式
.merge-panel {
  border: none; // 无边框
  background: transparent; // 透明背景
}

// ===== 内容区域样式定义 =====

// 深度选择器 - 内容区域样式
:deep(.content) {
  width: 100%; // 全宽度

  // 内容分类容器
  .content-class {
    position: relative; // 相对定位
    width: 100%; // 全宽度
    height: 56px; // 固定高度
    padding: 0 16px; // 左右内边距
    border-radius: 6px 6px 0 0; // 顶部圆角
    background-color: #fff; // 白色背景

    // 导航区域
    .content-nav {
      display: flex; // 弹性布局
      justify-content: space-between; // 两端对齐
      align-items: center; // 垂直居中

      // 左侧导航
      .content-nav-left {
        .el-radio-group {

          // 单选按钮和内部元素
          .el-radio-button,
          .el-radio-button__inner {
            border: none; // 无边框
            font-size: 16px; // 字体大小
            color: #333; // 字体颜色
          }

          // 单选按钮内部元素
          .el-radio-button__inner {
            padding: 20px 30px; // 内边距
          }

          // 激活状态的单选按钮
          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            background-color: unset; // 取消背景色
            border-color: unset; // 取消边框色
            color: var(--el-color-primary); // 主色调文字
            background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat; // 选中背景图
            background-size: 100% 100%; // 背景图大小
          }

          // 激活状态移除阴影
          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            box-shadow: unset;
          }
        }
      }

      // 右侧导航
      .content-nav-right {
        .el-radio-button__inner {
          color: #333; // 文字颜色
        }

        // 激活状态的样式
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          color: #fff; // 白色文字
          background-color: var(--el-color-primary); // 主色调背景
        }
      }
    }
  }

  // 内容主体区域
  .content-body {
    margin: 0 -16px; // 负边距抵消父容器内边距
    border-radius: 6px; // 圆角
    background-color: #fff; // 白色背景

    // 搜索区域
    .content-body__search {
      padding: 0 16px; // 内边距
      font-size: 14px; // 字体大小
      font-family: 'PingFangSC-Regular', 'PingFang SC'; // 字体族
      color: #171a1d; // 文字颜色

      .el-radio-group {

        // 单选按钮和内部元素
        .el-radio-button,
        .el-radio-button__inner {
          border: none; // 无边框
          font-size: 16px; // 字体大小
          color: #333; // 文字颜色
        }

        // 单选按钮内部元素
        .el-radio-button__inner {
          padding: 20px 30px; // 内边距
        }

        // 激活状态样式
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          background-color: unset; // 取消背景色
          border-color: unset; // 取消边框色
          color: var(--el-color-primary); // 主色调文字
          background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat; // 选中背景图
          background-size: 100% 100%; // 背景图大小
        }

        // 移除阴影
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          box-shadow: unset;
        }
      }

      // 段落样式
      >p {
        display: flex; // 弹性布局
        align-items: baseline; // 基线对齐
        padding: 12px 16px; // 内边距
        margin: 0; // 外边距

        // span标签样式
        >span {
          // 第一个span（左标签）
          &:first-of-type {
            width: 80px; // 固定宽度
            font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC'; // 中等字重字体
            font-weight: 500; // 字重
            font-size: 14px; // 字体大小
            color: #171a1d; // 文字颜色
          }

          // 最后一个span（内容区域）
          &:last-of-type {
            display: flex; // 弹性布局
            align-items: center; // 垂直居中
            gap: 25px; // 间距
            width: calc(100% - 100px); // 计算宽度
            flex-wrap: wrap; // 换行

            // 标签样式
            .el-tag {
              cursor: pointer; // 鼠标指针
              display: inline-block; // 块级内联元素
              height: 24px; // 高度
              line-height: 24px; // 行高
              padding: 0 9px; // 内边距
              border: none; // 无边框
              border-radius: 3px; // 圆角
              background-color: rgba(247, 248, 249, 1); // 浅灰背景
              font-size: 14px; // 字体大小
              font-family: 'PingFangSC-Regular', 'PingFang SC'; // 字体族
              color: rgba(23, 26, 29, 0.6); // 半透明文字

              // 选中状态
              &.selected {
                background-color: var(--el-color-bg-light); // 浅色背景
                color: var(--el-color-primary); // 主色调文字
                border: 1px solid var(--el-color-bg-light); // 边框
              }
            }
          }
        }
      }

      // 列表样式重置
      ul,
      li {
        list-style: none; // 无列表样式
        margin: 0; // 外边距
        padding: 0; // 内边距
      }

      // 列表容器
      ul {
        margin-top: 16px; // 上外边距
        padding-right: 20px; // 右内边距
        text-align: right; // 右对齐

        // 列表项
        li {
          display: inline-flex; // 弹性布局
          align-items: center; // 垂直居中
          height: 32px; // 高度
          line-height: 32px; // 行高
          margin-left: 12px; // 左外边距
          padding: 0 8px; // 内边距
          border: 1px solid #ededed; // 边框
          border-radius: 6px; // 圆角
          cursor: pointer; // 鼠标指针

          // 悬停状态
          &:hover {
            border-color: var(--el-color-primary); // 主色调边框
            color: var(--el-color-primary); // 主色调文字
          }
        }
      }

      // 单选按钮组
      .el-radio-group {
        margin-bottom: 16px; // 下外边距

        .el-radio-button__inner {
          padding: 12px 20px; // 内边距
        }

        // 激活状态样式
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          border-radius: 0; // 无圆角
          border-bottom: 2px solid var(--el-color-primary); // 底部边框
          color: var(--el-color-primary); // 主色调文字
          background: transparent; // 透明背景
        }
      }
    }

    // 列表区域
    .content-body__list {
      display: flex; // 弹性布局
      flex-wrap: wrap; // 换行
      padding: 20px 10px; // 内边距
      margin-top: 8px; // 上外边距
      border-top: 1px solid #ededed; // 顶部边框

      // 空状态
      &.empty {
        height: 480px; // 固定高度
        padding: 60px 0; // 垂直内边距
        justify-content: center; // 水平居中
        text-align: center; // 文字居中

        >p {
          width: 100%; // 全宽度
          margin-top: -60px; // 负上边距
          font-size: 14px; // 字体大小
        }
      }
    }

    // 分页区域
    .content-body__pagination {
      padding: 16px 20px 16px 0; // 内边距

      .el-pagination {
        justify-content: flex-end; // 右对齐
      }
    }
  }
}

// ===== 标签页样式定义 =====

// Element Plus 标签页样式重写
.el-tabs {
  // 标签页头部
  :deep(.el-tabs__header) {
    margin-bottom: 0; // 取消底部边距
  }

  // 导航包装器
  :deep(.el-tabs__nav-wrap:after) {
    height: 1px; // 分割线高度
  }

  // 标签页项
  :deep(.el-tabs__item) {
    height: 56px; // 高度
    margin-left: 20px; // 左外边距
    font-size: 14px; // 字体大小

    // 第二个标签页项
    &:nth-child(2) {
      padding-left: 20px !important; // 左内边距
    }

    // 最后一个标签页项
    &:last-child {
      padding-right: 20px !important; // 右内边距
    }
  }

  // 激活和悬停状态
  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    color: var(--el-color-primary); // 主色调文字
    background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat; // 选中背景图
    background-size: 100% 100%; // 背景图大小
  }

  // 激活条
  :deep(.el-tabs__active-bar) {
    height: 0; // 隐藏激活条
  }
}

// ===== 主容器样式定义 =====

// 我的订阅页面容器
.my-subscription {
  height: 100vh; // 全屏高度
  margin: 0 -260px; // 负水平边距
  padding: 0 260px; // 水平内边距
}
</style>