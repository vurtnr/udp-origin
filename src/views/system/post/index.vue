<template>
  <!-- 页面主容器 / Main page container -->
  <div class="p-2">
    <!-- 搜索表单动画过渡效果 / Search form animation transition -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <!-- 搜索表单区域 / Search form area -->
      <div class="search" v-show="showSearch">
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="70">
          <!-- 岗位编码搜索项 / Post code search item -->
          <el-form-item label="岗位编码" prop="postCode">
            <el-input v-model="queryParams.postCode" placeholder="请输入岗位编码" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 岗位名称搜索项 / Post name search item -->
          <el-form-item label="岗位名称" prop="postName">
            <el-input v-model="queryParams.postName" placeholder="请输入岗位名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 岗位状态搜索项 / Post status search item -->
          <el-form-item label="状态" prop="status">
            <el-select v-model="queryParams.status" placeholder="岗位状态" clearable style="width: 200px">
              <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
          <!-- 搜索和重置按钮组 / Search and reset button group -->
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:post:add']">新增</el-button>
          </el-col>
          <!-- 修改按钮 / Edit button -->
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['system:post:edit']">修改</el-button>
          </el-col>
          <!-- 删除按钮 / Delete button -->
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['system:post:remove']">
              删除
            </el-button>
          </el-col>
          <!-- 导出按钮 / Export button -->
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['system:post:export']">导出</el-button>
          </el-col>
          <!-- 右侧工具栏 / Right toolbar -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <!-- 岗位数据表格 / Post data table -->
      <el-table v-loading="loading" :data="postList" @selection-change="handleSelectionChange">
        <!-- 多选列 / Multi-select column -->
        <el-table-column type="selection" width="55" align="center" />
        <!-- 隐藏的主键列 / Hidden primary key column -->
        <el-table-column label="岗位编号" align="center" prop="postId" v-if="false" />
        <!-- 岗位编码列 / Post code column -->
        <el-table-column label="岗位编码" align="center" prop="postCode" />
        <!-- 岗位名称列 / Post name column -->
        <el-table-column label="岗位名称" align="center" prop="postName" />
        <!-- 岗位排序列 / Post sort column -->
        <el-table-column label="岗位排序" align="center" prop="postSort" />
        <!-- 状态列 / Status column -->
        <el-table-column label="状态" align="center" prop="status">
          <!-- 状态标签组件 / Status tag component -->
          <template #default="scope">
            <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
          </template>
        </el-table-column>
        <!-- 创建时间列 / Create time column -->
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <!-- 操作列 / Operation column -->
        <el-table-column label="操作" width="180" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <!-- 修改按钮 / Edit button -->
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:post:edit']"></el-button>
            </el-tooltip>
            <!-- 删除按钮 / Delete button -->
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:post:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 / Pagination component -->
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- 添加或修改岗位对话框 / Add or modify post dialog -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <!-- 岗位信息表单 / Post information form -->
      <el-form ref="postFormRef" :model="form" :rules="rules" label-width="80px">
        <!-- 岗位名称表单项 / Post name form item -->
        <el-form-item label="岗位名称" prop="postName">
          <el-input v-model="form.postName" placeholder="请输入岗位名称" />
        </el-form-item>
        <!-- 岗位编码表单项 / Post code form item -->
        <el-form-item label="岗位编码" prop="postCode">
          <el-input v-model="form.postCode" placeholder="请输入编码名称" />
        </el-form-item>
        <!-- 岗位顺序表单项 / Post sort form item -->
        <el-form-item label="岗位顺序" prop="postSort">
          <el-input-number v-model="form.postSort" controls-position="right" :min="0" />
        </el-form-item>
        <!-- 岗位状态表单项 / Post status form item -->
        <el-form-item label="岗位状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 备注表单项 / Remark form item -->
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <!-- 对话框底部区域 / Dialog bottom area -->
      <template #footer>
        <div class="dialog-footer">
          <!-- 确定按钮 / Confirm button -->
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <!-- 取消按钮 / Cancel button -->
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Post" lang="ts">
/**
 * @description 系统岗位管理页面组件
 * @author System
 * @date 2024-12-19
 * @copyright Copyright © 2024
 */

