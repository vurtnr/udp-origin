<template>
  <!-- 工作交接监控页面主标题组件 -->
  <TitleCard use-title="工作移交日志" title-desc="用户工作移交日志记录" />
  
  <!-- 工作交接监控页面主容器 -->
  <div class="user-table merge-panel">
    <!-- 搜索区域 - 使用过渡动画控制显示/隐藏 -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="search" v-show="showSearch">
        <!-- 工作交接查询表单：使用内联布局 -->
        <el-form :model="queryParams" ref="queryFormRef" :inline="true">
          <!-- 用户类型查询条件：支持字典选择 -->
          <el-form-item label="" prop="userType">
            <el-select v-model="queryParams.userType" placeholder="请选择" clearable style="width: 160px">
              <el-option v-for="dict in sys_user_type" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
          
          <!-- 工号查询条件 -->
          <el-form-item label="工号" prop="userNum">
            <el-input v-model="queryParams.userNum" placeholder="请输入" clearable style="width: 160px;" @keyup.enter="handleQuery" />
          </el-form-item>
          
          <!-- 姓名查询条件 -->
          <el-form-item label="姓名" prop="userName">
            <el-input v-model="queryParams.userName" placeholder="请输入" clearable style="width: 160px;" @keyup.enter="handleQuery" />
          </el-form-item>
          
          <!-- 组织机构查询条件：使用树形下拉选择器 -->
          <el-form-item label="组织机构" prop="deptId">
            <el-tree-select
              v-model="queryParams.deptId"
              :data="deptOptions"
              popper-class="dept-options"
              :props="{ value: 'id', label: 'label', children: 'children' }"
              value-key="id"
              placeholder="请选择"
              check-strictly
              filterable
              style="width: 160px"
            />
          </el-form-item>
          
          <!-- 状态查询条件：支持字典选择 -->
          <el-form-item label="状态" prop="approveStatus">
            <el-select v-model="queryParams.approveStatus" placeholder="请选择" clearable style="width: 160px">
              <el-option v-for="dict in sys_wh_type" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
          
          <!-- 移交时间查询条件：日期选择器 -->
          <el-form-item label="移交时间" prop="handOverTime">
            <el-date-picker v-model="queryParams.handOverTime" value-format="YYYY-MM-DD" type="date" :disabled-date="disableDateFn"></el-date-picker>
          </el-form-item>
          
          <!-- 表单操作按钮组 -->
          <el-form-item class="form-btns">
            <!-- 重置按钮：清空表单和查询条件 -->
            <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
            <!-- 查询按钮：执行搜索操作 -->
            <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>
    
    <!-- 工作交接数据卡片容器 -->
    <el-card shadow="never">
      <!-- 卡片头部：导出按钮和工具栏 -->
      <template #header>
        <el-row>
          <!-- 导出按钮：支持数据导出功能 -->
          <el-col :span="1.5">
            <el-button @click="handleExport" v-hasPermi="['system:handOverLog:export']" type="primary" plain>
              <svg-icon icon-class="download-line" style="font-size: 16px;margin-right: 4px;" /> 导出
            </el-button>
          </el-col>
          <!-- 右侧工具栏：控制搜索区域显示/隐藏 -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :search="false"></right-toolbar>
        </el-row>
      </template>
      
      <!-- 工作交接数据表格：支持排序和分页 -->
      <el-table ref="WorkHandoverTableRef" v-loading="loading" :data="WorkHandoverList" :default-sort="defaultSort" @sort-change="handleSortChange">
        <!-- 日志编号列 -->
        <el-table-column label="日志编号" prop="id" min-width="80" show-overflow-tooltip />
        
        <!-- 类型列：显示发布/申请类型 -->
        <el-table-column label="类型" prop="handoverType" min-width="60">
          <template #default="scope">
            <span>{{ scope.row.handoverType == '1' ? '发布' : '申请' }}</span>
          </template>
        </el-table-column>
        
        <!-- 交接人信息分组列：包含工号、姓名和部门信息 -->
        <el-table-column label="交接人" header-align="center">
          <!-- 工号子列 -->
          <el-table-column prop="userId" label="工号" header-align="center" min-width="70" />
          <!-- 姓名子列 -->
          <el-table-column prop="userName" label="姓名" header-align="center" min-width="70" />
          <!-- 所属组织机构子列：支持长文本截断显示 -->
          <el-table-column prop="deptName" label="所属组织机构" header-align="center" min-width="100">
            <template #default="scope">
              <!-- 长文本提示框：超过4个字符时显示tooltip -->
              <el-tooltip effect="dark" :content="scope.row.deptName" placement="top" v-if="scope.row.deptName.length > 4">
                <span>{{ getDeptName(scope.row.deptName) }}</span>
              </el-tooltip>
              <!-- 正常显示：不超过4个字符 -->
              <span v-else>{{ scope.row.deptName }}</span>
            </template>
          </el-table-column>
        </el-table-column>
        
        <!-- 接收人信息分组列：包含工号、姓名和部门信息 -->
        <el-table-column label="接收人" header-align="center">
          <!-- 工号子列 -->
          <el-table-column prop="targetUserId" label="工号" header-align="center" min-width="70" />
          <!-- 姓名子列 -->
          <el-table-column prop="targetUserName" label="姓名" header-align="center" min-width="70" />
          <!-- 所属组织机构子列：支持长文本截断显示 -->
          <el-table-column prop="targetDeptName" label="所属组织机构" header-align="center" min-width="100">
            <template #default="scope">
              <!-- 长文本提示框：超过4个字符时显示tooltip -->
              <el-tooltip effect="dark" :content="scope.row.targetDeptName" placement="top" v-if="scope.row.targetDeptName.length>4">
                <span>{{ getDeptName(scope.row.targetDeptName) }}</span>
              </el-tooltip>
              <!-- 正常显示：不超过4个字符 -->
              <span v-else>{{ scope.row.targetDeptName }}</span>
            </template>
          </el-table-column>
        </el-table-column>
        
        <!-- 移交时间列：支持自定义排序 -->
        <el-table-column prop="createTime" label="移交时间" min-width="140" sortable="custom" :sort-orders="['ascending', 'descending', null]" />
        
        <!-- 状态列：显示移交状态信息 -->
        <el-table-column prop="approveStatus" label="状态" min-width="70">
          <template #default="scope">
            <span>{{  getStatusLabel(scope.row.approveStatus) }}</span>
          </template>
        </el-table-column>
        
        <!-- 操作列：提供查看详情功能 -->
        <el-table-column label="操作" fix="right" width="70">
          <template #default="scope">
            <!-- 详情按钮：查看工作交接详细信息 -->
            <el-button link type="primary" @click="handleView(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页组件 -->
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    
    <!-- 工作交接详细对话框：展示完整交接信息 -->
    <el-dialog title="工作移交日志详情" class="sys-dialog oper" v-model="dialog.visible" width="880px" append-to-body>
      <!-- 详细信息表单 -->
      <el-form :model="form">
        <!-- 移交人信息区域 -->
        <h4 class="dia-body-title">移交人</h4>
        <el-form-item label="工号：">{{ form.userId }}</el-form-item>
        <el-form-item label="姓名：">{{ form.userName }}</el-form-item>
        <el-form-item label="所在部门：">{{ form.deptName }}</el-form-item>
        
        <!-- 接收人信息区域 -->
        <h4 class="dia-body-title">接收人</h4>
        <el-form-item label="工号：">{{ form.targetUserId }}</el-form-item>
        <el-form-item label="姓名：">{{ form.targetUserName }}</el-form-item>
        <el-form-item label="所在部门：">{{ form.targetDeptName }}</el-form-item>
        
        <!-- 移交内容信息区域：显示API服务和数据集服务信息 -->
        <h4 class="dia-body-title">移交内容</h4>
        <el-form-item label="" class="full-width">
          <!-- 发布类型API服务信息 -->
          <p v-if="form.handoverType == '1' && form.apiServerNums > 0">
            <span>发布的API服务：{{ form.apiServerNums }} 个</span>
            <span>【明细：</span>
            <span v-for="(item, index) in form.apiServerList" :key="index"> {{ item.name + '(' + item.id + ')' }} </span>
            <span>】</span>
          </p>
          
          <!-- 发布类型数据集服务信息 -->
          <p v-if="form.handoverType == '1' && form.dataSetServerNums > 0">
            <span>发布的数据集服务：{{ form.dataSetServerNums }} 个</span>
            <span>【明细：</span>
            <span v-for="(item, index) in form.dataSetServerList" :key="index"> {{ item.name + '(' + item.id + ')' }} </span>
            <span>】</span>
          </p>
          
          <!-- 申请类型API服务信息 -->
          <p v-if="form.handoverType == '2' && form.apiServerNums > 0">
            <span>申请的API服务：{{ form.apiServerNums }} 个</span>
            <span>【明细：</span>
            <span v-for="(item, index) in form.apiServerList" :key="index"> {{ item.name + '(' + item.id + ')' }} </span>
            <span>】</span>
          </p>
          
          <!-- 申请类型数据集服务信息 -->
          <p v-if="form.handoverType == '2' && form.dataSetServerNums > 0">
            <span>申请的数据集服务：{{ form.dataSetServerNums }} 个</span>
            <span>【明细：</span>
            <span v-for="(item, index) in form.dataSetServerList" :key="index"> {{ item.name + '(' + item.id + ')' }} </span>
            <span>】</span>
          </p>
        </el-form-item>
        
        <!-- 状态信息区域 -->
        <h4 class="dia-body-title">状态</h4>
        <el-form-item label="">{{ getStatusLabel(form.approveStatus) }}</el-form-item>
        
        <!-- 移交时间信息区域 -->
        <h4 class="dia-body-title">移交时间</h4>
        <el-form-item label="">{{ form.createTime }}</el-form-item>
      </el-form>
      
      <!-- 对话框底部操作区域 -->
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="WorkHandover" lang="ts">
/**
 * 工作交接监控页面脚本部分
 * 使用 Vue 3 Composition API 和 TypeScript
 * 主要功能：监控和管理用户工作交接日志记录，提供查询、导出和详情查看功能
 */

