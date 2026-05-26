<template>
  <!-- ==================== 场景包收藏页面主容器 ==================== -->
  
  <!-- ==================== 搜索条件区域 ==================== -->
  <div class="frame-search">
    <!-- 搜索条件左侧区域：场景包名称输入 -->
    <div class="item-left">
      <!-- 场景包名称输入框标签 -->
      <span style="display: inline-block; margin-right: 10px;font-size: 12px; font-weight: 400; font-family: PingFangSC-Regular, PingFang SC;">
        场景包名称
      </span>
      <!-- 场景包名称输入框 -->
      <el-input v-model="queryParams.pgName" placeholder="请输入" style="width: 190px;margin-right: 25px;" />
    </div>
    
    <!-- 搜索条件右侧区域：操作按钮 -->
    <div class="item-right">
      <!-- 重置按钮：清空搜索条件 -->
      <el-button style="width: 90px;font-size: 14px;" @click="reList">
        <svg-icon icon-class="restart-line" class-name="icon" />
        重 置
      </el-button>
      
      <!-- 查询按钮：执行搜索操作 -->
      <el-button type="primary" style="width: 90px;font-size: 14px;" @click="fetchList">
        <svg-icon icon-class="search-line" class-name="icon" />
        查 询
      </el-button>
    </div>
  </div>
  
  <!-- ==================== 数据表格区域 ==================== -->
  <el-table v-loading="loading" :data="tableData" style="width: 100%">
    <!-- 序号列：显示行号 -->
    <el-table-column label="序号" width="55" type="index" align="center">
      <template #default="scope">
        <span>{{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}</span>
      </template>
    </el-table-column>
    
    <!-- 场景包名称列（可点击跳转到详情） -->
    <el-table-column prop="pgName" label="场景包名称" min-width="180" :show-overflow-tooltip="true">
      <template #default="scope">
        <el-button link @click="goDetail(scope.row)">
          {{ scope.row.pgName }}
        </el-button>
      </template>
    </el-table-column>
    
    <!-- 发布者列 -->
    <el-table-column prop="publishBy" label="发布者" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 场景包简介列 -->
    <el-table-column prop="serverIntroduction" label="场景包简介" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 场景包使用介绍列 -->
    <el-table-column prop="sceneUseIntroduction" label="场景包使用介绍" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 提供方名称列 -->
    <el-table-column prop="createDeptText" label="提供方名称" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 操作列：取消收藏操作 -->
    <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
      <template #default="scope">
        <el-button link type="primary" @click="handleCancel(scope.row.thSceneId)">取消收藏</el-button>
      </template>
    </el-table-column>
  </el-table>
  
  <!-- ==================== 分页组件区域 ==================== -->
  <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="fetchList" />
</template>

<script setup>
/**
 * ==================== 场景包收藏页面脚本 ====================
 * 功能：管理用户收藏的场景包，支持搜索、查看、取消收藏等操作
 */

// ==================== 导入模块和工具函数 ====================
import { queryThSceneCollectList, daThSceneCollect } from '@/api/collect';  // 场景包收藏相关API
import { openWindowInBrowser } from '@/utils';                              // 浏览器窗口工具

// ==================== 响应式数据定义 ====================
const loading = ref(true);                  // 表格加载状态
const total = ref(0);                       // 数据总条数
const tableData = ref([]);                  // 表格数据数组

// ==================== 表格查询参数 ====================
const queryParams = ref({
  pgName: '',                               // 场景包名称搜索条件
  pageNum: 1,                               // 当前页码
  pageSize: 10                              // 每页条数
})

/**
 * 获取场景包收藏列表数据
 * 根据查询条件获取收藏的场景包列表，支持分页
 */
const fetchList = async () => {
  loading.value = true;                     // 设置加载状态
  
  // 构建查询参数
  const params = {
    pgName: queryParams.value.pgName,       // 场景包名称
    pageNum: queryParams.value.pageNum,     // 当前页码
    pageSize: queryParams.value.pageSize    // 每页条数
  }
  
  // 调用API获取数据
  await queryThSceneCollectList(params).then((res) => {
    tableData.value = res?.rows || [];      // 设置表格数据
    total.value = res.total;                // 设置总条数
    loading.value = false;                  // 取消加载状态
  })
}

/**
 * 重置搜索条件
 * 清空所有搜索条件并重新查询数据
 */
const reList = () => {
  queryParams.value.pgName = '';            // 清空场景包名称搜索条件
  queryParams.value.pageNum = 1;            // 重置页码为第一页
  queryParams.value.pageSize = 10;          // 重置每页条数
  fetchList();                             // 重新查询数据
}

/**
 * 跳转到场景包详情页面
 * @param {Object} row - 场景包行数据
 */
const goDetail = (row) => {
  const { thSceneId } = row;                // 提取场景包ID
  const path = `/thScene/list/detail?id=${thSceneId}`;  // 构建详情页路径
  openWindowInBrowser(path);               // 在新窗口打开详情页
}

/**
 * 取消收藏操作
 * @param {string|number} thSceneId - 场景包ID
 */
const handleCancel = async (thSceneId) => {
  loading.value = true;                     // 设置加载状态
  
  // 调用取消收藏API
  await daThSceneCollect(thSceneId).then((res) => {
    if (res.code == 200) {                  // 操作成功
      loading.value = false;                // 取消加载状态
      fetchList();                         // 重新查询数据
    } else {                               // 操作失败
      loading.value = false;                // 取消加载状态
      fetchList();                         // 重新查询数据
    }
  })
  
  loading.value = false;                    // 确保取消加载状态
}

/**
 * 组件挂载时初始化
 * 页面加载时自动查询收藏的场景包列表
 */
onMounted(async () => {
  fetchList();                              // 初始化查询数据
})
</script>
<style lang="scss" scoped></style>
