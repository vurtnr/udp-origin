<template>
  <el-dialog title="分配角色" v-model="visible" width="900px" top="5vh" append-to-body @close="close()">
    <el-table
      v-loading="loading"
      :row-key="getRowKey"
      @row-click="clickRow"
      height="440"
      ref="tableRef"
      @selection-change="handleSelectionChange"
      :data="roles"
      :expand-row-keys="expandRowKeys"
      :default-expand-all="false"
    >
      <el-table-column type="selection" width="55"></el-table-column>
      <el-table-column label="序号" width="55" type="index">
        <template #default="scope">
          <span>{{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}</span>
        </template>
      </el-table-column>
      <el-table-column label="角色编码" prop="roleId" :show-overflow-tooltip="true" />
      <el-table-column label="角色名称" prop="roleName" />
      <el-table-column label="角色描述" prop="remark" :show-overflow-tooltip="true" />
<!--      <el-table-column label="角色有效期" prop="expiryTime" />-->
    </el-table>
    <pagination v-if="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="close()">取 消</el-button>
        <el-button type="primary" @click="submitForm()" :loading="subBtn">提 交</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="SelectRole" lang="ts">
import { RoleVO } from '@/api/system/role/types';
import { listRole } from "@/api/system/role";
import { RoleQuery } from '@/api/system/role/types';
import { updateAuthRole, updateBatchAuthRole } from '@/api/system/user';
import { ComponentInternalInstance } from 'vue';
import { ElTable } from 'element-plus';


// 角色选择对话框组件
// 功能：单用户或批量用户角色分配

// ============ 组件属性 ============
const props = defineProps({
    /** 单个用户ID */
    userId: {
        type: [Number, String]
    },
    /** 多个用户ID数组（批量操作时使用） */
    userIds: {
        type: Array<number | string>
    },
    /** 已分配的角色ID数组 */
    keys: {
        type: Array<RoleVO>
    },
    /** 是否为单选模式（单用户操作） */
    single: {
        type: Boolean
    }
});

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

/** 对话框可见性状态 */
const visible = ref(false);

/** 表格加载状态 */
const loading = ref(true);

/** 提交按钮加载状态 */
const subBtn = ref(false);

/** 总记录数 */
const total = ref(0);

/** 选中的角色ID数组 */
const roleIds = ref<Array<string | number>>([]);

/** 角色列表数据 */
const roles = ref<RoleVO[]>([]);
const tableRef = ref(ElTable);
const expandRowKeys = ref([]);

/** 查询参数对象 */
const queryParams = ref<RoleQuery>({
  pageNum: 1, // 当前页码
  pageSize: 10 // 每页显示数量
});

// ============ 事件定义 ============

/** 定义组件发出的事件 */
const emit = defineEmits(["ok","cancel"]);

// ============ 方法定义 ============

/**
 * 显示角色选择对话框
 * 初始化数据并打开对话框
 */
const show = () => {
  // 重置分页参数
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  // 加载角色列表
  getList();
  // 显示对话框
  visible.value = true;
};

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
 * 关闭对话框
 * 清除选择状态并隐藏对话框
 */
const close = () => {
    // 清除表格选择
    tableRef.value.clearSelection();
    // 隐藏对话框
    visible.value = false;
    // 重置提交按钮状态
    subBtn.value = false;
    // 发出取消事件
    emit('cancel');
};

/**
 * 提交角色分配表单
 * 根据单选/多选模式执行不同的分配逻辑
 */
const submitForm = async () => {
  subBtn.value = true;
  try {
      if (props.single) {
          // ============ 单用户角色分配 ============
          const userId = props.userId;
          const rIds = roleIds.value.join(",");
          
          // 验证是否选择了角色
          if (rIds == "") {
              proxy?.$modal.msgError('请选择要分配的角色');
              return;
          }
          
          // 调用单用户角色分配API
          await updateAuthRole({ userId: userId as string, roleIds: rIds });
          proxy?.$modal.msgSuccess('分配成功');
          
          // 发出成功事件并隐藏对话框
          emit('ok');
          visible.value = false;
      } else {
          // ============ 批量用户角色分配 ============
          const userIds = props.userIds;
          const rIds = roleIds.value;
          
          // 验证是否选择了角色
          if (rIds.length == 0) {
              proxy?.$modal.msgError('请选择要分配的角色');
              return;
          }
          
          // 调用批量角色分配API
          await updateBatchAuthRole({ userIds: userIds, roleIds: rIds });
          proxy?.$modal.msgSuccess('分配成功');
          
          // 重置提交状态，发出成功事件并隐藏对话框
          subBtn.value = false;
          emit('ok');
          visible.value = false;
      }
  } catch (error) {
      console.error('角色分配失败:', error);
  } finally {
      // 最终重置提交状态
      subBtn.value = false;
  }
};

/**
 * 获取角色列表数据
 * 加载所有可选角色并设置已选中的角色
 */
const getList = async() => {
  loading.value = true;
  
  // 调用API获取角色列表
  const res = await listRole(queryParams.value);
  roles.value = res.data;
  total.value = res.total;

  // 等待DOM更新完成后，设置已选中的角色
  await nextTick(() => {
      if (props.single) {
          // 单用户模式：设置已分配的角色为选中状态
          foreEachFind(roles.value);
      }
  });
  
  loading.value = false;
};

/**
 * 递归查找并设置已分配的角色
 * @param arrs 角色数组
 */
const foreEachFind = (arrs:any[]) => {
   arrs.forEach((item:any) => {
      // 查找当前角色是否已分配给用户
      let it = props.keys?.findIndex(el => el == item.roleId);
      if (it !== -1) {
          // 如果已分配，则选中该行
          tableRef.value.toggleRowSelection(item, true);
      }
      
      // 如果角色有子角色，递归处理
      if (item.children && item.children.length > 0) {
          foreEachFind(item.children);
      }
   });
};


// 暴露
defineExpose({
    show,
});
</script>

<style lang="scss" scoped>
.el-form--inline .el-form-item {
  margin-right: 16px;
}
</style>

