<template>
  <!-- 用户选择对话框：用于选择要分享资产的用户 -->
  <el-dialog title="选择分享人" v-model="visible" width="1200px" top="5vh" append-to-body>
    <div class="user-wrapper">
      <!-- 左侧部门树区域：展示组织机构树形结构 -->
      <div class="part-tree">
        <!-- 部门搜索输入框：支持按名称搜索部门 -->
        <el-input v-model="deptName" placeholder="请输入组织机构名称" prefix-icon="Search" clearable />
        
        <!-- 部门树容器：可滚动的树形结构 -->
        <div class="scroll-area">
          <!-- 部门树组件：展示组织机构层级结构 -->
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
            <!-- 自定义树节点内容：支持长文本工具提示 -->
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <!-- 长文本工具提示：当节点标签超过9个字符时显示悬浮提示 -->
                <el-tooltip effect="dark" v-if="node.label.length > 9" :content="node.label" placement="right">
                  <span>{{ node.label }}</span>
                </el-tooltip>
                <!-- 短文本直接显示：不超过9个字符的节点标签直接显示 -->
                <span v-else>{{ node.label }}</span>
              </span>
            </template>
          </el-tree>
        </div>
      </div>
      
      <!-- 右侧用户表格区域：展示用户列表和搜索功能 -->
      <div class="user-table">
        <!-- 搜索表单区域：可展开/收起的搜索条件 -->
        <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
          <div class="search" v-show="showSearch">
            <!-- 搜索表单：工号和姓名查询条件 -->
            <el-form ref="queryFormRef" :model="queryParams" :inline="true">
              <!-- 工号搜索项 -->
              <el-form-item label="工号" prop="userName">
                <el-input 
                  v-model="queryParams.userName" 
                  placeholder="请输入工号" 
                  clearable 
                  style="width: 160px" 
                  @blur="handleQuery" 
                  @keyup.enter="handleQuery" 
                />
              </el-form-item>
              
              <!-- 姓名搜索项 -->
              <el-form-item label="姓名" prop="nickName">
                <el-input 
                  v-model="queryParams.nickName" 
                  placeholder="请输入姓名" 
                  clearable 
                  style="width: 160px" 
                  @blur="handleQuery" 
                  @keyup.enter="handleQuery" 
                />
              </el-form-item>
            </el-form>
          </div>
        </transition>
        
        <!-- 用户数据表格：展示用户列表信息 -->
        <el-table
          ref="tableRef"
          v-loading="loading"                          
          :data="userList"                            
          row-key="userId"                            
          @selection-change="handleSelectionChange"   
          :default-sort="defaultSort"                 
          @sort-change="handleSortChange"             
          :height="height">                           
          
          <!-- 多选列：支持单选多选功能 -->
          <el-table-column type="selection" :reserve-selection="true" width="55"></el-table-column>
          
          <!-- 姓名列：显示用户真实姓名 -->
          <el-table-column label="姓名" key="nickName" prop="nickName" min-width="120" />
          
          <!-- 角色列：显示用户角色信息，支持悬浮查看完整内容 -->
          <el-table-column label="角色" key="roleNames" prop="roleNames" min-width="200" :show-overflow-tooltip="true" />
          
          <!-- 创建时间列：支持升序降序排序 -->
          <el-table-column label="创建时间" key="updateTime" prop="updateTime" sortable="custom" :sort-orders="['descending', 'ascending']" min-width="140" />
          
          <!-- 组织机构列（已注释）：预留的组织机构信息展示列 -->
          <!-- <el-table-column label="组织机构" key="deptName" min-width="120" :show-overflow-tooltip="true">
            <template #default="scope">
              <span>{{ scope.row.deptName }}</span>
            </template>
          </el-table-column> -->
          
          <!-- 邮箱列（已注释）：预留的邮箱信息展示列 -->
          <!-- <el-table-column label="邮箱" key="email" prop="email" min-width="150" :show-overflow-tooltip="true" /> -->
        </el-table>
        
        <!-- 分页组件：支持分页导航和每页条数设置 -->
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
      </div>
    </div>
    
    <!-- 对话框底部操作区 -->
    <template #footer>
      <div class="dialog-footer">
        <!-- 取消按钮：关闭对话框不保存选择 -->
        <el-button @click="close">取 消</el-button>
        <!-- 提交按钮：确认选择并提交分享操作 -->
        <el-button @click="submit" type="primary">提 交</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
// 导入系统用户管理相关API和类型定义
import {
  listUser,                    // 获取用户列表API
  deptTreeSelect              // 获取部门树结构API
} from "@/api/system/user"

