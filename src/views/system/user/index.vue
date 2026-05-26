<template>
  <!-- <TitleCard use-title="用户管理" title-desc="平台用户管理，可为用户授予角色权限，默认角色为“普通用户”"></TitleCard> -->
  <div class="index-page-data">
    <div class="top">
      <h1>{{ route.meta.title }}</h1>
      <p>展示从HR系统同步的用户信息及已登录过系统的合作伙伴信息，不支持手动新增、修改、删除</p>
    </div>
    <div class="user-wrapper">
      <!-- 部门树 -->
      <div class="part-tree">
        <div class="panel-highlight">
          <h5>组织机构</h5>
          <el-input v-model="deptName" placeholder="请输入组织机构名称" prefix-icon="Search" clearable />
          <div class="scroll-area">
            <el-tree class="mt-2" ref="deptTreeRef" :data="deptOptions" node-key="id"
              :default-expanded-keys="expandKeys" :props="{ label: 'label', children: 'children' }"
              :expand-on-click-node="false" :filter-node-method="filterNode" highlight-current
              @node-click="handleNodeClick">
              <template #default="{ node, data }">
                <span class="custom-tree-node">
                  <el-tooltip effect="dark" v-if="node.label.length > 9" :content="node.label" placement="right">
                    <span>{{ node.label }}</span>
                  </el-tooltip>
                  <span v-else>{{ node.label }}</span>
                  <span style="display: none;">{{ data.userNum }}</span>
                </span>
              </template>
            </el-tree>
          </div>
        </div>
      </div>
      <div class="user-table merge-panel">
        <transition :enter-active-class="proxy?.animate.searchAnimate.enter"
          :leave-active-class="proxy?.animate.searchAnimate.leave">
          <div class="search-form user-info-search" v-show="showSearch">
            <el-form ref="queryFormRef" :model="queryParams" :inline="true">
              <el-form-item label="工号" prop="userName">
                <el-input v-model="queryParams.userName" placeholder="请输入工号" clearable style="width: 100px"
                  @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="姓名" prop="nickName">
                <el-input v-model="queryParams.nickName" placeholder="请输入姓名" clearable style="width: 100px"
                  @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="queryParams.email" placeholder="请输入邮箱" clearable style="width: 140px"
                  @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="角色名称" prop="roleIds">
                <el-select v-model="queryParams.roleIds" multiple collapse-tags collapse-tags-tooltip
                  placeholder="请选择角色" style="width:140px">
                  <el-option v-for="item in roleOptions" :key="item.roleId" :label="item.roleName"
                    :value="item.roleId"></el-option>
                </el-select>
              </el-form-item>

            </el-form>
            <div class="form-btns-group">
              <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
              <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
            </div>
          </div>
        </transition>

        <el-card shadow="hover">
          <template #header>
            <el-row :gutter="10">
              <el-col :span="1.5">
                <el-button type="primary" plain @click="handleAuthUserAll()"
                  v-hasPermi="['system:user:add']">批量授权</el-button>
              </el-col>
              <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :search="false"></right-toolbar>
            </el-row>
          </template>

          <el-table ref="tableRef" v-loading="loading" :data="userList" :height="height"
            @selection-change="handleSelectionChange">
            <!-- <el-table-column type="selection" :selectable="selectEnable" width="50" /> -->
            <el-table-column label="工号" key="userName" prop="userName" min-width="120" :show-overflow-tooltip="true" />
            <el-table-column label="姓名" key="nickName" prop="nickName" min-width="100" :show-overflow-tooltip="true" />
            <el-table-column label="组织机构" key="deptName" min-width="120" :show-overflow-tooltip="true">
              <template #default="scope">
                <span>{{ scope.row.deptName }}</span>
              </template>
            </el-table-column>
            <el-table-column label="角色名称" key="roleName" min-width="150" :show-overflow-tooltip="true">
              <template #default="scope">
                <!-- <span>{{ mapRole(scope.row.roles) }}</span> -->
                <span>{{ scope.row.roleNames }}</span>
              </template>
            </el-table-column>
            <el-table-column label="邮箱" key="email" prop="email" min-width="120" :show-overflow-tooltip="true" />
            <el-table-column label="更新时间" min-width="180" prop="updateTime">
              <template #default="scope">
                <span>{{ scope.row.updateTime }}</span>
              </template>
            </el-table-column>
             <el-table-column label="操作" fixed="right" min-width="160" class-name="small-padding fixed-width">
              <template #default="scope">
                <el-button link type="primary" @click="handleAuthRole(scope.row)"
                  >分配角色</el-button
                >
                <el-button link type="primary" @click="handleAuthCancel(scope.row)"
                  >权限回收</el-button
                >
