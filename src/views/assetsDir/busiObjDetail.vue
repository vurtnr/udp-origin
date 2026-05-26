<template>
  <!-- 业务对象详情卡片组件 -->
  <div class="detail-card">
    <!-- 描述列表组件，2列布局 -->
    <el-descriptions :column="2">
      <!-- 标题模板 -->
      <template #title>
        <p>客户基本信息[10095]<span class="orange">业务对象</span></p>
        <p>
          <!-- 添加收藏按钮 -->
          <el-icon><FolderAdd /></el-icon>
          <el-button link>添加收藏</el-button>
        </p>
      </template>
      <!-- 描述项：所属主题域 -->
      <el-descriptions-item label="所属主题域">MHR/管理客户关系</el-descriptions-item>
      <!-- 描述项：数据分类 -->
      <el-descriptions-item label="数据分类">基础数据</el-descriptions-item>
      <!-- 描述项：所属业务系统 -->
      <el-descriptions-item label="所属业务系统">客户管理系统</el-descriptions-item>
      <!-- 描述项：数据所有者 -->
      <el-descriptions-item label="数据Owner">大数据管理部</el-descriptions-item>
      <!-- 描述项：业务含义 -->
      <el-descriptions-item label="业务含义">DSTE/战略规划维护****氢能客户信息，包括客户名称、合同等信息</el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<!-- 组件脚本部分 -->
<script setup>
// 业务对象详情卡片组件，用于展示客户基本信息
// 该组件使用了Element Plus的Descriptions描述列表组件来展示结构化数据
</script>

<!-- 组件样式部分 -->
<style lang="scss" scoped>
// 详情卡片容器样式
.detail-card {
  height: 300px;
  // 设置背景图片
  background-image: url(../../assets/images/detail-bg.png);
  background-size: 100% 300px;
  background-repeat: no-repeat;
  
  // 描述列表组件样式覆盖
  .el-descriptions {
    &__body {
      // 设置描述列表内容区域背景为透明
      background-color: transparent;
    }
  }
}
</style>
