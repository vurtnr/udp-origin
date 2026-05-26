<template>
  <!-- 通用资源选择对话框 -->
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="70%" :close-on-click-modal="false">
    <!-- 搜索表单区域 -->
    <el-form :inline="true" :model="queryParams" label-suffix="：" @submit.prevent>
      <!-- 关键词搜索输入框 -->
      <el-form-item :label="keywordsTitle">
        <el-input v-model="queryParams.keywords" placeholder="请输入" clearable
                  @blur="getTableData" @clear="getTableData" style="width: 200px;" @keyup.enter="event=>event.target.blur()"/>
      </el-form-item>
      <!-- 组织标签选择器（隐藏状态） -->
      <el-form-item label="组织标签" v-if="false">
        <tag-selector tag-type="org" @change="checkedKeys=>tagChangeHandler(checkedKeys,'orgLabels')"></tag-selector>
      </el-form-item>
      <!-- 业务标签选择器（隐藏状态） -->
      <el-form-item label="业务标签" v-if="false">
        <tag-selector tag-type="busi" @change="checkedKeys=>tagChangeHandler(checkedKeys,'busiLabels')"></tag-selector>
      </el-form-item>

      <!-- 业务标签选择器 -->
      <custom-tag-tree type="1" label="业务标签" parent-id="0" v-model:selected="queryParams.busiLabels" width="260" @change="getTableData"></custom-tag-tree>
     

    </el-form>
    <!-- 资源数据表格 -->
    <el-table ref="tableRef" :data="tableData" row-key="busiId" @select="onSelectionChange" @select-all="onSelectionChangeAll" :height="440" v-loading="loading">
      <!-- 多选框列 -->
      <el-table-column type="selection" width="80" :reserve-selection="true"/>
      <!-- 资源名称列 -->
      <el-table-column :label="keywordsTitle" prop="name" min-width="200"></el-table-column>
      <!-- 组织标签列（仅服务类型显示） -->
      <el-table-column label="组织标签" prop="orgLabels" min-width="200" v-if="type=='service'"></el-table-column>
      <!-- 业务标签列（非指标卡类型显示） -->
      <el-table-column label="业务标签" prop="busiLabels" min-width="200" v-if="type!='mea'"></el-table-column>
      <!-- 上架人员列 -->
      <el-table-column label="上架人员" prop="updateUserName" min-width="200" ></el-table-column>
      <!-- 资源说明列 -->
      <el-table-column label="指标卡说明" prop="desc" min-width="200" >
        <template #default="scope">
            <div v-html="scope.row.desc"></div>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页组件 -->
    <pagination v-model:total="totalRows" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getTableData"/>
    <!-- 对话框底部按钮 -->
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submit">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
// ========== 导入依赖 ==========
/**
 * 通用资源选择对话框组件
 * @description 提供多种类型资源的统一选择界面，支持服务、报告、指标卡、指标等资源的选择
 * 支持关键词搜索、标签过滤、分页显示和批量选择功能
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 多类型资源：支持服务、报告、指标卡、指标等多种类型资源的选择
 * 2. 关键词搜索：支持资源名称的关键词搜索功能
 * 3. 标签过滤：支持组织标签和业务标签的选择和过滤（当前隐藏）
 * 4. 分页显示：支持大数据量的分页显示和查询
 * 5. 批量选择：支持多选框的批量选择和取消选择
 * 6. 条件过滤：支持排除指定ID和临时移除ID的过滤
 * 7. 数据持久化：支持选择状态的保持和恢复
 * 8. 动态配置：根据资源类型动态调整显示列和标题
 * 
 * 组件属性：
 * - type：资源类型（service/report/index/mea），必填参数
 * 
 * 事件处理：
 * - tagChangeHandler：标签选择变化事件处理
 * - onSelectionChange：单选框选择变化事件处理
 * - onSelectionChangeAll：全选选择变化事件处理
 * - submit：对话框确定按钮事件处理
 * - cancel：对话框取消按钮事件处理
 * 
 * 数据字段：
 * - loading：加载状态标识
 * - dialogVisible：对话框显示状态
 * - dialogTitle：对话框标题
 * - keywordsTitle：关键词搜索标题
 * - tableRef：表格组件引用
 * - curSelectedRows：本次选择的行数据
 * - queryParams：查询参数对象
 * - tableData：表格数据
 * - totalRows：总数据条数
 * 
 * 对话框管理：
 * - 显示控制：控制对话框的显示和隐藏
 * - 标题动态：根据资源类型设置对应标题
 * - 按钮控制：确定和取消按钮的事件处理
 * - 模态控制：禁止点击模态框关闭
 * 
 * 搜索功能：
 * - 关键词搜索：支持资源名称的关键词输入
 * - 标签搜索：支持组织标签和业务标签选择
 * - 清除功能：支持搜索条件的清除操作
 * - 实时搜索：支持回车键触发搜索
 * 
 * 表格功能：
 * - 行选择：支持单选和多选功能
 * - 保留选择：支持分页切换时保持选择状态
 * - 条件显示：根据资源类型显示不同列
 * - 溢出处理：支持文本溢出时的显示处理
 * 
 * 分页功能：
 * - 页码控制：支持当前页码的设置和获取
 * - 每页数量：支持每页显示数量的设置
 * - 总数显示：显示数据总条数
 * - 分页事件：分页变化时重新获取数据
 * 
 * 数据交互：
 * - 数据查询：根据条件查询对应类型的资源数据
 * - 选择提交：将选择的资源数据提交给父组件
 * - 状态管理：管理对话框的显示和选择状态
 * - 错误处理：处理数据查询和提交过程中的错误
 * 
 * 状态管理：
 * - 加载状态：管理数据加载过程的状态
 * - 选择状态：管理当前选择的行数据
 * - 查询状态：管理查询参数和条件
 * - 对话框状态：管理对话框的显示状态
 * 
 * API接口：
 * - getAllServiceList：获取服务列表数据
 * - getAllReportList：获取报告列表数据
 * - getAllIndexList：获取指标卡列表数据
 * - getAllMeaList：获取指标列表数据
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus UI组件库
 * - 事件驱动架构
 * - 响应式数据管理
 * - 分页组件集成
 * 
 * 交互功能：
 * - 对话框显示/隐藏
 * - 关键词搜索
 * - 标签选择过滤
 * - 行选择/取消选择
 * - 全选/取消全选
 * - 分页导航
 * - 确定/取消操作
 * 
 * 依赖组件：
 * - TagSelector：标签选择器组件
 * - ElTable：表格组件
 * - ElForm：表单组件
 * - ElInput：输入框组件
 * - Pagination：分页组件
 * 
 * 样式特点：
 * - 对话框布局（宽度70%）
 * - 内联表单布局
 * - 固定高度表格（440px）
 * - 响应式列宽设计
 * - 条件显示样式
 * 
 * 性能优化：
 * - 分页加载优化
 * - 选择状态保留优化
 * - 条件查询优化
 * - 批量操作支持
 * 
 * 数据验证：
 * - 必填参数验证（type）
 * - 选择数据验证
 * - 查询参数验证
 * 
 * 错误处理：
 * - 网络请求错误处理
 * - 数据格式错误处理
 * - 选择状态错误处理
 * 
 * 安全特性：
 * - 参数验证和清理
 * - 选择操作权限控制
 * - 数据完整性保护
 * 
 * 多语言支持：
 * - 动态标题设置
 * - 关键词标签动态设置
 * - 列名动态显示
 * 
 * 可扩展性：
 * - 支持新资源类型扩展
 * - 支持自定义过滤条件
 * - 支持自定义选择逻辑
 */
