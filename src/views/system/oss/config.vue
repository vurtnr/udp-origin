<template>
  <!-- 页面主容器 / Main page container -->
  <div class="p-2">
    <!-- 搜索表单动画过渡效果 / Search form animation transition -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <!-- 搜索表单区域 / Search form area -->
      <div class="search" v-show="showSearch">
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
          <!-- 配置key搜索项 / Configuration key search item -->
          <el-form-item label="配置key" prop="configKey">
            <el-input v-model="queryParams.configKey" placeholder="配置key" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 桶名称搜索项 / Bucket name search item -->
          <el-form-item label="桶名称" prop="bucketName">
            <el-input v-model="queryParams.bucketName" placeholder="请输入桶名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 是否默认搜索项 / Whether default search item -->
          <el-form-item label="是否默认" prop="status">
            <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 200px">
              <el-option key="0" label="是" value="0" />
              <el-option key="1" label="否" value="1" />
            </el-select>
          </el-form-item>
          <!-- 搜索和重置按钮组 / Search and reset button group -->
          <el-form-item>
            <el-button type="primary" icon="search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <!-- 数据表格卡片容器 / Data table card container -->
    <el-card shadow="never">
      <!-- 卡片头部区域 / Card header area -->
      <template #header>
        <!-- 操作按钮工具栏 / Operation button toolbar -->
        <el-row :gutter="10" class="mb8">
          <!-- 新增按钮 / Add button -->
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:oss:add']">新增</el-button>
          </el-col>
          <!-- 修改按钮 / Edit button -->
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['system:oss:edit']">修改</el-button>
          </el-col>
          <!-- 批量删除按钮 / Batch delete button -->
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['system:oss:remove']">
              删除
            </el-button>
          </el-col>
          <!-- 右侧工具栏 / Right toolbar -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <!-- OSS配置数据表格 / OSS configuration data table -->
      <el-table v-loading="loading" :data="ossConfigList" @selection-change="handleSelectionChange">
        <!-- 多选列 / Multi-select column -->
        <el-table-column type="selection" width="55" align="center" />
        <!-- 主键列 / Primary key column -->
        <el-table-column label="主建" align="center" prop="ossConfigId" v-if="columns[0].visible" />
        <!-- 配置key列 / Configuration key column -->
        <el-table-column label="配置key" align="center" prop="configKey" v-if="columns[1].visible" />
        <!-- 访问站点列 / Access endpoint column -->
        <el-table-column label="访问站点" align="center" prop="endpoint" v-if="columns[2].visible" width="200" />
        <!-- 自定义域名列 / Custom domain column -->
        <el-table-column label="自定义域名" align="center" prop="domain" v-if="columns[3].visible" width="200" />
        <!-- 桶名称列 / Bucket name column -->
        <el-table-column label="桶名称" align="center" prop="bucketName" v-if="columns[4].visible" />
        <!-- 前缀列 / Prefix column -->
        <el-table-column label="前缀" align="center" prop="prefix" v-if="columns[5].visible" />
        <!-- 域列 / Region column -->
        <el-table-column label="域" align="center" prop="region" v-if="columns[6].visible" />
        <!-- 桶权限类型列 / Bucket permission type column -->
        <el-table-column label="桶权限类型" align="center" prop="accessPolicy" v-if="columns[7].visible">
          <template #default="scope">
            <!-- 权限类型标签 / Permission type tag -->
            <el-tag type="warning" v-if="scope.row.accessPolicy === '0'">private</el-tag>
            <el-tag type="success" v-if="scope.row.accessPolicy === '1'">public</el-tag>
            <el-tag type="info" v-if="scope.row.accessPolicy === '2'">custom</el-tag>
          </template>
        </el-table-column>
        <!-- 是否默认列 / Whether default column -->
        <el-table-column label="是否默认" align="center" prop="status" v-if="columns[8].visible">
          <template #default="scope">
            <!-- 状态切换开关 / Status toggle switch -->
            <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <!-- 操作列 / Operation column -->
        <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
          <template #default="scope">
            <!-- 修改按钮 / Edit button -->
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:oss:edit']"></el-button>
            </el-tooltip>
            <!-- 删除按钮 / Delete button -->
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:oss:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 / Pagination component -->
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- 添加或修改对象存储配置对话框 / Add or modify OSS configuration dialog -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="800px" append-to-body>
      <!-- OSS配置表单组件 / OSS configuration form component -->
      <el-form ref="ossConfigFormRef" :model="form" :rules="rules" label-width="120px">
        <!-- 配置key输入项 / Configuration key input item -->
        <el-form-item label="配置key" prop="configKey">
          <el-input v-model="form.configKey" placeholder="请输入配置key" />
        </el-form-item>
        <!-- 访问站点输入项 / Access endpoint input item -->
        <el-form-item label="访问站点" prop="endpoint">
          <el-input v-model="form.endpoint" placeholder="请输入访问站点" />
        </el-form-item>
        <!-- 自定义域名输入项 / Custom domain input item -->
        <el-form-item label="自定义域名" prop="domain">
          <el-input v-model="form.domain" placeholder="请输入自定义域名" />
        </el-form-item>
        <!-- accessKey输入项 / Access key input item -->
        <el-form-item label="accessKey" prop="accessKey">
          <el-input v-model="form.accessKey" placeholder="请输入accessKey" />
        </el-form-item>
        <!-- secretKey输入项 / Secret key input item -->
        <el-form-item label="secretKey" prop="secretKey">
          <el-input v-model="form.secretKey" placeholder="请输入秘钥" show-password />
        </el-form-item>
        <!-- 桶名称输入项 / Bucket name input item -->
        <el-form-item label="桶名称" prop="bucketName">
          <el-input v-model="form.bucketName" placeholder="请输入桶名称" />
        </el-form-item>
        <!-- 前缀输入项 / Prefix input item -->
        <el-form-item label="前缀" prop="prefix">
          <el-input v-model="form.prefix" placeholder="请输入前缀" />
        </el-form-item>
        <!-- 是否HTTPS单选框组 / Whether HTTPS radio group -->
        <el-form-item label="是否HTTPS">
          <el-radio-group v-model="form.isHttps">
            <el-radio v-for="dict in sys_yes_no" :key="dict.value" :label="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 桶权限类型单选框组 / Bucket permission type radio group -->
        <el-form-item label="桶权限类型">
          <el-radio-group v-model="form.accessPolicy">
            <el-radio label="0">private</el-radio>
            <el-radio label="1">public</el-radio>
            <el-radio label="2">custom</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 域输入项 / Region input item -->
        <el-form-item label="域" prop="region">
          <el-input v-model="form.region" placeholder="请输入域" />
        </el-form-item>
        <!-- 备注输入项 / Remark input item -->
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <!-- 对话框底部区域 / Dialog bottom area -->
      <template #footer>
        <div class="dialog-footer">
          <!-- 确定按钮 / Confirm button -->
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
          <!-- 取消按钮 / Cancel button -->
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="OssConfig" lang="ts">
/**
 * @description OSS配置管理页面组件
 * @author System
 * @date 2024-12-19
 * @copyright Copyright © 2024
 */

