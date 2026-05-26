<template>
  <!-- 页面主容器 - 包含所有内容 / Main page container -->
  <div class="p-2">
    <!-- 搜索区域 - 可折叠显示，带动画效果 / Search area with collapsible display and animation -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="search" v-show="showSearch">
        <!-- 搜索表单 - 内联布局 / Search form with inline layout -->
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="76px">
          <!-- 字典名称搜索项 / Dictionary name search item -->
          <el-form-item label="字典名称" prop="dictName">
            <el-input v-model="queryParams.dictName" placeholder="请输入字典名称" clearable style="width: 240px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 字典类型搜索项 / Dictionary type search item -->
          <el-form-item label="字典类型" prop="dictType">
            <el-input v-model="queryParams.dictType" placeholder="请输入字典类型" clearable style="width: 240px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 状态搜索项 / Status search item -->
          <el-form-item label="状态" prop="status">
            <el-select v-model="queryParams.status" placeholder="字典状态" clearable style="width: 240px">
              <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
          <!-- 创建时间范围搜索项 / Creation time range search item -->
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
          <!-- 搜索和重置按钮 / Search and reset buttons -->
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>
    
    <!-- 卡片容器 - 包含表格和操作按钮 / Card container with table and action buttons -->
    <el-card shadow="never">
      <!-- 卡片头部 - 工具栏 / Card header with toolbar -->
      <template #header>
        <el-row :gutter="10" class="mb8">
          <!-- 新增按钮 / Add button -->
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:dict:add']">新增</el-button>
          </el-col>
          <!-- 修改按钮 / Edit button -->
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['system:dict:edit']">修改</el-button>
          </el-col>
          <!-- 删除按钮 / Delete button -->
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['system:dict:remove']">
              删除
            </el-button>
          </el-col>
          <!-- 导出按钮（暂时隐藏）/ Export button (temporarily hidden) -->
          <el-col :span="1.5" v-if="false">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['system:dict:export']">导出</el-button>
          </el-col>
          <!-- 刷新缓存按钮 / Refresh cache button -->
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Refresh" @click="handleRefreshCache" v-hasPermi="['system:dict:remove']">刷新缓存</el-button>
          </el-col>
          <!-- 右侧工具栏 - 控制搜索区域显示 / Right toolbar for controlling search area display -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <!-- 数据表格 - 显示字典类型列表 / Data table showing dictionary type list -->
      <el-table v-loading="loading" :data="typeList" @selection-change="handleSelectionChange">
        <!-- 选择列 / Selection column -->
        <el-table-column type="selection" width="55" align="center" />
        <!-- 字典编号列（隐藏）/ Dictionary ID column (hidden) -->
        <el-table-column label="字典编号" align="center" prop="dictId" v-if="false" />
        <!-- 字典名称列 / Dictionary name column -->
        <el-table-column label="字典名称" align="center" prop="dictName" :show-overflow-tooltip="true" />
        <!-- 字典类型列（可点击跳转）/ Dictionary type column (clickable for navigation) -->
        <el-table-column label="字典类型" align="center" :show-overflow-tooltip="true">
          <template #default="scope">
            <router-link :to="'/system/dict-data/index/' + scope.row.dictId" class="link-type">
              <span>{{ scope.row.dictType }}</span>
            </router-link>
          </template>
        </el-table-column>
        <!-- 状态列 / Status column -->
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
          </template>
        </el-table-column>
        <!-- 备注列 / Remark column -->
        <el-table-column label="备注" align="center" prop="remark" :show-overflow-tooltip="true" />
        <!-- 创建时间列 / Creation time column -->
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <!-- 操作列 / Action column -->
        <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
          <template #default="scope">
            <!-- 修改操作 / Edit action -->
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:dict:edit']"></el-button>
            </el-tooltip>
            <!-- 删除操作 / Delete action -->
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:dict:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 / Pagination component -->
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    
    <!-- 添加或修改字典类型对话框 / Add or edit dictionary type dialog -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <!-- 表单内容 / Form content -->
      <el-form ref="dictFormRef" :model="form" :rules="rules" label-width="80px">
        <!-- 字典名称输入项 / Dictionary name input -->
        <el-form-item label="字典名称" prop="dictName">
          <el-input v-model="form.dictName" placeholder="请输入字典名称" />
        </el-form-item>
        <!-- 字典类型输入项 / Dictionary type input -->
        <el-form-item label="字典类型" prop="dictType">
          <el-input v-model="form.dictType" placeholder="请输入字典类型" />
        </el-form-item>
        <!-- 状态选择项 / Status selection -->
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 备注输入项 / Remark input -->
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容"></el-input>
        </el-form-item>
      </el-form>
      <!-- 对话框底部按钮 / Dialog footer buttons -->
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Dict" lang="ts">
/**
 * 依赖导入模块 / Dependency Import Module
 * @description 导入字典管理相关的API、组件和类型定义 / Import dictionary management APIs, components and type definitions
 */
