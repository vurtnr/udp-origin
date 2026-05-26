<template>
  <!-- ==================== 我的收藏页面主容器 ==================== -->
  <div class="p-2 collect-page">
    <!-- 页面标题 -->
    <h4>我的收藏</h4>
    
    <!-- ==================== 选项卡面板容器 ==================== -->
    <div class="panel-highlight">
      <!-- 收藏分类选项卡组件 -->
      <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
        <!-- 选项卡1：业务对象收藏 -->
        <el-tab-pane label="业务对象" name="1">
          <!-- 业务对象组件，当选项卡激活时渲染 -->
          <businessObject v-if="activeName == '1'" />
        </el-tab-pane>
        
        <!-- 选项卡2：逻辑实体收藏 -->
        <el-tab-pane label="逻辑实体" name="2">
          <!-- 逻辑实体组件，当选项卡激活时渲染 -->
          <logEntity v-if="activeName == '2'" />
        </el-tab-pane>
        
        <!-- 选项卡3：数据标准收藏 -->
        <el-tab-pane label="数据标准" name="3">
          <!-- 数据标准组件，当选项卡激活时渲染 -->
          <dataStandards v-if="activeName == '3'" />
        </el-tab-pane>
        
        <!-- 选项卡4：业务指标收藏 -->
        <el-tab-pane label="业务指标" name="4">
          <!-- 业务指标组件，当选项卡激活时渲染 -->
          <businessIndicators v-if="activeName == '4'" />
        </el-tab-pane>
        
        <!-- 选项卡5：业务术语收藏 -->
        <el-tab-pane label="业务术语" name="5">
          <!-- 业务术语组件，当选项卡激活时渲染 -->
          <businessTerminology v-if="activeName == '5'" />
        </el-tab-pane>
        
        <!-- 选项卡6：数据服务收藏 -->
        <el-tab-pane label="数据服务" name="6">
          <!-- 数据服务组件，当选项卡激活时渲染 -->
          <dataService v-if="activeName == '6'" />
        </el-tab-pane>
        
        <!-- 选项卡7：场景包服务收藏 -->
        <el-tab-pane label="场景包服务" name="7">
          <!-- 场景包服务组件，当选项卡激活时渲染 -->
          <thScene v-if="activeName == '7'" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
/**
 * ==================== 我的收藏页面脚本 ====================
 * 功能：管理用户收藏的各种业务资源，包括业务对象、逻辑实体、数据标准等
 * 支持选项卡切换显示不同类型的收藏内容
 */

// ==================== 导入模块 ====================
import { ref } from 'vue';                         // Vue响应式引用类型
import logEntity from './logEntity.vue';           // 逻辑实体组件
import businessIndicators from './businessIndicators.vue';  // 业务指标组件
import dataStandards from './dataStandards.vue';   // 数据标准组件
import businessTerminology from './businessTerminology.vue';  // 业务术语组件
import businessObject from './businessObject.vue'; // 业务对象组件
import dataService from './dataService.vue';       // 数据服务组件
import thScene from './thScene.vue';               // 场景包服务组件

// ==================== 响应式数据定义 ====================
/**
 * 当前激活的选项卡名称
 * 控制显示哪个收藏分类的内容
 */
const activeName = ref('1');                       // 默认激活"业务对象"选项卡

// ==================== 事件处理方法 ====================
/**
 * 选项卡点击事件处理
 * 切换当前激活的选项卡
 * @param {Object} tab - 选项卡对象，包含选项卡的属性信息
 */
const handleClick = (tab) => {
  activeName.value = tab.props.name;               // 更新当前激活的选项卡名称
};
</script>

<!-- ==================== 我的收藏页面样式 ==================== -->
<style lang="scss">
/* ==================== 页面标题样式 ==================== */
.collect-page {
  h4 {
    font-size: 18px;                              // 标题字体大小
    color: #333;                                  // 标题文字颜色
    font-weight: 500;                             // 标题字体粗细
  }
  
  /* ==================== 面板容器样式 ==================== */
  .panel-highlight {
    padding: 16px;                                // 面板内边距
  }
  
  /* ==================== 选项卡样式覆盖 ==================== */
  .el-tabs__item {
    font-size: 16px;                              // 选项卡字体大小
    padding-bottom: 50px;                         // 选项卡底部内边距
  }
}
</style>