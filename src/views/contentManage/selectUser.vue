<template>
  <!-- 添加用户对话框 -->
  <el-dialog title="添加用户" v-model="visible" @close="cancel" width="900px" top="5vh" append-to-body>
    <!-- 搜索表单 -->
    <el-form :model="queryParams" ref="queryFormRef" :inline="true">
      <!-- 姓名搜索 -->
      <el-form-item label="姓名" prop="nickName">
        <el-input v-model="queryParams.nickName" placeholder="请输入用户名称" style="width: 160px" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 组织机构选择 -->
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
      <!-- 工号搜索 -->
      <el-form-item label="工号" prop="userName">
        <el-input v-model="queryParams.userName" placeholder="请输入工号" style="width: 160px" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 查询按钮组 -->
      <el-form-item class="form-btns">
        <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
        <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 搜索 </el-button>
      </el-form-item>
    </el-form>
    <!-- 用户列表表格 -->
    <el-table
      v-loading="loading"
      @row-click="clickRow"
      ref="tableRef"
      :row-key="getRowKeys"
      :data="userList"
      @selection-change="handleSelectionChange"
      height="440px"
    >
      <!-- 多选列 -->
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
        <el-button type="primary" @click="handleSelectUser">提 交</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="SelectUser" lang="ts">
// 导入API
import { deptTreeSelect } from "@/api/system/user"; // 获取部门树结构
import { authUserSelectAll, unallocatedUserList } from "@/api/system/role"; // 用户授权相关API
// 导入类型
import { UserVO } from '@/api/system/user/types'; // 用户信息类型
import { UserQuery } from '@/api/system/user/types'; // 用户查询参数类型
import { DeptVO } from "@/api/system/dept/types"; // 部门信息类型
import { ComponentInternalInstance } from 'vue'; // Vue组件内部实例类型
// 导入组件
import { ElForm, ElTable } from 'element-plus'; // Element Plus组件


// 组件属性
const props = defineProps({
    roleId: {
        type: [Number, String], // 角色ID
    }
})

// 组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 响应式数据
const userList = ref<UserVO[]>([]); // 用户列表
const visible = ref(false); // 对话框可见状态
const total = ref(0); // 总记录数
const userIds = ref<Array<string | number>>([]); // 选中的用户ID列表
const deptOptions = ref<DeptVO[]>([]); // 部门树数据

// 查询参数
const queryParams = reactive<UserQuery>({
    pageNum: 1, // 当前页码
    pageSize: 10, // 每页记录数
    deptId: undefined, // 部门ID
    roleId: undefined, // 角色ID
    userName: undefined, // 工号
    nickName: undefined // 姓名
})

// 组件引用
const tableRef = ref(ElTable); // 表格引用
const queryFormRef = ref(ElForm); // 查询表单引用
const loading = ref(true); // 加载状态

// 显示对话框
const show = async() => {
    queryParams.roleId = props.roleId;
    visible.value = true;
    await getList();
}

// 取消操作
const cancel = () => {
  tableRef.value.clearSelection(); // 清空表格选择
  visible.value = false; // 关闭对话框
}

/** 查询部门下拉树结构 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect();
  deptOptions.value = res.data;
};

/**
 * 选择行
 */
const clickRow = (row: any) => { // row: any - 用户行数据对象，用于切换行选择状态
    tableRef.value.toggleRowSelection(row); // 切换行选择状态
}

// 获取行的key值
const getRowKeys = (row:any) => { // row: any - 用户行数据对象，用于获取行的key值
  return row.userId; // 使用用户ID作为行key
}

/** 多选框选中数据 */
const handleSelectionChange = (selection: UserVO[]) => {
    userIds.value = selection.map((item: UserVO) => item.userId); // 收集选中用户的ID
}

/** 查询数据 */
const getList = async () => {
    loading.value = true;
    const res = await unallocatedUserList(queryParams); // 调用API获取未分配用户列表
    userList.value = res.rows; // 设置用户列表
    total.value = res.total; // 设置总记录数
    loading.value = false;
}

/** 搜索按钮操作 */
const handleQuery = () => {
    queryParams.pageNum = 1; // 重置页码
    getList(); // 重新查询
}

/** 重置按钮操作 */
const resetQuery = () => {
    queryFormRef.value.resetFields(); // 重置查询表单
    getList(); // 重新查询
}

// 定义事件
const emit = defineEmits(["ok"]);

/**选择授权用户操作 */
const handleSelectUser = async () => {
    const roleId = queryParams.roleId;
    const ids = userIds.value;
    if (ids.length == 0) {
        proxy?.$modal.msgError('请选择要分配的用户');
        return;
    }
    await authUserSelectAll({ roleId, userIds: ids }); // 调用API分配用户
    proxy?.$modal.msgSuccess('分配成功');
    emit('ok'); // 触发ok事件
    visible.value = false; // 关闭对话框
}

// 暴露方法
defineExpose({
    show, // 暴露show方法，供父组件调用
});

// 组件挂载时执行
onMounted(() => {
  getTreeSelect() // 初始化部门数据
  getList() // 初始化列表数据
});
</script>

<style lang="scss" scoped>
.el-form--inline .el-form-item {
  margin-right: 16px;
}
.form-btns {
  position: absolute;
  right: 10px;
  top: 65px;
}
</style>