// 1. API接口导入模块 / API interface import module
import {
    listOssConfig,
    getOssConfig,
    delOssConfig,
    addOssConfig,
    updateOssConfig,
    changeOssConfigStatus
} from "@/api/system/ossConfig";
// 2. 组件库导入模块 / Component library import module
import { ComponentInternalInstance } from "vue";
// 3. 类型定义导入模块 / Type definition import module
import { OssConfigForm, OssConfigQuery, OssConfigVO } from "@/api/system/ossConfig/types";
import { ElForm } from 'element-plus';

// 4. Vue实例获取模块 / Vue instance acquisition module
const { proxy } = getCurrentInstance() as ComponentInternalInstance
// 5. 字典数据引用模块 / Dictionary data reference module
const { sys_yes_no } = toRefs<any>(proxy?.useDict("sys_yes_no"));

// 6. 响应式数据定义模块 / Reactive data definition module
const ossConfigList = ref<OssConfigVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<number | string>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

// 7. 表单引用定义模块 / Form reference definition module
const queryFormRef = ref(ElForm);
const ossConfigFormRef = ref(ElForm);

// 8. 对话框配置模块 / Dialog configuration module
const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

// 9. 列显隐配置模块 / Column visibility configuration module
const columns = ref<FieldOption[]>([
    { key: 0, label: `主建`, visible: true },
    { key: 1, label: `配置key`, visible: false },
    { key: 2, label: `访问站点`, visible: true },
    { key: 3, label: `自定义域名`, visible: true },
    { key: 4, label: `桶名称`, visible: true },
    { key: 5, label: `前缀`, visible: true },
    { key: 6, label: `域`, visible: true },
    { key: 7, label: `桶权限类型`, visible: true },
    { key: 8, label: `状态`, visible: true }
]);

// 10. 初始化数据模块 / Initialize data module
const initFormData: OssConfigForm = {
    ossConfigId: undefined,
    configKey: '',
    accessKey: '',
    secretKey: '',
    bucketName: '',
    prefix: '',
    endpoint: '',
    domain: '',
    isHttps: "N",
    accessPolicy: "1",
    region: '',
    status: "1",
    remark: '',
}

