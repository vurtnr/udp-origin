<template>
  <!-- ==================== 页面主容器 (Main Page Container) ==================== -->
  <div class="p-2">
    <!-- ==================== 搜索表单区域 (Search Form Area) ==================== -->
    <!-- 搜索区域过渡动画效果 (Search Area Transition Animation) -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <!-- 搜索表单容器 (Search Form Container) -->
      <div class="search" v-show="showSearch">
        <!-- 租户套餐搜索表单 (Tenant Package Search Form) -->
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
          <!-- 套餐名称搜索项 (Package Name Search Item) -->
          <el-form-item label="套餐名称" prop="packageName">
            <el-input v-model="queryParams.packageName" placeholder="请输入套餐名称" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 搜索操作按钮组 (Search Action Buttons) -->
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <!-- ==================== 数据展示卡片 (Data Display Card) ==================== -->
    <el-card shadow="never">
      <!-- 卡片头部操作区域 (Card Header Operation Area) -->
      <template #header>
        <el-row :gutter="10" class="mb8">
          <!-- 新增按钮 (Add Button) -->
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:tenantPackage:add']">新增</el-button>
          </el-col>
          <!-- 修改按钮 (Edit Button) -->
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['system:tenantPackage:edit']"
              >修改</el-button
            >
          </el-col>
          <!-- 删除按钮 (Delete Button) -->
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['system:tenantPackage:remove']"
              >删除</el-button
            >
          </el-col>
          <!-- 导出按钮 (Export Button) -->
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['system:tenantPackage:export']">导出</el-button>
          </el-col>
          <!-- 右侧工具栏 (Right Toolbar) -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <!-- ==================== 租户套餐数据表格 (Tenant Package Data Table) ==================== -->
      <el-table v-loading="loading" :data="tenantPackageList" @selection-change="handleSelectionChange">
        <!-- 多选列 (Multi-select Column) -->
        <el-table-column type="selection" width="55" align="center" />
        <!-- 套餐ID列 (Package ID Column) - 隐藏列 -->
        <el-table-column label="租户套餐id" align="center" prop="packageId" v-if="false" />
        <!-- 套餐名称列 (Package Name Column) -->
        <el-table-column label="套餐名称" align="center" prop="packageName" />
        <!-- 备注列 (Remark Column) -->
        <el-table-column label="备注" align="center" prop="remark" />
        <!-- 状态列 (Status Column) - 开关控制 -->
        <el-table-column label="状态" align="center" prop="status">
          <template #default="scope">
            <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" @click="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <!-- 操作列 (Action Column) -->
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <!-- 修改操作按钮 (Edit Operation Button) -->
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['system:tenantPackage:edit']"></el-button>
            </el-tooltip>
            <!-- 删除操作按钮 (Delete Operation Button) -->
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['system:tenantPackage:remove']"> </el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <!-- ==================== 分页组件 (Pagination Component) ==================== -->
      <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- ==================== 添加/修改租户套餐对话框 (Add/Edit Tenant Package Dialog) ==================== -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <!-- 套餐信息表单 (Package Information Form) -->
      <el-form ref="tenantPackageFormRef" :model="form" :rules="rules" label-width="80px">
        <!-- 套餐名称表单项 (Package Name Form Item) -->
        <el-form-item label="套餐名称" prop="packageName">
          <el-input v-model="form.packageName" placeholder="请输入套餐名称" />
        </el-form-item>
        <!-- 关联菜单区域 (Associated Menu Area) -->
        <el-form-item label="关联菜单">
          <!-- 展开/折叠选项 (Expand/Collapse Option) -->
          <el-checkbox v-model="menuExpand" @change="handleCheckedTreeExpand($event, 'menu')">展开/折叠</el-checkbox>
          <!-- 全选/全不选选项 (Select All/None Option) -->
          <el-checkbox v-model="menuNodeAll" @change="handleCheckedTreeNodeAll($event, 'menu')">全选/全不选</el-checkbox>
          <!-- 父子联动选项 (Parent-Child Linkage Option) -->
          <el-checkbox v-model="form.menuCheckStrictly" @change="handleCheckedTreeConnect($event, 'menu')">父子联动</el-checkbox>
          <!-- 菜单树组件 (Menu Tree Component) -->
          <el-tree
            class="tree-border"
            :data="menuOptions"
            show-checkbox
            ref="menuTreeRef"
            node-key="id"
            :check-strictly="!form.menuCheckStrictly"
            empty-text="加载中，请稍候"
            :props="{ label: 'label', children: 'children' }"
          ></el-tree>
        </el-form-item>
        <!-- 备注表单项 (Remark Form Item) -->
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <!-- 对话框底部操作 (Dialog Footer Operations) -->
      <template #footer>
        <div class="dialog-footer">
          <!-- 确认按钮 (Confirm Button) -->
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
          <!-- 取消按钮 (Cancel Button) -->
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<!-- 
/* ==================== 租户套餐管理页面 (Tenant Package Management Page) ==================== */
/**
 * 功能说明：租户套餐管理页面，用于管理系统的租户套餐信息
 * 技术特点：Vue 3 + TypeScript + Element Plus
 * 功能特性：
 *   - 支持套餐的增删改查操作
 *   - 支持套餐状态管理（启用/停用）
 *   - 支持套餐与菜单的关联管理
 *   - 支持套餐数据导出功能
 *   - 支持分页查询和搜索功能
 *   - 支持表单验证和错误处理
 * 
 * 作者：系统自动生成
 * 创建时间：2024年
 * 版本：v1.0.0
 */
