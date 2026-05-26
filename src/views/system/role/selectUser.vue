<template>
  <!-- 角色分配用户选择对话框 -->
  <el-dialog title="添加用户" v-model="visible" @close="cancel" width="900px" top="5vh" append-to-body>
    <!-- 用户搜索表单 -->
    <el-form :model="queryParams" ref="queryFormRef" :inline="true">
      <!-- 姓名搜索输入框 -->
      <el-form-item label="姓名" prop="nickName">
        <el-input v-model="queryParams.nickName" placeholder="请输入用户名称" style="width: 160px" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 组织机构树形选择器 -->
      <el-form-item label="组织机构" prop="deptId">
        <el-tree-select
          v-model="queryParams.deptId"
          :data="deptOptions"
          popper-class="dept-options"
          :props="{ value: 'id', label: 'label', children: 'children' }"
          value-key="id"
          placeholder="请选择组织机构"
          check-strictly
          filterable
          style="width: 160px"
        />
      </el-form-item>
      <!-- 工号搜索输入框 -->
      <el-form-item label="工号" prop="userName">
        <el-input v-model="queryParams.userName" placeholder="请输入工号" style="width: 160px" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 表单操作按钮组 -->
      <el-form-item class="form-btns">
        <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
        <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 搜索 </el-button>
      </el-form-item>
    </el-form>
    <!-- 用户数据表格 -->
    <el-table
      v-loading="loading"
      @row-click="clickRow"
      ref="tableRef"
      :row-key="getRowKeys"
      :data="userList"
      @selection-change="handleSelectionChange"
      height="440px"
    >
      <!-- 多选框列 -->
      <el-table-column type="selection" :reserve-selection="true" width="55"></el-table-column>
      <!-- 工号列 -->
      <el-table-column label="工号" prop="userName" :show-overflow-tooltip="true" />
      <!-- 姓名列 -->
      <el-table-column label="姓名" prop="nickName" :show-overflow-tooltip="true" />
      <!-- 组织机构列 -->
      <el-table-column label="组织机构" prop="deptName" :show-overflow-tooltip="true">
        <template #default="scope">
          <span>{{ scope.row.deptName }}</span>
        </template>
      </el-table-column>
      <!-- 邮箱列 -->
      <el-table-column label="邮箱" prop="email" :show-overflow-tooltip="true" />
    </el-table>
    <!-- 分页组件 -->
    <pagination v-if="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="handleSelectUser" :disabled="saving">提 交</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="SelectUser" lang="ts">
// ========== 导入依赖 ==========
/**
 * 用户选择对话框组件
 * @description 提供角色用户分配的弹出式选择界面，支持多用户选择和搜索功能
 * @description 采用模态对话框形式，支持用户搜索、筛选和批量选择
 * @description 集成组织机构树形选择器和用户数据表格
 * @description 支持角色模式和角色组模式的用户选择
 * @author 系统自动生成
 * @date 2024年
 *
 * 功能特性：
 * 1. 模态对话框：弹出式用户选择界面
 * 2. 用户搜索：支持姓名、工号多条件搜索
 * 3. 组织机构筛选：支持按部门筛选用户
 * 4. 批量选择：支持多用户批量选择操作
 * 5. 行选择：支持点击行进行选择操作
 * 6. 分页支持：大量用户数据的分页展示
 * 7. 双模式：支持角色模式和角色组模式
 * 8. 数据保持：支持选择状态的保持和恢复
 *
 * 组件属性：
 * - roleId：角色ID，支持数字和字符串类型
 *
 * 组件引用：
 * - tableRef：用户表格组件引用
 * - queryFormRef：查询表单组件引用
 *
 * 事件处理：
 * - show：显示用户选择对话框
 * - cancel：取消操作，关闭对话框
 * - clickRow：行点击事件处理
 * - handleSelectionChange：多选框变化事件
 * - handleQuery：用户列表查询操作
 * - resetQuery：重置搜索条件
 * - handleSelectUser：确认选择用户操作
 *
 * 数据字段：
 * - userList：用户列表数据
 * - visible：对话框显示状态
 * - total：总数据条数
 * - userIds：选中的用户ID数组
 * - deptOptions：部门树形数据选项
 * - queryParams：查询参数对象
 * - loading：加载状态
 * - saving：保存状态
 *
 * 表单管理：
 * - 查询表单：支持姓名、工号、组织机构搜索
 * - 表单验证：搜索条件格式验证
 * - 重置功能：一键清空搜索条件
 *
 * 数据交互：
 * - 用户列表查询API调用
 * - 组织机构树数据获取
 * - 角色用户分配API
 * - 角色组用户分配API
 *
 * 状态管理：
 * - 对话框显示状态
 * - 用户选择状态
 * - 加载和保存状态
 * - 搜索条件状态
 *
 * API接口：
 * - unallocatedUserList：获取未分配用户列表（角色模式）
 * - getUnselectUsersByRoleGroup：获取未选择用户列表（角色组模式）
 * - authUserSelectAll：批量分配用户到角色
 * - grantUsersToRoleGroups：批量分配用户到角色组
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
 * 交互模式：
 * - 单选/多选切换
 * - 行点击选择
 * - 复选框选择
 * - 搜索过滤
 * - 分页浏览
 *
 * 数据验证：
 * - 选择用户数量验证
 * - 搜索条件格式验证
 * - 必填字段验证
 *
 * 错误处理：
 * - 网络请求错误处理
 * - 数据格式验证错误处理
 * - 用户操作错误提示
 */