// 1. API接口导入模块 / API interface import module
import { listPost, addPost, delPost, getPost, updatePost } from "@/api/system/post";
// 2. 类型定义导入模块 / Type definition import module
import { PostForm, PostQuery, PostVO } from "@/api/system/post/types";
// 3. 组件库导入模块 / Component library import module
import { ComponentInternalInstance } from "vue";

// 4. Vue实例获取模块 / Vue instance acquisition module
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
// 5. 字典数据解构模块 / Dictionary data destructuring module
const { sys_normal_disable } = toRefs<any>(proxy?.useDict("sys_normal_disable"));

// 6. 响应式数据定义模块 / Reactive data definition module
const postList = ref<PostVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<number | string>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

// 7. 表单引用定义模块 / Form reference definition module
const postFormRef = ref(ElForm);
const queryFormRef = ref(ElForm);

// 8. 对话框配置模块 / Dialog configuration module
const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

// 9. 初始化数据模块 / Initialize data module
const initFormData: PostForm = {
    postId: undefined,
    postCode: '',
    postName: '',
    postSort: 0,
    status: "0",
    remark: ''
}

// 10. 数据解构模块 / Data destructuring module
const data = reactive<PageData<PostForm, PostQuery>>({
    form: {...initFormData},
    // 查询参数 / Query parameters
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        postCode: '',
        postName: '',
        status: ''
    },
    // 表单验证规则 / Form validation rules
    rules: {
        postName: [{ required: true, message: "岗位名称不能为空", trigger: "blur" }],
        postCode: [{ required: true, message: "岗位编码不能为空", trigger: "blur" }],
        postSort: [{ required: true, message: "岗位顺序不能为空", trigger: "blur" }],
    }
});

const { queryParams, form, rules } = toRefs<PageData<PostForm, PostQuery>>(data);

// 11. 岗位列表查询模块 / Post list query module
const getList = async () => {
    loading.value = true;
    const res = await listPost(queryParams.value);
    postList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

// 12. 表单操作模块 / Form operation module
// 取消按钮操作 / Cancel button operation
const cancel = () => {
    reset();
    dialog.visible = false;
}

// 表单重置操作 / Form reset operation
const reset = () => {
    form.value = {...initFormData};
    postFormRef.value.resetFields();
}

// 13. 搜索操作模块 / Search operation module
// 搜索按钮操作 / Search button operation
const handleQuery = () => {
    queryParams.value.pageNum = 1;
    getList();
}

// 重置按钮操作 / Reset button operation
const resetQuery = () => {
    queryFormRef.value.resetFields();
    handleQuery();
}

// 14. 表格操作模块 / Table operation module
// 多选框选中数据操作 / Multi-select box selection data operation
const handleSelectionChange = (selection: PostVO[]) => {
    ids.value = selection.map(item => item.postId);
    single.value = selection.length != 1;
    multiple.value = !selection.length;
}

// 15. CRUD操作模块 / CRUD operation module
// 新增按钮操作 / Add button operation
const handleAdd = () => {
    dialog.visible = true;
    dialog.title = "添加岗位";
    nextTick(() => {
        reset();
    })
}

// 修改按钮操作 / Edit button operation
const handleUpdate = (row?: PostVO) => {
    dialog.visible = true;
    dialog.title = "修改岗位";
    nextTick(async () => {
        reset();
        const postId = row?.postId || ids.value[0];
        const res = await getPost(postId);
        form.value = res.data;
    })
}

// 提交按钮操作 / Submit button operation
const submitForm = () => {
    postFormRef.value.validate(async (valid: boolean) => {
        if (valid) {
            form.value.postId ? await updatePost(form.value) : await addPost(form.value);
            proxy?.$modal.msgSuccess("操作成功");
            dialog.visible = false;
            getList();
        }
    });
}

// 删除按钮操作 / Delete button operation
const handleDelete = async (row?: PostVO) => {
    const postIds = row?.postId || ids.value;
    await proxy?.$modal.confirm('是否确认删除岗位编号为"' + postIds + '"的数据项？');
    await delPost(postIds);
    getList();
    proxy?.$modal.msgSuccess("删除成功");
}

// 16. 导出操作模块 / Export operation module
// 导出按钮操作 / Export button operation
const handleExport = () => {
    proxy?.download("system/post/export", {
        ...queryParams.value
    }, `post_${new Date().getTime()}.xlsx`);
}

// 17. 生命周期钩子模块 / Lifecycle hook module
onMounted(() => {
    getList();
});
</script>