// 导入依赖模块和类型定义
import { list } from '@/api/monitor/workHandover'; // 获取工作交接列表的API接口
import { deptTreeSelect } from "@/api/system/user"; // 获取部门树形数据的API接口
import { ComponentInternalInstance } from 'vue'; // Vue组件内部实例类型
import { WorkHandoverForm, WorkHandoverQuery, WorkHandoverVO } from '@/api/monitor/workHandover/types'; // 工作交接相关类型定义
import { DeptVO } from "@/api/system/dept/types"; // 部门类型定义
import { ElForm, ElTable } from 'element-plus'; // Element Plus 类型定义

// 获取全局代理实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 状态字典定义：工作交接状态选项
const sys_wh_type = [
  { label: '全部', value: '' },
  { label: '进行中', value: '1' },
  { label: '已完成', value: '2' }
]

// 用户类型字典定义：用户角色选项
const sys_user_type = [
  { label: '交接人', value: '1' },
  { label: '接收人', value: '2' }
]

// 响应式数据定义
const WorkHandoverList = ref<WorkHandoverVO[]>([]); // 工作交接数据列表
const deptOptions = ref<DeptVO[]>([]); // 部门树形选项数据
const loading = ref(true); // 加载状态标识
const showSearch = ref(true); // 搜索区域显示状态
const total = ref(0); // 总记录数
const defaultSort = ref<any>({ prop: "createTime", order: null }); // any - 默认排序配置对象

