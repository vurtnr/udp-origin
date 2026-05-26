<template>
  <!-- 页面主容器 / Main page container -->
  <div class="p-2">
    <!-- 搜索表单区域，添加过渡动画效果 / Search form area with transition animation -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <!-- 搜索表单容器，当 showSearch 为 true 时显示 / Search form container, shown when showSearch is true -->
      <div class="search" v-show="showSearch">
        <!-- 搜索表单，使用内联布局 / Search form with inline layout -->
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
          <!-- 公告标题搜索项 / Notice title search item -->
          <el-form-item label="公告标题" prop="noticeTitle">
            <el-input v-model="queryParams.noticeTitle" placeholder="请输入公告标题" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 操作人员搜索项 / Operator search item -->
          <el-form-item label="操作人员" prop="createByName">
            <el-input v-model="queryParams.createByName" placeholder="请输入操作人员" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 公告类型搜索项 / Notice type search item -->
          <el-form-item label="类型" prop="noticeType">
            <el-select v-model="queryParams.noticeType" placeholder="公告类型" clearable style="width: 200px">
              <el-option v-for="dict in sys_notice_type" :key="dict.value" :label="dict.label" :value="dict.value" />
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

    <!-- 公告列表数据表格卡片 / Notice list data table card -->
    <el-card shadow="never">
      <!-- 卡片头部，包含操作按钮和工具栏 / Card header with operation buttons and toolbar -->
      <template #header>
        <el-row :gutter="10" class="mb8">
          <!-- 新增按钮 / Add button -->
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:notice:add']">新增</el-button>
          </el-col>
          <!-- 修改按钮 / Edit button -->
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['system:notice:edit']"
              >修改</el-button
            >
          </el-col>
          <!-- 删除按钮 / Delete button -->
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['system:notice:remove']">
              删除
            </el-button>
          </el-col>
          <!-- 右侧工具栏，搜索开关和刷新功能 / Right toolbar with search toggle and refresh function -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <!-- 公告数据表格，支持多选和加载状态 / Notice data table with selection and loading state -->
      <el-table v-loading="loading" :data="noticeList" @selection-change="handleSelectionChange">
        <!-- 多选列 / Selection column -->
        <el-table-column type="selection" width="55" align="center" />
        <!-- 序号列（隐藏） / Sequence column (hidden) -->
        <el-table-column label="序号" align="center" prop="noticeId" width="100" v-if="false" />
        <!-- 公告标题列 / Notice title column -->
        <el-table-column label="公告标题" align="center" prop="noticeTitle" :show-overflow-tooltip="true" />
        <!-- 公告类型列 / Notice type column -->
        <el-table-column label="公告类型" align="center" prop="noticeType" width="100">
          <template #default="scope">
            <dict-tag :options="sys_notice_type" :value="scope.row.noticeType" />
          </template>
        </el-table-column>
        <!-- 状态列 / Status column -->
        <el-table-column label="状态" align="center" prop="status" width="100">
          <template #default="scope">
            <dict-tag :options="sys_notice_status" :value="scope.row.status" />
          </template>
        </el-table-column>
        <!-- 创建者列 / Creator column -->
        <el-table-column label="创建者" align="center" prop="createByName" width="100" />
        <!-- 创建时间列 / Create time column -->
        <el-table-column label="创建时间" align="center" prop="createTime" width="100">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <!-- 操作列 / Operation column -->
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <!-- 修改操作 / Edit operation -->
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:notice:edit']"></el-button>
            </el-tooltip>
            <!-- 删除操作 / Delete operation -->
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:notice:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 / Pagination component -->
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    
    <!-- 添加或修改公告对话框 / Add or edit notice dialog -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="780px" append-to-body>
      <!-- 公告信息表单 / Notice information form -->
      <el-form ref="noticeFormRef" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <!-- 公告标题表单项 / Notice title form item -->
          <el-col :span="12">
            <el-form-item label="公告标题" prop="noticeTitle">
              <el-input v-model="form.noticeTitle" placeholder="请输入公告标题" />
            </el-form-item>
          </el-col>
          <!-- 公告类型表单项 / Notice type form item -->
          <el-col :span="12">
            <el-form-item label="公告类型" prop="noticeType">
              <el-select v-model="form.noticeType" placeholder="请选择">
                <el-option v-for="dict in sys_notice_type" :key="dict.value" :label="dict.label" :value="dict.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 状态表单项 / Status form item -->
          <el-col :span="24">
            <el-form-item label="状态">
              <el-radio-group v-model="form.status">
                <el-radio v-for="dict in sys_notice_status" :key="dict.value" :label="dict.value">{{ dict.label
                }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!-- 公告内容表单项 / Notice content form item -->
          <el-col :span="24">
            <el-form-item label="内容">
              <editor v-model="form.noticeContent" :min-height="192" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <!-- 对话框底部操作区 / Dialog bottom operation area -->
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Notice" lang="ts">
/*
========================================================================================
  脚本部分说明 / Script Section Description
  1. API接口导入模块 / API interface import module
  2. 组件库导入模块 / Component library import module  
  3. 类型定义导入模块 / Type definition import module
  4. Vue实例获取模块 / Vue instance acquisition module
  5. 响应式数据定义模块 / Reactive data definition module
  6. 表单引用定义模块 / Form reference definition module
  7. 对话框配置模块 / Dialog configuration module
  8. 初始化数据模块 / Initialize data module
  9. 数据解构模块 / Data destructuring module
  10. 公告列表查询模块 / Notice list query module
  11. 表单操作模块 / Form operation module
  12. 搜索操作模块 / Search operation module
  13. 表格操作模块 / Table operation module
  14. CRUD操作模块 / CRUD operation module
  15. 生命周期钩子模块 / Lifecycle hook module
========================================================================================
*/

// 1. API接口导入模块 / API interface import module
import { listNotice, getNotice, delNotice, addNotice, updateNotice } from "@/api/system/notice";

// 2. 组件库导入模块 / Component library import module
import { ComponentInternalInstance } from "vue";

// 3. 类型定义导入模块 / Type definition import module
import { NoticeForm, NoticeQuery, NoticeVO } from "@/api/system/notice/types";
import { ElForm } from 'element-plus';

// 4. Vue实例获取模块 / Vue instance acquisition module
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 5. 响应式数据定义模块 / Reactive data definition module
const { sys_notice_status, sys_notice_type } = toRefs<any>(proxy?.useDict("sys_notice_status", "sys_notice_type"));

// 公告列表数据 / Notice list data
const noticeList = ref<NoticeVO[]>([]);
// 加载状态标识 / Loading state flag
const loading = ref(true);
// 搜索表单显示状态 / Search form display state
const showSearch = ref(true);
// 选中的公告ID数组 / Selected notice ID array
const ids = ref<Array<string | number>>([]);
// 单选状态标识 / Single selection state flag
const single = ref(true);
// 多选状态标识 / Multiple selection state flag
const multiple = ref(true);
// 总数据条数 / Total data count
const total = ref(0);

// 6. 表单引用定义模块 / Form reference definition module
const queryFormRef = ref(ElForm);
const noticeFormRef = ref(ElForm);

// 7. 对话框配置模块 / Dialog configuration module
const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

// 8. 初始化数据模块 / Initialize data module
const initFormData: NoticeForm = {
    noticeId: undefined,
    noticeTitle: '',
    noticeType: '',
    noticeContent: '',
    status: "0",
    remark: '',
    createByName: ''
}

// 9. 数据解构模块 / Data destructuring module
const data = reactive<PageData<NoticeForm, NoticeQuery>>({
    form: { ...initFormData },
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        noticeTitle: '',
        createByName: '',
        status: '',
        noticeType: ''
    },
    rules: {
        noticeTitle: [{ required: true, message: "公告标题不能为空", trigger: "blur" }],
        noticeType: [{ required: true, message: "公告类型不能为空", trigger: "change" }]
    },
});