import useDictStore from '@/store/modules/dict'
import { listType, getType, delType, addType, updateType, refreshCache } from "@/api/system/dict/type";
import { ComponentInternalInstance } from "vue";
import { DictTypeForm, DictTypeQuery, DictTypeVO } from "@/api/system/dict/type/types";
import { DateModelType } from 'element-plus';

/**
 * 全局实例获取模块 / Global Instance Acquisition Module
 * @description 获取Vue组件实例和字典数据 / Get Vue component instance and dictionary data
 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_normal_disable } = toRefs<any>(proxy?.useDict("sys_normal_disable"))

/**
 * 响应式数据定义模块 / Reactive Data Definition Module
 * @description 定义页面所需的响应式数据 / Define reactive data needed for the page
 */
const typeList = ref<DictTypeVO[]>([]);  // 字典类型列表数据 / Dictionary type list data
const loading = ref(true);               // 表格加载状态 / Table loading state
const showSearch = ref(true);            // 搜索区域显示状态 / Search area display state
const ids = ref<Array<number | string>>([]);  // 选中项ID数组 / Selected item IDs array
const single = ref(true);                // 单选状态 / Single selection state
const multiple = ref(true);              // 多选状态 / Multiple selection state
const total = ref(0);                    // 总记录数 / Total record count
const dateRange = ref<[DateModelType, DateModelType]>(['', '']);  // 日期范围 / Date range

/**
 * 组件引用定义模块 / Component Reference Definition Module
 * @description 获取表单和查询表单的引用 / Get references to forms
 */
const dictFormRef = ref(ElForm);         // 字典表单引用 / Dictionary form reference
const queryFormRef = ref(ElForm);        // 查询表单引用 / Query form reference

/**
 * 对话框配置模块 / Dialog Configuration Module
 * @description 配置对话框的标题和可见性 / Configure dialog title and visibility
 */
const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

/**
 * 初始化数据定义模块 / Initialization Data Definition Module
 * @description 定义表单的初始数据结构 / Define initial form data structure
 */
const initFormData: DictTypeForm = {
    dictId: undefined,
    dictName: '',
    dictType: '',
    status: "0",
    remark: ''
}

/**
 * 页面数据管理模块 / Page Data Management Module
 * @description 管理页面表单、查询参数和验证规则 / Manage page form, query parameters and validation rules
 */
const data = reactive<PageData<DictTypeForm, DictTypeQuery>>({
    form: {...initFormData},
    queryParams: {
        pageNum: 1,
        pageSize: 20,
        dictName: '',
        dictType: '',
        status: ''
    },
    rules: {
        dictName: [{ required: true, message: "字典名称不能为空", trigger: "blur" }],
        dictType: [{ required: true, message: "字典类型不能为空", trigger: "blur" }]
    },
});

