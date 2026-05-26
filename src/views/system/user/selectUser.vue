<template>
  <el-dialog title="选择用户" v-model="visible" width="1200px" top="5vh" append-to-body>
    <div class="user-wrapper">
      <!-- 部门树 -->
      <div class="part-tree">
        <h5>组织机构</h5>
        <el-input v-model="deptName" placeholder="请输入组织机构名称" prefix-icon="Search" clearable />
        <div class="scroll-area">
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
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <el-tooltip effect="dark" v-if="node.label.length > 9" :content="node.label" placement="right">
                  <span>{{ node.label }}</span>
                </el-tooltip>
                <span v-else>{{ node.label }}</span>
                <span>{{ data.userNum }}</span>
              </span>
            </template>
          </el-tree>
        </div>
      </div>
      <div class="user-table">
        <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
          <div class="search" v-show="showSearch">
            <el-form ref="queryFormRef" :model="queryParams" :inline="true">
              <el-form-item label="工号" prop="userName">
                <el-input v-model="queryParams.userName" placeholder="请输入工号" clearable style="width: 160px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item label="姓名" prop="nickName">
                <el-input v-model="queryParams.nickName" placeholder="请输入姓名" clearable style="width: 160px" @keyup.enter="handleQuery" />
              </el-form-item>
              <el-form-item class="form-btns">
                <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
                <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
              </el-form-item>
            </el-form>
          </div>
        </transition>
        <el-table ref="tableRef" v-loading="loading" :data="userList" :height="height">
          <el-table-column width="55">
            <template #default="scope">
              <el-radio v-model="chooseUserId" :label="scope.row.userId">&nbsp;</el-radio>
            </template>
          </el-table-column>
          <el-table-column label="工号" key="userName" prop="userName" min-width="70" />
          <el-table-column label="姓名" key="nickName" prop="nickName" min-width="70" :show-overflow-tooltip="true" />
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
        <el-button @click="close">取 消</el-button>
        <el-button @click="submit" type="primary">提 交</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import {
  listUser,
  deptTreeSelect
} from "@/api/system/user"
import { UserQuery, UserVO } from '@/api/system/user/types';
import { ComponentInternalInstance } from "vue";
import { DeptVO } from "@/api/system/dept/types";
import { DateModelType, ElTree, ElForm, ElTable } from 'element-plus';
const { proxy } = getCurrentInstance() as ComponentInternalInstance

// 用户选择对话框组件
// 功能：在工作移交等场景中选择接收人用户

// ============ 数据定义 ============

/** 用户列表数据 */
const userList = ref<UserVO[]>();

/** 表格加载状态 */
const loading = ref(true);

/** 是否显示搜索表单 */
const showSearch = ref(true);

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
const deptTreeRef = ref(ElTree);
const tableRef = ref(ElTable);
const queryFormRef = ref(ElForm);
const height = 440;
const visible = ref(false)
const chooseUserId = ref<any>('')
const queryParams = reactive<UserQuery>({
  pageNum: 1,     // 当前页码
  pageSize: 10,   // 每页显示数量
  userName: '',   // 工号搜索关键词
  nickName: ''    // 姓名搜索关键词
});

// ============ 事件定义 ============

/** 定义组件发出的事件 */
const emits = defineEmits(['submit']);

// ============ 监听器 ============

/**
 * 监听部门名称变化，过滤部门树
 * @param val 输入的部门名称
 */
watch(deptName, (val) => {
  deptTreeRef.value.filter(val);
});

// ============ 方法定义 ============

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
  res.data && res.data.forEach((el:any) => expandKeys.value.push(el.id));
  deptOptions.value = res.data;
};

/**
 * 获取用户列表数据
 * 根据当前查询参数加载用户列表
 */
const getList = async () => {
  loading.value = true;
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
 * 显示用户选择对话框
 * 初始化数据并打开对话框
 */
const show = () => {
  // 加载部门树和用户列表数据
  getTreeSelect();
  getList();
  // 显示对话框
  visible.value = true;
};

/**
 * 隐藏用户选择对话框
 */
const hide = () => {
  visible.value = false;
};

/**
 * 关闭用户选择对话框
 * 清除选择状态并隐藏对话框
 */
const close = () => {
  // 清除选中的用户ID
  chooseUserId.value = '';
  // 隐藏对话框
  hide();
};

/**
 * 提交用户选择
 * 发出选中的用户数据并关闭对话框
 */
const submit = () => {
  // 隐藏对话框
  hide();
  
  // 根据选中的用户ID查找完整的用户信息
  const curRow = userList.value?.find(item => item.userId === chooseUserId.value);
  
  // 发出提交事件，传递选中的用户数据
  emits('submit', curRow);
};

/**
 * 向父组件暴露的方法
 * 用于外部组件调用
 */
defineExpose({
  show,  // 显示对话框
  submit // 提交选择
});
</script>

<style lang="scss" scoped>
.user-wrapper {
  h5 {
    font-size: 16px;
    font-weight: 500;
    margin:0;
    line-height: 56px;
  }
	.user-table .search .el-form {
		width: 100%;
	}
  .user-table .search .form-btns {
		right: 10px;
		top: 78px;
	}
  .scroll-area {
    margin-right: -16px;
    //height: calc(100vh - 376px);
    height: 533px;
    overflow: auto;
  }
}
</style>

