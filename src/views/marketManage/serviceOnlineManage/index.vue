<template>
  <!-- 主页面容器：服务在线管理页面包装器 -->
  <div class="my-subscription">
    <!-- 页面标题卡片组件：显示页面标题和面包屑导航 -->
    <TitleCard :use-title="route.meta.title" title-desc></TitleCard>
    
    <!-- 用户表格合并面板容器：主要业务内容区域 -->
    <div class="user-table merge-panel">
      <div class="content">
        <div class="content-class">
          <div class="content-body">
            <!-- statement 组件：服务在线管理的核心业务组件 -->
            <statement />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 导入 statement 组件：服务在线管理的主要业务组件
import statement from "../components/statement.vue";

// 使用 Vue Router 的路由实例：获取当前路由信息
const route = useRoute();
</script>

<style lang="scss" scoped>
/* 导入全局 SCSS 变量文件：获取设计系统和主题相关的变量定义 */
@import '@/assets/styles/variables.module.scss';

/* 深度选择器：重置标题卡片组件的默认样式 */
:deep(.title-card) {
  width: unset; // 取消固定宽度限制
  height: 80px; // 设置固定高度80px
  padding: 0; // 移除内边距
  background-image: unset !important; // 移除背景图片
  
  /* 标题字体样式重置 */
  h5 {
    margin: 0; // 移除外边距
    line-height: 32px; // 行高32px
    font-size: 20px; // 字体大小20px
    font-weight: 650; // 设置标题字体粗细
    color: #171A1D; // 设置标题字体颜色
  }
}

/* 合并面板样式：主要布局容器的样式定义 */
.merge-panel {
  border: none; // 移除边框
  background: transparent; // 设置透明背景
}