// 组件引用
const WorkHandoverTableRef = ref(ElTable); // 数据表格引用
const queryFormRef = ref(ElForm); // 查询表单引用

// 对话框状态管理
const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

// 页面数据管理对象
const data = reactive<PageData<WorkHandoverForm, WorkHandoverQuery>>({
    // 表单数据：工作交接详细信息
    form: {
      id: '',                    // 日志编号
      handoverType: '',          // 交接类型：1=发布，2=申请
      userId: '',                // 交接人工号
      userName: '',              // 交接人姓名
      deptName: '',              // 交接人部门名称
      targetUserId: '',          // 接收人工号
      targetUserName: '',        // 接收人姓名
      targetDeptName: '',        // 接收人部门名称
      createTime: '',            // 移交时间
      approveStatus: '',         // 审批状态
      apiServerNums: 0,          // API服务数量
      apiServerList: [],         // API服务列表
      dataSetServerNums: 0,      // 数据集服务数量
      dataSetServerList: []      // 数据集服务列表
    },
    
    // 查询参数：工作交接查询条件
    queryParams: {
        pageNum: 1,        // 页码
        pageSize: 10,      // 每页显示数量
        userType: '1',     // 用户类型：默认交接人
        userNum: '',       // 工号
        userName: '',      // 姓名
        deptId: '',        // 部门ID
        approveStatus: '', // 状态
        handOverTime: '',  // 移交时间
        orderBy: ''        // 排序条件
    },
    
    // 表单验证规则
    rules: {}
});

// 提取响应式数据
const { queryParams, form } = toRefs(data);

// 操作类型接口定义
interface OperType {
  label: string,    // 显示标签
  value: string,    // 值
}

/**
 * 日期选择器禁用函数
 * 限制用户只能选择今天之前的日期
 * @param time - 被检查的日期时间对象
 * @returns boolean - true表示禁用该日期，false表示可选
 */