-->
<script setup name="TenantPackage" lang="ts">
// ==================== API接口导入说明 (API Interface Import Description) ====================
// 租户套餐管理相关API接口
import { listTenantPackage, getTenantPackage, delTenantPackage, addTenantPackage, updateTenantPackage, changePackageStatus } from "@/api/system/tenantPackage";
// 菜单管理相关API接口
import { treeselect as menuTreeselect, tenantPackageMenuTreeselect } from "@/api/system/menu";
// Vue组件实例类型定义
import { ComponentInternalInstance } from "vue";
// 租户套餐相关类型定义
import { TenantPkgForm, TenantPkgQuery, TenantPkgVO } from "@/api/system/tenantPackage/types";
// 菜单树选项类型定义
import { MenuTreeOption } from "@/api/system/menu/types";
// Element Plus组件类型定义
import { CheckboxValueType, ElTree, ElForm } from 'element-plus';
// 异步处理工具
import to from "await-to-js";

// ==================== 组件实例获取 (Component Instance Acquisition) ====================
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ==================== 响应式数据定义 (Reactive Data Definition) ====================
// 租户套餐列表数据 (Tenant Package List Data)
const tenantPackageList = ref<TenantPkgVO[]>([]);
// 按钮加载状态 (Button Loading State)
const buttonLoading = ref(false);
// 数据加载状态 (Data Loading State)
const loading = ref(true);
// 显示搜索条件状态 (Show Search Conditions State)
const showSearch = ref(true);
// 选中的套餐ID数组 (Selected Package IDs Array)
const ids = ref<Array<string | number>>([]);
// 是否单选状态 (Single Selection State)
const single = ref(true);
// 是否多选状态 (Multiple Selection State)
const multiple = ref(true);
// 总记录数 (Total Records Count)
const total = ref(0);
// 菜单树展开状态 (Menu Tree Expand State)
const menuExpand = ref(false);
// 菜单树全选状态 (Menu Tree Select All State)
const menuNodeAll = ref(false);
// 菜单选项数据 (Menu Options Data)
const menuOptions = ref<MenuTreeOption[]>([]);

// ==================== 表单引用说明 (Form Reference Description) ====================
// 菜单树组件引用 (Menu Tree Component Reference)
const menuTreeRef = ref(ElTree);
// 搜索表单引用 (Search Form Reference)
const queryFormRef = ref(ElForm);
// 租户套餐表单引用 (Tenant Package Form Reference)
const tenantPackageFormRef = ref(ElForm);

// ==================== 对话框配置 (Dialog Configuration) ====================
const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

// ==================== 初始表单数据结构 (Initial Form Data Structure) ====================
const initFormData: TenantPkgForm = {
    packageId: undefined,
    packageName: '',
    menuIds: '',
    remark: '',
    menuCheckStrictly: true
};

// ==================== 页面数据对象说明 (Page Data Object Description) ====================
const data = reactive<PageData<TenantPkgForm, TenantPkgQuery>>({
    form: {...initFormData},
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        packageName: ''
    },
    rules: {
        packageId: [{ required: true, message: "租户套餐id不能为空", trigger: "blur" }],
        packageName: [{ required: true, message: "套餐名称不能为空", trigger: "blur" }]
    }
});

