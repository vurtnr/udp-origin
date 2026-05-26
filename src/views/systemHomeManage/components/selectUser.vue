<template>
  <el-dialog title="设置可见范围" v-model="visible" width="1200px" top="5vh" :close-on-click-modal="false" :close-on-press-escape="false">
    <div class="user-wrapper">
      <div class="user-table">
        <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
          <div class="search" v-show="showSearch">
            <el-form ref="queryFormRef" :model="queryParams" :inline="true">
              <el-form-item label="工号" prop="userName">
                <el-input v-model="queryParams.userName" placeholder="请输入工号" clearable style="width: 160px" @blur="handleQuery" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="姓名" prop="nickName">
                <el-input v-model="queryParams.nickName" placeholder="请输入姓名" clearable style="width: 160px" @blur="handleQuery" @keyup.enter="handleQuery" />
              </el-form-item>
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
                  @change="handleQuery"
                />
              </el-form-item>
            </el-form>
            <div class="checkbox-group">
              <el-checkbox v-model="checked1" label="全选" size="large" @change="handleCheckedAll" />
            </div>
          </div>
        </transition>
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="userList"
          row-key="userId"
          :default-sort="defaultSort"
          @sort-change="handleSortChange"
          @select='onTableSelect'
          @select-all="selectAll"
          :height="height">
          <el-table-column type="selection" :reserve-selection="true" width="55"></el-table-column>
          <el-table-column label="工号" key="userName" prop="nickName" min-width="120" />
          <el-table-column label="姓名" key="nickName" prop="nickName" min-width="120" />
          <!-- <el-table-column label="角色" key="roleNames" prop="roleNames" min-width="200" :show-overflow-tooltip="true" /> -->
          <!-- <el-table-column label="创建时间" key="updateTime" prop="updateTime" sortable="custom" :sort-orders="['descending', 'ascending']" min-width="140" /> -->
<!--
           <el-table-column label="添加时间" key="updateTime" prop="updateTime" min-width="140" />
-->
          <el-table-column label="组织机构" key="deptName" min-width="120" :show-overflow-tooltip="true">
            <template #default="scope">
              <span>{{ scope.row.deptName }}</span>
            </template>
          </el-table-column>
          <el-table-column label="邮箱" key="email" prop="email" min-width="150" :show-overflow-tooltip="true" />
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="close">取消</el-button>
        <el-button @click="submit" type="primary" :loading="buttonLoading">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
// ============ 组件导入 ============

// API接口导入
import {
  deptTreeSelect
} from "@/api/system/user"
import { UserQuery, UserVO } from '@/api/system/user/types';
import { ComponentInternalInstance } from "vue";
import { DeptVO } from "@/api/system/dept/types";
import { ElTree, ElForm, ElTable } from 'element-plus';
import { saveHomePageAuth, getUnallocatedList } from "@/api/system/home/index";
const { proxy } = getCurrentInstance() as ComponentInternalInstance
import _ from 'lodash';

// ============ 组件属性定义 ============

const props = defineProps({
  homeId: {
    type: [Number, String],
    description: '主页ID'
  }
})

// ============ 响应式数据定义 ============

/** Vue路由对象 */
const route = useRoute();

/** 用户列表数据 */
const userList = ref<UserVO[]>();

/** 表格加载状态 */
const loading = ref(true);

/** 按钮加载状态 */
const buttonLoading = ref(false);

/** 显示搜索表单状态 */
const showSearch = ref(true)

/** 总记录数 */
const total = ref(0);

/** 部门名称搜索关键词 */
const deptName = ref('');

/** 部门树选项数据 */
const deptOptions = ref<DeptVO[]>([]);

/** 部门树组件实例引用 */
const deptTreeRef = ref(ElTree);

/** 表格组件实例引用 */
const tableRef = ref(ElTable);

/** 查询表单组件实例引用 */
const queryFormRef = ref(ElForm);

/** 表格高度设置 */
const height = 440;

/** 弹窗显示状态 */
const visible = ref(false)

/** 选中的用户ID数组（用于批量操作） */
const chooseUserIds = ref<any>([])

/** 查询参数对象 */
const queryParams = reactive<any>({
  pageNum: 1,                    // 页码
  pageSize: 10,                  // 每页显示数量
  homeId: undefined,             // 主页ID
  deptId: '',                    // 部门ID
  userName: '',                  // 工号搜索条件
  nickName: '',                  // 姓名搜索条件
})

/** 表格默认排序对象 */
const defaultSort = ref<any>({ prop: "", order: "" });

/** 当前选中行数据对象 */
const currentRow = ref<any>({});

/** 全选复选框状态 */
const checked1 = ref(false)

// ============ 事件定义 ============

/** 定义组件可触发的事件 */
const emit = defineEmits(['ok'])

// ============ 部门树相关方法 ============

/** 部门名称搜索监听 */
watch(deptName, (val) => {
  deptTreeRef.value.filter(val)
});

/**
 * 查询部门下拉树结构
 * 获取所有部门数据
 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect();
  deptOptions.value = res.data;
};

// ============ 用户列表相关方法 ============

/**
 * 查询用户列表
 * 根据当前查询条件获取未授权的用户数据
 */