const { queryParams, form, rules } = toRefs(data);

// 10. 公告列表查询模块 / Notice list query module
/** 查询公告列表 / Query notice list */
const getList = async () => {
    loading.value = true; // 显示加载状态 / Show loading state
    const res = await listNotice(queryParams.value); // 调用查询接口 / Call query API
    noticeList.value = res.rows; // 设置公告列表数据 / Set notice list data
    total.value = res.total; // 设置总条数 / Set total count
    loading.value = false; // 隐藏加载状态 / Hide loading state
}

// 11. 表单操作模块 / Form operation module
/** 取消按钮 / Cancel button */
const cancel = () => {
    reset(); // 重置表单 / Reset form
    dialog.visible = false; // 隐藏对话框 / Hide dialog
}

/** 表单重置 / Form reset */
const reset = () => {
    form.value = { ...initFormData }; // 恢复初始数据 / Restore initial data
    noticeFormRef.value.resetFields(); // 重置表单字段 / Reset form fields
}

// 12. 搜索操作模块 / Search operation module
/** 搜索按钮操作 / Search button operation */
const handleQuery = () => {
    queryParams.value.pageNum = 1; // 重置页码为1 / Reset page number to 1
    getList(); // 获取列表数据 / Get list data
}

/** 重置按钮操作 / Reset button operation */
const resetQuery = () => {
    queryFormRef.value.resetFields(); // 重置搜索表单 / Reset search form
    handleQuery(); // 执行搜索操作 / Execute search operation
}

