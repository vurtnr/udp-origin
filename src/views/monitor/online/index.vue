<template>
  <!-- 在线用户监控页面主容器 -->
  <div class="p-2">
    <!-- 搜索区域 - 在线用户查询表单 -->
    <div class="search">
      <el-form :model="queryParams" ref="queryFormRef" :inline="true">
        <!-- 登录地址查询条件 -->
        <el-form-item label="登录地址" prop="ipaddr">
          <el-input 
            v-model="queryParams.ipaddr" 
            placeholder="请输入登录地址" 
            clearable 
            style="width: 200px" 
            @keyup.enter="handleQuery" 
          />
        </el-form-item>
        
        <!-- 用户名称查询条件 -->
        <el-form-item label="用户名称" prop="userName">
          <el-input 
            v-model="queryParams.userName" 
            placeholder="请输入用户名称" 
            clearable 
            style="width: 200px" 
            @keyup.enter="handleQuery" 
          />
        </el-form-item>
        
        <!-- 表单操作按钮组 -->
        <el-form-item>
          <!-- 搜索按钮：执行在线用户查询 -->
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <!-- 重置按钮：清空查询条件 -->
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 在线用户数据展示面板 -->
    <div class="panel">
      <!-- 在线用户信息数据表格 -->
      <el-table
        v-loading="loading"
        :data="onlineList.slice((queryParams.pageNum - 1) * queryParams.pageSize, queryParams.pageNum * queryParams.pageSize)"
        style="width: 100%;"
      >
        <!-- 序号列：显示当前页的序号 -->
        <el-table-column label="序号" width="50" type="index" align="center">
          <template #default="scope">
            <span>{{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}</span>
          </template>
        </el-table-column>
        
        <!-- 会话编号列：显示用户登录会话标识 -->
        <el-table-column label="会话编号" align="center" prop="tokenId" :show-overflow-tooltip="true" />
        
        <!-- 登录名称列：显示用户登录名 -->
        <el-table-column label="登录名称" align="center" prop="userName" :show-overflow-tooltip="true" />
        
        <!-- 所属部门列：显示用户所属部门信息 -->
        <el-table-column label="所属部门" align="center" prop="deptName" :show-overflow-tooltip="true" />
        
        <!-- 主机列：显示登录IP地址 -->
        <el-table-column label="主机" align="center" prop="ipaddr" :show-overflow-tooltip="true" />
        
        <!-- 登录地点列：显示登录地理位置信息 -->
        <el-table-column label="登录地点" align="center" prop="loginLocation" :show-overflow-tooltip="true" />
        
        <!-- 操作系统列：显示用户设备操作系统 -->
        <el-table-column label="操作系统" align="center" prop="os" :show-overflow-tooltip="true" />
        
        <!-- 浏览器列：显示用户使用浏览器信息 -->
        <el-table-column label="浏览器" align="center" prop="browser" :show-overflow-tooltip="true" />
        
        <!-- 登录时间列：显示用户登录时间，支持日期格式化 -->
        <el-table-column label="登录时间" align="center" prop="loginTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.loginTime) }}</span>
          </template>
        </el-table-column>
        
        <!-- 操作列：提供强制退出功能 -->
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <!-- 强制退出按钮：提供工具提示和权限控制 -->
            <el-tooltip content="强退" placement="top">
              <el-button 
                link 
                type="primary" 
                icon="Delete" 
                @click="handleForceLogout(scope.row)" 
                v-hasPermi="['monitor:online:forceLogout']"
              >
              </el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件：支持分页浏览大量在线用户数据 -->
      <pagination 
        v-show="total > 0" 
        :total="total" 
        v-model:page="queryParams.pageNum" 
        v-model:limit="queryParams.pageSize" 
      />
    </div>
  </div>
</template>

<script setup name="Online" lang="ts">
/**
 * 在线用户监控页面脚本部分
 * 使用 Vue 3 Composition API 和 TypeScript
 * 主要功能：监控和管理当前在线用户会话，提供强制退出功能
 */

// 导入依赖模块和类型定义
import { forceLogout, list as initData } from "@/api/monitor/online"; // 强制退出和获取在线用户列表的API接口
import { ComponentInternalInstance } from "vue"; // Vue组件内部实例类型
import { OnlineQuery, OnlineVO } from "@/api/monitor/online/types"; // 在线用户查询参数和VO类型

// 获取全局代理实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 响应式数据定义
const onlineList = ref<OnlineVO[]>([]); // 在线用户数据列表
const loading = ref(true); // 加载状态标识
const total = ref(0); // 总记录数

// 组件引用
const queryFormRef = ref(ElForm); // 查询表单引用

// 查询参数对象
const queryParams = ref<OnlineQuery>({
    pageNum: 1,      // 页码
    pageSize: 10,    // 每页显示数量
    ipaddr: '',      // 登录地址
    userName: '',    // 用户名称
});

/**
 * 获取在线用户列表数据
 * 执行以下操作：
 * 1. 设置加载状态为true
 * 2. 调用API获取在线用户数据
 * 3. 更新表格数据和总记录数
 * 4. 设置加载状态为false
 */
const getList = async () => {
    loading.value = true;
    const res = await initData(queryParams.value);
    onlineList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

/**
 * 搜索按钮操作
 * 重置页码为1并重新获取数据
 */
const handleQuery = () => {
    queryParams.value.pageNum = 1;
    getList();
}

/**
 * 重置按钮操作
 * 清空表单字段并重新搜索
 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    handleQuery();
}

/**
 * 强制退出按钮操作
 * 执行用户会话强制下线操作
 * @param row - 在线用户记录对象，包含tokenId和userName等信息
 */
const handleForceLogout = async (row: OnlineVO) => {
    // 显示确认对话框，询问是否确认强制退出该用户
    await proxy?.$modal.confirm('是否确认强退名称为"' + row.userName + '"的用户?');
    
    // 调用API执行强制退出操作
    await forceLogout(row.tokenId);
    
    // 重新获取在线用户列表数据
    getList();
    
    // 显示操作成功提示
    proxy?.$modal.msgSuccess("删除成功");
}

/**
 * 组件挂载后执行的生命周期钩子
 * 自动调用getList方法获取初始数据
 */
onMounted(() => {
    getList();
})
</script>

<style scoped>
/* 样式部分 - 使用scoped作用域样式 */

/* 
  在线用户监控页面样式说明
  
  样式特点：
  - 使用 .p-2 类设置页面内边距
  - .search 类定义搜索区域样式
  - .panel 类定义数据展示面板样式
  - Element Plus组件样式集成
  - 使用scoped确保样式仅作用于当前组件
  - 支持表格和分页组件的响应式布局
  
  布局结构：
  1. 页面主容器：包含搜索区域和数据面板
  2. 搜索区域：内联表单布局，支持IP地址和用户名查询
  3. 数据面板：表格展示在线用户信息和分页组件
*/
</style>