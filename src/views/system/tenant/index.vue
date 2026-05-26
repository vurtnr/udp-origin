<!--
 * 租户管理页面 (Tenant Management Page)
 * 
 * 功能描述：
 * - 租户信息的增删改查管理
 * - 租户套餐同步功能
 * - 租户状态启用/停用控制
 * - 租户数据导出功能
 * 
 * 技术特点：
 * - Vue 3 Composition API + TypeScript
 * - Element Plus UI组件库
 * - 响应式设计，支持搜索、展示、编辑等操作
 * - 集成权限控制和表单验证
 * 
 * 作者：UDP Platform Team
 * 创建时间：2024年
-->

<template>
  <!-- 页面主容器 (Main Page Container) -->
  <div class="p-2">
    <!-- 搜索表单容器 (Search Form Container) - 带过渡动画 (with Transition Animation) -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="search" v-show="showSearch">
        <!-- 搜索表单 (Search Form) - 内联布局 (Inline Layout) -->
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
          <!-- 租户编号搜索项 (Tenant ID Search Item) -->
          <el-form-item label="租户编号" prop="tenantId">
            <el-input v-model="queryParams.tenantId" placeholder="请输入租户编号" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 联系人搜索项 (Contact User Search Item) -->
          <el-form-item label="联系人" prop="contactUserName">
            <el-input v-model="queryParams.contactUserName" placeholder="请输入联系人" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 联系电话搜索项 (Contact Phone Search Item) -->
          <el-form-item label="联系电话" prop="contactPhone">
            <el-input v-model="queryParams.contactPhone" placeholder="请输入联系电话" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 企业名称搜索项 (Company Name Search Item) -->
          <el-form-item label="企业名称" prop="companyName">
            <el-input v-model="queryParams.companyName" placeholder="请输入企业名称" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 搜索操作按钮组 (Search Action Buttons) -->
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <!-- 数据展示卡片 (Data Display Card) -->
    <el-card shadow="never">
      <!-- 卡片头部 (Card Header) - 包含操作按钮 (Contains Action Buttons) -->
      <template #header>
        <el-row :gutter="10" class="mb8">
          <!-- 新增按钮 (Add Button) -->
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:tenant:add']">新增</el-button>
          </el-col>
          <!-- 修改按钮 (Edit Button) - 需要单选 (Requires Single Selection) -->
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['system:tenant:edit']"
              >修改</el-button
            >
          </el-col>
          <!-- 删除按钮 (Delete Button) - 需要多选 (Requires Multiple Selection) -->
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['system:tenant:remove']">
              删除
            </el-button>
          </el-col>
          <!-- 导出按钮 (Export Button) -->
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['system:tenant:export']">导出</el-button>
          </el-col>
          <!-- 右侧工具栏 (Right Toolbar) - 搜索显示切换 (Search Display Toggle) -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <!-- 租户数据表格 (Tenant Data Table) -->
      <el-table v-loading="loading" :data="tenantList" @selection-change="handleSelectionChange">
        <!-- 多选列 (Multi-select Column) -->
        <el-table-column type="selection" width="55" align="center" />
        <!-- 隐藏ID列 (Hidden ID Column) -->
        <el-table-column label="id" align="center" prop="id" v-if="false" />
        <!-- 租户编号列 (Tenant ID Column) -->
        <el-table-column label="租户编号" align="center" prop="tenantId" />
        <!-- 联系人列 (Contact User Column) -->
        <el-table-column label="联系人" align="center" prop="contactUserName" />
        <!-- 联系电话列 (Contact Phone Column) -->
        <el-table-column label="联系电话" align="center" prop="contactPhone" />
        <!-- 企业名称列 (Company Name Column) -->
        <el-table-column label="企业名称" align="center" prop="companyName" />
        <!-- 社会信用代码列 (License Number Column) -->
        <el-table-column label="社会信用代码" align="center" prop="licenseNumber" />
        <!-- 过期时间列 (Expire Time Column) -->
        <el-table-column label="过期时间" align="center" prop="expireTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.expireTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <!-- 租户状态列 (Tenant Status Column) - 开关控制 (Switch Control) -->
        <el-table-column label="租户状态" align="center" prop="status">
          <template #default="scope">
            <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <!-- 操作列 (Action Column) -->
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <!-- 修改操作 (Edit Action) -->
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:tenant:edit']"></el-button>
            </el-tooltip>
            <!-- 同步套餐操作 (Sync Package Action) -->
            <el-tooltip content="同步套餐" placement="top">
              <el-button link type="primary" icon="Refresh" @click="handleSyncTenantPackage(scope.row)" v-hasPermi="['system:tenant:edit']">
              </el-button>
            </el-tooltip>
            <!-- 删除操作 (Delete Action) -->
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:tenant:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 (Pagination Component) -->
      <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    
    <!-- 添加或修改租户对话框 (Add/Edit Tenant Dialog) -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <!-- 租户信息表单 (Tenant Information Form) -->
      <el-form ref="tenantFormRef" :model="form" :rules="rules" label-width="80px">
        <!-- 企业名称 (Company Name) -->
        <el-form-item label="企业名称" prop="companyName">
          <el-input v-model="form.companyName" placeholder="请输入企业名称" />
        </el-form-item>
        <!-- 联系人 (Contact User) -->
        <el-form-item label="联系人" prop="contactUserName">
          <el-input v-model="form.contactUserName" placeholder="请输入联系人" />
        </el-form-item>
        <!-- 联系电话 (Contact Phone) -->
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="form.contactPhone" placeholder="请输入联系电话" />
        </el-form-item>
        <!-- 系统用户名 (System Username) - 新增时显示 (Shown when adding) -->
        <el-form-item v-if="!form.id" label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入系统用户名" maxlength="30" />
        </el-form-item>
        <!-- 系统用户密码 (System User Password) - 新增时显示 (Shown when adding) -->
        <el-form-item v-if="!form.id" label="用户密码" prop="password">
          <el-input type="password" v-model="form.password" placeholder="请输入系统用户密码" maxlength="20" />
        </el-form-item>
        <!-- 租户套餐 (Tenant Package) -->
        <el-form-item label="租户套餐" prop="packageId">
          <el-select v-model="form.packageId" :disabled="!!form.tenantId" placeholder="请选择租户套餐" clearable style="width: 100%">
            <el-option v-for="item in packageList" :key="item.packageId" :label="item.packageName" :value="item.packageId" />
          </el-select>
        </el-form-item>
        <!-- 过期时间 (Expire Time) -->
        <el-form-item label="过期时间" prop="expireTime">
          <el-date-picker clearable v-model="form.expireTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="请选择过期时间">
          </el-date-picker>
        </el-form-item>
        <!-- 用户数量 (Account Count) -->
        <el-form-item label="用户数量" prop="accountCount">
          <el-input v-model="form.accountCount" placeholder="请输入用户数量" />
        </el-form-item>
        <!-- 绑定域名 (Domain) -->
        <el-form-item label="绑定域名" prop="domain">
          <el-input v-model="form.domain" placeholder="请输入绑定域名" />
        </el-form-item>
        <!-- 企业地址 (Company Address) -->
        <el-form-item label="企业地址" prop="address">
          <el-input v-model="form.address" placeholder="请输入企业地址" />
        </el-form-item>
        <!-- 企业代码 (License Number) -->
        <el-form-item label="企业代码" prop="licenseNumber">
          <el-input v-model="form.licenseNumber" placeholder="请输入统一社会信用代码" />
        </el-form-item>
        <!-- 企业简介 (Company Introduction) -->
        <el-form-item label="企业简介" prop="intro">
          <el-input type="textarea" v-model="form.intro" placeholder="请输入企业简介" />
        </el-form-item>
        <!-- 备注 (Remark) -->
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      
      <!-- 对话框底部 (Dialog Footer) -->
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Tenant" lang="ts">
/**
 * 导入API接口函数 (Import API Interface Functions)
 * - listTenant: 获取租户列表
 * - getTenant: 获取单个租户信息
 * - delTenant: 删除租户
 * - addTenant: 添加租户
 * - updateTenant: 更新租户信息
 * - changeTenantStatus: 更改租户状态
 * - syncTenantPackage: 同步租户套餐
 */
