<template>
  <!-- 我的收藏页面主容器 -->
  <div class="index-page-data">
    <!-- 页面标题区域 -->
    <div class="top">
      <h1>{{getLangLabel('MC0001-2')}}</h1> <!-- 获取多语言标题：我的收藏 -->
    </div>
    
    <!-- 用户收藏数据展示区域 - 使用合并面板样式 -->
    <div class="user-table merge-panel">
      <!-- 标签页组件：用于切换不同的收藏内容类型 -->
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <!-- 声明收藏标签页 -->
        <el-tab-pane :label="getLangLabel('MC0001-3')" name="statement">
          <!-- 条件渲染：只有在激活时才渲染声明组件，提高性能 -->
          <Statement v-if="activeName == 'statement'" />
        </el-tab-pane>
        
        <!-- 报告收藏标签页 -->
        <el-tab-pane :label="getLangLabel('MC0001-4')" name="report">
          <Report v-if="activeName == 'report'" />
        </el-tab-pane>
        
        <!-- 索引收藏标签页 -->
        <el-tab-pane :label="getLangLabel('MC0001-5')" name="index">
          <Index v-if="activeName == 'index'" />
        </el-tab-pane>
        
        <!-- 活动收藏标签页 - 当前被注释掉，可根据需要启用 -->
        <!--
        <el-tab-pane :label="getLangLabel('MC0001-6')" name="activity">
          <Activity v-if="activeName == 'activity'" />
        </el-tab-pane>
        -->
      </el-tabs>
    </div>
  </div>
</template>

<script setup name="MyCollect" lang="ts">
/**
 * 我的收藏页面脚本部分
 * 使用 Vue 3 Composition API 和 TypeScript
 * 主要功能：提供用户收藏内容的分类展示和管理功能
 */

// 导入子组件
import Report from './components/report.vue';      // 报告收藏组件
import Statement from './components/statement.vue'; // 声明收藏组件
import Index from './components/index.vue';        // 索引收藏组件
import Activity from './components/activity.vue';  // 活动收藏组件（当前未启用）

// 路由和状态管理
const route = useRoute(); // 获取当前路由信息，用于处理页面跳转参数

// 响应式数据定义
const activeName = ref('statement'); // 当前激活的标签页名称，默认为"声明"
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage(); // 获取多语言标签函数

/**
 * 标签页点击事件处理函数
 * @param tab - 标签页对象信息
 * @param event - 点击事件对象
 */
const handleClick = (tab: any, event: any) => { 
  console.log(tab,event); // 调试输出标签页和事件信息
}

/**
 * 生命周期钩子：组件挂载完成后执行
 * 主要功能：
 * 1. 设置页面标题
 * 2. 处理路由参数中的类型选择
 */
onMounted(() => {
  // 设置页面标题为多语言"我的收藏"
  document.title = getLangLabel('DATA-MENU-06');
  
  // 检查路由查询参数中是否有type参数，用于页面间跳转时的标签页定位
  if(route.query.type) {
    activeName.value = route.query.type as string; // 将路由参数设置为当前激活标签页
  }
})

/**
 * 页面功能说明：
 * 
 * 1. 页面结构：
 *    - 采用标签页布局，支持多种收藏类型切换
 *    - 动态组件渲染，根据当前标签页显示对应内容
 *    - 支持路由参数传递，可直接跳转到指定收藏类型
 * 
 * 2. 收藏类型：
 *    - 声明收藏：用户收藏的声明类内容
 *    - 报告收藏：用户收藏的报告类内容
 *    - 索引收藏：用户收藏的索引类内容
 *    - 活动收藏：用户收藏的活动类内容（当前版本暂未启用）
 * 
 * 3. 技术特点：
 *    - 使用Vue 3 Composition API，代码结构清晰
 *    - 条件渲染优化性能，只渲染当前激活的组件
 *    - 集成国际化支持，多语言环境适配
 *    - 路由参数处理，支持页面间无缝跳转
 * 
 * 4. 用户体验：
 *    - 标签页切换流畅，视觉效果良好
 *    - 页面标题动态设置，便于用户识别
 *    - 路由状态保持，支持浏览器前进后退操作
 */
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* 合并面板样式重置 */
.merge-panel {
  border: none;        /* 移除边框 */
  background: none;    /* 移除背景色 */
}

/* Element Plus 标签页组件样式定制 */
.el-tabs {
  /* 标签页头部样式 */
  :deep(.el-tabs__header) {
    margin-bottom: 0;                      /* 移除底部边距 */
    box-shadow: none;                      /* 移除阴影效果 */
    background: linear-gradient(rgb(244, 245, 248) 0%, rgb(244, 245, 248) 0%, rgb(255, 255, 255) 8%, rgb(255, 255, 255) 100%);
    /* 渐变背景：从灰色过渡到白色，营造层次感 */
  }
  
  /* 标签页内容区域样式 */
  :deep(.el-tabs__content) {
    margin-top: 20px;                      /* 顶部间距 */
    background: #fff;                      /* 白色背景 */
    border-radius: 6px;                    /* 圆角边框 */
  }
  
  /* 标签页导航装饰线 */
  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;                           /* 装饰线高度 */
  }
  
  /* 标签页项基础样式 */
  :deep(.el-tabs__item) {
    height: 56px;                          /* 标签页高度 */
    margin-left: 20px;                     /* 左侧间距 */
    font-size: 14px;                       /* 字体大小 */
    
    /* 第二个标签页特殊处理 */
    &:nth-child(2) {
      padding-left: 20px !important;       /* 增加左侧内边距 */
    }
    
    /* 最后一个标签页特殊处理 */
    &:last-child {
      padding-right: 20px !important;      /* 增加右侧内边距 */
    }
  }
  
  /* 激活状态和悬停状态的标签页样式 */
  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    color: var(--el-color-primary);        /* 使用主题色 */
    background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;
    background-size: 100% 100%;            /* 背景图片充满整个标签 */
    /* 自定义激活状态的视觉反馈 */
  }
  
  /* 隐藏默认的激活指示条 */
  :deep(.el-tabs__active-bar) {
    height: 0;                             /* 隐藏激活指示条 */
  }
}

/* 子标题样式 */
:deep(.sub-title-sty) {
  margin: 16px 15px 0 !important;         /* 统一的子标题间距 */
}
</style>