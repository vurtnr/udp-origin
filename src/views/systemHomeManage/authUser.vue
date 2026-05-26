<template>
  <div class="index-page-data">
    <!-- 页面头部区域 -->
    <div class="top">
      <h1>
        <el-button @click="back"
          ><el-icon><ArrowLeft /></el-icon>返回</el-button
        >
        设置可见范围
      </h1>
    </div>
    
    <!-- 主内容区域：组织机构树和用户列表 -->
    <div class="user-wrapper">
      <!-- 组织机构树选择区域 -->
      <div class="part-tree">
        <el-card shadow="hover">
          <h5>组织机构</h5>
          <!-- 部门搜索输入框 -->
          <el-input v-model="deptName" placeholder="请输入组织机构名称" prefix-icon="Search" clearable />
          <!-- 部门树组件 -->
          <el-tree
            class="mt-2"
            ref="deptTreeRef"
            :data="deptOptions"
            node-key="id"
            :default-expanded-keys="expandKeys"
            :props="{ label: 'label', children: 'children' }"
            :expand-on-click-node="false"
            :filter-node-method="filterNode"
            highlight-current
            @node-click="handleNodeClick"
          >
            <!-- 自定义节点模板 -->
            <template #default="{ node }">
              <span class="custom-tree-node">
                <span>{{ node.label }}</span>
                <span style="display: none;"></span>
              </span>
            </template>
          </el-tree>
        </el-card>
      </div>
      
      <!-- 用户列表管理区域 -->
      <div class="user-table merge-panel">
        <!-- 搜索表单（可折叠） -->
        <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
          <div class="search-form" v-show="showSearch">
            <el-form :model="queryParams" ref="queryFormRef" :inline="true">
              <!-- 工号搜索 -->
              <el-form-item label="工号" prop="userName">
                <el-input v-model="queryParams.userName" placeholder="请输入工号" clearable style="width: 160px" @keyup.enter="handleQuery" />
              </el-form-item>
              <!-- 姓名搜索 -->
              <el-form-item label="姓名" prop="nickName">
                <el-input v-model="queryParams.nickName" placeholder="请输入姓名" clearable style="width: 160px" @keyup.enter="handleQuery" />
              </el-form-item>
              <!-- 邮箱搜索 -->
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="queryParams.email" placeholder="请输入邮箱地址" clearable style="width: 160px" @keyup.enter="handleQuery" />
              </el-form-item>
              <!-- 操作按钮组 -->
              <el-form-item class="form-btns">
                <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
                <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
              </el-form-item>
            </el-form>
          </div>
        </transition>
        
        <el-card shadow="never">
          <!-- 表格头部工具栏 -->
          <template #header>
            <el-row :gutter="10">
              <el-col :span="1.5">
                <el-button type="primary" @click="openSelectUser()">
                  <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />添加用户
                </el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="danger" plain :disabled="multiple" @click="cancelAuthUserAll">
                  批量取消授权
                </el-button>
              </el-col>
              <!-- <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :search="false"></right-toolbar> -->
            </el-row>
          </template>
          
          <!-- 授权用户列表表格 -->
          <el-table
            ref="roleTableRef"
            v-loading="loading"
            :data="userList"
            row-key="userId"
            @selection-change="handleSelectionChange"
            :default-sort="defaultSort"
            @sort-change="handleSortChange"
            :height="440"
          >
            <!-- 选择列 -->
            <el-table-column type="selection" :reserve-selection="true" width="55" />
            <!-- 工号列 -->
            <el-table-column label="工号" prop="userName" :show-overflow-tooltip="true" />
            <!-- 姓名列 -->
            <el-table-column label="姓名" prop="nickName" :show-overflow-tooltip="true" />
            <!-- 邮箱列 -->
            <el-table-column label="邮箱" prop="email" :show-overflow-tooltip="true" />
            <!-- 添加时间列（支持排序） -->
            <el-table-column label="添加时间" prop="updateTime" sortable="custom" :sort-orders="['descending', 'ascending']">
              <template #default="scope">
                <span>{{ parseTime(scope.row.updateTime) }}</span>
              </template>
            </el-table-column>
            <!-- 操作列 -->
            <el-table-column label="操作" width="100" class-name="small-padding fixed-width">
              <template #default="scope">
                <el-button link type="danger" @click="cancelAuthUser(scope.row)">取消授权</el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页组件 -->
          <pagination
            v-show="total > 0"
            :total="total"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            @pagination="getList"
          />
          <!-- 用户选择组件 -->
          <select-user ref="selectRef" :homeId="queryParams.homeId" @ok="handleQuery" />
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup name="AuthUser" lang="ts">
// ============ 组件导入 ============

// API接口导入
import { deptTreeSelect } from "@/api/system/user";
import { getHomePageAuth, authUserCancel } from "@/api/system/home/index";

// Vue核心和组件
import { ComponentInternalInstance } from "vue";
import { UserVO } from "@/api/system/user/types";
import { DeptVO } from "@/api/system/dept/types";
import SelectUser from "./components/selectUser.vue";
import { ElForm, ElTree } from "element-plus";

// ============ 路由和实例定义 ============

// Vue路由对象
const route = useRoute();

// 获取Vue实例代理对象
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ============ 响应式数据定义 ============

/** 用户列表数据 */
const userList = ref<UserVO[]>([]);

/** 表格加载状态 */
const loading = ref(true);

/** 显示搜索表单状态 */
const showSearch = ref(true);

/** 多选状态控制（是否禁用批量按钮） */
const multiple = ref(true);

/** 总记录数 */
const total = ref(0);

/** 选中用户ID数组（用于批量操作） */
const userIds = ref<Array<string | number>>([]);