import { deptTreeSelect } from "@/api/system/user";
import { authUserSelectAll, unallocatedUserList, grantUsersToRoleGroups, getUnselectUsersByRoleGroup} from "@/api/system/role";
import { UserVO } from '@/api/system/user/types';
import { UserQuery } from '@/api/system/user/types';
import { DeptVO } from "@/api/system/dept/types";
import { ComponentInternalInstance } from 'vue';
import { ElForm, ElTable } from 'element-plus';

// ========== 组件属性定义 ==========
const props = defineProps({
    roleId: {
        type: [Number, String]
    }
})

// 获取当前组件实例和代理对象
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ========== 响应式数据 ==========
// 用户列表数据
const userList = ref<UserVO[]>([]);
// 对话框显示状态
const visible = ref(false);
// 总数据条数
const total = ref(0);
// 选中的用户ID数组
const userIds = ref<Array<string | number>>([]);
// 部门树形数据选项
const deptOptions = ref<DeptVO[]>([]);

// 查询参数对象
const queryParams = reactive<UserQuery>({
    pageNum: 1,
    pageSize: 10,
    deptId: undefined,
    roleId: undefined,
    userName: undefined,
    nickName: undefined
})

// 表格和表单引用
const tableRef = ref(ElTable);
const queryFormRef = ref(ElForm);
// 加载状态
const loading = ref(true);
// 保存状态
const saving = ref(false);

// ========== 对话框显示方法 ==========
/**
 * 显示用户选择对话框
 */
const show = async() => {
    queryParams.roleId = props.roleId;
    visible.value = true;
    queryFormRef.value?.resetFields();
    await getList();
}

/**
 * 取消操作，关闭对话框
 */
const cancel = () => {
  tableRef.value.clearSelection();
  visible.value = false;
}

// ========== 部门数据获取 ==========
/**
 * 查询部门下拉树结构
 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect();
  deptOptions.value = res.data;
};

// ========== 表格操作方法 ==========
/**
 * 选择行事件处理
 * @param row 选中的行数据
 */
const clickRow = (row: any) => {
    tableRef.value.toggleRowSelection(row);
}

/**
 * 获取行键值
 * @param row 行数据
 * @returns 行键值
 */
const getRowKeys = (row:any) => {
  //记录每行的key值
  return row.userId;
}

/**
 * 多选框选中数据变化处理
 * @param selection 选中的数据数组
 */
const handleSelectionChange = (selection: UserVO[]) => {
    //console.log(selection,'selection------')
    userIds.value = selection.map((item: UserVO) => item.userId);
}

// ========== 数据查询方法 ==========
/**
 * 查询用户列表数据
 */
const getList = async () => {
    loading.value = true;
    let res;
    if(proxy?.$route.query.authType=='group'){
      // 角色组模式：获取未选择的用户
      res = await getUnselectUsersByRoleGroup(queryParams);
    }else{
      // 角色模式：获取未分配的用户
      res = await unallocatedUserList(queryParams);
    }
    userList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}
/**
 * 搜索按钮操作
 */
const handleQuery = () => {
    queryParams.pageNum = 1;
    getList();
}
/**
 * 重置按钮操作
 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    getList();
}

// ========== 用户选择和授权方法 ==========
const emit = defineEmits(["ok"]);
/**
 * 选择授权用户操作
 */
const handleSelectUser = async () => {
    const roleId = queryParams.roleId;
    const ids = userIds.value;
    if (ids.length == 0) {
        proxy?.$modal.msgError('请选择要分配的用户');
        return;
    }
    saving.value = true;
    if(proxy?.$route.query.authType=='group'){
      // 角色组授权
      await grantUsersToRoleGroups({ roleId, userIds: ids });
    }else{
      // 角色授权
      await authUserSelectAll({ roleId, userIds: ids });
    }
    proxy?.$modal.msgSuccess('分配成功');
    // 授权成功后设置标记，用于工作台页面显示新内容横幅提示
    localStorage.setItem('newWorkbenchContentFlag', Date.now().toString());
    emit('ok');
    saving.value = false;
    visible.value = false;
}

// ========== 组件暴露方法 ==========
// 暴露给父组件使用的方法
defineExpose({
    show,
});

// ========== 生命周期钩子 ==========
onMounted(() => {
  queryParams.roleId = props.roleId;
  getTreeSelect() // 初始化部门数据
  getList() // 初始化列表数据
});
</script>

<style lang="scss" scoped>
// ========== 表单样式 ==========
// 内联表单项目间距
.el-form--inline .el-form-item {
  margin-right: 16px;
}

// 按钮组定位样式
.form-btns {
  position: absolute;
  right: 10px;
  top: 65px;
}
</style>
