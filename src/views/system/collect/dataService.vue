<template>
  <!-- ==================== 搜索条件区域 ==================== -->
  <div class="frame-search">
    <!-- 搜索条件左侧区域：多个筛选条件输入 -->
    <div class="item-left">
      <!-- 服务名称输入框 -->
      <span style="display: inline-block; margin-right: 10px;font-size: 12px; font-weight: 400; font-family: PingFangSC-Regular, PingFang SC;">
        服务名称
      </span>
      <el-input v-model="queryParams.serviceName" placeholder="请输入" style="width: 190px;margin-right: 25px;" />
      
      <!-- 服务类型下拉选择框 -->
      <span style="display: inline-block; margin-right: 10px;font-size: 12px; font-weight: 400; font-family: PingFangSC-Regular, PingFang SC;">
        服务类型
      </span>
      <el-select v-model="queryParams.serviceType" class="m-2" placeholder="请选择" style="margin-right: 23px;">
        <el-option label="全部" value="" />
        <el-option v-for="item in service_type" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      
      <!-- 数据分级下拉选择框 -->
      <span style="display: inline-block; margin-right: 10px;font-size: 12px; font-weight: 400; font-family: PingFangSC-Regular, PingFang SC;">
        数据分级
      </span>
      <el-select v-model="queryParams.secretLevel" class="m-2" placeholder="请选择">
        <el-option label="全部" value="" />
        <el-option v-for="item in service_secret_level" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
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
    
    <!-- 服务名称列（可点击跳转到详情） -->
    <el-table-column prop="serviceName" label="服务名称" min-width="180" :show-overflow-tooltip="true">
      <template #default="scope">
        <el-button link @click="goDetail(scope.row)">
          {{ scope.row.serviceName }}
        </el-button>
      </template>
    </el-table-column>
    
    <!-- 服务类型列 -->
    <el-table-column prop="serviceType" label="服务类型" min-width="180" :show-overflow-tooltip="true">
      <template #default="scope">
        {{ getName(scope.row.serviceType, 'service_type') }}
      </template>
    </el-table-column>
    
    <!-- 数据分级列 -->
    <el-table-column prop="secretLevel" label="数据分级" min-width="180" :show-overflow-tooltip="true">
      <template #default="scope">
        {{ getName(scope.row.secretLevel, 'service_secret_level') }}
      </template>
    </el-table-column>
    
    <!-- 数据Owner列 -->
    <el-table-column prop="dataOwnerText" label="数据Owner" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 服务提供方列 -->
    <el-table-column prop="createDeptText" label="服务提供方" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 服务负责人列 -->
    <el-table-column prop="publisher" label="服务负责人" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 操作列：取消收藏操作 -->
    <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
      <template #default="scope">
        <el-button link type="primary" @click="handleCancel(scope.row.serviceId)">取消收藏</el-button>
      </template>
    </el-table-column>
  </el-table>
  
  <!-- ==================== 分页组件区域 ==================== -->
  <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="fetchList" />
</template>

<script setup lang="ts">
/**
 * ==================== 数据服务收藏页面脚本 ====================
 * 功能：管理用户收藏的数据服务，支持多条件搜索、查看、取消收藏等操作
 */

// ==================== 导入模块和工具函数 ====================
import { queryServiceCollectList, daServCollect } from "@/api/collect";  // 服务收藏相关API
import { openWindowInBrowser } from '@/utils';                            // 浏览器窗口工具
const { proxy } = getCurrentInstance()                                    // 获取组件实例
const { service_secret_level, service_type } = toRefs(proxy?.useDict('service_secret_level', 'service_type'));  // 字典数据

// ==================== 类型映射对象 ====================
// 用于根据ID获取对应的显示名称
const typeMapping = {
  'service_secret_level': service_secret_level,    // 数据分级映射
  'service_type': service_type                    // 服务类型映射
}

// ==================== 响应式数据定义 ====================
const loading = ref(true);                        // 表格加载状态
const total = ref(0);                             // 数据总条数
const tableData = ref([]);                        // 表格数据数组

// ==================== 表格查询参数 ====================
const queryParams = reactive({
  pageNum: 1,                                     // 当前页码
  pageSize: 10,                                   // 每页条数
  serviceName: '',                                // 服务名称搜索条件
  secretLevel: '',                                // 数据分级搜索条件
  serviceType: ''                                 // 服务类型搜索条件
});

/**
 * 获取名称显示值
 * 根据ID和类型从映射对象中获取对应的显示名称
 * @param {string|number} id - 标识ID
 * @param {string} type - 类型名称
 * @returns {string} 显示名称，默认为'-'
 */
const getName = (id: string | number, type: string): string => {
  let label = typeMapping[type]?.value.find(el => el.value == id)?.label || '-';
  return label;
};

/**
 * 获取数据服务收藏列表数据
 * 根据查询条件获取收藏的数据服务列表，支持分页
 */
const fetchList = async () => {
  loading.value = true;                           // 设置加载状态
  
  // 调用API获取数据
  await queryServiceCollectList(queryParams).then((res) => {
    tableData.value = res?.rows || [];            // 设置表格数据
    total.value = res.total;                      // 设置总条数
    loading.value = false;                        // 取消加载状态
  });
};

/**
 * 重置搜索条件
 * 清空所有搜索条件并重新查询数据
 */
const reList = () => {
  queryParams.serviceName = '';                   // 清空服务名称搜索条件
  queryParams.serviceType = '';                   // 清空服务类型搜索条件
  queryParams.secretLevel = '';                   // 清空数据分级搜索条件
  queryParams.pageNum = 1;                        // 重置页码为第一页
  queryParams.pageSize = 10;                      // 重置每页条数
  fetchList();                                   // 重新查询数据
};

/**
 * 跳转到数据服务详情页面
 * 根据服务类型和标识符跳转到对应的详情页面
 * @param {Object} row - 数据服务行数据
 */
const goDetail = (row) => {
  const { identifierCode, serviceId } = row;
  // 根据服务类型确定跳转路径
  const path = identifierCode === 'API_PLATAPI' || identifierCode === 'API_SQLAPI' 
    ? `/service/m-detail-api?type=${identifierCode}&id=${serviceId}`     // API服务详情页
    : `/service/market/m-detail-dataset?type=${identifierCode}&id=${serviceId}`;  // 数据集详情页
  
  openWindowInBrowser(path);                     // 在新窗口打开详情页
};

/**
 * 取消收藏操作
 * 取消对指定数据服务的收藏
 * @param {string|number} serviceId - 服务ID
 */
const handleCancel = async (serviceId) => {
  loading.value = true;                          // 设置加载状态
  
  // 调用取消收藏API
  await daServCollect(serviceId).then((res) => {
    if (res.code == 200) {                       // 操作成功
      loading.value = false;                     // 取消加载状态
      fetchList();                              // 重新查询数据
    } else {                                    // 操作失败
      loading.value = false;                     // 取消加载状态
      fetchList();                              // 重新查询数据
    }
  });
  
  loading.value = false;                         // 确保取消加载状态
};

/**
 * 组件挂载时初始化
 * 页面加载时自动查询收藏的数据服务列表
 */
onMounted(async () => {
  fetchList();                                  // 初始化查询数据
});
</script>

<!-- ==================== 数据服务收藏页面样式 ==================== -->
<style lang="scss" scoped>
/* ==================== 样式预留空间 ==================== */
/* 
 * 当前页面暂无特定样式
 * 样式定义可在父组件或全局样式中统一管理
 * 预留扩展：可添加表格行hover效果、搜索框样式、分页样式等
 */
</style>