import { listTenant, getTenant, delTenant, addTenant, updateTenant, changeTenantStatus, syncTenantPackage } from '@/api/system/tenant';

/**
 * 导入租户套餐相关API (Import Tenant Package Related API)
 * - selectTenantPackage: 获取租户套餐列表
 */
import { selectTenantPackage } from '@/api/system/tenantPackage';

/**
 * 导入类型定义 (Import Type Definitions)
 * - TenantForm: 租户表单数据类型
 * - TenantQuery: 租户查询参数类型
 * - TenantVO: 租户展示对象类型
 */
import { TenantForm, TenantQuery, TenantVO } from '@/api/system/tenant/types';

/**
 * 导入租户套餐类型定义 (Import Tenant Package Type Definition)
 * - TenantPkgVO: 租户套餐展示对象类型
 */
import { TenantPkgVO } from '@/api/system/tenantPackage/types';

/**
 * 导入Vue和Element Plus类型 (Import Vue and Element Plus Types)
 * - ComponentInternalInstance: 组件内部实例类型
 * - ElForm: Element Plus表单类型
 */
import { ComponentInternalInstance } from 'vue';
import { ElForm } from 'element-plus';

// 获取当前组件实例 (Get Current Component Instance)
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

/**
 * 响应式数据定义 (Reactive Data Definitions)
 * - tenantList: 租户列表数据
 * - packageList: 租户套餐列表数据
 * - buttonLoading: 按钮加载状态
 * - loading: 表格加载状态
 * - showSearch: 搜索表单显示状态
 * - ids: 选中的租户ID数组
 * - single: 是否单选状态
 * - multiple: 是否多选状态
 * - total: 总记录数
 */