// 11. 数据解构模块 / Data destructuring module
const data = reactive<PageData<OssConfigForm, OssConfigQuery>>({
    form: { ...initFormData },
    // 查询参数 / Query parameters
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        configKey: '',
        bucketName: '',
        status: '',
    },
    rules: {
        configKey: [{ required: true, message: "configKey不能为空", trigger: "blur" },],
        accessKey: [
            { required: true, message: "accessKey不能为空", trigger: "blur" },
            {
                min: 2,
                max: 200,
                message: "accessKey长度必须介于 2 和 100 之间",
                trigger: "blur",
            },
        ],
        secretKey: [
            { required: true, message: "secretKey不能为空", trigger: "blur" },
            {
                min: 2,
                max: 100,
                message: "secretKey长度必须介于 2 和 100 之间",
                trigger: "blur",
            },
        ],
        bucketName: [
            { required: true, message: "bucketName不能为空", trigger: "blur" },
            {
                min: 2,
                max: 100,
                message: "bucketName长度必须介于 2 和 100 之间",
                trigger: "blur",
            },
        ],
        endpoint: [
            { required: true, message: "endpoint不能为空", trigger: "blur" },
            {
                min: 2,
                max: 100,
                message: "endpoint名称长度必须介于 2 和 100 之间",
                trigger: "blur",
            },
        ],
        accessPolicy: [{ required: true, message: "accessPolicy不能为空", trigger: "blur" }]
    }
});

const { queryParams, form, rules } = toRefs(data);

/** 
 * 12. OSS配置列表查询模块 / OSS configuration list query module
 * @description 获取OSS配置列表数据
 */
const getList = async () => {
    loading.value = true;
    const res = await listOssConfig(queryParams.value);
    ossConfigList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

/** 
 * 13. 表单操作模块 / Form operation module
 * 取消按钮操作 / Cancel button operation
 */
const cancel = () => {
    dialog.visible = false;
    reset();
}

/** 
 * 表单重置操作 / Form reset operation
 */
const reset = () => {
    form.value = { ...initFormData };
    ossConfigFormRef.value.resetFields();
}

/** 
 * 14. 搜索操作模块 / Search operation module
 * 搜索按钮操作 / Search button operation
 */
const handleQuery = () => {
    queryParams.value.pageNum = 1;
    getList();
}

/** 
 * 重置按钮操作 / Reset button operation
 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    handleQuery();
}

/** 
 * 15. 表格操作模块 / Table operation module
 * 选择条数操作 / Selection count operation
 */
const handleSelectionChange = (selection: OssConfigVO[]) => {
    ids.value = selection.map(item => item.ossConfigId);
    single.value = selection.length != 1;
    multiple.value = !selection.length;
}

/** 
 * 16. CRUD操作模块 / CRUD operation module
 * 新增按钮操作 / Add button operation
 */
const handleAdd = () => {
    dialog.visible = true;
    dialog.title = "添加对象存储配置";
    nextTick(() => {
        reset();
    })
}

/** 
 * 修改按钮操作 / Edit button operation
 */
const handleUpdate = (row?: OssConfigVO) => {
    loading.value = true;
    dialog.visible = true;
    dialog.title = "修改对象存储配置";
    const ossConfigId = row?.ossConfigId || ids.value[0];
    nextTick(async () => {
        reset();
        const res = await getOssConfig(ossConfigId);
        loading.value = false;
        form.value = res.data;
    })
}

/** 
 * 提交按钮操作 / Submit button operation
 */
const submitForm = () => {
    ossConfigFormRef.value.validate(async (valid: boolean) => {
        if (valid) {
            buttonLoading.value = true;
            if (form.value.ossConfigId) {
                await updateOssConfig(form.value).finally(() => buttonLoading.value = false);
            } else {
                await addOssConfig(form.value).finally(() => buttonLoading.value = false);
            }
            proxy?.$modal.msgSuccess("新增成功");
            dialog.visible = false;
            getList();
        }
    });
}

/** 
 * 状态修改操作 / Status modification operation
 */
const handleStatusChange = async (row: OssConfigVO) => {
    let text = row.status === "0" ? "启用" : "停用";
    try {
        await proxy?.$modal.confirm('确认要"' + text + '""' + row.configKey + '"配置吗?');
        await changeOssConfigStatus(row.ossConfigId, row.status, row.configKey);
        getList()
        proxy?.$modal.msgSuccess(text + "成功");
    } catch { return } finally {
        row.status = row.status === "0" ? "1" : "0";
    }

}

/** 
 * 删除按钮操作 / Delete button operation
 */
const handleDelete = async (row?: OssConfigVO) => {
    const ossConfigIds = row?.ossConfigId || ids.value;
    await proxy?.$modal.confirm('是否确认删除OSS配置编号为"' + ossConfigIds + '"的数据项?');
    loading.value = true;
    await delOssConfig(ossConfigIds).finally(() => loading.value = false);
    getList();
    proxy?.$modal.msgSuccess("删除成功");

}

// 17. 生命周期钩子模块 / Lifecycle hook module
onMounted(() => {
    getList();
})
</script>