const { queryParams, form, rules } = toRefs(data);

/**
 * 数据获取函数模块 / Data Retrieval Function Module
 * @description 封装数据查询和获取逻辑 / Encapsulate data query and retrieval logic
 */
/** 查询字典类型列表 */
const getList = () => {
    loading.value = true;
    listType(proxy?.addDateRange(queryParams.value, dateRange.value)).then(res => {
        typeList.value = res.rows;
        total.value = res.total;
        loading.value = false;
    });
}

/**
 * 表单操作函数模块 / Form Operation Function Module
 * @description 封装表单取消、重置等操作逻辑 / Encapsulate form cancellation, reset and other operation logic
 */
/** 取消按钮 */
const cancel = () => {
    reset();
    dialog.visible = false;
}
/** 表单重置 */
const reset = () => {
    form.value = {...initFormData};
    dictFormRef.value.resetFields();
}

/**
 * 搜索操作函数模块 / Search Operation Function Module
 * @description 封装搜索和重置查询逻辑 / Encapsulate search and reset query logic
 */
/** 搜索按钮操作 */
const handleQuery = () => {
    queryParams.value.pageNum = 1;
    getList();
}
/** 重置按钮操作 */
const resetQuery = () => {
    dateRange.value = ['', ''];
    queryFormRef.value.resetFields();
    handleQuery();
}

/**
 * 表格操作函数模块 / Table Operation Function Module
 * @description 封装表格新增、修改、删除等操作逻辑 / Encapsulate table add, edit, delete and other operation logic
 */
/** 新增按钮操作 */
const handleAdd = () => {
    dialog.visible = true;
    dialog.title = "添加字典类型";
    nextTick(() => {
        reset();
    })
}
/** 多选框选中数据 */
const handleSelectionChange = (selection: DictTypeVO[]) =>  {
    ids.value = selection.map(item => item.dictId);
    single.value = selection.length != 1;
    multiple.value = !selection.length;
}
/** 修改按钮操作 */
const handleUpdate = (row?: DictTypeVO) => {
    dialog.visible = true;
    dialog.title = "修改字典类型";
    const dictId = row?.dictId || ids.value[0];
    nextTick(async () => {
        reset();
        const res = await getType(dictId);
        form.value = res.data;
    })

}

/**
 * 表单提交函数模块 / Form Submission Function Module
 * @description 封装表单验证和提交流程 / Encapsulate form validation and submission process
 */
/** 提交按钮 */
const submitForm = () => {
    dictFormRef.value.validate(async (valid: boolean) => {
        if (valid) {
            form.value.dictId ? await updateType(form.value) : await addType(form.value);
            proxy?.$modal.msgSuccess("操作成功");
            dialog.visible = false;
            getList();
        }
    });
}

/**
 * 数据操作函数模块 / Data Operation Function Module
 * @description 封装数据删除、导出和缓存刷新逻辑 / Encapsulate data deletion, export and cache refresh logic
 */
/** 删除按钮操作 */
const handleDelete = async (row?: DictTypeVO) => {
    const dictIds = row?.dictId || ids.value;
    await proxy?.$modal.confirm('是否确认删除字典编号为"' + dictIds + '"的数据项？');
    await delType(dictIds);
    getList();
    proxy?.$modal.msgSuccess("删除成功");
}
/** 导出按钮操作 */
const handleExport = () => {
    proxy?.download("system/dict/type/export", {
        ...queryParams.value
    }, `dict_${new Date().getTime()}.xlsx`);
}
/** 刷新缓存按钮操作 */
const handleRefreshCache = async () => {
    await refreshCache();
    proxy?.$modal.msgSuccess("刷新成功");
    useDictStore().cleanDict();
}

/**
 * 生命周期钩子模块 / Lifecycle Hook Module
 * @description 组件挂载时的初始化操作 / Component mounting initialization operations
 */
onMounted(()=>{
    getList();
})
</script>