/* 内容区域样式：深层次的内容容器样式定义 */
:deep(.content) {
  width: 100%; // 设置内容区域宽度为100%
  
  /* 内容分类容器：导航和主体内容的父容器 */
  .content-class {
    position: relative; // 设置相对定位
    width: 100%; // 宽度100%
    height: 56px; // 固定高度56px
    padding: 0 16px; // 左右内边距16px
    border-radius: 6px 6px 0 0; // 顶部圆角
    background-color: #fff; // 白色背景
    
    /* 内容导航：页面顶部的导航栏 */
    .content-nav {
      display: flex; // 使用Flexbox布局
      justify-content: space-between; // 两端对齐
      align-items: center; // 垂直居中
      
      /* 左侧导航：主要导航选项 */
      .content-nav-left {
        .el-radio-group {
          /* 无线电按钮组容器的样式重置 */
          .el-radio-button,
          .el-radio-button__inner {
            border: none; // 移除边框
            font-size: 16px; // 字体大小16px
            color: #333; // 默认字体颜色
          }
          
          /* 无线电按钮内部文本样式 */
          .el-radio-button__inner {
            padding: 20px 30px; // 内边距
          }
          
          /* 激活状态的无线电按钮样式 */
          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            background-color: unset; // 移除背景色
            border-color: unset; // 移除边框色
            color: var(--el-color-primary); // 使用主题色
            background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat; // 选中状态的背景图片
            background-size: 100% 100%; // 背景图片填充方式
          }
          
          /* 激活状态按钮的阴影移除 */
          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            box-shadow: unset; // 移除阴影
          }
        }
      }
      
      /* 右侧导航：辅助导航选项 */
      .content-nav-right {
        .el-radio-button__inner {
          color: #333; // 默认文字颜色
        }
        
        /* 右侧激活状态的按钮样式 */
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          color: #fff; // 激活状态文字颜色为白色
          background-color: var(--el-color-primary); // 激活状态背景色
        }
      }
    }
  }
  
  /* 内容主体：页面的主要内容区域 */
  .content-body {
    margin: 0 -16px; // 抵消父容器的内边距
    border-radius: 6px; // 圆角边框
    background-color: #fff; // 白色背景
    
    /* 内容主体的搜索区域 */
    .content-body__search {
      padding: 0 16px; // 左右内边距16px
      font-size: 14px; // 字体大小14px
      font-family: 'PingFangSC-Regular', 'PingFang SC'; // 使用苹方字体
      color: #171a1d; // 文字颜色
      
      /* 无线电按钮组样式 */
      .el-radio-group {
        .el-radio-button,
        .el-radio-button__inner {
          border: none; // 移除边框
          font-size: 16px; // 字体大小16px
          color: #333; // 文字颜色
        }
        
        .el-radio-button__inner {
          padding: 20px 30px; // 内边距
        }
        
        /* 激活状态的按钮样式 */
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          background-color: unset; // 移除背景色
          border-color: unset; // 移除边框色
          color: var(--el-color-primary); // 使用主题色
          background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat; // 选中状态背景图
          background-size: 100% 100%; // 背景图填充
        }
        
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          box-shadow: unset; // 移除阴影
        }
      }
      
      /* 段落样式：搜索标签行的容器 */
      >p {
        display: flex; // Flexbox布局
        align-items: baseline; // 基准线对齐
        padding: 12px 16px; // 内边距
        margin: 0; // 移除外边距
        
        /* 段落内的span元素 */
        >span {
          &:first-of-type {
            width: 80px; // 固定宽度80px
            font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC'; // 中等字重苹方字体
            font-weight: 500; // 字重500
            font-size: 14px; // 字体大小14px
            color: #171a1d; // 文字颜色
          }
          
          &:last-of-type {
            display: flex; // Flexbox布局
            align-items: center; // 垂直居中
            gap: 25px; // 子元素间距25px
            width: calc(100% - 100px); // 计算宽度
            flex-wrap: wrap; // 自动换行
            
            /* 标签样式 */
            .el-tag {
              cursor: pointer; // 鼠标指针为手型
              display: inline-block; // 行内块级元素
              height: 24px; // 高度24px
              line-height: 24px; // 行高24px
              padding: 0 9px; // 内边距
              border: none; // 移除边框
              border-radius: 3px; // 圆角3px
              background-color: rgba(247, 248, 249, 1); // 背景色（使用RGBA格式）
              font-size: 14px; // 字体大小14px
              font-family: 'PingFangSC-Regular', 'PingFang SC'; // 苹方字体
              color: rgba(23, 26, 29, 0.6); // 文字颜色（透明度）
              
              /* 选中状态的标签样式 */
              &.selected {
                background-color: var(--el-color-bg-light); // 选中状态背景色
                color: var(--el-color-primary); // 选中状态文字色
                border: 1px solid var(--el-color-bg-light); // 选中状态边框
              }
            }
          }
        }
      }
      
      /* 无序列表和列表项样式重置 */
      ul,
      li {
        list-style: none; // 移除列表样式
        margin: 0; // 移除外边距
        padding: 0; // 移除内边距
      }
      
      /* 分页导航列表样式 */
      ul {
        margin-top: 16px; // 顶部外边距16px
        padding-right: 20px; // 右侧内边距20px
        text-align: right; // 文本右对齐
        
        /* 分页导航列表项 */
        li {
          display: inline-flex; // 行内弹性盒
          align-items: center; // 垂直居中
          height: 32px; // 高度32px
          line-height: 32px; // 行高32px
          margin-left: 12px; // 左侧外边距12px
          padding: 0 8px; // 内边距
          border: 1px solid #ededed; // 边框
          border-radius: 6px; // 圆角
          cursor: pointer; // 鼠标指针
          
          /* 鼠标悬停状态 */
          &:hover {
            border-color: var(--el-color-primary); // 边框颜色为主题色
            color: var(--el-color-primary); // 文字颜色为主题色
          }
        }
      }
      
      /* 底部无线电按钮组样式 */
      .el-radio-group {
        margin-bottom: 16px; // 底部外边距16px
        
        .el-radio-button__inner {
          padding: 12px 20px; // 内边距
        }
        
        /* 激活状态按钮的特殊样式 */
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          border-radius: 0; // 移除圆角
          border-bottom: 2px solid var(--el-color-primary); // 底部边框
          color: var(--el-color-primary); // 文字颜色为主题色
          background: transparent; // 透明背景
        }
      }
    }
    
    /* 内容主体列表区域 */
    .content-body__list {
      display: flex; // Flexbox布局
      flex-wrap: wrap; // 自动换行
      padding: 20px 10px; // 内边距
      margin-top: 8px; // 顶部外边距8px
      border-top: 1px solid #ededed; // 顶部边框
      
      /* 空状态列表样式 */
      &.empty {
        height: 480px; // 固定高度480px
        padding: 60px 0; // 垂直内边距60px
        justify-content: center; // 水平居中
        text-align: center; // 文本居中
        
        >p {
          width: 100%; // 宽度100%
          margin-top: -60px; // 顶部外边距-60px
          font-size: 14px; // 字体大小14px
        }
      }
    }
    
    /* 分页组件样式 */
    .content-body__pagination {
      padding: 16px 20px 16px 0; // 内边距
      
      .el-pagination {
        justify-content: flex-end; // 分页内容右对齐
      }
    }
  }
}

/* Element Plus 标签页组件样式重置 */
.el-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0; // 移除底部外边距
  }
  
  :deep(.el-tabs__nav-wrap:after) {
    height: 1px; // 导航栏底部线条高度1px
  }
  
  :deep(.el-tabs__item) {
    height: 56px; // 标签项高度56px
    margin-left: 20px; // 左侧外边距20px
    font-size: 14px; // 字体大小14px
    
    /* 第二个标签项特殊样式 */
    &:nth-child(2) {
      padding-left: 20px !important; // 左侧内边距
    }
    
    /* 最后一个标签项特殊样式 */
    &:last-child {
      padding-right: 20px !important; // 右侧内边距
    }
  }
  
  /* 激活状态和悬停状态的标签项样式 */
  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    color: var(--el-color-primary); // 文字颜色为主题色
    background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat; // 背景图片
    background-size: 100% 100%; // 背景图片填充
  }
  
  :deep(.el-tabs__active-bar) {
    height: 0; // 激活状态底部线条高度为0
  }
}

/* 主订阅页面容器样式 */
.my-subscription {
  height: 100vh; // 全屏高度
  margin: 0 -260px; // 左右外边距-260px
  padding: 0 260px; // 左右内边距260px
}
</style>