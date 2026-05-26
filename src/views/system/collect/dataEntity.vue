<template>
  <!-- ==================== 搜索条件区域 ==================== -->
  <div class="frame-search">
    
    <!-- 搜索条件右侧区域：搜索输入框 -->
    <div class="item-right">
      <!-- 实体名称搜索输入框 -->
      <el-input
        v-model="queryParams.name"
        placeholder="请输入实体名称/英文名称"
        suffix-icon="Search"
        style="width: 240px"
        clearable
        @change="onSearch"
      />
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
    
    <!-- 实体名称列 -->
    <el-table-column prop="entityName" label="实体名称" min-width="180" />
    
    <!-- 实体英文名列 -->
    <el-table-column prop="entityEnName" label="实体英文名" min-width="180" />
    
    <!-- 所属业务系统列 -->
    <el-table-column prop="businessSystem" label="所属业务系统" min-width="180" />
    
    <!-- 关联物理表列 -->
    <el-table-column prop="physicalTable" label="关联物理表" min-width="180" />
    
    <!-- 数据Owner列 -->
    <el-table-column prop="dataOwner" label="数据Owner" min-width="180" />
    
    <!-- 所属主题域列 -->
    <el-table-column prop="subjectDomain" label="所属主题域" min-width="180" />
    
    <!-- 所属业务对象列 -->
    <el-table-column prop="businessObject" label="所属业务对象" min-width="180" />
    
    <!-- 业务对象Owner列 -->
    <el-table-column prop="businessOwner" label="业务对象Owner" min-width="180" />
    
    <!-- 操作列：查看和取消收藏操作 -->
    <el-table-column label="操作" width="160" class-name="small-padding fixed-width">
      <template #default="scope">
        <!-- 查看按钮：跳转到详情页面 -->
        <el-button link type="primary" @click="handleView(scope.row)">查看</el-button>
        
        <!-- 取消收藏按钮：取消对该实体的收藏 -->
        <el-button link type="primary" @click="handleCance(scope.row)">取消收藏</el-button>
      </template>
    </el-table-column>
  </el-table>
  
  <!-- ==================== 分页组件区域 ==================== -->
  <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" />
</template>

<script setup lang="ts">
/**
 * ==================== 数据实体收藏页面脚本 ====================
 * 功能：管理用户收藏的数据实体，支持搜索、查看详情、取消收藏等操作
 */

// ==================== 导入模块和类型定义 ====================
// import { getList } from "@/api/collect";                  // 收藏列表API（已注释）
// import { useCollectStore } from '@/store/modules/collect'; // 收藏状态管理（已注释）
// const collectState = useCollectStore();                   // 收藏状态实例（已注释）

// ==================== 响应式数据定义 ====================
const loading = ref(true);                      // 表格加载状态
const total = ref(0);                           // 数据总条数
const tableData = ref([]);                      // 表格数据数组
const router = useRouter();                     // 路由实例

// ==================== 表格查询参数 ====================
const queryParams = ref({
  pageNum: 1,                                   // 当前页码
  pageSize: 10,                                 // 每页条数
  name: ''                                      // 实体名称搜索条件
});

/**
 * 查询数据实体收藏列表
 * 根据查询条件获取收藏的数据实体列表，支持分页
 * 状态：API调用已注释，待启用
 */
const fetchList = async () => {
  loading.value = true;                         // 设置加载状态
  
  // 构建查询参数
  const params = {
    ...queryParams.value,                       // 展开查询参数对象
  };
  
  // TODO: 启用API调用
  // await getList(params).then((res) => {
  //   tableData.value = res?.rows || [];        // 设置表格数据
  //   total.value = res.total;                  // 设置总条数
  //   loading.value = false;                    // 取消加载状态
  // });
};

/**
 * 执行搜索操作
 * 根据输入的实体名称进行搜索，自动刷新列表
 * @param {string} val - 搜索关键词
 */
const onSearch = (val: string) => {
  queryParams.value = {
    pageNum: 1,                                 // 重置页码为第一页
    pageSize: 10,                               // 重置每页条数
    name: val,                                  // 设置搜索关键词
  };
  fetchList();                                  // 执行搜索
};

/**
 * 查看数据实体详情
 * 跳转到数据实体的详情页面
 * @param {Object} row - 数据实体行数据
 */
const handleView = (row: any) => { 
  // 跳转到数据实体详情页面
  router.push(`/collect/${row.tableId}`);
};

/**
 * 取消收藏操作
 * 取消对指定数据实体的收藏
 * @param {Object} row - 数据实体行数据
 */
const handleCance = (row: any) => { 
  // TODO: 启用收藏状态管理
  // collectState.$state = { id: row.tableId, tag: '0' };
  // collectState.clickCollect();                 // 执行取消收藏操作
  
  console.log('取消收藏操作待实现');             // 临时日志输出
};

/**
 * 组件挂载时初始化
 * 页面加载时自动查询收藏的数据实体列表
 */
onMounted(async () => {
  fetchList();                                  // 初始化查询数据
});
</script>

<!-- ==================== 数据实体收藏页面样式 ==================== -->
<style lang="scss" scoped>
/* ==================== 样式预留空间 ==================== */
/* 
 * 当前页面暂无特定样式
 * 样式定义可在父组件或全局样式中统一管理
 * 预留扩展：可添加表格行hover效果、搜索框样式、分页样式等
 */
</style>