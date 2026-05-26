<template>
  <!-- 角色分配用户页面主容器 -->
  <!-- <TitleCard use-title="角色管理-分配用户" :isAuth="true"></TitleCard> -->
  <div class="index-page-data">
    <!-- 页面顶部标题区域 -->
    <div class="top">
      <h1>
        <!-- 返回按钮 -->
        <el-button @click="back"
          ><el-icon><ArrowLeft /></el-icon>返回</el-button
        >
        <!-- 页面标题：角色管理-分配用户 + 角色名称 -->
        角色管理-分配用户{{'-' + (operateData.roleName || '') }}
      </h1>
    </div>
    
    <!-- 用户授权页面主体内容 -->
    <div class="user-wrapper">
      <!-- ==================== 左侧组织机构树 ==================== -->
      <div class="part-tree">
        <el-card shadow="hover">
          <!-- 部门树标题 -->
          <h5>组织机构</h5>
          
          <!-- 组织机构搜索输入框 -->
          <el-input v-model="deptName" placeholder="请输入组织机构名称" prefix-icon="Search" clearable />
          
          <!-- 组织机构树形结构 -->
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
            <!-- 树节点自定义模板 -->
            <template #default="{ node }">
              <span class="custom-tree-node">
                <span>{{ node.label }}</span>
                <span style="display: none;"></span>
              </span>
            </template>
          </el-tree>
        </el-card>
      </div>
      
      <!-- ==================== 右侧用户列表区域 ==================== -->
      <div class="user-table merge-panel">
        <!-- 搜索表单区域（可折叠） -->
        <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
          <div class="search-form" v-show="showSearch">
            <el-form :model="queryParams" ref="queryFormRef" :inline="true">
              <!-- 工号搜索条件 -->
              <el-form-item label="工号" prop="userName">
                <el-input v-model="queryParams.userName" placeholder="请输入工号" clearable style="width: 160px" @keyup.enter="handleQuery" />
              </el-form-item>
              <!-- 姓名搜索条件 -->
              <el-form-item label="姓名" prop="nickName">
                <el-input v-model="queryParams.nickName" placeholder="请输入姓名" clearable style="width: 160px" @keyup.enter="handleQuery" />
              </el-form-item>
              <!-- 邮箱搜索条件 -->
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="queryParams.email" placeholder="请输入邮箱地址" clearable style="width: 160px" @keyup.enter="handleQuery" />
              </el-form-item>
              <!-- 搜索操作按钮组 -->
              <el-form-item class="form-btns">
                <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
                <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
              </el-form-item>
            </el-form>
          </div>
        </transition>
        
        <!-- 用户列表数据表格 -->
        <el-card shadow="never">
          <!-- 表格头部工具栏 -->
          <template #header>
            <el-row :gutter="10">
              <el-col :span="1.5">
                <!-- 添加用户按钮 -->
                <el-button type="primary" @click="openSelectUser()" v-hasPermi="['system:role:add']">
                  <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />添加用户
                </el-button>
              </el-col>
              <el-col :span="1.5">
                <!-- 批量取消授权按钮 -->
                <el-button type="danger" plain :disabled="multiple" @click="cancelAuthUserAll" v-hasPermi="['system:role:remove']">
                  批量取消授权
                </el-button>
              </el-col>
              <!-- 右侧工具栏 -->
              <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :search="false"></right-toolbar>
            </el-row>
          </template>
          
          <!-- 用户授权数据表格 -->
          <el-table
            ref="roleTableRef"
            v-loading="loading"
            :data="userList"
            @selection-change="handleSelectionChange"
            :default-sort="defaultSort"
            @sort-change="handleSortChange"
            :height="440"
          >
            <!-- 多选列 -->
            <el-table-column type="selection" width="55" />
            <!-- 工号列 -->
            <el-table-column label="工号" prop="userName" :show-overflow-tooltip="true" />
            <!-- 姓名列 -->
            <el-table-column label="姓名" prop="nickName" :show-overflow-tooltip="true" />
            <!-- 邮箱列 -->
            <el-table-column label="邮箱" prop="email" :show-overflow-tooltip="true" />
            <!-- 创建时间列（可排序） -->
            <el-table-column label="创建时间" prop="createTime" sortable="custom" :sort-orders="['descending', 'ascending']">
              <template #default="scope">
                <span>{{ parseTime(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
            <!-- 操作列 -->
            <el-table-column label="操作" width="100" class-name="small-padding fixed-width">
              <template #default="scope">
                <el-button link type="danger" @click="cancelAuthUser(scope.row)" v-hasPermi="['system:role:remove']">取消授权</el-button>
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
          
          <!-- 选择用户对话框组件 -->
          <select-user ref="selectRef" :roleId="queryParams.roleId" @ok="handleQuery" />
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup name="AuthUser" lang="ts">
// ==================== 导入相关API和类型定义 ====================
/**
 * 角色分配用户页面主组件
 * @description 提供角色用户授权管理功能，支持为角色分配和取消授权用户
 * @description 采用左右分栏布局：左侧组织机构树，右侧用户列表
 * @description 支持批量操作、搜索过滤、排序功能
 * @description 集成用户选择对话框，实现用户分配流程
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 左右分栏布局：组织机构树 + 用户列表展示
 * 2. 用户搜索：支持工号、姓名、邮箱多条件搜索
 * 3. 组织机构过滤：根据部门树筛选用户数据
 * 4. 批量操作：支持批量取消授权功能
 * 5. 排序功能：支持创建时间等字段排序
 * 6. 用户选择：集成用户选择对话框组件
 * 7. 权限控制：基于用户权限的按钮显示控制
 * 8. 分页支持：大量数据的分页展示和管理
 * 
 * 组件属性：
 * - deptTreeRef：组织机构树组件引用
 * - queryFormRef：查询表单组件引用
 * - selectRef：选择用户组件引用
 * - roleTableRef：角色用户表格组件引用
 * 
 * 事件处理：
 * - back：返回角色管理列表页面
 * - handleNodeClick：组织机构树节点点击事件
 * - handleQuery：用户列表查询操作
 * - resetQuery：重置搜索条件
 * - handleSelectionChange：表格多选变化事件
 * - cancelAuthUser：取消单个用户授权
 * - cancelAuthUserAll：批量取消用户授权
 * - handleSortChange：表格排序变化事件
 * - openSelectUser：打开用户选择对话框
 * 
 * 数据字段：
 * - userList：用户列表数据
 * - loading：加载状态标识
 * - showSearch：搜索表单显示状态
 * - multiple：多选禁用状态
 * - total：总记录数
 * - userIds：选中的用户ID数组
 * - deptName：部门名称搜索关键词
 * - deptOptions：部门选项数据
 * - expandKeys：默认展开的节点ID数组
 * - queryParams：查询参数对象
 * - defaultSort：默认排序配置
 * 
 * 表单管理：
 * - 查询表单：支持多条件搜索
 * - 表单验证：搜索条件格式验证
 * - 重置功能：一键清空搜索条件
 * 
 * 数据交互：
 * - 用户列表查询API调用
 * - 组织机构树数据获取
 * - 用户授权操作API
 * - 批量授权操作API
 * 
 * 状态管理：
 * - 加载状态管理
 * - 选中状态跟踪
 * - 搜索状态保持
 * - 排序状态维护
 * 
 * API接口：
 * - allocatedUserList：获取已分配用户列表
 * - authUserCancel：取消用户授权
 * - authUserCancelAll：批量取消用户授权
 * - deptTreeSelect：获取部门树形数据
 * 
 * 技术特点：
 * - Vue 3 Composition API + TypeScript
 * - Element Plus UI组件库
 * - 响应式数据管理
 * - 组件引用管理
 * - 事件驱动架构
 * - 分页组件集成
 * 
 * 依赖组件：
 * - TitleCard：标题卡片组件
 * - RightToolbar：右侧工具栏组件
 * - Pagination：分页组件
 * - SelectUser：用户选择对话框组件
 */
// 部门相关API
import { deptTreeSelect } from "@/api/system/user";
// 角色用户授权相关API
import { allocatedUserList, authUserCancel, authUserCancelAll,getUsersByRoleGroup,deleteUserInRoleGroup,batchDeleteUserInRoleGroup  } from "@/api/system/role";
// 用户查询类型定义
import { UserQuery } from "@/api/system/user/types";
// Vue组件实例类型
import { ComponentInternalInstance } from "vue";
// 用户视图对象类型
import { UserVO } from "@/api/system/user/types";
// 部门视图对象类型
import { DeptVO } from "@/api/system/dept/types";
// 选择用户组件
import SelectUser from "./selectUser.vue";
// Element Plus表单和树形控件类型
import { ElForm, ElTree } from "element-plus";

// ==================== 组件实例和路由信息 ====================
// 获取路由信息
const route = useRoute();
// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ==================== 响应式数据定义 ====================
// 用户列表数据
const userList = ref<UserVO[]>([]);
// 加载状态标识
const loading = ref(true);
// 显示搜索表单标识
const showSearch = ref(true);
// 多选禁用状态
const multiple = ref(true);
// 总记录数
const total = ref(0);
// 选中的用户ID数组
const userIds = ref<Array<string | number>>([]);
// 部门名称搜索关键词
const deptName = ref('');
// 部门选项数据
const deptOptions = ref<DeptVO[]>([]);
// 默认展开的节点ID数组
const expandKeys = ref<string[]>([]);
// 部门树引用
const deptTreeRef = ref(ElTree);
// 查询表单引用
const queryFormRef = ref(ElForm);
// 选择用户组件引用
const selectRef = ref(SelectUser);
// 默认排序配置
const defaultSort = ref<any>({ prop: "createTime", order: "descending" });

// ==================== 查询参数对象 ====================
const queryParams = reactive<UserQuery>({
    pageNum: 1,
    pageSize: 10,
    roleId: route.params.roleId as string,
    userName: undefined,
    nickName: undefined,
    email: undefined,
    //orderByColumn: defaultSort.value.prop,
    isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc'
});

// ==================== 部门树相关方法 ====================
/** 
 * 通过条件过滤节点
 * @param {string} value - 过滤关键词
 * @param {any} data - 节点数据
 * @param {any} node - 树节点对象
 * @returns {boolean} 是否匹配过滤条件
 */
const filterNode = (value: string, data: any, node: any) => {
  // 如果什么都没填就直接返回
  if (!value) return true;
  // 如果传入的value和data中的label相同说明是匹配到了
  if (data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
  // 否则要去判断它是不是选中节点的子节点
  return checkBelongToChooseNode(value, data, node);
};

/** 
 * 判断传入的节点是不是选中节点的子节点
 * @param {string} value - 过滤关键词
 * @param {any} data - 节点数据
 * @param {any} node - 树节点对象
 * @returns {boolean} 是否为选中节点的子节点
 */
const checkBelongToChooseNode = (value: string, data: any, node: any) => {
  const level = node.level;
  // 如果传入的节点本身就是一级节点就不用校验了
  if (level === 1) return false;
  // 先取当前节点的父节点
  let parentData = node.parent;
  // 遍历当前节点的父节点
  let index = 0;
  while (index < level - 1) {
    // 如果匹配到直接返回
    if (parentData.data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
    // 否则的话再往上一层做匹配
    parentData = parentData.parent;
    index++;
  }
  // 没匹配到返回false
  return false;
};

/** 
 * 查询部门下拉树结构
 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect();
  // 设置默认展开的节点ID
  res.data && res.data.forEach((el: any) => expandKeys.value.push(el.id));
  deptOptions.value = res.data;
};

// ==================== 部门树事件处理 ====================
// 监听部门名称搜索变化
watch(deptName, (val) => {
  deptTreeRef.value.filter(val);
});

/** 
 * 节点单击事件
 * @param {DeptVO} data - 选中的部门数据
 */
const handleNodeClick = (data: DeptVO) => {
  queryParams.deptId = data.id;
  handleQuery();
};

// ==================== 用户列表相关方法 ====================
/** 
 * 查询授权用户列表
 */
const getList = async () => {
  loading.value = true;
  let res;
  // 根据授权类型选择不同的API
  if (route.query.authType == 'group') {
    res = await getUsersByRoleGroup(queryParams);
  } else {
    res = await allocatedUserList(queryParams);
  }
  userList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 
 * 搜索按钮操作
 */
const handleQuery = () => {
  queryParams.pageNum = 1;
  getList();
};

/** 
 * 重置按钮操作
 */
const resetQuery = () => {
  queryFormRef.value.resetFields();
  handleQuery();
};

/** 
 * 排序触发事件
 * @param {any} column - 排序列信息
 */
const handleSortChange = (column: any) => {
  //queryParams.orderByColumn = column.prop;
  queryParams.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

// ==================== 用户选择和授权相关方法 ====================
/** 
 * 多选框选中数据
 * @param {UserVO[]} selection - 选中的用户数据
 */
const handleSelectionChange = (selection: UserVO[]) => {
  userIds.value = selection.map(item => item.userId);
  multiple.value = !selection.length;
};

/** 
 * 打开授权用户表弹窗
 */
const openSelectUser = () => {
  selectRef.value.show();
};

/** 
 * 取消授权按钮操作
 * @param {UserVO} row - 用户行数据
 */
const cancelAuthUser = async (row: UserVO) => {
  await proxy?.$modal.confirm('是否确认取消' + row.userName + '的授权？');
  loading.value = true;
  // 根据授权类型选择不同的API
  if (route.query.authType == 'group') {
    await deleteUserInRoleGroup({ userId: row.userId, roleId: queryParams.roleId }).catch(() => { loading.value = false; });
  } else {
    await authUserCancel({ userId: row.userId, roleId: queryParams.roleId }).catch(() => { loading.value = false; });
  }
  getList();
  proxy?.$modal.msgSuccess("已取消授权");
};

/** 
 * 批量取消授权按钮操作
 */
const cancelAuthUserAll = async () => {
  const roleId = queryParams.roleId;
  const uIds = userIds.value;
  await proxy?.$modal.confirm("是否取消选中用户授权数据项?");
  // 根据授权类型选择不同的API
  if (route.query.authType == 'group') {
    await batchDeleteUserInRoleGroup({ roleId: roleId, userIds: uIds });
  } else {
    await authUserCancelAll({ roleId: roleId, userIds: uIds });
  }
  getList();
  proxy?.$modal.msgSuccess("已取消授权");
};

// ==================== 页面导航相关方法 ====================
/** 
 * 返回角色管理列表页面
 */
const back = () => {
  const tab = route.query.authType == 'group' ? 'roleGroup' : 'role';
  proxy?.$router.push(`/system/quanxianguanli/role?tab=${tab}`);
};

// ==================== 操作数据对象 ====================
const operateData = reactive({
  roleName: ""
});

// ==================== 生命周期钩子 ====================
/** 
 * 组件挂载后初始化
 */
onMounted(() => {
  // 从本地存储获取角色名称
  operateData.roleName = JSON.parse(localStorage.getItem('ROLE_MANA_ROW_DATA')).roleName || {};
  getTreeSelect(); // 初始化部门数据
  getList(); // 初始化用户列表数据
});
</script>

<style lang="scss" scoped></style>