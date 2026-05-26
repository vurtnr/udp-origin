<template>
  <!-- 我的订阅页面主容器 -->
  <div class="my-subscription">
    <!-- 页面标题卡片组件，使用路由元信息中的标题 -->
    <TitleCard :use-title="route.meta.title" title-desc></TitleCard>
    
    <!-- 用户表格合并面板容器 -->
    <div class="user-table merge-panel">
      <!-- 内容区域 -->
      <div class="content">
        <!-- 内容分类容器 -->
        <div class="content-class">
          <!-- 内容主体区域 -->
          <div class="content-body">
            <!-- 索引组件，传入计数器用于跟踪激活状态 -->
            <Index :counter="counter" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 导入索引组件，用于渲染具体的在线管理内容
import Index from "../components/index.vue";

// 使用 Vue Router 的 useRoute 钩子获取当前路由信息
const route = useRoute();

// 响应式计数器，用于跟踪组件激活状态和重新渲染次数
const counter = ref(0);

// 组件激活时的生命周期钩子
onActivated(() => {
  // 如果不是第一次激活，则增加计数器
  if(!isFirst.value){
    counter.value += 1;
  }else{
    // 标记为非首次激活
    isFirst.value = false;
  }
})

// 响应式标志，用于判断是否为首次挂载
const isFirst = ref(false)

// 组件挂载时的生命周期钩子
onMounted(() => {
  // 初始化时设置为首次挂载状态
  isFirst.value = true
})
</script>

<script lang="ts">
// TypeScript 组件选项式 API 配置
export default{
  name:'IndexOnlineManage'  // 设置组件名称为 IndexOnlineManage
}
</script>

<style lang="scss" scoped>
/* 导入全局 SCSS 变量文件 */
@import '@/assets/styles/variables.module.scss';

/* 深度选择器：标题卡片样式重置 */
:deep(.title-card) {
  width: unset;                    // 取消固定宽度限制
  background-image: unset !important;  // 移除背景图片

  h5 {                             // 标题文本样式
    font-weight: 650;             // 设置字体粗细
    color: #171A1D;               // 设置文字颜色
  }
}

/* 合并面板样式 */
.merge-panel {
  //margin-top: -65px;            // 预留的负边距调整（已注释）
  border: none;                   // 移除边框
  background: transparent;        // 设置透明背景
}