<!--                <el-button
                link
                type="primary"
                @click="handleWorkHandover(scope.row)"
                :disabled="scope.row.userId == 1"
                v-hasPermi="['system:user:edit']"
                >工作移交</el-button
              >-->
              </template>
            </el-table-column>
          </el-table>
          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        </el-card>
      </div>
      <select-user ref="selectUserRef" @submit="handleChooseUser" />

      <select-role ref="selectRef" :userId="userId" :keys="roleIds" :userIds="userIds" :single="userIds.length == 0"
        @ok="handleQuery" @cancel="close" />

      <!-- 工作移交 -->
      <el-dialog title="工作移交" v-model="dialogVisibleWorkHandover" width="650px" top="5vh" append-to-body
        @close="dialogCloseWorkHandover(ruleFormRef)">
        <div class="">
          <h4>选择接收人</h4>
          <el-form :model="modelWorkHandover" :rules="modelWorkHandoverRules" ref="ruleFormRef" label-width="120px">
            <el-form-item label="从" prop="heirName">
              <el-input v-model="modelWorkHandover.heirName" style="width:260px" />
            </el-form-item>
            <el-form-item label="移交给" prop="recipientName">
              <el-input readonly v-model="modelWorkHandover.recipientName" style="width:260px" />
              <el-button type="primary" @click="handleOpenChooseUser">选择</el-button>
            </el-form-item>
            <el-form-item label="说明" prop="content">
              <el-input style="border:1px solid #ddd" maxlength="200" show-word-limit
                v-model="modelWorkHandover.content" rows="6" type="textarea" />
            </el-form-item>
          </el-form>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="dialogCloseWorkHandover(ruleFormRef)">取 消</el-button>
            <el-button @click="dialogSubmitWorkHandover(ruleFormRef)" type="primary">提 交</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup name="User" lang="ts">
import {
  listUser,
  getRoleList,
  deptTreeSelect,
} from "@/api/system/user"
import { saveWorkHandover } from '@/api/monitor/workHandover';
import { UserQuery, UserVO } from '@/api/system/user/types';
import { ComponentInternalInstance } from "vue";
import { DeptVO } from "@/api/system/dept/types";
import { RoleVO } from "@/api/system/role/types";
import SelectRole from "./selectRole.vue";
import SelectUser from "./selectUser.vue";
import { DateModelType, ElTree, ElForm, ElTable, ElMessage, FormInstance, FormRules } from 'element-plus';
const { proxy } = getCurrentInstance() as ComponentInternalInstance
const route = useRoute();
const router = useRouter();

// 用户管理页面主组件
// 功能：展示从HR系统同步的用户信息，支持用户角色授权管理

// ============ 数据定义 ============

/** 用户列表数据 */
const userList = ref<UserVO[]>();

/** 表格加载状态 */
const loading = ref(true);

/** 是否显示搜索表单 */
const showSearch = ref(true);

/** 选中的用户ID数组（用于批量操作） */
const userIds = ref<Array<number | string>>([]);

/** 当前操作用户ID（单用户操作） */
const userId = ref<number | string>('');

/** 角色ID数组 */
const roleIds = ref<RoleVO[]>([]);

/** 是否单选模式 */
const single = ref(true);

/** 是否多选模式 */
const multiple = ref(true);

/** 总记录数 */
const total = ref(0);

/** 日期范围选择器 */
const dateRange = ref<[DateModelType, DateModelType]>(['', '']);

/** 部门名称搜索关键词 */
const deptName = ref('');

/** 部门树选项数据 */
const deptOptions = ref<DeptVO[]>([]);

