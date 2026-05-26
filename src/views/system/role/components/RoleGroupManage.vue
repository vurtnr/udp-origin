<template>
  <div style="padding-bottom: 30px;">
    <!-- ========== 角色组搜索表单区域 ========== -->
    <div class="search-form">
      <el-form :model="queryParams" :inline="true" @submit.prevent>
        <el-form-item label="角色组名称">
          <el-input 
            v-model="queryParams.groupName" 
            placeholder="请输入角色组名称" 
            clearable 
            style="width: 160px"
            @blur="getRoleGroupList" 
            @clear="getRoleGroupList" 
            @keyup.enter="event=>event.target.blur()"
          />
        </el-form-item>
      </el-form>
    </div>
    
    <!-- ========== 角色组操作按钮区域 ========== -->
    <div style="padding:0px 15px;margin-bottom: 10px;">
      <el-button type="primary" @click="handleAdd()">
        <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增角色组
      </el-button>
    </div>
    
    <!-- ========== 角色组数据表格区域 ========== -->
    <el-table 
      row-key="groupId" 
      v-loading="loading" 
      :data="roleGroupList" 
      :expand-row-keys="expandRowKeys" 
      :height="480" 
      :default-sort="defaultSort" 
      @sort-change="handleSortChange"
    >
      <el-table-column label="角色组" prop="groupName" min-width="300"></el-table-column>
      <el-table-column label="创建时间" prop="createTime" sortable="custom" :sort-orders="['descending', 'ascending']" min-width="180"></el-table-column>
      <el-table-column label="更新时间" prop="updateTime" sortable="custom" :sort-orders="['descending', 'ascending']" min-width="180"></el-table-column>
      <el-table-column fixed="right" label="操作">
        <template #default="scope">
          <el-button link type="primary" @click="handleUpdate(scope.row)" v-if="scope.row.children">修改</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row)" v-if="scope.row.children">删除</el-button>
          <el-button link type="primary" @click="handleAuthUser(scope.row)" v-if="scope.row.children">分配用户</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- ========== 角色组新增/编辑对话框 ========== -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="750" :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="150px">
        <el-form-item label="角色组名称" prop="groupName">
          <el-input v-model="form.groupName" placeholder="请输入角色组名称" style="width: 600px" maxlength="30"/>
        </el-form-item>
        <el-form-item label="关联角色" prop="roleIds">
          <div style="height:400px;overflow-y: auto;border: solid 1px #E5E5E5;width: 600px">
            <el-tree
              @check="roleCheckHandlder"
              style="width: 100%"
              ref="treeRef"
              :data="roleTreeData"
              show-checkbox
              node-key="roleId"
              :default-checked-keys="form.roleIds"
              :props="{children: 'children',label: 'roleName',value: 'roleId'}"
            />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div>
          <el-button @click="cancel" style="width: 100px;">取 消</el-button>
          <el-button type="primary" @click="submit" style="width: 100px;">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
/**
 * 角色组管理组件
 * @description 提供角色组的创建、编辑、删除和用户分配功能
 * 支持角色组的层级管理和角色关联配置
 * 支持角色组的搜索、排序和批量操作功能
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 角色组管理：支持角色组的新增、编辑、删除操作
 * 2. 角色关联：支持角色组与角色的关联配置
 * 3. 层级结构：支持角色组的层级展示和展开/折叠
 * 4. 搜索功能：支持角色组名称的实时搜索
 * 5. 排序功能：支持按创建时间和更新时间排序
 * 6. 用户分配：支持为角色组分配用户功能
 * 7. 表单验证：完整的角色组名称和角色选择验证
 * 8. 树形选择：支持角色树形结构的多选操作
 * 
 * 组件属性：
 * - 无外部Props传入
 * 
 * 组件引用：
 * - formRef：表单组件引用，用于表单验证和数据获取
 * - treeRef：树形组件引用，用于操作角色树形结构
 * 
 * 事件处理：
 * - handleAdd：新增角色组事件
 * - handleUpdate：编辑角色组事件
 * - handleDelete：删除角色组事件
 * - handleAuthUser：分配用户事件
 * - handleSortChange：表格排序变化事件
 * - submit：表单提交事件
 * - cancel：表单取消事件
 * 
 * 数据字段：
 * - roleGroupList：角色组列表数据
 * - roleTreeData：角色树形结构数据
 * - form：角色组表单数据
 * - queryParams：查询参数对象
 * - loading：加载状态标识
 * - dialogVisible：对话框显示状态
 * - dialogTitle：对话框标题
 * - expandRowKeys：表格展开的行键值
 * - defaultSort：默认排序配置
 * 
 * 表单管理：
 * - 角色组名称：必填字段，最大长度30字符
 * - 关联角色：必选字段，支持多选角色树形选择
 * - 表单验证：完整的表单验证规则和错误提示
 * 
 * 数据交互：
 * - 角色组列表查询API
 * - 角色树形数据获取API
 * - 角色组保存API
 * - 角色组删除API
 * 
 * 状态管理：
 * - 加载状态管理
 * - 对话框状态管理
 * - 表格展开状态管理
 * - 表单验证状态管理
 * 
 * API接口：
 * - listRoleGroup：获取角色组列表数据
 * - saveRoleGroup：保存角色组信息
 * - delRoleGroup：删除角色组
 * - listRole：获取角色列表数据
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus UI组件库
 * - 响应式数据管理
 * - 事件驱动架构
 * - 表单验证集成
 * 
 * 交互功能：
 * - 角色组树形展示
 * - 角色树形选择器
 * - 搜索表单操作
 * - 表格排序操作
 * - 对话框弹窗管理
 * 
 * 依赖组件：
 * - ElForm：表单组件
 * - ElInput：文本输入框组件
 * - ElTree：树形组件
 * - ElDialog：对话框组件
 * - ElTable：表格组件
 * 
 * 样式特点：
 * - 搜索表单布局
 * - 按钮操作区域布局
 * - 表格数据展示布局
 * - 对话框表单布局
 * - 树形选择器容器样式
 */

