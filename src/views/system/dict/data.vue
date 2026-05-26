<template>
  <!-- 页面主容器 - 包含所有内容 / Main page container -->
  <div class="p-2">
    <!-- 搜索区域 - 可折叠显示，带动画效果 / Search area with collapsible display and animation -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="search" v-show="showSearch">
        <!-- 搜索表单 - 内联布局 / Search form with inline layout -->
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
          <!-- 字典类型选择项 / Dictionary type selection item -->
          <el-form-item label="字典名称" prop="dictType">
            <el-select v-model="queryParams.dictType" style="width: 200px">
              <el-option v-for="item in typeOptions" :key="item.dictId" :label="item.dictName" :value="item.dictType" />
            </el-select>
          </el-form-item>
          <!-- 字典标签搜索项 / Dictionary label search item -->
          <el-form-item label="字典标签" prop="dictLabel">
            <el-input v-model="queryParams.dictLabel" placeholder="请输入字典标签" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 状态搜索项 / Status search item -->
          <el-form-item label="状态" prop="status">
            <el-select v-model="queryParams.status" placeholder="数据状态" clearable style="width: 200px">
              <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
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
          <!-- 关闭按钮 / Close button -->
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Close" @click="handleClose">关闭</el-button>
          </el-col>
          <!-- 右侧工具栏 - 控制搜索区域显示 / Right toolbar for controlling search area display -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <!-- 数据表格 - 显示字典数据列表 / Data table showing dictionary data list -->
      <el-table v-loading="loading" :data="dataList" @selection-change="handleSelectionChange">
        <!-- 选择列 / Selection column -->
        <el-table-column type="selection" width="55" align="center" />
        <!-- 字典编码列（隐藏）/ Dictionary code column (hidden) -->
        <el-table-column label="字典编码" align="center" prop="dictCode" v-if="false" />
        <!-- 字典标签列 - 根据样式显示不同效果 / Dictionary label column - display different effects based on style -->
        <el-table-column label="字典标签" align="center" prop="dictLabel">
          <template #default="scope">
            <span v-if="scope.row.listClass === '' || scope.row.listClass === 'default'">{{ scope.row.dictLabel }}</span>
            <el-tag v-else :type="scope.row.listClass">{{ scope.row.dictLabel }}</el-tag>
          </template>
        </el-table-column>
        <!-- 字典键值列 / Dictionary value column -->
        <el-table-column label="字典键值" align="center" prop="dictValue" />
        <!-- 字典排序列 / Dictionary sort column -->
        <el-table-column label="字典排序" align="center" prop="dictSort" />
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
    
    <!-- 添加或修改字典数据对话框 / Add or edit dictionary data dialog -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <!-- 表单内容 / Form content -->
      <el-form ref="dataFormRef" :model="form" :rules="rules" label-width="130px" label-suffix="：">
        <!-- 字典类型显示项（只读）/ Dictionary type display item (read-only) -->
        <el-form-item label="字典类型">
          <el-input v-model="form.dictType" :disabled="true" />
        </el-form-item>
        <!-- 多语言数据标签输入项 / Multi-language data label input items -->
        <el-form-item :label="'数据标签'+item.langTitle" required v-for="(item,index) in languageList">
          <el-input v-model="form.dictLabel[item.langTypeTitle]" :placeholder="'请输入数据标签'+item.langTitle"/>
        </el-form-item>
        <!-- 数据键值输入项 / Data value input item -->
        <el-form-item label="数据键值" prop="dictValue">
          <el-input v-model="form.dictValue" placeholder="请输入数据键值" />
        </el-form-item>
        <!-- 样式属性输入项 / CSS class input item -->
        <el-form-item label="样式属性" prop="cssClass">
          <el-input v-model="form.cssClass" placeholder="请输入样式属性" />
        </el-form-item>
        <!-- 显示排序输入项 / Display sort input item -->
        <el-form-item label="显示排序" prop="dictSort">
          <el-input-number v-model="form.dictSort" controls-position="right" :min="0" />
        </el-form-item>
        <!-- 回显样式选择项 / Display style selection item -->
        <el-form-item label="回显样式" prop="listClass">
          <el-select v-model="form.listClass">
            <el-option
              v-for="item in listClassOptions"
              :key="item.value"
              :label="item.label + '(' + item.value + ')'"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <!-- 状态选择项 / Status selection item -->
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 备注输入项 / Remark input item -->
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

