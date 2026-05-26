<template>
  <!-- 权限详情页面主容器 -->
  <div class="index-page-data">
    <!-- 页面顶部区域 -->
    <div class="top">
      <!-- 页面标题栏 -->
      <h1>
        <!-- 返回按钮 -->
        <el-button @click="goBack" v-if="route.query.queryType"><el-icon><ArrowLeft /></el-icon>返回</el-button
        >
        <!-- 页面标题：显示用户昵称和权限清单 -->
        {{ nickName }}权限清单
        <!-- 维度权限查看按钮 -->
        <el-button type="primary" link @click="showDim">维度权限</el-button>
      </h1>
    </div>
    
    <!-- 用户权限表格区域 -->
    <div class="user-table merge-panel">
      <!-- 搜索表单区域 -->
      <div class="search-form">
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" @submit.native.prevent label-suffix="：">
          <!-- 名称搜索输入框 -->
          <el-form-item label="名称" prop="keyword">
            <el-input style="width: 200px"
              v-model="queryParams.name"
              placeholder="请输入名称"
              clearable
              @blur="handleQuery"
              @clear="handleQuery"
              @keyup.enter="event=>event.target.blur()"
            />
          </el-form-item>
          <!-- 类型筛选下拉框 -->
          <el-form-item label="类型">
            <el-select v-model="queryParams.type" placeholder="请选择" clearable @clear="handleQuery" @change="handleQuery" style="width:200px;">
              <el-option v-for="dict in auth_busi_type" :key="dict.value" :label="dict.label" :value="dict.value"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 权限列表卡片 -->
      <el-card shadow="never">
        <!-- 卡片头部：回收权限按钮 -->
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <el-button type="primary" @click="cancelGrant" :disabled="multiple">回收权限</el-button>
            </el-col>
          </el-row>
        </template>
        
        <!-- 权限表格 -->
        <el-table ref="contentFormRef" v-loading="loading" :data="dataSourceList" row-key="busiId" @selection-change="handleSelectionChange" :height="440">
          <!-- 多选列 -->
          <el-table-column type="selection" :reserve-selection="true" width="60" />
          <!-- 权限名称列 -->
          <el-table-column label="名称" min-width="500" show-overflow-tooltip>
            <template #default="scope">
              <!-- 可点击的链接（针对特定类型） -->
              <el-link type="primary" underline @click="toView(scope.row)" v-if="scope.row.link">{{scope.row.busiName}}</el-link>
              <!-- 普通文本显示 -->
              <span v-else>{{scope.row.busiName}}</span>
            </template>
          </el-table-column>
          <!-- 权限类型列 -->
          <el-table-column label="类型" prop="busiTypeName" min-width="500">
            <template #default="scope">
              <!-- 使用字典标签显示类型 -->
              <dict-tag :options="auth_busi_type" :value="scope.row.busiType" />
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页控件 -->
        <pagination
          v-if="total > 0"
          v-model:total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-card>
    </div>
    
    <!-- 维度权限对话框 -->
    <el-dialog title="维度权限" v-model="dimVisible" width="750px" top="5vh" :footer="null" destroy-on-close append-to-body :close-on-click-modal="false"
      :close-on-press-escape="false" @close="dimVisible = false" class="dim-dialog">
      <!-- 维度权限表格 -->
      <el-table
        :data="dimData"
        style="width: 100%;"
        :height="440"
        ref="tableRef"
        v-loading="loading"
      >
        <!-- 维度名称列 -->
        <el-table-column property="dimName" label="维度名称" min-width="120" show-overflow-tooltip />
        <!-- 维值列 -->
        <el-table-column property="meaName" label="维值" min-width="140" show-overflow-tooltip />
      </el-table>
      <!-- 维度权限分页控件 -->
      <pagination v-show="dimTotal > 0" :total="dimTotal" v-model:page="dimQueryParams.pageNum" v-model:limit="dimQueryParams.pageSize" @pagination="searchDimList" />
    </el-dialog>
  </div>
</template>
<script setup>
// 导入 Element Plus 组件
import { ElForm } from 'element-plus';
// 导入 API 接口
import { getUserGrantDetailList, getUserNickName, queryUserDimDetail, cancelUserGrant } from '@/api/userGrant/index';
// 导入 Vue Router
import { useRouter, useRoute } from 'vue-router';
// 导入 Vue 组合式 API
import { ref, toRefs, onMounted, getCurrentInstance } from 'vue';

// 获取路由实例
const router = useRouter();
const route = useRoute();
// 获取当前组件实例
const { proxy } = getCurrentInstance();
// 获取权限业务类型字典
const { auth_busi_type } = toRefs(proxy?.useDict("auth_busi_type"));