const getList = async () => {
  loading.value = true;
  const res = await getUnallocatedList(queryParams);
  loading.value = false;
  userList.value = res.rows;
  total.value = res.total;
  
  // 保持之前的选择状态
  if (chooseUserIds.value.length > 0) {
    chooseUserIds.value.forEach((item: any) => {
      let obj = userList.value?.find(el => el.userId === item);
      obj && tableRef.value.toggleRowSelection(obj, true);
    })
  }
  
  // 如果是全选状态，勾选所有行
  if (checked1.value) {
    userList.value?.forEach((item: any) => {
      tableRef.value.toggleRowSelection(item, true);
    })
  }
}

/**
 * 处理全选/取消全选操作
 * @param checked 是否全选状态
 */
const handleCheckedAll = () => {
  if (checked1.value) {
    // 全选：选择表格中的所有行
    tableRef.value!.toggleAllSelection();
  } else {
    // 取消全选：清空选择并重置用户ID数组
    tableRef.value!.clearSelection();
    chooseUserIds.value = [];
  }
}

/**
 * 排序触发事件
 * @param column 排序列对象
 */
const handleSortChange = (column: any) => {
  // 设置排序方向并重新查询
  queryParams.isAsc = column.order === 'ascending' ? 'asc':'desc';
  getList();
}

/**
 * 表格单选/多选事件处理
 * @param rows 当前选中的行数组
 * @param row 当前操作的行数据
 */
const onTableSelect = (rows: any, row: any) => {
  if (rows.indexOf(row) === -1) {
    // 取消选中：从用户ID数组中移除
    chooseUserIds.value.splice(chooseUserIds.value.indexOf(row.userId), 1);
    checked1.value = false;
  } else {
    // 选中：添加到用户ID数组
    chooseUserIds.value.push(row.userId);
  }
}

/**
 * 表格全选事件处理
 * @param rows 全选后的所有行数据
 */
const selectAll = (rows: any) => {
  // 更新用户ID数组
  chooseUserIds.value = rows.map(obj => obj.userId);
}

/**
 * 搜索按钮操作
 * 重置到第一页并重新查询
 */
const handleQuery = () => {
  checked1.value = false;  // 重置全选状态
  queryParams.pageNum = 1;  // 重置到第一页
  getList();
}

// ============ 弹窗控制相关方法 ============

/**
 * 显示用户选择弹窗
 * @param row 行数据对象
 */
const show = async (row: any) => {
  visible.value = true
  // 重置选中用户ID数组
  chooseUserIds.value = [];
  // 设置当前行数据
  currentRow.value = row;
  // 设置主页ID
  queryParams.homeId = props.homeId;
  loading.value = true;
  
  // 加载部门树和用户列表
  await getTreeSelect();
  await getList();
  loading.value = false
}

/**
 * 隐藏弹窗并重置状态
 */
const hide = () => {
  // 清空表格选择状态
  tableRef.value!.clearSelection();
  // 重置查询参数
  queryParams.pageNum = 1;
  queryParams.deptId = ''
  queryParams.userName = ''
  queryParams.nickName = ''
  
  // 触发ok事件
  emit('ok');
  visible.value = false
}

/**
 * 关闭弹窗操作
 */
const close = () => {
  // 重置选中用户ID数组
  chooseUserIds.value = [];
  // 隐藏弹窗
  hide()
}

/**
 * 提交选中的用户授权信息
 */
const submit = async () => {
  // 获取选中的用户ID数组
  const userIds = chooseUserIds.value;
  
  // 验证是否选择了用户
  if (userIds.length == 0 && !checked1.value) {
    proxy?.$modal.msgError('请选择要授权的用户');
    return;
  }
  
  // 设置按钮加载状态
  buttonLoading.value = true;
  
  try {
    // 调用API提交授权数据
    await saveHomePageAuth({ 
      homeId: props.homeId, 
      userIds, 
      isAll: checked1.value ? '1' : '0' 
    }).then(response => {
      proxy?.$modal.msgSuccess('设置成功');
      close();
    });
  } finally {
    // 无论成功或失败，都重置按钮加载状态
    buttonLoading.value = false;
  }
}

// ============ 组件暴露方法 ============

defineExpose({
  show,    // 显示弹窗
  submit   // 提交数据
})
</script>

<style lang="scss" scoped>
.user-wrapper {
  margin-top: 6px;
  h5 {
    font-size: 16px;
    font-weight: 500;
    margin:0;
    line-height: 56px;
  }
	.user-table .search {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
    padding: 0;
    border: none;
    background: transparent;
    .el-form {
      width: 100%;
    }
    .form-btns {
      right: 10px;
      top: 78px;
    }
    .checkbox-group {
      display: flex;
      align-items: center;
      margin-top: -5px;
      .el-checkbox {
        margin-right: 20px;
      }
    }
  }
  .scroll-area {
    //margin-right: -16px;
    //height: calc(100vh - 376px);
    height: 510px;
    overflow: auto;
  }
  .part-tree {
    width: 278px;
    padding-right: 16px;
    margin-right: 6px;
    border-right: 1px solid #ededed;
    .el-tree {
      .custom-tree-node > span:last-child {
        background-color: unset;
      }
    }
  }

}
</style>

