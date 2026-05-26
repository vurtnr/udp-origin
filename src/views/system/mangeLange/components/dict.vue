<template>
  <!-- 搜索表单区域 / Search Form Area -->
  <div class="search right-con-group" v-show="showSearch">
    <!-- 搜索表单 / Search Form -->
    <el-form :model="queryParams" ref="queryFormRef" :inline="true">
      <!-- 字典名称搜索项 / Dictionary Name Search Item -->
      <el-form-item label="字典名称" prop="dictName">
        <el-input v-model="queryParams.dictName" placeholder="请输入字典名称" clearable style="width: 160px" @keyup.enter="handleQuery" />
      </el-form-item>
      
      <!-- 字典类型搜索项 / Dictionary Type Search Item -->
      <el-form-item label="字典类型" prop="dictType">
        <el-input v-model="queryParams.dictType" placeholder="请输入字典类型" clearable style="width: 120px" @keyup.enter="handleQuery" />
      </el-form-item>
      
      <!-- 状态搜索项 / Status Search Item -->
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="字典状态" clearable style="width: 100px">
          <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      
      <!-- 创建时间搜索项 / Create Time Search Item -->
      <el-form-item label="创建时间" style="width: 308px">
        <el-date-picker
          v-model="dateRange"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
        ></el-date-picker>
      </el-form-item>
    </el-form>
    
    <!-- 搜索操作按钮组 / Search Operation Button Group -->
    <div class="search-btns">
      <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
      <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
    </div>
  </div>
  
  <!-- 数据表格卡片 / Data Table Card -->
  <el-card shadow="never">
    <!-- 卡片头部操作区 / Card Header Operation Area -->
    <template #header>
      <el-row :gutter="10" class="mb8">
        <!-- 新增按钮 / Add Button -->
        <el-col :span="1.5">
          <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:dict:add']">新增</el-button>
        </el-col>
        
        <!-- 修改按钮 / Edit Button -->
        <el-col :span="1.5">
          <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['system:dict:edit']">修改</el-button>
        </el-col>
        
        <!-- 删除按钮 / Delete Button -->
        <el-col :span="1.5">
          <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['system:dict:remove']">
            删除
          </el-button>
        </el-col>
        
        <!-- 导出按钮（已隐藏）/ Export Button (Hidden) -->
        <el-col :span="1.5" v-if="false">
          <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['system:dict:export']">导出</el-button>
        </el-col>
        
        <!-- 刷新缓存按钮 / Refresh Cache Button -->
        <el-col :span="1.5">
          <el-button type="danger" plain icon="Refresh" @click="handleRefreshCache" v-hasPermi="['system:dict:remove']">刷新缓存</el-button>
        </el-col>
        
        <!-- 右侧工具栏 / Right Toolbar -->
        <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
      </el-row>
    </template>
    
    <!-- 数据表格 / Data Table -->
    <el-table v-loading="loading" :data="typeList" @selection-change="handleSelectionChange">
      <!-- 选择列 / Selection Column -->
      <el-table-column type="selection" width="55" align="center" />
      
      <!-- 字典编号列（已隐藏）/ Dictionary ID Column (Hidden) -->
      <el-table-column label="字典编号" align="center" prop="dictId" v-if="false" />
      
      <!-- 字典名称列 / Dictionary Name Column -->
      <el-table-column label="字典名称" align="center" prop="dictName" :show-overflow-tooltip="true" />
      
      <!-- 字典类型列 / Dictionary Type Column -->
      <el-table-column label="字典类型" align="center" :show-overflow-tooltip="true">
        <template #default="scope">
          <router-link :to="'/system/dict-data/index/' + scope.row.dictId" class="link-type">
            <span>{{ scope.row.dictType }}</span>
          </router-link>
        </template>
      </el-table-column>
      
      <!-- 状态列 / Status Column -->
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
        </template>
      </el-table-column>
      
      <!-- 备注列 / Remark Column -->
      <el-table-column label="备注" align="center" prop="remark" :show-overflow-tooltip="true" />
      
      <!-- 创建时间列 / Create Time Column -->
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      
      <!-- 操作列 / Operation Column -->
      <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
        <template #default="scope">
          <!-- 修改操作 / Edit Operation -->
          <el-tooltip content="修改" placement="top">
            <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:dict:edit']"></el-button>
          </el-tooltip>
          
          <!-- 删除操作 / Delete Operation -->
          <el-tooltip content="删除" placement="top">
            <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:dict:remove']"></el-button>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 分页组件 / Pagination Component -->
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </el-card>
  
  <!-- 添加或修改参数配置对话框 / Add or Modify Parameter Configuration Dialog -->
  <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
    <!-- 表单内容 / Form Content -->
    <el-form ref="dictFormRef" :model="form" :rules="rules" label-width="80px">
      <!-- 字典名称表单项 / Dictionary Name Form Item -->
      <el-form-item label="字典名称" prop="dictName">
        <el-input v-model="form.dictName" placeholder="请输入字典名称" />
      </el-form-item>
      
      <!-- 字典类型表单项 / Dictionary Type Form Item -->
      <el-form-item label="字典类型" prop="dictType">
        <el-input v-model="form.dictType" placeholder="请输入字典类型" />
      </el-form-item>
      
      <!-- 状态表单项 / Status Form Item -->
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.value">{{ dict.label }}</el-radio>
        </el-radio-group>
      </el-form-item>
      
      <!-- 备注表单项 / Remark Form Item -->
      <el-form-item label="备注" prop="remark">
        <el-input v-model="form.remark" type="textarea" placeholder="请输入内容"></el-input>
      </el-form-item>
    </el-form>
    
    <!-- 对话框底部按钮 / Dialog Footer Buttons -->
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
// ==================== 依赖导入模块 / Dependency Import Module ====================
import useDictStore from '@/store/modules/dict'; // 导入字典状态管理 / Import dictionary state management
import { listType, getType, delType, addType, updateType, refreshCache } from "@/api/system/dict/type"; // 导入字典类型API接口 / Import dictionary type API interfaces
import { ComponentInternalInstance } from "vue"; // 导入Vue组件内部实例类型 / Import Vue component internal instance type
import { DictTypeForm, DictTypeQuery, DictTypeVO } from "@/api/system/dict/type/types"; // 导入字典类型相关类型定义 / Import dictionary type related type definitions
import { DateModelType } from 'element-plus'; // 导入Element Plus日期模型类型 / Import Element Plus date model type