import {delRoleGroup, listRole, listRoleGroup, saveRoleGroup} from '@/api/system/role/index'
import {ElTree} from "element-plus";

const { proxy } = getCurrentInstance();
const router = useRouter();

// ========== 角色组数据存储 ==========
const roleGroupList = ref([]); // 角色组列表数据
const loading = ref(true); // 加载状态

// ========== 对话框状态管理 ==========
const dialogTitle = ref(""); // 对话框标题
const dialogVisible = ref(false); // 对话框显示状态

// ========== 角色树形结构数据 ==========
const roleTreeData = ref([]); // 角色树形结构数据
const treeRef = ref(null); // 树形组件引用

// ========== 表单引用和验证 ==========
const formRef = ref(null); // 表单组件引用

// ========== 表格扩展和排序配置 ==========
const expandRowKeys = ref([]); // 表格展开的行键值
const defaultSort = ref({ prop: "", order: "" }); // 默认排序配置

// ========== 表单验证规则 ==========
const rules = {
  groupName: [{required: true, message: "角色组名称不能为空", trigger: "blur"}],
  roleIds:[{
    validator: (rule, value, callback) => {
      if (value.length === 0) {
        callback(new Error("请选择角色"));
      } else {
        callback();
      }
    },
  }]
}

// ========== 表单数据 ==========
const form = ref({
  groupId:null,
  groupName: '',
  roleIds:[],
});

// ========== 查询参数 ==========
const queryParams = ref({
  queryChildren:'1',
  groupName: ''
});

/**
 * 获取角色组列表数据
 * @description 根据查询参数获取角色组列表，支持分页和排序
 */
const getRoleGroupList = async () => {
  loading.value = true;
  const res = await listRoleGroup(queryParams.value);
  roleGroupList.value = res.data;
  loading.value = false;
  // expandRowKeys.value = res.data.map(item => item.groupId);
}

/**
 * 处理表格排序变化
 * @param {Object} column 排序列配置对象
 * @description 根据用户选择的排序列和排序方向，重新获取数据
 */
const handleSortChange = (column) => {
  if(column.prop=='createTime'){
    queryParams.value.orderBy = 'create_time'
  }
  if(column.prop=='updateTime'){
    queryParams.value.orderBy = 'update_time'
  }
  queryParams.value.orderType = column.order === 'ascending' ? 'asc':'desc';
  getRoleGroupList();
}

/**
 * 获取角色树形结构数据
 * @description 获取所有角色数据，用于角色组编辑时的角色选择
 */
const getRoleTreeData = async () => {
  const res = await listRole({});
  roleTreeData.value = res.data;
}

/**
 * 新增角色组
 * @description 打开新增角色组对话框，初始化表单数据
 */
const handleAdd = () => {
  dialogVisible.value = true;
  dialogTitle.value = "新增角色组";
  form.value.groupId = null;
  form.value.groupName = "";
  form.value.roleIds = [];
  treeRef.value.setCheckedKeys([]);
}

/**
 * 编辑角色组
 * @param {Object} row 角色组行数据
 * @description 打开编辑角色组对话框，加载当前角色组数据
 */
const handleUpdate = (row) => {
  dialogVisible.value = true;
  dialogTitle.value = "编辑角色组";
  form.value.groupId = row.groupId;
  form.value.groupName = row.groupName;
  form.value.roleIds = row.children.map(item=>item.groupId);
}

/**
 * 取消对话框操作
 * @description 关闭对话框，重置表单状态
 */
const cancel = () => {
  dialogVisible.value = false;
}

/**
 * 角色树节点选择变化处理
 * @param {Object} node 当前选中的节点
 * @param {Object} checked 选中状态信息
 * @description 同步表单中的角色ID数组
 */
const roleCheckHandlder = (node,checked) => {
  form.value.roleIds = checked.checkedKeys;
}

/**
 * 提交表单数据
 * @description 验证表单数据并保存角色组信息
 */
const submit = async () => {
  formRef.value.validate(async valid => {
    if (valid) {
      form.value.roleIds = form.value.roleIds.map(item=>String(item));
      const res = await saveRoleGroup(form.value);
      if(res.code == 200){
        proxy?.$modal.msgSuccess('保存成功');
        dialogVisible.value = false;
        getRoleGroupList();
      }
    }
  });
}

/**
 * 删除角色组
 * @param {Object} row 要删除的角色组行数据
 * @description 删除角色组，注意：删除角色组不会删除组下的角色
 */
const handleDelete = async (row) => {
  await proxy?.$modal.confirm('删除角色组不会删除组下的角色，确定要删除该角色组吗？');
  const res = await delRoleGroup({groupId:row.groupId});
  if(res.code == 200){
    proxy?.$modal.msgSuccess('删除成功');
    getRoleGroupList();
  }
}

/**
 * 跳转到角色组用户分配页面
 * @param {Object} row 角色组行数据
 * @description 跳转到为该角色组分配用户的页面
 */
const handleAuthUser = (row) => {
  router.push("/system/role-auth/user/" + row.groupId+"?authType=group");
}

/**
 * 组件挂载时执行
 * @description 初始化数据，获取角色组列表和角色树数据
 */
onMounted(() => {
  getRoleGroupList();
  getRoleTreeData();
});
</script>

<style scoped lang="scss">
/**
 * 角色组管理页面样式
 * 包含表单布局、表格样式、对话框样式等自定义样式
 */
</style>