/** 默认展开的树节点ID数组 */
const expandKeys = ref<string[]>([]);

/** 角色选项数据 */
const roleOptions = ref<RoleVO[]>([]);
const deptTreeRef = ref(ElTree);
const tableRef = ref(ElTable);
const queryFormRef = ref(ElForm);
const selectRef = ref(SelectRole);
const selectUserRef = ref(SelectUser);
const height = 440;

/** 工作移交相关数据 */
const dialogVisibleWorkHandover = ref(false); // 工作移交对话框可见性
const modelWorkHandover = ref({ // 工作移交表单数据
  heirNum: '', // 移交人工号
  heirName: '', // 移交人姓名
  heirSubsidiaryOrg: '', // 移交人所属机构
  recipientNum: '', // 接收人工号
  recipientName: '', // 接收人姓名
  recipientSubsidiaryOrg: '', // 接收人所属机构
  content: '' // 移交说明
});

/** 表单验证规则 */
const modelWorkHandoverRules = reactive<FormRules>({
  heirName: [ // 移交人姓名验证
    { required: true, message: '必填项', trigger: 'blur' },
    { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
  ],
  recipientName: [ // 接收人姓名验证
    { required: true, message: '必填项', trigger: 'change' },
  ],
  content: [ // 移交说明验证
    { required: true, message: '必填项', trigger: 'blur' },
  ],
});

/** 查询参数对象 */
const queryParams = reactive<UserQuery>({
  pageNum: 1, // 当前页码
  pageSize: 20, // 每页显示数量
  userName: '', // 工号搜索关键词
  nickName: '', // 姓名搜索关键词
  email: '', // 邮箱搜索关键词
  status: '', // 用户状态
  deptId: '', // 部门ID
  roleIds: [] // 角色ID数组
});

// ============ 方法定义 ============

/**
 * 打开选择用户对话框
 * 用于工作移交功能中选择接收人
 */
const handleOpenChooseUser = () => {
  // 显示用户选择对话框
  selectUserRef.value.show();
};

/**
 * 监听用户选择提交事件
 * @param chooseRow 选中的用户行数据
 */
const handleChooseUser = (chooseRow: any) => {
  const { nickName, deptId, userId } = chooseRow;
  // 设置接收人信息到工作移交表单
  modelWorkHandover.value.recipientName = nickName;
  modelWorkHandover.value.recipientNum = userId as any;
  modelWorkHandover.value.recipientSubsidiaryOrg = deptId as any;
};

/**
 * 关闭工作移交对话框
 * @param formEl 表单实例
 */
const dialogCloseWorkHandover = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  // 重置表单字段
  formEl.resetFields();
  // 隐藏对话框
  dialogVisibleWorkHandover.value = false;
};

/**
 * 提交工作移交申请
 * @param formEl 表单实例
 */
const dialogSubmitWorkHandover = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  await formEl.validate(async (valid, fields) => {
    if (valid) {
      const data: any = modelWorkHandover.value;
      const { code } = await saveWorkHandover(data);
      if (code === 200) {
        ElMessage({
          type: 'success',
          message: '操作成功'
        });
        dialogVisibleWorkHandover.value = false;
      }
    } else {
      console.log('error submit!', fields);
    }
  });
};

/**
 * 监听部门名称变化，过滤部门树
 * @param val 输入的部门名称
 */
watch(deptName, (val) => {
  deptTreeRef.value.filter(val);
});

/**
 * 通过条件过滤部门树节点
 * @param value 搜索关键词
 * @param data 树节点数据
 * @param node 树节点实例
 * @returns 是否匹配节点
 */