// ==================== 数据解构 (Data Destructuring) ====================
const { queryParams, form, rules } = toRefs(data);

// ==================== 获取菜单树结构 (Get Menu Tree Structure) ====================
/**
 * 查询菜单树结构
 * 获取系统所有菜单数据，用于在添加/修改套餐时选择关联菜单
 */
const getMenuTreeselect = async() => {
    const { data } = await menuTreeselect();
    menuOptions.value = data;
}

// ==================== 获取所有选中的菜单节点 (Get All Checked Menu Nodes) ====================
/**
 * 获取所有选中的菜单节点（包含半选中的节点）
 * 用于获取套餐关联的完整菜单权限列表
 */
const getMenuAllCheckedKeys = () => {
    // 目前被选中的菜单节点 (Currently selected menu nodes)
    let checkedKeys = menuTreeRef.value.getCheckedKeys();
    // 半选中的菜单节点 (Half-selected menu nodes)
    let halfCheckedKeys = menuTreeRef.value.getHalfCheckedKeys();
    checkedKeys.unshift.apply(checkedKeys, halfCheckedKeys);
    return checkedKeys;
}

// ==================== 根据套餐ID获取菜单树 (Get Menu Tree by Package ID) ====================
/**
 * 根据租户套餐ID查询菜单树结构
 * 用于在修改套餐时加载已关联的菜单数据
 * @param packageId 套餐ID
 */
const getPackageMenuTreeselect = async(packageId: string | number) => {
    const res = await tenantPackageMenuTreeselect(packageId);
    menuOptions.value = res.data.menus;
    return Promise.resolve(res);
}

// ==================== 获取租户套餐列表 (Get Tenant Package List) ====================
/**
 * 查询租户套餐列表数据
 * 支持分页查询和搜索条件筛选
 */