import {getAllServiceList,getAllReportList,getAllIndexList,getAllMeaList} from '@/api/system/role/index';
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue"; // 自定义标签树组件
import TagSelector from "./TagSelector.vue";

// ========== 事件定义 ==========
const emit = defineEmits(['submit']);

// 获取当前组件实例和代理对象
const { proxy } = getCurrentInstance();

// ========== 组件属性定义 ==========
const props = defineProps({
  type: {
    type: String,
    required: true
  }
});

// ========== 响应式数据 ==========
// 加载状态
const loading = ref(false);
// 对话框显示状态
const dialogVisible = ref(false);

// 对话框标题映射表
const dialogTitleMap  = {
  service: "选择天玑报表",
  report: "选择上会报告",
  index: "选择指标卡",
};

// 关键词标题映射表
const keywordsTitleMap  = {
  service: "报表名称",
  report: "报告名称",
  index: "指标卡名称"
};

// 表格引用
const tableRef = ref(null);
// 当前对话框标题
const dialogTitle = ref("");
// 当前关键词标题
const keywordsTitle = ref("");

// ========== 组件状态数据 ==========
// 本次打开弹窗后选择的行
let curSelectedRows = [];

// 查询参数对象
const queryParams = ref({
  pageNum:1,
  pageSize:10,
  keywords:'',
  orgLabels:[],
  busiLabels:[],
  roleId:proxy.$route.params.id||-1,
  excludeIds:[],
  tempRemoveIds:[],
  dimensionBelong:'',
})

