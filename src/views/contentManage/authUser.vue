<template>
  <!-- 标题卡片 -->
  <TitleCard use-title="角色管理-分配用户" :isAuth="true"></TitleCard>
  <!-- 用户管理主容器 -->
  <div class="user-wrapper">
    <!-- 部门树区域 -->
    <div class="part-tree">
      <el-card shadow="hover">
        <h5>组织机构</h5>
        <!-- 部门搜索框 -->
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
          <template #default="{ node }">
            <span class="custom-tree-node">
              <span>{{ node.label }}</span>
              <span style="display: none;"></span>
            </span>
          </template>
        </el-tree>
      </el-card>
    </div>
    <!-- 用户表格区域 -->
    <div class="user-table merge-panel">
      <!-- 搜索表单 -->
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div class="search" v-show="showSearch">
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
            <!-- 查询按钮组 -->
            <el-form-item class="form-btns">
              <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
              <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
            </el-form-item>
          </el-form>
        </div>
      </transition>
      <!-- 用户表格卡片 -->
      <el-card shadow="never">
        <!-- 卡片头部操作按钮 -->
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <!-- 添加用户按钮 -->
              <el-button type="primary" @click="openSelectUser()">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />添加用户
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <!-- 批量取消授权按钮 -->
              <el-button type="danger" plain :disabled="multiple" @click="cancelAuthUserAll">
                批量取消授权
              </el-button>
            </el-col>
            <!-- 右侧工具栏 -->
            <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :search="false"></right-toolbar>
          </el-row>
        </template>
        <!-- 用户表格 -->
        <el-table
          ref="roleTableRef"
          v-loading="loading"
          :data="userList"
          @selection-change="handleSelectionChange"
          :default-sort="defaultSort"
          @sort-change="handleSortChange"
        >
          <!-- 多选列 -->
          <el-table-column type="selection" width="55" />
          <!-- 工号列 -->
          <el-table-column label="工号" prop="userName" :show-overflow-tooltip="true" />
          <!-- 姓名列 -->
          <el-table-column label="姓名" prop="nickName" :show-overflow-tooltip="true" />
          <!-- 邮箱列 -->
          <el-table-column label="邮箱" prop="email" :show-overflow-tooltip="true" />
          <!-- 创建时间列 -->
          <el-table-column label="创建时间" prop="createTime" sortable="custom" :sort-orders="['descending', 'ascending']">
            <template #default="scope">
              <span>{{ parseTime(scope.row.createTime) }}</span>
            </template>
          </el-table-column>
          <!-- 操作列 -->
          <el-table-column label="操作" width="100" class-name="small-padding fixed-width">
            <template #default="scope">
              <el-button link type="danger" @click="cancelAuthUser(scope.row)" >取消授权</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页组件 -->
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
        <!-- 选择用户组件 -->
        <select-user ref="selectRef" :roleId="queryParams.roleId" @ok="handleQuery" />
      </el-card>
    </div>
  </div>
</template>

<script setup name="AuthUser" lang="ts">
// 导入API
import { deptTreeSelect } from "@/api/system/user";
import { allocatedUserList, authUserCancel, authUserCancelAll } from "@/api/system/role";
// 导入类型
import { UserQuery } from "@/api/system/user/types";
import { ComponentInternalInstance } from "vue";
import { UserVO } from "@/api/system/user/types";
import { DeptVO } from "@/api/system/dept/types";
// 导入组件
import SelectUser from "./selectUser.vue";
import { ElForm, ElTree } from "element-plus";


// 路由和组件实例
const route = useRoute();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 响应式数据
const userList = ref<UserVO[]>([]); // 用户列表
const loading = ref(true); // 加载状态
const showSearch = ref(true); // 是否显示搜索表单
const multiple = ref(true); // 是否批量操作
const total = ref(0); // 总记录数
const userIds = ref<Array<string | number>>([]); // 选中的用户ID列表
const deptName = ref(''); // 部门名称搜索
const deptOptions = ref<DeptVO[]>([]); // 部门树数据
const expandKeys = ref<string[]>([]); // 默认展开的部门树节点
// 引用
const deptTreeRef = ref(ElTree); // 部门树引用
const queryFormRef = ref(ElForm); // 查询表单引用
const selectRef = ref(SelectUser); // 选择用户组件引用
const defaultSort = ref<any>({ prop: "createTime", order: "descending" }); // 默认排序对象