// 用户昵称
const nickName = ref("")
// 查询参数
const queryParams = ref({
  pageNum: 1, // 当前页码
  pageSize: 10, // 每页条数
  name: '', // 名称筛选
  type: '', // 类型筛选
  userEmail: '' // 用户邮箱
});
// 总条数
const total = ref(0);
// 维度权限数据
const dimData = ref([]);
// 维度权限总条数
const dimTotal = ref(0);
// 是否禁用回收权限按钮（无选中项时禁用）
const multiple = ref(true);
// 表格引用
const contentFormRef = ref();
// 维度权限查询参数
const dimQueryParams = ref({
  pageNum: 1, // 当前页码
  pageSize: 10, // 每页条数
  userEmail: '' // 用户邮箱
});
// 维度权限对话框显示状态
const dimVisible = ref(false);
// 权限列表数据源
const dataSourceList = ref([]);
// 选中的权限列表
const selectList = ref([]);
// 加载状态
const loading = ref(true);

// 链接映射表：根据业务类型映射到对应的详情页面
const linkMap = {
  '1': `/subscription/detail`,//天玑报表链接地址
  '2': `/index/detail`,//指标卡链接地址
};

/**
 * 处理表格选中项变化
 * @param {Array} selection - 选中的行数据
 */
const handleSelectionChange = (selection) => {
  console.log(selection, 'selection------')
  // 更新回收按钮状态
  multiple.value = !selection.length;
  // 保存选中的权限列表
  selectList.value = selection;
}

/**
 * 回收权限
 */
const cancelGrant = async() => {
  // 确认对话框
  await proxy?.$modal.confirm("是否确认回收已勾选权限?");
  // 构建请求参数
  let params = {
    cancelUserGrantList: [...selectList.value],
  };
  // 调用回收权限 API
  await cancelUserGrant(params);
  // 重新获取权限列表
  getList();
  // 清空表格选中状态
  contentFormRef.value.clearSelection();
  // 显示成功消息
  proxy?.$modal.msgSuccess("权限回收成功");
}

/**
 * 查询维度权限列表
 */
const searchDimList = async() => {
  // 调用查询维度权限 API
  await queryUserDimDetail(dimQueryParams.value).then((res) => {
    // 更新维度权限数据
    dimData.value = res.rows;
    // 更新维度权限总条数
    dimTotal.value = res.total;
  });
}

/**
 * 显示维度权限对话框
 */
const showDim = async() => {
  // 查询维度权限数据
  await searchDimList();
  // 显示对话框
  dimVisible.value = true;
};

/**
 * 处理查询
 */
const handleQuery = () => {
  // 重置页码
  queryParams.value.pageNum = 1;
  // 获取权限列表
  getList();
};

/**
 * 获取权限列表
 */
const getList = async () => {
  // 显示加载状态
  loading.value = true;
  // 调用查询权限列表 API
  const res = await getUserGrantDetailList(queryParams.value);
  // 为特定类型的权限添加链接
  res.rows.map(row=>{
    if(row.busiType == "1" || row.busiType == "2"){
      row.link = linkMap[row.busiType];
    }
  })
  // 更新权限列表数据
  dataSourceList.value = res.rows;
  // 更新总条数
  total.value = res.total;
  // 隐藏加载状态
  loading.value = false;
};

/**
 * 获取用户昵称
 */
const getNickName = async () => {
  // 调用获取用户昵称 API
  const res = await getUserNickName({email:proxy?.$route.query.userAccount})
  // 更新用户昵称
  nickName.value = res.data;
};

/**
 * 返回上一页
 */
const goBack = ()=>{
  router.go(-1);
}

/**
 * 跳转到权限详情页面
 * @param {Object} data - 权限数据
 */
const toView = (data) => {
  // 天玑报表类型
  if(data.busiType == "1") {
    // 构建报表详情页面链接
    const href = router.resolve({
      path: '/subscription/detail',
      query: { id: data.busiId, opType: '0', pageType: 'market' },
    }).href;
    // 打开新页面
    window.open(href, "_blank");
  }
  // 指标卡类型
  if(data.busiType == "2") {
    // 构建指标卡详情页面链接
    const href = router.resolve({
      path: '/index/detail',
      query: { id: data.id, langConfigId: data.busiId, langType: data.langType, from: 'market' },
    }).href;
    // 打开新页面
    window.open(href, "_blank");
  }
}

/**
 * 页面挂载时执行
 */
onMounted(() => {
  // 设置查询参数中的用户邮箱
  queryParams.value.userEmail = proxy?.$route.query.userAccount;
  dimQueryParams.value.userEmail = proxy?.$route.query.userAccount;
  // 获取权限列表
  getList();
  // 获取用户昵称
  getNickName();
});
</script>
<style lang="scss" scoped>
// 用户权限表格样式
.user-table {
  width: inherit; // 继承父容器宽度
  margin: 0 20px; // 左右外边距
}
</style>