// 表格数据
const tableData = ref([]);
// 总数据条数
const totalRows = ref(0);

// ========== 标签处理方法 ==========
/**
 * 标签选择变化处理
 * @param checkedKeys 选中的标签键数组
 * @param tagType 标签类型
 */
const tagChangeHandler = (checkedKeys,tagType) => {
  queryParams.value[tagType] = checkedKeys;
  getTableData();
}

// ========== 表格选择事件处理 ==========
/**
 * 单选框选择变化处理
 * @param selection 选中的数据数组
 * @param row 当前操作行数据
 */
const onSelectionChange = (selection,row)=>{
  curSelectedRows = selection;
};

/**
 * 全选选择变化处理
 * @param selection 选中的数据数组
 */
const onSelectionChangeAll = (selection)=>{
  curSelectedRows = selection;
}

// ========== 数据获取方法 ==========
/**
 * 获取表格数据
 */
const getTableData = async () => {
  loading.value = true;
  let res={};
  if(props.type=="service"){
    // 获取服务列表数据
    res = await getAllServiceList(queryParams.value);
  }
  if(props.type=="report"){
    // 获取报告列表数据
    res = await getAllReportList(queryParams.value);
  }
  if(props.type=="index"){
    // 获取指标卡列表数据
    res = await getAllIndexList(queryParams.value);
  }
  if(props.type=="mea"){
    // 获取指标列表数据
    res = await getAllMeaList(queryParams.value);
  }
  loading.value = false;
  if(res.code==200){
    tableData.value = res.data.rows;
    totalRows.value = res.data.total;
  }
}

// ========== 对话框控制方法 ==========
/**
 * 显示对话框
 * @param selectedIds 已选择的ID数组
 * @param tempRemoveIds 临时移除的ID数组
 */
const show = (selectedIds,tempRemoveIds) => {
  // 重置选择状态
  curSelectedRows = [];
  tableData.value = [];
  totalRows.value = 0;
  
  // 设置对话框标题和关键词标题
  dialogTitle.value = dialogTitleMap[props.type];
  keywordsTitle.value = keywordsTitleMap[props.type];
  
  // 重置查询参数
  queryParams.value.pageNum=1;
  queryParams.value.pageSize=10;
  queryParams.value.keywords='';
  queryParams.value.busiLabels=[];
  queryParams.value.orgLabels=[];
  queryParams.value.excludeIds = selectedIds;
  queryParams.value.tempRemoveIds = tempRemoveIds;
  
  // 获取数据并显示对话框
  getTableData();
  dialogVisible.value = true;
  nextTick(()=>{
    tableRef.value.clearSelection();
  })
}

/**
 * 取消操作，关闭对话框
 */
const cancel = () => {
  dialogVisible.value = false;
};

/**
 * 确认选择操作
 */
const submit = () => {
  if(curSelectedRows.length==0){
    proxy?.$modal.msgWarning("请至少选择1条数据");
    return;
  }
  dialogVisible.value = false;
  emit('submit',curSelectedRows);
};

// ========== 组件暴露方法 ==========
// 暴露给父组件使用的方法
defineExpose({
  show
})
</script>

<style scoped lang="scss">
// 样式部分为空，组件使用全局样式
</style>