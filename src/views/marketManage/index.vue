
<template>
  <!-- 主页面容器 -->
  <div class="index-page-data">
    <!-- 顶部标题区域 -->
    <div class="top">
      <h1>市场管理</h1>
    </div>
    
    <!-- 用户表格合并面板 -->
    <div class="user-table merge-panel">
      <!-- 标签页容器，监听标签切换事件 -->
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <!-- 天玑报表管理标签页 -->
        <el-tab-pane label="天玑报表管理" name="statement">
          <!-- 按需渲染报表管理组件 -->
          <Statement v-if="activeName == 'statement'" />
        </el-tab-pane>
        
        <!-- 数据报告管理标签页 -->
        <el-tab-pane label="数据报告管理" name="report">
          <!-- 按需渲染报告管理组件 -->
          <Report v-if="activeName == 'report'" />
        </el-tab-pane>
        
        <!-- 指标卡管理标签页 -->
        <el-tab-pane label="指标卡管理" name="index">
          <!-- 按需渲染指标卡管理组件 -->
          <Index v-if="activeName == 'index'" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup name="MarketManage" lang="ts">
/** 
 * ==================== 导入区域 ====================
 */

// 导入Vue Router相关模块
const route = useRoute();

// 导入子组件
import Report from './components/report.vue';           // 数据报告管理组件
import Statement from './components/statement.vue';     // 天玑报表管理组件  
import Index from './components/index.vue';             // 指标卡管理组件

/** 
 * ==================== 响应式数据区域 ====================
 */

// 当前激活的标签页名称
const activeName = ref<any>('statement'); // 激活的标签页名称，取值: 'statement' | 'report' | 'index'

/** 
 * ==================== 功能函数区域 ====================
 */

/**
 * 标签页切换处理函数
 * @param tab - 标签页对象
 * @param event - 事件对象
 */
const handleClick = (tab: any, event: any) => {
  console.log(tab, event);
};

// 组件挂载后执行
onMounted(() => {
  // 检查路由参数中是否有指定标签页名称
  if (route.query.name) {
    activeName.value = route.query.name;
  }
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// 合并面板样式重置
.merge-panel {
  border: none;
  background: none;
}

// 标签页样式自定义
.el-tabs {
  // 标签页头部样式
  :deep(.el-tabs__header) {
    margin-bottom: 0;
    // 边框样式注释
    //border: 2px solid #fff;
    box-shadow: none;
    background: linear-gradient(rgb(244, 245, 248) 0%, rgb(244, 245, 248) 0%, rgb(255, 255, 255) 8%, rgb(255, 255, 255) 100%);
  }
  
  // 标签页内容区域样式
  :deep(.el-tabs__content) {
    margin-top: 20px;
    background: #fff;
    border-radius: 6px;
  }
  
  // 标签页导航分割线
  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }
  
  // 标签页项样式
  :deep(.el-tabs__item) {
    height: 56px;
    margin-left: 20px;
    font-size: 14px;
    
    // 第二个标签页特殊间距
    &:nth-child(2) {
      padding-left: 20px !important;
    }
    
    // 最后一个标签页特殊间距
    &:last-child {
      padding-right: 20px !important;
    }
  }
  
  // 激活和悬停状态的标签页样式
  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    // 背景色和边框样式注释
    //background-color: unset;
    //border-color: unset;
    color: var(--el-color-primary);
    background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;
    background-size: 100% 100%;
  }
  
  // 激活栏样式（隐藏）
  :deep(.el-tabs__active-bar) {
    height: 0;
  }
}

// 子标题样式
:deep(.sub-title-sty) {
  margin: 16px 15px 0 !important;
}
</style>