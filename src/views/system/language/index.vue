<template>
  <!-- 页面主容器 - 应用级容器样式 / Main page container - application level container style -->
  <div class="app-container">
    <!-- 搜索筛选区域 - 可显示/隐藏的搜索表单 / Search filter area - collapsible search form -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch">
      <!-- 语言编码搜索项 / Language code search item -->
      <el-form-item :label="$t('sys.language.code')" prop="code">
        <el-input v-model="queryParams.code" :placeholder="$t('form.input', { msg: t('sys.language.code') })" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 英文内容搜索项 / English content search item -->
      <el-form-item :label="$t('sys.language.english')" prop="enUs">
        <el-input
          v-model="queryParams.enUs"
          :placeholder="$t('form.input', { msg: t('sys.language.english') })"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <!-- 中文内容搜索项 / Chinese content search item -->
      <el-form-item :label="$t('sys.language.chinese')" prop="zhCn">
        <el-input
          v-model="queryParams.zhCn"
          :placeholder="$t('form.input', { msg: t('sys.language.chinese') })"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <!-- 搜索和重置按钮 / Search and reset buttons -->
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('button.search') }}</el-button>
        <el-button icon="Refresh" @click="resetQuery">{{ $t('button.reset') }}</el-button>
      </el-form-item>
    </el-form>
    <!-- 搜索筛选区域 结束 / Search filter area end -->

    <!-- 操作按钮栏 - 增删改查和工具按钮 / Action button bar - CRUD and tool buttons -->
    <el-row :gutter="10" class="mb8">
      <!-- 新增按钮 / Add button -->
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:sysLanguage:add']">{{
          $t('button.add') }}</el-button>
      </el-col>
      <!-- 删除按钮 / Delete button -->
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete()"
          v-hasPermi="['system:sysLanguage:remove']"
          >{{ $t('button.delete') }}</el-button
        >
      </el-col>
      <!-- 导出按钮 / Export button -->
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['system:sysLanguage:export']"
          >{{ $t('button.export') }}</el-button
        >
      </el-col>
      <!-- 右侧工具栏 - 控制搜索区域显示 / Right toolbar - control search area display -->
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <!-- 操作按钮栏 结束 / Action button bar end -->

    <!-- 数据表格 - 显示语言列表 / Data table - showing language list -->
    <el-table :loading="loading" :data="sysLanguageList" @selection-change="handleSelectionChange">
      <!-- 选择列 / Selection column -->
      <el-table-column type="selection" width="55" align="center" />
      <!-- 语言编码列 / Language code column -->
      <el-table-column :label="$t('sys.language.code')" align="center" prop="code" />
      <!-- 英文内容列 / English content column -->
      <el-table-column :label="$t('sys.language.english')" align="center" prop="enUs" />
      <!-- 中文内容列 / Chinese content column -->
      <el-table-column :label="$t('sys.language.chinese')" align="center" prop="zhCn" />
      <!-- 操作列 / Action column -->
      <el-table-column :label="$t('table.action')" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <!-- 修改操作 / Edit action -->
          <el-button
            link
            type="primary"
            icon="Edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:sysLanguage:edit']"
            >{{ $t('button.edit') }}</el-button
          >
          <!-- 删除操作 / Delete action -->
          <el-button
            link
            type="primary"
            icon="Delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['system:sysLanguage:remove']"
            >{{ $t('button.delete') }}</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件 / Pagination component -->
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    <!-- 数据表格 结束 / Data table end -->

    <!-- 添加或修改语言配置对话框 / Add or edit language configuration dialog -->
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <!-- 表单内容 / Form content -->
      <el-form ref="sysLanguageRef" :model="form" :rules="rules" label-width="120px">
        <!-- 语言编码输入项 / Language code input -->
        <el-form-item :label="$t('sys.language.code')" prop="code">
          <el-input v-model="form.code" :placeholder="$t('form.input', { msg: t('sys.language.code') })" />
        </el-form-item>
        <!-- 英文内容输入项 / English content input -->
        <el-form-item :label="$t('sys.language.english')" prop="enUs">
          <el-input v-model="form.enUs" type="textarea" :placeholder="$t('form.input', { msg: t('sys.language.english') })" />
        </el-form-item>
        <!-- 中文内容输入项 / Chinese content input -->
        <el-form-item :label="$t('sys.language.chinese')" prop="zhCn">
          <el-input v-model="form.zhCn" type="textarea" :placeholder="$t('form.input', { msg: t('sys.language.chinese') })" />
        </el-form-item>
      </el-form>
      <!-- 对话框底部按钮 / Dialog footer buttons -->
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('button.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('button.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
    <!-- 添加或修改语言配置对话框 结束 / Add or edit language configuration dialog end -->
  </div>
</template>

<script setup name="SysLanguage" lang="ts">
/**
 * 依赖导入模块 / Dependency Import Module
 * @description 导入国际化、API和类型定义 / Import internationalization, APIs and type definitions
 */
import { ComponentInternalInstance } from "vue";
import { useI18n } from "vue-i18n";
import { listSysLanguage, getSysLanguage, delSysLanguage, addSysLanguage, updateSysLanguage } from "@/api/system/language/index";
import { LanguageQuery, LanguageForm, LanguageVo } from '@/api/system/language/types';
import { ElForm } from 'element-plus';

/**
 * 国际化实例获取模块 / Internationalization Instance Acquisition Module
 * @description 获取Vue I18n实例和当前组件实例 / Get Vue I18n instance and current component instance
 */
const { t } = useI18n();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

/**
 * 组件引用定义模块 / Component Reference Definition Module
 * @description 获取表单和查询表单的引用 / Get references to forms
 */
const queryRef = ref(ElForm); // 列表筛选表单引用 / List filter form reference
const sysLanguageRef = ref(ElForm); // 新增编辑语言表单引用 / Add/edit language form reference

/**
 * 响应式数据定义模块 / Reactive Data Definition Module
 * @description 定义页面所需的响应式数据 / Define reactive data needed for the page
 */
const sysLanguageList = ref<LanguageVo[]>([]); // 语言列表数据 / Language list data
const open = ref(false); // 对话框显示状态 / Dialog display state
const buttonLoading = ref(false); // 按钮加载状态 / Button loading state
const loading = ref(true); // 表格加载状态 / Table loading state
const showSearch = ref(true); // 搜索区域显示状态 / Search area display state
const ids = ref<Array<string | number>>([]); // 选中项ID数组 / Selected item IDs array
const single = ref(true); // 单选状态 / Single selection state
const multiple = ref(true); // 多选状态 / Multiple selection state
const total = ref(0); // 总记录数 / Total record count
const title = ref(""); // 对话框标题 / Dialog title

/**
 * 初始化数据定义模块 / Initialization Data Definition Module
 * @description 定义表单的初始数据结构 / Define initial form data structure
 */
const initForm: LanguageForm = {
  code: '',
  enUs: '',
  zhCn: '',
};

/**
 * 页面数据管理模块 / Page Data Management Module
 * @description 管理页面表单、查询参数和验证规则 / Manage page form, query parameters and validation rules
 */
const data = reactive<PageData<LanguageForm, LanguageQuery>>({
  form: { ...initForm },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    code: '',
    enUs: '',
    zhCn: '',
  },
  rules: {
    code: [
      { required: true, message: t('form.noEmpty', { msg: t('sys.language.code') }), trigger: "blur" }
    ],
    enUs: [
      { required: true, message: t('form.noEmpty', { msg: t('sys.language.english') }), trigger: "blur" }
    ],
    zhCn: [
      { required: true, message: t('form.noEmpty', { msg: t('sys.language.chinese') }), trigger: "blur" }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

/**
 * 数据获取函数模块 / Data Retrieval Function Module
 * @description 封装数据查询和获取逻辑 / Encapsulate data query and retrieval logic
 */
/** 查询语言列表 */
function getList() {
  loading.value = true;
  listSysLanguage(queryParams.value).then(response => {
    sysLanguageList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

/**
 * 表单操作函数模块 / Form Operation Function Module
 * @description 封装表单取消、重置等操作逻辑 / Encapsulate form cancellation, reset and other operation logic
 */
// 取消按钮
function cancel() {
  open.value = false;
  reset();
}

// 表单重置
function reset() {
  form.value = { ...initForm };
  sysLanguageRef.value.resetFields();
}

/**
 * 搜索操作函数模块 / Search Operation Function Module
 * @description 封装搜索和重置查询逻辑 / Encapsulate search and reset query logic
 */
/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  queryRef.value.resetFields();
  handleQuery();
}

/**
 * 表格操作函数模块 / Table Operation Function Module
 * @description 封装表格多选、新增、修改等操作逻辑 / Encapsulate table multi-selection, add, edit and other operation logic
 */
// 多选框选中数据
function handleSelectionChange(selection: LanguageVo[]) {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  open.value = true;
  title.value = t('form.add');
  nextTick(() => {
    reset();
  })
}

/** 修改按钮操作 */
function handleUpdate(row?: LanguageVo) {
  loading.value = true
  nextTick(() => {
    reset();
  })
  const newId: string | number | (string | number)[] = row?.id || ids.value
  getSysLanguage(newId).then(response => {
    loading.value = false;
    form.value = response.data;
    open.value = true;
    title.value = t('form.edit');
  });
}

/**
 * 表单提交函数模块 / Form Submission Function Module
 * @description 封装表单验证和提交流程 / Encapsulate form validation and submission process
 */
/** 提交按钮 */
function submitForm() {
  sysLanguageRef.value.validate((valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value?.id) {
        updateSysLanguage(form.value).then(response => {
          proxy?.$modal.msgSuccess(t('message.editSuccess'));
          open.value = false;
          getList();
        }).finally(() => {
          buttonLoading.value = false;
        });
      } else {
        addSysLanguage(form.value).then(response => {
          proxy?.$modal.msgSuccess(t('message.addSuccess'));
          open.value = false;
          getList();
        }).finally(() => {
          buttonLoading.value = false;
        });
      }
    }
  });
}

/**
 * 数据操作函数模块 / Data Operation Function Module
 * @description 封装数据删除和导出逻辑 / Encapsulate data deletion and export logic
 */
/** 删除按钮操作 */
function handleDelete(row?: LanguageVo) {
  const newId: string | number | (string | number)[] = row?.id || ids.value;
  proxy?.$modal.confirm(t(`message.deleteConfirm`, { msg: row?.code })).then(function () {
    loading.value = true;
    return delSysLanguage(newId);
  }).then(() => {
    loading.value = true;
    getList();
    proxy.$modal.msgSuccess(t('message.deleteSuccess'));
  }).catch(() => {
  }).finally(() => {
    loading.value = false;
  });
}

/** 导出按钮操作 */
function handleExport() {
  proxy?.download('system/sysLanguage/export', {
    ...queryParams.value
  }, `sysLanguage_${new Date().getTime()}.xlsx`)
}

/**
 * 生命周期钩子模块 / Lifecycle Hook Module
 * @description 组件挂载时的初始化操作 / Component mounting initialization operations
 */
getList();
</script>