/** 部门名称搜索关键词 */
const deptName = ref('');

/** 部门树选项数据 */
const deptOptions = ref<DeptVO[]>([]);

/** 默认展开的节点ID数组 */
const expandKeys = ref<string[]>([]);

/** 部门树组件实例引用 */
const deptTreeRef = ref(ElTree);

/** 查询表单组件实例引用 */
const queryFormRef = ref(ElForm);

/** 用户选择组件实例引用 */
const selectRef = ref(SelectUser);

/** 默认排序配置 */
const defaultSort = ref<any>({ prop: "createTime", order: "descending" });

/** 查询参数对象 */
const queryParams = reactive<any>({ 
    pageNum: 1,                    // 页码
    pageSize: 10,                  // 每页显示数量
    homeId: route.params.homeId as string,  // 主页ID
    userName: undefined,           // 工号搜索条件
    nickName: undefined,           // 姓名搜索条件
    email: undefined,              // 邮箱搜索条件
    isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc'  // 排序方向
});

// ============ 部门树相关方法 ============

/**
 * 部门树节点过滤方法
 * @param value 搜索关键词
 * @param data 节点数据
 * @param node 节点对象
 * @returns 是否匹配过滤条件
 */
const filterNode = (value: string, data: any, node: any) => {
    // 如果没有搜索关键词，返回所有节点
    if (!value) return true;
    
    // 检查当前节点标签是否包含搜索关键词（不区分大小写）
    if (data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
    
    // 检查当前节点是否是搜索匹配节点的子节点
    return checkBelongToChooseNode(value, data, node);
};

/**
 * 检查节点是否是搜索匹配节点的子节点
 * @param value 搜索关键词
 * @param data 节点数据
 * @param node 节点对象
 * @returns 是否为子节点
 */
const checkBelongToChooseNode = (value: string, data: any, node: any) => {
    const level = node.level;
    
    // 一级节点无需校验，直接返回false
    if (level === 1) return false;
    
    // 从当前节点向上遍历父节点
    let parentData = node.parent;
    let index = 0;
    
    while (index < level - 1) {
        // 如果匹配到搜索关键词，返回true
        if (parentData.data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
        
        // 继续向上查找父节点
        parentData = parentData.parent;
        index++;
    }
    
    // 未匹配到，返回false
    return false;
};

/**
 * 查询部门下拉树结构
 * 获取所有部门数据并设置默认展开节点
 */
const getTreeSelect = async () => {
    const res = await deptTreeSelect();
    
    // 设置所有节点为默认展开状态
    res.data && res.data.forEach((el: any) => expandKeys.value.push(el.id));
    deptOptions.value = res.data;
};

/** 部门名称搜索监听 */
watch(deptName, (val) => {
    deptTreeRef.value.filter(val);
});

/**
 * 节点单击事件处理
 * @param data 节点数据对象
 */
const handleNodeClick = (data: DeptVO) => {
    // 设置选中部门ID并重新查询
    queryParams.deptId = data.id;
    handleQuery();
};

// ============ 用户列表相关方法 ============

/**
 * 查询授权用户列表
 * 根据当前查询条件获取用户数据
 */
const getList = async () => {
    loading.value = true;
    const res = await getHomePageAuth(queryParams);
    userList.value = res.rows;
    total.value = res.total;
    loading.value = false;
};

/**
 * 搜索按钮操作
 * 执行用户列表查询
 */
const handleQuery = () => {
    queryParams.pageNum = 1;  // 重置到第一页
    getList();
};

/**
 * 重置按钮操作
 * 重置搜索表单并重新查询
 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    handleQuery();
};

/**
 * 排序触发事件
 * @param column 排序列对象
 */
const handleSortChange = (column: any) => {
    // 设置排序方向并重新查询
    queryParams.isAsc = column.order === 'ascending' ? 'asc':'desc';
    getList();
};

/**
 * 多选框选中数据事件
 * @param selection 选中行数据数组
 */
const handleSelectionChange = (selection: any[]) => {
    // 提取选中行的ID数组
    userIds.value = selection.map(item => item.id);
    // 更新批量操作按钮状态
    multiple.value = !selection.length;
};

// ============ 用户授权相关方法 ============

/**
 * 打开用户选择弹窗
 * 显示用户选择对话框
 */
const openSelectUser = () => {
    selectRef.value.show();
};

/**
 * 取消单个用户授权
 * @param row 用户行数据
 */
const cancelAuthUser = async (row: any) => {
    // 确认对话框
    await proxy?.$modal.confirm('是否确认取消' + row.userName + '的授权？');
    
    // 调用API取消授权
    await authUserCancel({ ids: [ row.id ] });
    
    // 重新加载列表
    getList();
    
    // 显示成功消息
    proxy?.$modal.msgSuccess("已取消授权");
};

/**
 * 批量取消用户授权
 * 取消所有选中用户的授权
 */
const cancelAuthUserAll = async () => {
    const uIds = userIds.value;
    
    // 确认对话框
    await proxy?.$modal.confirm("是否取消选中用户授权数据项?");
    
    // 调用API批量取消授权
    await authUserCancel({ ids: uIds });
    
    // 重新加载列表
    getList();
    
    // 显示成功消息
    proxy?.$modal.msgSuccess("已取消授权");
};

/**
 * 返回上一页
 */
const back = () => {
    proxy?.$router.go(-1);
};

// ============ 组件初始化 ============

/** 页面挂载时执行 */
onMounted(() => {
    // 初始化部门树数据
    getTreeSelect();
    
    // 初始化用户列表数据
    getList();
});
</script>
<style lang="scss" scoped></style>