// ==================== 组件实例获取模块 / Component Instance Acquisition Module ====================
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // 获取当前组件实例 / Get current component instance
const { sys_normal_disable } = toRefs<any>(proxy?.useDict("sys_normal_disable")) // 获取状态禁用字典数据 / Get status disable dictionary data

// ==================== 响应式数据定义模块 / Reactive Data Definition Module ====================
const typeList = ref<DictTypeVO[]>([]); // 字典类型列表数据 / Dictionary type list data
const loading = ref(true); // 加载状态标识 / Loading state flag
const showSearch = ref(true); // 显示搜索状态 / Show search state
const ids = ref<Array<number | string>>([]); // 选中数据的ID数组 / Selected data ID array
const single = ref(true); // 单选状态标识 / Single selection state flag
const multiple = ref(true); // 多选状态标识 / Multiple selection state flag
const total = ref(0); // 总数据条数 / Total data count
const dateRange = ref<[DateModelType, DateModelType]>(['', '']); // 日期范围选择 / Date range selection

// ==================== 组件引用定义模块 / Component Reference Definition Module ====================
const dictFormRef = ref(ElForm); // 字典表单引用 / Dictionary form reference
const queryFormRef = ref(ElForm); // 查询表单引用 / Query form reference

// ==================== 对话框配置模块 / Dialog Configuration Module ====================
const dialog = reactive<DialogOption>({
    visible: false, // 对话框可见性 / Dialog visibility
    title: '' // 对话框标题 / Dialog title
});

// ==================== 初始化表单数据模块 / Initialize Form Data Module ====================
const initFormData: DictTypeForm = {
    dictId: undefined, // 字典ID / Dictionary ID
    dictName: '', // 字典名称 / Dictionary name
    dictType: '', // 字典类型 / Dictionary type
    status: "0", // 状态 / Status
    remark: '' // 备注 / Remark
}

// ==================== 页面数据管理模块 / Page Data Management Module ====================
const data = reactive<PageData<DictTypeForm, DictTypeQuery>>({
    form: {...initFormData}, // 表单数据 / Form data
    queryParams: { // 查询参数 / Query parameters
        pageNum: 1, // 页码 / Page number
        pageSize: 20, // 每页条数 / Page size
        dictName: '', // 字典名称 / Dictionary name
        dictType: '', // 字典类型 / Dictionary type
        status: '' // 状态 / Status
    },
    rules: { // 表单验证规则 / Form validation rules
        dictName: [{ required: true, message: "字典名称不能为空", trigger: "blur" }], // 字典名称验证规则 / Dictionary name validation rule
        dictType: [{ required: true, message: "字典类型不能为空", trigger: "blur" }] // 字典类型验证规则 / Dictionary type validation rule
    },
});

const { queryParams, form, rules } = toRefs(data); // 解构响应式数据 / Destructure reactive data

// ==================== 数据获取函数模块 / Data Acquisition Function Module ====================
/** 查询字典类型列表 / Query Dictionary Type List */
const getList = () => {
    loading.value = true; // 设置加载状态 / Set loading state
    listType(proxy?.addDateRange(queryParams.value, dateRange.value)).then(res => {
        typeList.value = res.rows; // 设置表格数据 / Set table data
        total.value = res.total; // 设置总条数 / Set total count
        loading.value = false; // 取消加载状态 / Cancel loading state
    });
}

// ==================== 表单操作函数模块 / Form Operation Function Module ====================
/** 取消按钮 / Cancel Button */
const cancel = () => {
    reset(); // 重置表单 / Reset form
    dialog.visible = false; // 隐藏对话框 / Hide dialog
}