const getList = async () => {
    loading.value = true;
    const res = await listTenantPackage(queryParams.value);
    tenantPackageList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

// ==================== 套餐状态修改 (Package Status Change) ====================
/**
 * 租户套餐状态修改
 * 支持启用/停用套餐状态切换
 * @param row 当前行数据
 */
const handleStatusChange = async (row: TenantPkgVO) => {
    let text = row.status === "0" ? "启用" : "停用";
    const [err] = await to(proxy?.$modal.confirm('确认要"' + text + '""' + row.packageName + '"套餐吗？') as Promise<any>)
    if (err) {
        row.status = row.status === "0" ? "1" : "0";
    } else {
        await changePackageStatus(row.packageId, row.status);
        proxy?.$modal.msgSuccess(text + "成功");
    }
}

// ==================== 取消按钮操作 (Cancel Button Operation) ====================
/**
 * 取消按钮操作
 * 重置表单数据并关闭对话框
 */
const cancel = () => {
    reset();
    dialog.visible = false;
}

// ==================== 表单重置 (Form Reset) ====================
/**
 * 表单数据重置
 * 清除表单数据、验证状态和菜单树选中状态
 */
const reset = () => {
    menuTreeRef.value.setCheckedKeys([]);
    menuExpand.value = false;
    menuNodeAll.value = false;
    form.value = {...initFormData};
    tenantPackageFormRef.value.resetFields();
}

// ==================== 搜索按钮操作 (Search Button Operation) ====================
/**
 * 搜索按钮操作
 * 重置页码并重新查询数据
 */
const handleQuery = () => {
    queryParams.value.pageNum = 1;
    getList();
}

// ==================== 重置按钮操作 (Reset Button Operation) ====================
/**
 * 重置按钮操作
 * 重置搜索表单并重新查询数据
 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    handleQuery();
}

// ==================== 多选框选中数据处理 (Multi-select Box Selection Data Processing) ====================
/**
 * 多选框选中数据处理
 * 更新选中状态并控制操作按钮的可用性
 * @param selection 选中的数据数组
 */
const handleSelectionChange = (selection: TenantPkgVO[]) => {
    ids.value = selection.map(item => item.packageId);
    single.value = selection.length != 1;
    multiple.value = !selection.length;
}

// ==================== 菜单树展开/折叠 (Menu Tree Expand/Collapse) ====================
/**
 * 树权限控制 - 展开/折叠
 * 控制菜单树的节点展开或折叠状态
 * @param value 复选框选中状态
 * @param type 权限类型
 */
const handleCheckedTreeExpand = (value: CheckboxValueType, type: string) => {
    if (type == 'menu') {
        let treeList = menuOptions.value;
        for (let i = 0; i < treeList.length; i++) {
            menuTreeRef.value.store.nodesMap[treeList[i].id].expanded = value;
        }
    }
}

// ==================== 菜单树全选/全不选 (Menu Tree Select All/None) ====================
/**
 * 树权限控制 - 全选/全不选
 * 控制菜单树的全选或全不选状态
 * @param value 复选框选中状态
 * @param type 权限类型
 */
const handleCheckedTreeNodeAll = (value: CheckboxValueType, type: string) => {
    if (type == 'menu') {
        menuTreeRef.value.setCheckedNodes(value ? menuOptions.value: []);
    }
}

// ==================== 菜单树父子联动 (Menu Tree Parent-Child Linkage) ====================
/**
 * 树权限控制 - 父子联动
 * 控制菜单树的父子节点是否联动选择
 * @param value 复选框选中状态
 * @param type 权限类型
 */
const handleCheckedTreeConnect = (value: CheckboxValueType, type: string) => {
    if (type == 'menu') {
        form.value.menuCheckStrictly = value as boolean;
    }
}

// ==================== 新增按钮操作 (Add Button Operation) ====================
/**
 * 新增按钮操作
 * 打开新增租户套餐对话框，重置表单数据并加载菜单树
 */
const handleAdd = () => {
    dialog.visible = true;
    dialog.title = "添加租户套餐";
    nextTick(() => {
        reset();
        getMenuTreeselect();
    })
}

// ==================== 修改按钮操作 (Edit Button Operation) ====================
/**
 * 修改按钮操作
 * 打开修改租户套餐对话框，加载选中套餐的详细信息和关联菜单
 * @param row 选中的行数据（可选）
 */
const handleUpdate = (row?: TenantPkgVO) => {
    loading.value = true
    dialog.visible = true;
    dialog.title = "修改租户套餐";
    nextTick(async () => {
        reset();
        const _packageId = row?.packageId || ids.value[0];
        const packageMenu = getPackageMenuTreeselect(_packageId);
        const response = await getTenantPackage(_packageId);
        loading.value = false;
        form.value = response.data;
        nextTick(async () => {
            const res = await packageMenu;
            let checkedKeys = res.data.checkedKeys
            checkedKeys.forEach((v) => {
                nextTick(() => {
                    menuTreeRef.value.setChecked(v, true ,false);
                })
            })
        });
    })
}

// ==================== 提交按钮操作 (Submit Button Operation) ====================
/**
 * 提交按钮操作
 * 验证表单数据并提交新增或修改请求
 */
const submitForm = () => {
    tenantPackageFormRef.value.validate(async (valid: boolean) => {
        if (valid) {
            buttonLoading.value = true;
            form.value.menuIds = getMenuAllCheckedKeys();
            if (form.value.packageId != null) {
                await updateTenantPackage(form.value).finally(() => buttonLoading.value = false);
            } else {
                await addTenantPackage(form.value).finally(() => buttonLoading.value = false);
            }
            proxy?.$modal.msgSuccess("操作成功");
            dialog.visible = false;
            getList();
        }
    });
}

// ==================== 删除按钮操作 (Delete Button Operation) ====================
/**
 * 删除按钮操作
 * 删除选中的租户套餐数据
 * @param row 要删除的行数据（可选）
 */
const handleDelete = async (row?: TenantPkgVO) => {
    const _packageIds = row?.packageId || ids.value;
    await proxy?.$modal.confirm('是否确认删除租户套餐编号为"' + _packageIds + '"的数据项？').finally(() => {
        loading.value = false;
    });
    await delTenantPackage(_packageIds);
    loading.value = true;
    getList();
    proxy?.$modal.msgSuccess("删除成功");
}

// ==================== 导出按钮操作 (Export Button Operation) ====================
/**
 * 导出按钮操作
 * 导出租户套餐数据到Excel文件
 */
const handleExport = () => {
    proxy?.download('system/tenantPackage/export', {
        ...queryParams.value
    }, `tenantPackage_${new Date().getTime()}.xlsx`)
}

// ==================== 组件生命周期钩子 (Component Lifecycle Hook) ====================
/**
 * 组件挂载时执行的初始化操作
 * 加载租户套餐列表数据
 */
onMounted(() => {
    getList();
})
</script>