// 13. 表格操作模块 / Table operation module
/** 多选框选中数据 / Multi-select checkbox selected data */
const handleSelectionChange = (selection: NoticeVO[]) => {
    ids.value = selection.map(item => item.noticeId); // 提取选中项的ID / Extract selected item IDs
    single.value = selection.length != 1; // 设置单选状态 / Set single selection state
    multiple.value = !selection.length; // 设置多选状态 / Set multiple selection state
}

// 14. CRUD操作模块 / CRUD operation module
/** 新增按钮操作 / Add button operation */
const handleAdd = () => {
    dialog.visible = true; // 显示对话框 / Show dialog
    dialog.title = "添加公告"; // 设置对话框标题 / Set dialog title
    nextTick(() => {
        reset(); // 重置表单数据 / Reset form data
    })
}

/** 修改按钮操作 / Edit button operation */
const handleUpdate = (row?: NoticeVO) => {
    dialog.visible = true; // 显示对话框 / Show dialog
    dialog.title = "修改公告"; // 设置对话框标题 / Set dialog title
    nextTick(async () => {
        const noticeId = row?.noticeId || ids.value[0]; // 获取公告ID / Get notice ID
        reset(); // 重置表单 / Reset form
        const { data } = await getNotice(noticeId); // 获取公告详情 / Get notice details
        form.value = data; // 设置表单数据 / Set form data
    })
}

/** 提交按钮 / Submit button */
const submitForm = () => {
    noticeFormRef.value.validate(async (valid: boolean) => {
        if (valid) {
            form.value.noticeId ? await updateNotice(form.value) : await addNotice(form.value); // 判断新增或修改 / Determine add or edit
            proxy?.$modal.msgSuccess("修改成功"); // 显示成功消息 / Show success message
            dialog.visible = false; // 隐藏对话框 / Hide dialog
            getList(); // 刷新列表 / Refresh list
        }
    });
}

/** 删除按钮操作 / Delete button operation */
const handleDelete = async (row?: NoticeVO) => {
    const noticeIds = row?.noticeId || ids.value // 获取要删除的ID / Get IDs to delete
    await proxy?.$modal.confirm('是否确认删除公告编号为"' + noticeIds + '"的数据项？'); // 确认删除操作 / Confirm delete operation
    await delNotice(noticeIds); // 调用删除接口 / Call delete API
    getList(); // 刷新列表 / Refresh list
    proxy?.$modal.msgSuccess("删除成功"); // 显示成功消息 / Show success message
}

// 15. 生命周期钩子模块 / Lifecycle hook module
onMounted(() => {
    getList(); // 组件挂载后获取列表数据 / Get list data after component mount
})
</script>