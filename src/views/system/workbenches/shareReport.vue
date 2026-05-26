<template>
  <!-- 分享报表页面主容器 -->
  <div class="index-page-data">
    <!-- 页面头部区域 -->
    <div class="top">
      <h1>{{ getLangLabel('WB-INDEX-0109') }}</h1>
    </div>
    
    <!-- 用户表格容器 -->
    <div class="user-table merge-panel">
      <!-- 搜索区域 - 可展开/收缩 -->
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div class="search" v-show="showSearch">
          <!-- 搜索表单 -->
          <el-form :model="queryParams" ref="queryFormRef" :inline="true">
            <!-- 用户名搜索 -->
            <el-form-item :label="`${getLangLabel('WB-INDEX-0110')}`" prop="userName">
              <el-input v-model="queryParams.userName" :placeholder="`${getLangLabel('WB-INDEX-0111')}`" clearable style="width: 160px;"
                        @blur="handleQuery"
                        @keyup.enter="handleQuery" />
            </el-form-item>
            
            <!-- 昵称搜索 -->
            <el-form-item :label="`${getLangLabel('WB-INDEX-0099')}`" prop="nickName">
              <el-input v-model="queryParams.nickName" :placeholder="`${getLangLabel('WB-INDEX-0112')}`" clearable style="width: 160px;"   @blur="handleQuery"
                        @keyup.enter="handleQuery" />
            </el-form-item>
            
            <!-- 部门搜索 -->
            <el-form-item :label="`${getLangLabel('WB-INDEX-0100')}`" prop="deptId">
              <el-tree-select
                v-model="queryParams.deptId"
                :data="deptOptions"
                popper-class="dept-options"
                :props="{ value: 'id', label: 'label', children: 'children' }"
                value-key="id"
                :placeholder="`${getLangLabel('WB-INDEX-0113')}`"
                check-strictly
                filterable
                style="width: 160px"
                @change="handleQuery"
                clearable
              />
            </el-form-item>
          </el-form>
        </div>
      </transition>
      
      <!-- 数据表格卡片 -->
      <el-card shadow="never">
        <!-- 卡片头部 - 工具栏 -->
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <!-- 添加用户按钮 -->
              <el-button type="primary" @click="openSelectUser">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />
                {{getLangLabel('WB-INDEX-0114')}}
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <!-- 批量取消授权按钮 -->
              <el-button type="danger" plain :disabled="multiple" @click="cancelAuthUserAll">
                {{ getLangLabel('WB-INDEX-0115') }}
              </el-button>
            </el-col>
          </el-row>
        </template>
        
        <!-- 分享用户表格 -->
        <el-table ref="shareTableRef" v-loading="loading" :height="440" :data="shareUserList" row-key="id"
            @selection-change="handleSelectionChange" :default-sort="defaultSort" @sort-change="handleSortChange">
          <!-- 选择列 -->
          <el-table-column type="selection" :reserve-selection="true" width="55" :selectable="rowSelectable" />
          
          <!-- 用户名列 -->
          <el-table-column :label="`${getLangLabel('WB-INDEX-0110')}`" prop="userName" min-width="100" show-overflow-tooltip />
          
          <!-- 昵称列 -->
          <el-table-column :label="`${getLangLabel('WB-INDEX-0099')}`" prop="nickName" min-width="140" show-overflow-tooltip />
          
          <!-- 部门列 -->
          <el-table-column :label="`${getLangLabel('WB-INDEX-0100')}`" prop="deptName" min-width="150"  show-overflow-tooltip />
          
          <!-- 添加时间列 -->
          <el-table-column :label="`${getLangLabel('WB-INDEX-0116')}`" prop="addTime" min-width="140" sortable="custom" :sort-orders="['ascending', 'descending', null]" />
          
          <!-- 编辑权限列 -->
          <el-table-column prop="editable" width="200" class-name="small-padding fixed-width">
            <template #header>
              <span style="margin-right:3px;">{{ getLangLabel('DATA-MARKET-0066') }}</span>
            </template>
            <template #default="scope">
              <!-- 编辑权限开关 -->
              <el-switch v-model="scope.row.editable"  active-value="1" inactive-value="0" @change="editableChangeHandler(scope.row)" :disabled="scope.row.isManager=='1'" />
            </template>
          </el-table-column>
          
          <!-- 操作列 -->
          <el-table-column :label="`${getLangLabel('WB-INDEX-0117')}`" fixed="right" width="130" class-name="small-padding fixed-width">
            <template #default="scope">
              <!-- 取消授权按钮 -->
              <el-button link type="danger" @click="cancelAuthUser(scope.row)" :disabled="scope.row.isManager=='1'">{{ getLangLabel('WB-INDEX-0118') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页组件 -->
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
      </el-card>
      
      <!-- 选择用户对话框组件 -->
      <select-user ref="selectRef" @ok="handleQuery" />
    </div>
  </div>
</template>

<script setup name="ShareReport" lang="ts">
// ==================== 导入依赖和工具函数 ====================
// API接口导入
import {selectReportShareUserList, cancelReportShare, updateEditable,updateReportManager} from "@/api/system/home"; // 报表分享相关API
import { DeptVO } from "@/api/system/dept/types"; // 部门数据类型
import { ComponentInternalInstance } from 'vue'; // Vue组件内部实例类型
import { ElForm, ElTable } from 'element-plus'; // Element Plus组件类型
import { deptTreeSelect } from "@/api/system/user"; // 部门树选择API
import SelectUser from "./templates/selectUser.vue"; // 选择用户组件
import useLanguage from "@/configs/language"; // 语言配置Hook
import useUserStore from "@/store/modules/user"; // 用户状态管理store

// ==================== 语言和用户配置 ====================
const { getLangLabel } = useLanguage(); // 获取语言标签函数
const userStore = useUserStore() // 用户store实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // 组件实例代理
const route = useRoute(); // 路由实例

// ==================== 响应式数据定义 ====================
const shareUserList = ref<any>([]); // 分享用户列表数据
const loading = ref(true); // 表格加载状态
const showSearch = ref(true); // 是否显示搜索区域
const deptOptions = ref<DeptVO[]>([]); // 部门选项数据
const total = ref(0); // 总记录数
const defaultSort = ref<any>({ prop: "addTime", order: null }); // 默认排序
const shareTableRef = ref(ElTable); // 表格组件引用
const queryFormRef = ref(ElForm); // 查询表单引用
const selectRef = ref(SelectUser); // 选择用户组件引用
const multiple = ref(true); // 是否多选
const userIds = ref<Array<string | number>>([]); // 选中的用户ID数组
let reportManager:any = null; // 报告管理者用户名

// ==================== 查询参数和校验规则 ====================
const data = reactive<any>({
    queryParams: {
        pageNum: 1, // 当前页码
        pageSize: 10, // 每页显示数量
        userName: '', // 用户名搜索条件
        nickName: '', // 昵称搜索条件
        deptId: '', // 部门ID搜索条件
        timeOrder: '', // 时间排序方式
        reportLangConfigId: route.query.reportLangConfigId // 报表语言配置ID
    },
    rules: {} // 表单校验规则
});

const { queryParams } = toRefs(data); // 将查询参数转换为响应式

// ==================== 行选择控制方法 ====================
/**
 * 行选择控制 - 判断当前行是否可选
 * @param row 当前行数据
 * @param index 行索引
 * @returns 是否可选
 */
const rowSelectable = (row:any,index:number)=>{
  return row.isManager=="0"; // 管理者不可取消选择
}

/**
 * 设置管理者
 * @param row 选中的行数据
 */
const setManager = (row:any)=>{
  if(row.isManager=="1"){
    return; // 已经是管理者，直接返回
  }

  // 确认对话框
  ElMessageBox.confirm(
    getLangLabel('DATA-MARKET-0070'),  // 确认消息
    getLangLabel('RP0001-131'),      // 确认标题
    {
      confirmButtonText: `${getLangLabel('RP0001-YS-52')}`, // 确认按钮文本
      cancelButtonText: `${getLangLabel('RP0001-36')}`, // 取消按钮文本
      type: 'warning',
      customClass: 'custom-message-box'
    }
  ).then(async () => {
    // 清除其他用户的管理者身份
    shareUserList.value.forEach((item:any) => item.isManager = '0');
    // 设置当前用户为管理者
    row.isManager = '1';
    // 调用API更新管理者
    await updateReportManager({
      reportId: route.query.reportLangConfigId,
      userId: row.userId
    });
  }).catch(() => {
    row.isManager = '0'; // 取消操作时重置状态
  });
}

/**
 * 编辑权限变更处理
 * @param row 变更的行数据
 */
const editableChangeHandler = async (row:any)=>{
  // 调用API更新编辑权限
  updateEditable({
    id:row.id,
    editable:row.editable
  });
}

/**
 * 判断管理者选项是否可见
 * @param row 行数据
 * @returns 是否显示管理者选项
 */
const isManagerVisible = (row:any)=>{
  // 当前用户有编辑权限，并且当前登录用户为报告管理者
  return row.editable=='1'&&userStore.user.userName==reportManager;
}

// ==================== 数据查询方法 ====================
/**
 * 查询分享用户列表数据
 */
const getList = async () => {
    loading.value = true; // 设置加载状态
    const res = await selectReportShareUserList(queryParams.value); // 调用API获取数据
    shareUserList.value = res.rows; // 设置表格数据
    total.value = res.total; // 设置总记录数
    loading.value = false; // 清除加载状态
    
    // 如果还没有确定管理者，则查找第一个管理者
    if(reportManager==null){
      let managers = shareUserList.value.filter((item:any)=>item.isManager=='1')
      if(managers.length>0){
        reportManager = managers[0].userName;
      }
    }
}

/**
 * 搜索按钮操作 - 执行查询
 */
const handleQuery = () => {
    shareTableRef.value?.clearSelection(); // 清除表格选择
    queryParams.value.pageNum = 1; // 重置到第一页
    getList(); // 重新查询数据
}

/**
 * 重置按钮操作 - 重置查询条件
 */
const resetQuery = () => {
    queryFormRef.value.resetFields(); // 重置表单字段
    queryParams.value.pageNum = 1; // 重置到第一页
    shareTableRef.value.sort(defaultSort.value.prop, defaultSort.value.order); // 恢复默认排序
}

// ==================== 表格选择处理方法 ====================
/**
 * 多选框选中数据处理
 * @param selection 选中的数据数组
 */
const handleSelectionChange = (selection: any[]) =>{
    userIds.value = selection.map(item => item.id); // 提取选中行的ID
    multiple.value = !selection.length; // 更新多选状态
}

// ==================== 授权管理方法 ====================
/**
 * 取消授权按钮操作
 * @param row 要取消授权的行数据
 */
const cancelAuthUser = async (row: any) => {
    // 根据用户权限生成不同的确认消息
    const message = row.editable === '1'
      ? `${getLangLabel('DATA-MARKET-0071')}${row.nickName}${getLangLabel('DATA-MARKET-0072')}?` // 有编辑权限的消息
      : `${getLangLabel('DATA-MARKET-0073')}${row.nickName}${getLangLabel('DATA-MARKET-0072')}?`; // 无编辑权限的消息
    
    // 显示确认对话框
    await ElMessageBox.confirm(message, getLangLabel('WB-INDEX-0117'), {
      confirmButtonText: `${getLangLabel('RP0001-YS-52')}`,
      cancelButtonText: `${getLangLabel('RP0001-36')}`,
      type: 'warning'
    });
    
    // 调用API取消授权
    await cancelReportShare({ ids: [row.id] });
    
    // 重新查询数据
    getList();
    proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0121')}`); // 显示成功提示
}

/**
 * 批量取消授权按钮操作
 */
const cancelAuthUserAll = async () => {
    const uIds = userIds.value; // 获取选中的用户ID数组
    // 检查是否包含有编辑权限的用户
    let hasEditable = shareTableRef.value.getSelectionRows().filter((row:any)=>row.editable=='1');
    
    // 根据是否有编辑权限生成不同的确认消息
    const message = hasEditable.length>0
      ? getLangLabel('DATA-MARKET-0074') : getLangLabel('DATA-MARKET-0075');

    // 显示确认对话框
    await ElMessageBox.confirm(message, getLangLabel('WB-INDEX-0117'), {
      confirmButtonText: `${getLangLabel('RP0001-YS-52')}`,
      cancelButtonText: `${getLangLabel('RP0001-36')}`,
      type: 'warning'
    });

    // 调用API批量取消授权
    await cancelReportShare({ ids: uIds });
    
    // 重新查询数据
    getList();
    proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-0121')); // 显示成功提示
}

/**
 * 排序触发事件处理
 * @param column 排序列信息
 */
const handleSortChange = (column: any) => {
    let value = null
    if(column.order === 'ascending') {
      value = 0 // 升序
    } else if(column.order === 'descending') {
      value = 1 // 降序
    }
    queryParams.value.timeOrder = value; // 设置排序值
    getList(); // 重新查询数据
}

// ==================== 部门数据方法 ====================
/**
 * 查询部门下拉树结构
 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect(); // 调用API获取部门树数据
  deptOptions.value = res.data; // 设置部门选项
};

// ==================== 对话框控制方法 ====================
/**
 * 打开授权用户表弹窗
 */
const openSelectUser = () => {
  selectRef.value.show(queryParams.value.reportLangConfigId,'report'); // 显示选择用户对话框
}

// ==================== 生命周期钩子 ====================
onMounted(() => {
  getTreeSelect() // 初始化部门数据
  getList(); // 初始化用户列表数据
})
</script>

<style lang="scss" scoped>
// ==================== 标题卡片样式 ====================
:deep(.title-card){
  &.operlog-title-card{
    h5{
      line-height: 56px;
      font-size: 24px;
      color: #171A1D;
      font-weight: 600;
    }
  }
}

// ==================== 右侧操作组样式 ====================
.right-con-group{
  display: flex;
  align-items: center;
  justify-content: end;
  width: 100%;
  .top-right-btn{
    margin-left: 10px;
  }
}

// ==================== 用户表格样式 ====================
.user-table .form-btns{
  position: relative;
  right: 0;
  top: 0;
}
</style>