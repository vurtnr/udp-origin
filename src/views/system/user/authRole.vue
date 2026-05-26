<template>
  <div class="p-2">
    <div class="panel">
      <h4 class="panel-title">基本信息</h4>
      <el-form :model="form" label-width="80px" :inline="true">
        <el-row :gutter="10">
          <el-col :span="2.5">
            <el-form-item label="用户昵称" prop="nickName">
              <el-input v-model="form.nickName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="2.5">
            <el-form-item label="登录账号" prop="userName">
              <el-input v-model="form.userName" disabled />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="panel">
      <h4 class="panel-title">角色信息</h4>
      <div>
        <el-table
          v-loading="loading"
          :row-key="getRowKey"
          @row-click="clickRow"
          ref="tableRef"
          @selection-change="handleSelectionChange"
          :data="roles.slice((pageNum - 1) * pageSize, pageNum * pageSize)"
        >
          <!-- <el-table-column label="序号" width="55" type="index" align="center">
            <template #default="scope">
              <span>{{ (pageNum - 1) * pageSize + scope.$index + 1 }}</span>
            </template>
          </el-table-column> -->
          <el-table-column label="序号" width="60" type="index" align="center"></el-table-column>
          <el-table-column type="selection" :reserve-selection="true" width="55"></el-table-column>
          <el-table-column label="角色编号" align="center" prop="roleId" />
          <el-table-column label="角色名称" align="center" prop="roleName" />
          <el-table-column label="权限字符" align="center" prop="roleKey" />
          <el-table-column label="创建时间" align="center" prop="createTime" width="180">
            <template #default="scope">
              <span>{{ parseTime(scope.row.createTime) }}</span>
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="pageNum" v-model:limit="pageSize" />
        <div style="text-align: center;margin-left:-120px;margin-top:30px;">
          <el-button type="primary" @click="submitForm()">提交</el-button>
          <el-button @click="close()">返回</el-button>
        </div>
        <div></div>
      </div>
    </div>
  </div>
</template>

<script setup name="AuthRole" lang="ts">
import { RoleVO } from '@/api/system/role/types';
import { getAuthRole, updateAuthRole } from '@/api/system/user';
import { UserForm } from '@/api/system/user/types';
import { ElTable } from "element-plus";
import { ComponentInternalInstance } from 'vue';
const route = useRoute();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 用户角色授权管理页面组件
// 功能：为用户分配和回收角色权限

// ============ 数据定义 ============

/** 表格加载状态 */
const loading = ref(true);

/** 总记录数 */
const total = ref(0);

/** 当前页码 */
const pageNum = ref(1);

/** 每页显示数量 */
const pageSize = ref(10);

/** 选中的角色ID数组 */
const roleIds = ref<Array<string | number>>([]);

/** 角色列表数据 */
const roles = ref<RoleVO[]>([]);

/** 用户基本信息表单数据 */
const form = ref<Partial<UserForm>>({
    nickName: undefined,  // 用户昵称
    userName: '',         // 登录账号
    userId: undefined     // 用户ID
});

const tableRef = ref(ElTable)

/**
 * 单击表格行选中/取消选中
 * @param row 角色行数据
 */
const clickRow = (row: RoleVO) => {
    tableRef.value.toggleRowSelection(row);
};

/**
 * 处理表格选择变化事件
 * @param selection 选中的角色行数组
 */
const handleSelectionChange = (selection: RoleVO[]) => {
    // 提取选中行的角色ID
    roleIds.value = selection.map(item => item.roleId);
};

/**
 * 获取表格行的唯一标识键
 * @param row 角色行数据
 * @returns 角色ID的字符串形式
 */
const getRowKey = (row: RoleVO): string => {
    return String(row.roleId);
};

/**
 * 关闭当前页面
 * 返回到用户管理页面
 */
const close = () => {
    const obj = { path: "/system/user" };
    proxy?.$tab.closeOpenPage(obj);
};

/**
 * 提交角色授权表单
 * 保存用户角色分配结果
 */
const submitForm = async () => {
    const userId = form.value.userId;
    const rIds = roleIds.value.join(",");
    // 调用API更新用户角色授权
    await updateAuthRole({ userId: userId as string, roleIds: rIds });
    proxy?.$modal.msgSuccess("授权成功");
    close();
};

/**
 * 获取角色授权列表数据
 * 加载用户信息和可选角色列表
 */
const getList = async() => {
    const userId = route.params && route.params.userId;
    if (userId) {
        loading.value = true;
        const res = await getAuthRole(userId as string);
        
        // 填充用户基本信息
        Object.assign(form.value, res.data.user);
        
        // 填充角色列表数据
        Object.assign(roles.value, res.data.roles);
        total.value = roles.value.length;
        
        // 等待DOM更新完成后，设置已选中的角色
        await nextTick(() => {
            roles.value.forEach(row => {
                if (row?.flag) {
                    // 如果角色已分配，则选中该行
                    tableRef.value.toggleRowSelection(row);
                }
            });
        });
        loading.value = false;
    }
};

/**
 * 组件挂载时的初始化操作
 * 加载用户角色授权数据
 */
onMounted(() => {
    getList();
});
</script>