const tenantList = ref<TenantVO[]>([]);
const packageList = ref<TenantPkgVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

/**
 * 表单引用 (Form References)
 * - queryFormRef: 搜索表单引用
 * - tenantFormRef: 租户表单引用
 */
const queryFormRef = ref(ElForm);
const tenantFormRef = ref(ElForm);

/**
 * 对话框配置 (Dialog Configuration)
 * - visible: 对话框显示状态
 * - title: 对话框标题
 */
const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

/**
 * 初始表单数据 (Initial Form Data)
 * 包含租户的所有字段默认值
 */
const initFormData: TenantForm = {
    id: undefined,
    tenantId: undefined,
    contactUserName: '',
    contactPhone: '',
    username: '',
    password: '',
    companyName: '',
    licenseNumber: '',
    domain: '',
    address: '',
    intro: '',
    remark: '',
    packageId: '',
    expireTime: '',
    accountCount: 0,
    status: '0',
}

/**
 * 页面数据对象 (Page Data Object)
 * 包含表单数据、查询参数和验证规则
 */
const data = reactive<PageData<TenantForm, TenantQuery>>({
    // 表单数据 (Form Data)
    form: {...initFormData},
    // 查询参数 (Query Parameters)
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        tenantId: '',
        contactUserName: '',
        contactPhone: '',
        companyName: ''
    },
    // 表单验证规则 (Form Validation Rules)
    rules: {
        id: [{ required: true, message: "id不能为空", trigger: "blur" }],
        tenantId: [{ required: true, message: "租户编号不能为空", trigger: "blur" }],
        contactUserName: [{ required: true, message: "联系人不能为空", trigger: "blur" }],
        contactPhone: [{ required: true, message: "联系电话不能为空", trigger: "blur" }],
        companyName: [{ required: true, message: "企业名称不能为空", trigger: "blur" }],
        username: [
            { required: true, message: "用户名不能为空", trigger: "blur" },
            { min: 2, max: 20, message: '用户名称长度必须介于 2 和 20 之间', trigger: 'blur' }
        ],
        password: [
            { required: true, message: "密码不能为空", trigger: "blur" },
            { min: 5, max: 20, message: '用户密码长度必须介于 5 和 20 之间', trigger: 'blur' }
        ]
    }
});

// 解构响应式数据 (Destructure Reactive Data)
const { queryParams, form, rules } = toRefs(data);

/**
 * 获取租户套餐列表 (Get Tenant Package List)
 * 查询所有可用的租户套餐选项
 */
const getTenantPackage = async () => {
    const res = await selectTenantPackage()
    packageList.value = res.data;
}

/**
 * 获取租户列表 (Get Tenant List)
 * 根据查询参数获取租户数据
 */