/** 表单重置 / Form Reset */
const reset = () => {
    form.value = {...initFormData}; // 重置表单数据 / Reset form data
    dictFormRef.value.resetFields(); // 重置表单字段 / Reset form fields
}

// ==================== 搜索操作函数模块 / Search Operation Function Module ====================
/** 搜索按钮操作 / Search Button Operation */
const handleQuery = () => {
    queryParams.value.pageNum = 1; // 重置页码 / Reset page number
    getList(); // 获取数据 / Get data
}

/** 重置按钮操作 / Reset Button Operation */
const resetQuery = () => {
    dateRange.value = ['', '']; // 清空日期范围 / Clear date range
    queryFormRef.value.resetFields(); // 重置查询表单 / Reset query form
    handleQuery(); // 执行搜索 / Execute search
}

// ==================== 表格操作函数模块 / Table Operation Function Module ====================
/** 新增按钮操作 / Add Button Operation */
const handleAdd = () => {
    dialog.visible = true; // 显示对话框 / Show dialog
    dialog.title = "添加字典类型"; // 设置对话框标题 / Set dialog title
    nextTick(() => {
        reset(); // 重置表单 / Reset form
    })
}

/** 多选框选中数据 / Multi-select Box Selected Data */
const handleSelectionChange = (selection: DictTypeVO[]) =>  {
    ids.value = selection.map(item => item.dictId); // 提取选中项的ID / Extract selected item IDs
    single.value = selection.length != 1; // 更新单选状态 / Update single selection state
    multiple.value = !selection.length; // 更新多选状态 / Update multiple selection state
}

/** 修改按钮操作 / Edit Button Operation */
const handleUpdate = (row?: DictTypeVO) => {
    dialog.visible = true; // 显示对话框 / Show dialog
    dialog.title = "修改字典类型"; // 设置对话框标题 / Set dialog title
    const dictId = row?.dictId || ids.value[0]; // 获取字典ID / Get dictionary ID
    nextTick(async () => {
        reset(); // 重置表单 / Reset form
        const res = await getType(dictId); // 获取字典类型详情 / Get dictionary type details
        form.value = res.data; // 填充表单数据 / Populate form data
    })
}

// ==================== 表单提交函数模块 / Form Submission Function Module ====================
/** 提交按钮 / Submit Button */
const submitForm = () => {
    dictFormRef.value.validate(async (valid: boolean) => {
        if (valid) { // 验证通过 / Validation passed
            form.value.dictId ? await updateType(form.value) : await addType(form.value); // 调用新增或修改接口 / Call add or update API
            proxy?.$modal.msgSuccess("操作成功"); // 显示成功消息 / Show success message
            dialog.visible = false; // 隐藏对话框 / Hide dialog
            getList(); // 刷新列表 / Refresh list
        }
    });
}

// ==================== 数据操作函数模块 / Data Operation Function Module ====================
/** 删除按钮操作 / Delete Button Operation */
const handleDelete = async (row?: DictTypeVO) => {
    const dictIds = row?.dictId || ids.value; // 获取要删除的ID / Get IDs to delete
    await proxy?.$modal.confirm('是否确认删除字典编号为"' + dictIds + '"的数据项？'); // 确认删除 / Confirm deletion
    await delType(dictIds); // 调用删除接口 / Call delete API
    getList(); // 刷新列表 / Refresh list
    proxy?.$modal.msgSuccess("删除成功"); // 显示成功消息 / Show success message
}

/** 导出按钮操作 / Export Button Operation */
const handleExport = () => {
    proxy?.download("system/dict/type/export", {
        ...queryParams.value // 传递查询参数 / Pass query parameters
    }, `dict_${new Date().getTime()}.xlsx`); // 导出Excel文件 / Export Excel file
}

/** 刷新缓存按钮操作 / Refresh Cache Button Operation */
const handleRefreshCache = async () => {
    await refreshCache(); // 调用刷新缓存接口 / Call refresh cache API
    proxy?.$modal.msgSuccess("刷新成功"); // 显示成功消息 / Show success message
    useDictStore().cleanDict(); // 清空字典缓存 / Clean dictionary cache
}

// ==================== 生命周期钩子模块 / Lifecycle Hook Module ====================
onMounted(()=>{
  getList(); // 组件挂载后获取数据 / Get data after component mount
})
</script>

<style lang="scss" scoped>
.right-con-group {
  display: flex; // 使用弹性布局 / Use flexbox layout
  align-items: center; // 垂直居中对齐 / Vertically center align
  justify-content: end; // 水平右对齐 / Horizontal right align
  width: 100%; // 全宽设置 / Full width setting
  
  // ==================== 搜索按钮组样式 / Search Button Group Styles ====================
  .search-btns {
    display: flex; // 使用弹性布局 / Use flexbox layout
    margin-bottom:8px; // 下边距 / Bottom margin
  }
}
</style>