// 查询参数
const queryParams = reactive<UserQuery>({
    pageNum: 1, // 当前页码
    pageSize: 10, // 每页记录数
    roleId: route.params.roleId as string, // 角色ID
    userName: undefined, // 工号
    nickName: undefined, // 姓名
    email: undefined, // 邮箱
    isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc' // 排序方式
});

/** 通过条件过滤节点  */
const filterNode = (value: string, data: any, node: any) => { // data: any - 树节点数据对象；node: any - 树节点对象
  // if (!value) return true
  // return data.label.indexOf(value) !== -1
  // 如果什么都没填就直接返回
  if (!value) return true;
  // 如果传入的value和data中的label相同说明是匹配到了
  if (data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
  // 否则要去判断它是不是选中节点的子节点
  return checkBelongToChooseNode(value, data, node);
}

// 判断传入的节点是不是选中节点的子节点
const checkBelongToChooseNode = (value: string, data: any, node: any) =>{ /**any 为对象 */
  const level = node.level;
  // 如果传入的节点本身就是一级节点就不用校验了
  if (level === 1) return false;
  // 先取当前节点的父节点
  let parentData = node.parent;
  // 遍历当前节点的父节点
  let index = 0;
  while (index < level - 1) {
    // 如果匹配到直接返回
    if (parentData.data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true
    // 否则的话再往上一层做匹配
    parentData = parentData.parent;
    index ++;
  }
  // 没匹配到返回false
  return false;
}

/** 查询部门下拉树结构 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect();
  res.data && res.data.forEach((el:any) => expandKeys.value.push(el.id)) /**any 为对象 */
  deptOptions.value = res.data;
};

watch(deptName, (val) => {
  deptTreeRef.value.filter(val)
})

/** 节点单击事件 */
const handleNodeClick = (data: DeptVO) => {
  queryParams.deptId = data.id;
  handleQuery()
}

/** 查询授权用户列表 */
// 获取用户列表
const getList = async () => {
    loading.value = true;
    const res = await allocatedUserList(queryParams);
    userList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

/** 搜索按钮操作 */
const handleQuery=() => {
    queryParams.pageNum = 1;
    getList();
}
/** 重置按钮操作 */
const resetQuery=() =>{
    queryFormRef.value.resetFields();
    handleQuery();
}
/** 排序触发事件 */
// 处理表格排序变化
const handleSortChange = (column: any) => { // column: any - 排序列对象，包含排序字段和排序方向
    //queryParams.orderByColumn = column.prop;
    queryParams.isAsc = column.order === 'ascending' ? 'asc':'desc';
    getList();
}

/** 多选框选中数据 */
// 处理表格选择变化
const handleSelectionChange = (selection: UserVO[]) =>{
    userIds.value = selection.map(item => item.userId);
    multiple.value = !selection.length;
}
/** 打开授权用户表弹窗 */
const openSelectUser = () => {
    selectRef.value.show();
}
/** 取消授权按钮操作 */
const cancelAuthUser = async (row: UserVO) => {
    await proxy?.$modal.confirm('是否确认取消' + row.userName + '的授权？');
    await authUserCancel({ userId: row.userId, roleId: queryParams.roleId });
    getList();
    proxy?.$modal.msgSuccess("已取消授权");
}
/** 批量取消授权按钮操作 */
const cancelAuthUserAll = async () => {
    const roleId = queryParams.roleId;
    const uIds = userIds.value;
    await proxy?.$modal.confirm("是否取消选中用户授权数据项?");
    await authUserCancelAll({ roleId: roleId, userIds: uIds });
    getList();
    proxy?.$modal.msgSuccess("已取消授权");
}

onMounted(() => {
    getTreeSelect() // 初始化部门数据
    getList();
});
</script>