<script setup name="Data" lang="ts">
/**
 * 依赖导入模块 / Dependency Import Module
 * @description 导入字典管理、国际化和其他相关的API、组件和类型定义 / Import dictionary management, internationalization and other related APIs, components and type definitions
 */
import useDictStore from '@/store/modules/dict'
import { optionselect as getDictOptionselect, getType } from "@/api/system/dict/type";
import { listData, getData, delData, addData, updateData } from "@/api/system/dict/data";
import { DictTypeVO } from '@/api/system/dict/type/types';
import { ComponentInternalInstance } from "vue";
import { DictDataForm, DictDataQuery, DictDataVO } from "@/api/system/dict/data/types";
import { ElForm } from 'element-plus';
import {getAllLangCon} from "@/api/login";

/**
 * 响应式数据定义模块 / Reactive Data Definition Module
 * @description 定义页面所需的响应式数据 / Define reactive data needed for the page
 */
const languageList = ref([]);               // 语言列表数据 / Language list data
const { proxy } = getCurrentInstance() as ComponentInternalInstance
const { sys_normal_disable } = toRefs<any>(proxy?.useDict("sys_normal_disable"));
const route = useRoute();                   // 路由实例 / Route instance

const dataList = ref<DictDataVO[]>([]);     // 字典数据列表 / Dictionary data list
const loading = ref(true);                  // 表格加载状态 / Table loading state
const showSearch = ref(true);               // 搜索区域显示状态 / Search area display state
const ids = ref<Array<string | number>>([]); // 选中项ID数组 / Selected item IDs array
const single = ref(true);                   // 单选状态 / Single selection state
const multiple = ref(true);                 // 多选状态 / Multiple selection state
const total = ref(0);                       // 总记录数 / Total record count
const defaultDictType = ref("");            // 默认字典类型 / Default dictionary type
const typeOptions = ref<DictTypeVO[]>([]);  // 字典类型选项 / Dictionary type options
const userLang = 'zh-cn';                   // 用户语言设置 / User language setting
const dataFormRef = ref(ElForm);            // 数据表单引用 / Data form reference
const queryFormRef = ref(ElForm);           // 查询表单引用 / Query form reference

/**
 * 国际化功能模块 / Internationalization Function Module
 * @description 导入和使用国际化功能 / Import and use internationalization functionality
 */
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

/**
 * 对话框配置模块 / Dialog Configuration Module
 * @description 配置对话框的标题和可见性 / Configure dialog title and visibility
 */
const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

/**
 * 回显样式配置模块 / Display Style Configuration Module
 * @description 定义字典数据的回显样式选项 / Define dictionary data display style options
 */
// 数据标签回显样式选项 / Data label display style options
const listClassOptions = ref<Array<{ value: string, label: string }>>([
    { value: "default", label: "默认" },
    { value: "primary", label: "主要" },
    { value: "success", label: "成功" },
    { value: "info", label: "信息" },
    { value: "warning", label: "警告" },
    { value: "danger", label: "危险" }
]);

/**
 * 初始化数据定义模块 / Initialization Data Definition Module
 * @description 定义表单的初始数据结构 / Define initial form data structure
 */
const initFormData: DictDataForm = {
    dictCode: undefined,
    dictLabel: {},
    dictValue: '',
    cssClass: '',
    listClass: "default",
    dictSort: 0,
    status: "0",
    remark: ''
}

/**
 * 页面数据管理模块 / Page Data Management Module
 * @description 管理页面表单、查询参数和验证规则 / Manage page form, query parameters and validation rules
 */
const data = reactive<PageData<DictDataForm, DictDataQuery>>({
    form: { ...initFormData },
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        dictName: '',
        dictType: '',
        status: '',
        dictLabel: ''
    },
    rules: {
        dictLabel: [{ required: true, message: "数据标签不能为空", trigger: "blur" }],
        dictValue: [{ required: true, message: "数据键值不能为空", trigger: "blur" }],
        dictSort: [{ required: true, message: "数据顺序不能为空", trigger: "blur" }]
    }
});

const { queryParams, form, rules } = toRefs(data);

/**
 * 数据获取函数模块 / Data Retrieval Function Module
 * @description 封装数据查询和获取逻辑 / Encapsulate data query and retrieval logic
 */
/** 查询字典类型详细 */
const getTypes = async (dictId: string | number) => {
    const { data } = await getType(dictId);
    queryParams.value.dictType = data.dictType;
    defaultDictType.value = data.dictType;
    getList();
}