// 导入用户相关的类型定义
import { UserQuery, UserVO } from '@/api/system/user/types';
import { ComponentInternalInstance } from "vue";

// 导入部门相关的类型定义
import { DeptVO } from "@/api/system/dept/types";

// 导入 Element Plus 组件类型
import { ElTree, ElForm, ElTable } from 'element-plus';

// 导入市场管理相关API：用于执行分享操作
import { shareToTianxun } from "@/api/marketManage/marketManage";

// 获取当前组件实例：用于访问全局方法和属性
const { proxy } = getCurrentInstance() as ComponentInternalInstance

// 获取当前路由信息：用于获取资产ID等参数
const route = useRoute();

/**
 * 响应式数据定义区域
 */

// 用户列表数据：存储查询到的用户信息
const userList = ref<UserVO[]>();

// 加载状态标识：控制表格加载动画显示
const loading = ref(true);

// 搜索区域显示状态：控制搜索表单的展开/收起
const showSearch = ref(true)

// 总记录数：用于分页组件显示总条数
const total = ref(0);

// 部门搜索关键词：用于部门树过滤
const deptName = ref('');

// 部门树数据：存储部门层级结构数据
const deptOptions = ref<DeptVO[]>([]);

// 默认展开的部门节点ID数组：用于控制树形结构的默认展开状态
const expandKeys = ref<string[]>([]);

// 部门树组件实例引用：用于调用树组件的内部方法
const deptTreeRef = ref(ElTree);

// 用户表格组件实例引用：用于调用表格组件的内部方法
const tableRef = ref(ElTable);

// 查询表单组件实例引用：用于表单验证和重置操作
const queryFormRef = ref(ElForm);

// 表格固定高度：控制表格显示区域的高度
const height = 440;

// 对话框显示状态：控制用户选择对话框的显示/隐藏
const visible = ref(false)

// 选中的用户ID数组：存储用户选择的多选结果
const chooseUserIds = ref<any>([]); // any - 选中的用户ID数组 (number[])

// 查询参数对象：包含分页和搜索条件
const queryParams = reactive<UserQuery>({
  pageNum: 1,        // 当前页码
  pageSize: 10,      // 每页显示条数
  userName: '',      // 工号搜索条件
  nickName: '',      // 姓名搜索条件
})

// 默认排序配置：用于表格初始化时的排序方式
const defaultSort = ref<any>({ prop: "", order: "" }); // any - 默认排序配置对象 ({ prop: string, order: string })

/**
 * 组件事件定义：向父组件暴露事件
 */
const emits = defineEmits(['submit'])

/**
 * 监听器：部门搜索关键词变化时触发树形过滤
 * @param val - 搜索关键词
 */
watch(deptName, (val) => {
  deptTreeRef.value.filter(val)
});

/**
 * 部门树节点过滤方法
 * 根据搜索关键词过滤树形节点
 * @param value - 搜索关键词
 * @param data - 树节点数据对象
 * @param node - 树节点对象
 * @returns boolean - 节点是否匹配搜索条件
 */