const disableDateFn = (time:any) => { // any - 日期时间对象
  return time.getTime() > new Date().getTime();
}

/**
 * 获取状态名称显示标签
 * 根据状态码从状态字典中查找对应的显示标签
 * @param statusCode - 状态码
 * @returns string - 状态显示标签
 */
const getStatusLabel = (statusCode:any) => { // any - 状态码
  const current = sys_wh_type.find( (type:OperType) => type.value == statusCode);
  return current?.label
}

/**
 * 获取部门名称截断显示
 * 对长部门名称进行截断处理，使用省略号
 * @param name - 部门完整名称
 * @returns string - 截断后的部门名称
 */
const getDeptName = (name: string) => {
  let nameArr = name.split('/');
  if(nameArr[nameArr.length - 1].length>5) {
    return '...' + nameArr[nameArr.length - 1].slice(-5);
  }else {
    return '...' + nameArr[nameArr.length - 1];
  }
}

/**
 * 获取工作交接列表数据
 * 执行以下操作：
 * 1. 设置加载状态为true
 * 2. 调用API获取数据
 * 3. 更新表格数据和总记录数
 * 4. 设置加载状态为false
 */
const getList = async () => {
    loading.value = true;
    const res = await list(queryParams.value);
    WorkHandoverList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

/**
 * 搜索按钮操作
 * 重置页码为1并重新获取数据
 */
const handleQuery = () => {
    queryParams.value.pageNum = 1;
    getList();
}

/**
 * 重置按钮操作
 * 执行以下操作：
 * 1. 重置表单字段
 * 2. 重置页码为1
 * 3. 恢复默认排序
 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    queryParams.value.pageNum = 1;
    WorkHandoverTableRef.value.sort(defaultSort.value.prop, defaultSort.value.order);
}

/**
 * 表格排序变化事件处理
 * 根据用户选择的排序方式更新查询参数并重新获取数据
 * @param column - 排序列配置对象
 */
const handleSortChange = (column: any) => { // any - 排序列配置对象
    let value = null
    if(column.order === 'ascending') {
      value = '2'
    } else if(column.order === 'descending') {
      value = '1'
    }
    queryParams.value.orderBy = value;
    getList();
}

/**
 * 详细按钮操作
 * 查看工作交接的详细信息
 * @param row - 工作交接记录对象
 */
const handleView = async(row: WorkHandoverForm) => {
    form.value = row;
    dialog.visible = true;
}

/**
 * 导出按钮操作
 * 导出当前查询条件下的工作交接数据为Excel文件
 */
const handleExport = () => {
    proxy?.download("system/handOverLog/export", {
        ...queryParams.value,
    }, `工作移交日志_${new Date().getTime()}.xlsx`);
}

/**
 * 查询部门下拉树结构
 * 异步获取部门树形数据用于组织机构选择器
 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect();
  deptOptions.value = res.data;
};

/**
 * 组件挂载后执行的生命周期钩子
 * 自动调用getTreeSelect获取部门数据，并调用getList获取初始工作交接数据
 */
onMounted(() => {
    getTreeSelect() // 初始化部门数据
    getList();      // 初始化工作交接数据
})
</script>

<style lang="scss" scoped>
/* 样式部分 - 使用SCSS预处理器和scoped作用域样式 */

/* 
  对话框表单样式
  sys-dialog.oper：工作交接对话框专用样式
  设置表单项的padding、margin和标签高度
*/
.sys-dialog.oper .el-form-item {
  padding: 8px 6px;
  margin-bottom: 10px;
  &__label {
    height: 26px;
  }
}

/* 
  对话框内容标题样式
  dia-body-title：对话框内部分组标题样式
  设置标题的背景色、字体大小、颜色等视觉效果
*/
.dia-body-title {
  margin: 0;
  padding: 8px 6px;
  background-color: #f5f7fa;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  &:first-of-type {
    margin-top: 6px;
  }
}

/* 
  工作交接页面样式说明
  
  样式特点：
  - 使用scoped作用域样式防止样式污染
  - SCSS预处理器支持变量、嵌套、混合等特性
  - Element Plus组件样式集成
  - 对话框内部分组标题样式定制
  - 响应式布局和表单布局控制
  
  布局结构：
  1. 页面主容器：包含搜索区域和主内容区域
  2. 搜索区域：内联表单布局，支持多种查询条件
  3. 数据面板：表格展示工作交接信息和分页组件
  4. 详情对话框：模态窗口展示完整工作交接信息
  5. 分组标题：对话框内部分组显示不同类型信息
*/
</style>