/* 深度选择器：内容区域样式 */
:deep(.content) {
  width: 100%;                    // 占满父容器宽度

  /* 内容分类容器样式 */
  .content-class {
    position: relative;           // 设置相对定位
    width: 100%;
    height: 56px;                // 固定高度为 56px
    padding: 0 16px;             // 左右内边距 16px
    border-radius: 6px 6px 0 0;   // 顶部圆角
    background-color: #fff;       // 白色背景

    /* 内容导航区域 */
    .content-nav {
      display: flex;             // 使用 Flexbox 布局
      justify-content: space-between;  // 两端对齐
      align-items: center;       // 垂直居中对齐

      /* 左侧导航区域 */
      .content-nav-left {
        .el-radio-group {        // Element Plus 单选按钮组样式

          .el-radio-button,
          .el-radio-button__inner {
            border: none;         // 移除边框
            font-size: 16px;      // 设置字体大小
            color: #333;          // 设置文字颜色
          }

          .el-radio-button__inner {
            padding: 20px 30px;   // 设置内边距
          }

          /* 激活状态的单选按钮样式 */
          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            background-color: unset;
            border-color: unset;
            color: var(--el-color-primary);  // 使用主题色
            background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;  // 选中背景图片
            background-size: 100% 100%;     // 背景图片自适应
          }

          /* 激活状态的阴影效果移除 */
          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            box-shadow: unset;    // 移除默认阴影
          }
        }
      }

      /* 右侧导航区域 */
      .content-nav-right {
        .el-radio-button__inner {
          color: #333;           // 设置文字颜色
        }

        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          color: #fff;           // 激活状态文字为白色
          background-color: var(--el-color-primary);  // 使用主题色背景
        }
      }
    }
  }

  /* 内容主体区域 */
  .content-body {
    //width: 100%;               // 宽度设置（已注释）
    //height: calc(100vh - 275px);  // 高度计算（已注释）
    margin: 0 -16px;            // 负边距抵消父容器内边距
    border-radius: 6px;         // 设置圆角
    background-color: #fff;     // 白色背景

    /* 搜索区域样式 */
    .content-body__search {
      padding: 0 16px;          // 内边距
      font-size: 14px;          // 字体大小
      font-family: 'PingFangSC-Regular', 'PingFang SC';  // 字体族
      color: #171a1d;           // 文字颜色

      .el-radio-group {         // 单选按钮组样式
        .el-radio-button,
        .el-radio-button__inner {
          border: none;          // 移除边框
          font-size: 16px;       // 字体大小
          color: #333;           // 文字颜色
        }

        .el-radio-button__inner {
          padding: 20px 30px;    // 内边距
        }

        /* 激活状态样式 */
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          background-color: unset;
          border-color: unset;
          color: var(--el-color-primary);  // 使用主题色
          background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;  // 背景图片
          background-size: 100% 100%;     // 背景图片自适应
        }

        /* 激活状态阴影移除 */
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          box-shadow: unset;     // 移除阴影
        }
      }

      >p {                       // 段落样式
        display: flex;           // Flexbox 布局
        align-items: baseline;   // 基准线对齐
        padding: 12px 16px;      // 内边距
        margin: 0;               // 移除外边距

        >span {                  // span 元素样式
          &:first-of-type {      // 第一个 span（标签名称）
            width: 80px;         // 固定宽度
            font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';  // 字体族
            font-weight: 500;    // 字体粗细
            font-size: 14px;     // 字体大小
            color: #171a1d;      // 文字颜色
          }

          &:last-of-type {       // 最后一个 span（标签列表）
            display: flex;       // Flexbox 布局
            align-items: center; // 垂直居中
            gap: 25px;           // 标签间距
            width: calc(100% - 100px);  // 减去标签名称宽度
            flex-wrap: wrap;     // 自动换行

            .el-tag {            // Element Plus 标签组件样式
              cursor: pointer;   // 鼠标指针
              display: inline-block;  // 行内块元素
              height: 24px;      // 高度
              line-height: 24px; // 行高
              padding: 0 9px;    // 内边距
              border: none;       // 无边框
              border-radius: 3px; // 圆角
              // background-color: #f7f8f9;  // 背景色（已注释）
              background-color: rgba(247, 248, 249, 1);  // 半透明白色背景
              font-size: 14px;   // 字体大小
              font-family: 'PingFangSC-Regular', 'PingFang SC';  // 字体族
              // color: rgba(23, 26, 29, 0.8);  // 文字颜色（已注释）
              color: rgba(23, 26, 29, 0.6);   // 半透明文字颜色

              &.selected {       // 选中状态样式
                background-color: var(--el-color-bg-light);  // 浅色背景
                color: var(--el-color-primary);             // 主题色文字
                border: 1px solid var(--el-color-bg-light); // 边框
              }
            }
          }
        }
      }

      ul,                        // 无序列表样式重置
      li {
        list-style: none;        // 移除列表样式
        margin: 0;               // 移除外边距
        padding: 0;              // 移除内边距
      }

      ul {                       // 无序列表样式
        margin-top: 16px;        // 上边距
        padding-right: 20px;     // 右内边距
        text-align: right;       // 右对齐

        li {                     // 列表项样式
          display: inline-flex;  // 行内弹性布局
          align-items: center;   // 垂直居中
          height: 32px;          // 高度
          line-height: 32px;     // 行高
          margin-left: 12px;     // 左外边距
          padding: 0 8px;        // 内边距
          border: 1px solid #ededed;  // 边框
          border-radius: 6px;    // 圆角
          cursor: pointer;       // 鼠标指针

          &:hover {              // 悬停状态
            border-color: var(--el-color-primary);  // 主题色边框
            color: var(--el-color-primary);         // 主题色文字
          }
        }
      }

      .el-radio-group {          // 单选按钮组边距
        margin-bottom: 16px;     // 下边距

        .el-radio-button__inner {
          padding: 12px 20px;    // 内边距
        }

        /* 激活状态特殊样式 */
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          //background-color: unset;  // 背景色重置（已注释）
          border-radius: 0;       // 移除圆角
          border-bottom: 2px solid var(--el-color-primary);  // 底部边框
          color: var(--el-color-primary);  // 主题色文字
          background: transparent; // 透明背景
        }
      }
    }

    /* 列表区域样式 */
    .content-body__list {
      display: flex;             // Flexbox 布局
      flex-wrap: wrap;           // 自动换行
      //justify-content: space-evenly;  // 均匀分布（已注释）
      padding: 20px 10px;        // 内边距
      margin-top: 8px;           // 上边距
      border-top: 1px solid #ededed;  // 顶部边框

      &.empty {                  // 空状态样式
        height: 480px;           // 固定高度
        padding: 60px 0;         // 垂直内边距
        justify-content: center; // 水平居中
        text-align: center;      // 文本居中

        >p {
          width: 100%;           // 占满宽度
          margin-top: -60px;     // 负上边距调整位置
          font-size: 14px;       // 字体大小
        }
      }
    }

    /* 分页区域样式 */
    .content-body__pagination {
      padding: 16px 20px 16px 0;  // 内边距

      .el-pagination {
        justify-content: flex-end;  // 右对齐
      }
    }
  }
}

/* Element Plus 标签页组件样式重写 */
.el-tabs {
  :deep(.el-tabs__header) {      // 标签页头部
    margin-bottom: 0;             // 移除底部边距
  }

  :deep(.el-tabs__nav-wrap:after) {  // 标签页导航底部线
    height: 1px;                  // 高度为 1px
  }

  :deep(.el-tabs__item) {        // 标签页项
    height: 56px;                // 固定高度
    margin-left: 20px;           // 左外边距
    font-size: 14px;             // 字体大小

    &:nth-child(2) {             // 第二个标签页
      padding-left: 20px !important;  // 强制左内边距
    }

    &:last-child {               // 最后一个标签页
      padding-right: 20px !important;  // 强制右内边距
    }
  }

  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {  // 激活和悬停状态
    color: var(--el-color-primary);  // 主题色文字
    background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;  // 背景图片
    background-size: 100% 100%;     // 背景图片自适应
  }

  :deep(.el-tabs__active-bar) {   // 激活指示条
    height: 0;                    // 高度为 0（隐藏）
  }
}

/* 我的订阅页面整体样式 */
.my-subscription {
  height: 100vh;                 // 占满视口高度
  margin: 0 -260px;              // 负外边距抵消布局边距
  padding: 0 260px;              // 重新添加内边距保持内容居中
}
</style>