const filterNode = (value: string, data: any, node: any) => {
  // 如果没输入关键词，显示所有节点
  if (!value) return true;
  // 检查节点名称是否包含关键词（不区分大小写）
  if (data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
  // 检查是否为选中节点的子节点
  return checkBelongToChooseNode(value, data, node);
};

/**
 * 判断节点是否为选中节点的子节点
 * @param value 搜索关键词
 * @param data 节点数据
 * @param node 节点实例
 * @returns 是否为子节点
 */
const checkBelongToChooseNode = (value: string, data: any, node: any) => {
  const level = node.level;
  // 一级节点不需要校验
  if (level === 1) return false;
  
  let parentData = node.parent;
  let index = 0;
  
  // 遍历当前节点的所有父节点
  while (index < level - 1) {
    // 如果父节点名称匹配关键词
    if (parentData.data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
    // 继续向上查找
    parentData = parentData.parent;
    index++;
  }
  return false;
};

/**
 * 获取部门树选择数据
 * 异步加载部门树结构并设置默认展开节点
 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect();
  // 设置默认展开的节点ID
  res.data && res.data.forEach((el: any) => expandKeys.value.push(el.id));
  deptOptions.value = res.data;
};

/**
 * 获取角色选项数据
 * 异步加载所有角色信息用于搜索筛选
 */
const getRole = async () => {
  const res = await getRoleList();
  roleOptions.value = res.data;
};

/**
 * 获取用户列表数据
 * 根据当前查询参数加载用户列表
 */
const getList = async () => {
  loading.value = true;
  // 添加日期范围查询条件
  const res = await listUser(proxy?.addDateRange(queryParams, dateRange.value));
  loading.value = false;
  userList.value = res.rows;
  total.value = res.total;
};

/**
 * 处理部门树节点点击事件
 * @param data 点击的节点数据
 */
const handleNodeClick = (data: DeptVO) => {
  queryParams.deptId = data.id;
  handleQuery();
};

/**
 * 复选框选择状态控制
 * @param row 当前行数据
 * @returns 是否可选择
 */
const selectEnable = (row: any) => {
  // 管理员用户（userId=1）禁用选择
  if (row.userId === 1) {
    return false;
  } else {
    return true;
  }
};

/**
 * 清除表格选择
 * 清除所有选中的用户记录
 */
const close = () => {
  tableRef.value.clearSelection();
};

/**
 * 执行用户查询操作
 * 重置页码并重新加载数据
 */
const handleQuery = () => {
  queryParams.pageNum = 1;
  getList();
};

/**
 * 重置查询条件
 * 清除所有搜索条件并重新查询
 */
const resetQuery = () => {
  dateRange.value = ['', ''];
  queryFormRef.value.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
};

/**
 * 批量授权用户角色
 * 为选中的多个用户同时分配角色
 */
const handleAuthUserAll = () => {
  if (userIds.value.length == 0) {
    proxy?.$modal.msgError('请选择要批量授权的用户');
    return;
  }
  selectRef.value.show();
};

/**
 * 打开用户角色分配对话框
 * @param row 选中的用户行数据
 */
const handleAuthRole = (row: UserVO) => {
  userId.value = row.userId;
  // 转换角色ID字符串为数组
  roleIds.value = row.roleIds !== '' ? row.roleIds.split(',') : [];
  selectRef.value.show();
};

/**
 * 处理表格选择变化事件
 * @param selection 选中的行数据数组
 */
const handleSelectionChange = (selection: UserVO[]) => {
  userIds.value = selection.map((item) => item.userId);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/**
 * 处理权限回收操作
 * 跳转到权限详情页面进行权限回收
 * @param row 用户行数据
 */
const handleAuthCancel = (row: UserVO) => {
  const href = router.resolve({
    path: `/authDetail`,
    query: { userAccount: row.email, queryType: '1' }
  }).href;
  window.open(href, "_self");
};

/**
 * 组件挂载时的初始化操作
 * 依次加载部门树、角色列表和用户列表数据
 */
onMounted(() => {
  getTreeSelect(); // 初始化部门数据
  getRole();       // 初始化角色数据
  getList();       // 初始化列表数据
});
</script>

<style lang="scss" scoped>
.user-wrapper {
  h5 {
    font-size: 16px;
    font-weight: 500;
    margin: 0;
    line-height: 56px;
  }

  .panel-highlight {
    padding-left: 16px;
    padding-right: 16px;
  }

  .scroll-area {
    margin-right: -16px;
    //height: calc(100vh - 376px);
    height: 533px;
    overflow: auto;
  }

  .user-table {
    width: calc(100% - 288px)
  }
}
</style>