const filterNode = (value: string, data: any, node: any) => { // any - 部门树节点数据对象和节点对象 (DeptVO, ElTreeNode)
  // 如果搜索关键词为空，直接返回所有节点
  if (!value) return true;
  
  // 如果节点标签包含搜索关键词（不区分大小写），返回匹配
  if (data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
  
  // 否则检查是否为选中节点的子节点
  return checkBelongToChooseNode(value, data, node);
}

/**
 * 检查节点是否为选中节点的子节点
 * 用于支持通过父节点名称筛选子节点的场景
 * @param value - 搜索关键词
 * @param data - 树节点数据对象
 * @param node - 树节点对象
 * @returns boolean - 是否为子节点
 */
const checkBelongToChooseNode = (value: string, data: any, node: any) => { // any - 部门树节点数据对象和节点对象 (DeptVO, ElTreeNode)
  const level = node.level;
  
  // 如果是一级节点，直接返回不匹配
  if (level === 1) return false;
  
  // 获取当前节点的父节点
  let parentData = node.parent;
  
  // 遍历父节点层级
  let index = 0;
  while (index < level - 1) {
    // 如果父节点标签匹配搜索关键词，返回匹配
    if (parentData.data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true
    
    // 向上级父节点继续查找
    parentData = parentData.parent;
    index ++;
  }
  
  // 未匹配到，返回不匹配
  return false;
}

/**
 * 获取部门树形结构数据
 * 异步加载部门树并设置默认展开节点
 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect();
  // 将所有根节点的ID添加到展开键数组中
  res.data && res.data.forEach((el:any) => expandKeys.value.push(el.id))
  // 设置部门树数据
  deptOptions.value = res.data;
};

/**
 * 获取用户列表数据
 * 根据查询参数加载用户信息
 */
const getList = async () => {
  loading.value = true;  // 显示加载状态
  const res = await listUser(queryParams);
  loading.value = false; // 隐藏加载状态
  userList.value = res.rows;     // 设置用户列表数据
  total.value = res.total;       // 设置总记录数
}

/**
 * 表格排序变化事件处理
 * @param column - 排序列信息对象
 */
const handleSortChange = (column: any) => { // any - 表格列排序对象 (TableColumnCtx)
  // 设置排序参数
  queryParams.isAsc = column.order === 'ascending' ? 'asc':'desc';
  // 重新加载数据
  getList();
}

/**
 * 表格选择变化事件处理
 * @param selection - 选中的行数据数组
 */
const handleSelectionChange = (selection: UserVO[]) => {
  // 提取选中用户的ID数组
  chooseUserIds.value = selection.map(item => item.userId);
}

/**
 * 部门树节点点击事件处理
 * @param data - 被点击的部门节点数据
 */
const handleNodeClick = (data: DeptVO) => {
  // 设置查询参数中的部门ID
  queryParams.deptId = data.id;
  // 触发查询
  handleQuery()
}

/**
 * 执行查询操作
 * 重置页码并重新加载数据
 */
const handleQuery = () => {
  queryParams.pageNum = 1  // 重置为第一页
  getList()
}

/**
 * 显示用户选择对话框
 * 加载部门树和用户列表数据
 */
const show = () =>{
  getTreeSelect()  // 加载部门树数据
  getList()        // 加载用户列表数据
  visible.value = true  // 显示对话框
}

/**
 * 隐藏用户选择对话框
 * 清空表格选择状态和部门筛选条件
 */
const hide = () =>{
  tableRef.value!.clearSelection();  // 清空表格选择状态
  queryParams.deptId = ''            // 清空部门筛选条件
  visible.value = false              // 隐藏对话框
}

/**
 * 关闭对话框
 * 清空选择结果并隐藏对话框
 */
const close = () => {
  chooseUserIds.value = [];  // 清空选中用户ID数组
  hide()                     // 调用隐藏方法
}

/**
 * 提交分享操作
 * 验证选择并执行分享到天巡的API调用
 */
const submit = async () => {
  // 从路由参数中获取资产ID
  const id = route.params.id;
  // 获取选中的用户ID数组
  const userIds = chooseUserIds.value;
  
  // 验证是否选择了用户
  if (userIds.length == 0) {
    proxy?.$modal.msgError('请选择要分享的用户');
    return;
  }
  
  // 调用分享API
  await shareToTianxun({ id:id, type:'1', userList: userIds });
  
  // 显示成功消息
  proxy?.$modal.msgSuccess('分享成功');
  
  // 隐藏对话框
  hide()
}

/**
 * 向父组件暴露的方法
 * 用于外部组件调用
 */
defineExpose({
  show,      // 显示对话框方法
  submit     // 提交选择方法
})
</script>

<style lang="scss" scoped>
/* 用户选择器主容器样式 */
.user-wrapper {
  margin-top: 6px;  // 顶部外边距
  
  /* 标题样式（预留） */
  h5 {
    font-size: 16px;      // 标题字体大小
    font-weight: 500;     // 标题字重
    margin:0;             // 移除默认边距
    line-height: 56px;    // 行高
  }
  
  /* 用户表格区域样式 */
  .user-table .search {
    margin-bottom: 6px;   // 底部外边距
    padding: 0;           // 内边距
    border: none;         // 边框
    background: transparent; // 透明背景
    
    /* 搜索表单样式 */
    .el-form {
      width: 100%;        // 表单宽度100%
    }
    
    /* 表单按钮样式（预留） */
    .form-btns {
      right: 10px;        // 右边距
      top: 78px;          // 顶部位置
    }
  }
  
  /* 滚动区域样式 */
  .scroll-area {
    // 预留的滚动区域样式（已注释）
    //margin-right: -16px;
    //height: calc(100vh - 376px);
    height: 510px;        // 固定高度
    overflow: auto;       // 自动显示滚动条
  }
  
  /* 左侧部门树样式 */
  .part-tree {
    width: 278px;         // 固定宽度
    padding-right: 16px;  // 右侧内边距
    margin-right: 6px;    // 右侧外边距
    border-right: 1px solid #ededed; // 右侧边框线
    
    /* 树形组件样式 */
    .el-tree {
      .custom-tree-node > span:last-child {
        background-color: unset; // 移除节点背景色
      }
    }
  }
}
</style>