const getList = async () => {
    loading.value = true;
    const res = await listTenant(queryParams.value);
    tenantList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

/**
 * 租户状态修改 (Tenant Status Change)
 * 启用/停用租户账户
 * 
 * @param row - 租户数据行
 */
const handleStatusChange = async (row: TenantVO) => {
    let text = row.status === "0" ? "启用" : "停用";
    try {
        await proxy?.$modal.confirm('确认要"' + text + '""' + row.companyName + '"租户吗？');
        await changeTenantStatus(row.id, row.tenantId, row.status);
        proxy?.$modal.msgSuccess(text + "成功");
    } catch {
        row.status = row.status === "0" ? "1" : "0";
    }
}

/**
 * 取消按钮操作 (Cancel Button Action)
 * 重置表单并关闭对话框
 */
const cancel = () => {
    reset();
    dialog.visible = false;
}

/**
 * 表单重置 (Form Reset)
 * 清空表单数据并重置验证状态
 */
const reset = () => {
    form.value = {...initFormData};
    tenantFormRef.value.resetFields();
}

/**
 * 搜索按钮操作 (Search Button Action)
 * 重新查询数据，重置页码为第一页
 */
const handleQuery = () => {
    queryParams.value.pageNum = 1;
    getList();
}

/**
 * 重置按钮操作 (Reset Button Action)
 * 重置搜索表单并触发搜索
 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    handleQuery();
}

/**
 * 多选框选中数据 (Multi-select Change Handler)
 * 处理表格行选择状态变化
 * 
 * @param selection - 选中的行数据数组
 */
const handleSelectionChange = (selection: TenantVO[]) => {
    ids.value = selection.map(item => item.id);
    single.value = selection.length != 1;
    multiple.value = !selection.length;
}

/**
 * 新增按钮操作 (Add Button Action)
 * 打开添加租户对话框
 */
const handleAdd = () => {
    dialog.visible = true;
    dialog.title = "添加租户";
    nextTick(() => {
        reset();
        getTenantPackage();
    })
}

/**
 * 修改按钮操作 (Edit Button Action)
 * 打开编辑租户对话框并加载数据
 * 
 * @param row - 可选的租户数据行
 */
const handleUpdate = (row?: TenantVO) => {
    loading.value = true;
    dialog.visible = true;
    dialog.title = "修改租户";
    nextTick(async () => {
        reset();
        getTenantPackage();
        const _id = row?.id || ids.value[0];
        const res = await getTenant(_id);
        loading.value = false;
        Object.assign(form.value, res.data)
    })
}

/**
 * 提交按钮操作 (Submit Button Action)
 * 验证并提交租户表单数据
 */
const submitForm = () => {
    tenantFormRef.value.validate(async (valid: boolean) => {
        if (valid) {
            buttonLoading.value = true;
            if (form.value.id) {
                await updateTenant(form.value).finally(() => buttonLoading.value = false);
            } else {
                await addTenant(form.value).finally(() => buttonLoading.value = false);
            }
            proxy?.$modal.msgSuccess("操作成功");
            dialog.visible = false;
            getList();
        }
    });
}

/**
 * 删除按钮操作 (Delete Button Action)
 * 删除选中的租户数据
 * 
 * @param row - 可选的租户数据行
 */
const handleDelete = async (row?: TenantVO) => {
    const _ids = row?.id || ids.value;
    await proxy?.$modal.confirm('是否确认删除租户编号为"' + _ids + '"的数据项？')
    loading.value = true;
    await delTenant(_ids).finally(() => loading.value = false);
    getList();
    proxy?.$modal.msgSuccess("删除成功");
}

/**
 * 同步租户套餐按钮操作 (Sync Tenant Package Button Action)
 * 同步指定租户的套餐信息
 * 
 * @param row - 租户数据行
 */
const handleSyncTenantPackage = async (row: TenantVO) => {
    try {
        await proxy?.$modal.confirm('是否确认同步租户套餐租户编号为"' + row.tenantId + '"的数据项？');
        loading.value = true;
        await syncTenantPackage(row.tenantId, row.packageId);
        getList();
        proxy?.$modal.msgSuccess("同步成功");
    } catch {return} finally {
        loading.value = false;
    }
}

/**
 * 导出按钮操作 (Export Button Action)
 * 导出租户数据到Excel文件
 */
const handleExport = () => {
    proxy?.download('system/tenant/export', {
        ...queryParams.value
    }, `tenant_${new Date().getTime()}.xlsx`)
}

/**
 * 组件挂载后执行 (Execute after component mount)
 * 初始化时获取租户列表数据
 */
onMounted(() => {
    getList();
})
</script>