/** 查询字典类型列表 */
const getTypeList = async () => {
    const res = await getDictOptionselect()
    typeOptions.value = res.data;
}
/** 查询字典数据列表 */
const getList = async () => {
    loading.value = true;
    queryParams.value.language = userLang;
    const res = await listData(queryParams.value);
    res.rows.map(row=>{
      try{
        row.dictLabel = JSON.parse(row.dictLabel)[userLang];
      }catch (e) {

      }
    });
    dataList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

/**
 * 表单操作函数模块 / Form Operation Function Module
 * @description 封装表单取消、重置等操作逻辑 / Encapsulate form cancellation, reset and other operation logic
 */
/** 取消按钮 */
const cancel = () => {
    dialog.visible = false;
    reset();
}
/** 表单重置 */
const reset = () => {

    form.value = { ...JSON.parse(JSON.stringify(initFormData)) };

    dataFormRef.value.resetFields();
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
/** 返回按钮操作 */
const handleClose = () => {
    const obj = { path: "/system/dict" };
    proxy?.$tab.closeOpenPage(obj);
}
/** 重置按钮操作 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    queryParams.value.dictType = defaultDictType.value;
    handleQuery();
}

/**
 * 表格操作函数模块 / Table Operation Function Module
 * @description 封装表格新增、修改、删除等操作逻辑 / Encapsulate table add, edit, delete and other operation logic
 */
/** 新增按钮操作 */
const handleAdd = () => {
    dialog.visible = true;
    dialog.title = "添加字典数据";
    nextTick(() => {
        reset();
        form.value.dictType = queryParams.value.dictType;
    })
}
/** 多选框选中数据 */
const handleSelectionChange = (selection: DictDataVO[]) => {
    ids.value = selection.map(item => item.dictCode);
    single.value = selection.length != 1;
    multiple.value = !selection.length;
}
/** 修改按钮操作 */
const handleUpdate = (row?: DictDataVO) => {
    const dictCode = row?.dictCode || ids.value[0];
    dialog.visible = true;
    dialog.title = "修改字典数据";
    nextTick(async () => {
        const res =  await getData(dictCode);
        reset();
        let dictLabel = res.data.dictLabel;
        try{
          res.data.dictLabel = JSON.parse(dictLabel);
        }catch (e){
          res.data.dictLabel = {};
          for (let item of languageList.value){
            res.data.dictLabel[item.langTypeTitle] = dictLabel;
          }
        }
        form.value = res.data;
    })
}

/**
 * 表单提交函数模块 / Form Submission Function Module
 * @description 封装表单验证和提交流程 / Encapsulate form validation and submission process
 */
/** 提交按钮 */
const submitForm = () => {
    for (let item of languageList.value){
      if(!form.value.dictLabel[item.langTypeTitle]){
        proxy?.$modal.msgError("数据标签"+item.langTitle+"不能为空");
        return;
      }
    }
    dataFormRef.value.validate(async (valid: boolean) => {
        if (valid) {
            let saveModel = JSON.parse(JSON.stringify(form.value));
            saveModel.dictLabel = JSON.stringify(saveModel.dictLabel);
            form.value.dictCode ? await updateData(saveModel) : await addData(saveModel);
            useDictStore().removeDict(queryParams.value.dictType);
            proxy?.$modal.msgSuccess(getLangLabel('DATA-MARKET-0031'));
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
const handleDelete = async (row?: DictDataVO) => {
    const dictCodes = row?.dictCode || ids.value;
    await proxy?.$modal.confirm('是否确认删除字典编码为"' + dictCodes + '"的数据项？');
    await delData(dictCodes);
    getList();
    proxy?.$modal.msgSuccess("删除成功");
    useDictStore().removeDict(queryParams.value.dictType);

}
/** 导出按钮操作 */
const handleExport = () => {
  console.log("ceshihebing")
    proxy?.download("system/dict/data/export", {
        ...queryParams.value
    }, `dict_data_${new Date().getTime()}.xlsx`);
}

/**
 * 国际化功能模块 / Internationalization Function Module
 * @description 处理多语言配置和标签显示 / Handle multi-language configuration and label display
 */
const getLanguageList = async ()=>{
  const res = await getAllLangCon();
  languageList.value = res.data;
  languageList.value.forEach(lang=>{
    form.value.dictLabel[lang.langTypeTitle] = "";
  });
}

/**
 * 生命周期钩子模块 / Lifecycle Hook Module
 * @description 组件挂载时的初始化操作 / Component mounting initialization operations
 */
onMounted(() => {
    getLanguageList();
    getTypes(route.params && route.params.id as string);
    getTypeList();
})
</script>
