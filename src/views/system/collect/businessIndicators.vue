<template>
  <!-- ==================== 业务指标收藏页面主容器 ==================== -->
  
  <!-- ==================== 搜索条件区域 ==================== -->
  <div class="frame-search">
    <!-- 搜索条件左侧区域：多个筛选条件输入 -->
    <div class="item-left">
      <!-- 指标编号输入框 -->
      <span style="display: inline-block; margin-right: 10px;font-size: 12px; font-weight: 400; font-family: PingFangSC-Regular, PingFang SC;">
        指标编号
      </span>
      <el-input v-model="queryParams.code" placeholder="请输入" style="width: 130px;margin-right: 25px;" />
      
      <!-- 指标名称输入框 -->
      <span style="display: inline-block; margin-right: 10px;font-size: 12px; font-weight: 400; font-family: PingFangSC-Regular, PingFang SC;">
        指标名称
      </span>
      <el-input v-model="queryParams.name" placeholder="请输入（中/英）" style="width: 190px;margin-right: 25px;" />
      
      <!-- 指标类型下拉选择框 -->
      <span style="display: inline-block; margin-right: 10px;font-size: 12px; font-weight: 400; font-family: PingFangSC-Regular, PingFang SC;">
        指标类型
      </span>
      <el-select v-model="queryParams.type" class="m-2" placeholder="指标类型" style="margin-right: 23px;">
        <el-option v-for="item in indicators" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      
      <!-- 标准级别下拉选择框 -->
      <span style="display: inline-block; margin-right: 10px;font-size: 12px; font-weight: 400; font-family: PingFangSC-Regular, PingFang SC;">
        标准级别
      </span>
      <el-select v-model="queryParams.baseLevel" class="m-2" placeholder="标准级别">
        <el-option v-for="item in level" :key="item.value" :label="item.label" :value="item.value" />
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
    
    <!-- 指标编号列 -->
    <el-table-column prop="code" label="指标编号" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 中文名称列（可点击跳转到详情） -->
    <el-table-column prop="cn" label="中文名称" min-width="180" :show-overflow-tooltip="true">
      <template #default="scope">
        <el-button link @click="goDetail(scope.row)">
          {{ scope.row.cn }}
        </el-button>
      </template>
    </el-table-column>
    
    <!-- 英文名称列 -->
    <el-table-column prop="en" label="英文名称" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 指标含义列 -->
    <el-table-column prop="indexMean" label="指标含义" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 指标类型列 -->
    <el-table-column prop="indexType" label="指标类型" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 适用组织范围列 -->
    <el-table-column prop="applicationRange" label="适用组织范围" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 标准级别列 -->
    <el-table-column prop="baseLevel" label="标准级别" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 所属主题域列 -->
    <el-table-column prop="subjectDomain" label="所属主题域" min-width="180" :show-overflow-tooltip="true" />
    
    <!-- 操作列：取消收藏操作 -->
    <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
      <template #default="scope">
        <el-button link type="primary" @click="handleCancel(scope.row.assetsId)">取消收藏</el-button>
      </template>
    </el-table-column>
  </el-table>
  
  <!-- ==================== 分页组件区域 ==================== -->
  <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="fetchList" />
</template>

<script setup>
/**
 * ==================== 业务指标收藏页面脚本 ====================
 * 功能：管理用户收藏的业务指标，支持多条件搜索、查看、取消收藏等操作
 */

// ==================== 导入模块和工具函数 ====================
import { metaKpiCollectList, daAssetsCollect } from "@/api/collect";  // 指标收藏相关API
import { openWindowInBrowser } from '@/utils';                        // 浏览器窗口工具
import { useGenerateTagProps, useGenerateDetailUrl } from '@/hooks/useAssetsClasses';  // 自定义钩子

// ==================== 响应式数据定义 ====================
const loading = ref(true);                  // 表格加载状态
const total = ref(0);                       // 数据总条数
const tableData = ref([]);                  // 表格数据数组

// ==================== 表格查询参数 ====================
const queryParams = ref({
  pageNum: 1,                               // 当前页码
  pageSize: 10,                             // 每页条数
  code: '',                                 // 指标编号搜索条件
  name: '',                                 // 指标名称搜索条件
  baseLevel: '',                            // 标准级别搜索条件
  type: ''                                  // 指标类型搜索条件
})

// ==================== 指标类型选项数据 ====================
const indicators = [
  {
    value: '',                              // 空值选项
    label: '全部'                            // 显示全部
  },
  {
    value: '0',                             // 原子指标值
    label: '原子指标'                        // 原子指标标签
  },
  {
    value: '1',                             // 衍生指标值
    label: '衍生指标'                        // 衍生指标标签
  },
  {
    value: '2',                             // 复合指标值
    label: '复合指标'                        // 复合指标标签
  }
]

// ==================== 标准级别选项数据 ====================
const level = [
  {
    value: '',                              // 空值选项
    label: '全部'                            // 显示全部
  },
  {
    value: '0',                             // 一级标准值
    label: '一级'                            // 一级标准标签
  },
  {
    value: '1',                             // 二级标准值
    label: '二级'                            // 二级标准标签
  },
  {
    value: '2',                             // 三级标准值
    label: '三级'                            // 三级标准标签
  }
]

/**
 * 获取业务指标收藏列表数据
 * 根据多条件查询参数获取收藏的业务指标列表，支持分页
 */
const fetchList = async () => {
  loading.value = true;                     // 设置加载状态
  
  // 构建查询参数，对中文进行编码
  const params = {
    pageNum: queryParams.value.pageNum,     // 当前页码
    pageSize: queryParams.value.pageSize,   // 每页条数
    code: encodeURI(queryParams.value.code),  // 编码指标编号
    name: encodeURI(queryParams.value.name),  // 编码指标名称
    baseLevel: queryParams.value.baseLevel,   // 标准级别
    type: queryParams.value.type             // 指标类型
  }
  
  // 调用API获取数据
  await metaKpiCollectList(params).then((res) => {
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
  queryParams.value.name = '';              // 清空指标名称搜索条件
  queryParams.value.type = '';              // 清空指标类型搜索条件
  queryParams.value.baseLevel = '';         // 清空标准级别搜索条件
  queryParams.value.code = '';              // 清空指标编号搜索条件
  queryParams.value.pageNum = 1;            // 重置页码为第一页
  queryParams.value.pageSize = 10;          // 重置每页条数
  fetchList();                             // 重新查询数据
}

/**
 * 跳转到业务指标详情页面
 * @param {Object} row - 业务指标行数据
 */
const goDetail = (row) => {
  // 生成详情页URL并在新窗口打开
  const url = useGenerateDetailUrl(row.assetsId, row.groupId)
  openWindowInBrowser(url)
}

/**
 * 取消收藏操作
 * @param {string|number} assetsId - 资产ID
 */
const handleCancel = async (assetsId) => {
  loading.value = true;                     // 设置加载状态
  
  // 调用取消收藏API
  await daAssetsCollect(assetsId).then((res) => {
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
 * 页面加载时自动查询收藏的业务指标列表
 */
onMounted(async () => {
  fetchList();                              // 初始化查询数据
})
</script>
<style lang="scss" scoped></style>
