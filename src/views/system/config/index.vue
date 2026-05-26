<template>
  <!-- ==================== 系统参数配置页面主容器 ==================== -->
  <div class="p-2">
    <!-- ==================== 搜索筛选区域 ==================== -->
    <!-- 搜索区域带动画切换效果 -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <!-- 搜索表单区域，v-show控制显示/隐藏 -->
      <div class="search" v-show="showSearch">
        <!-- 参数配置查询表单，内联布局 -->
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
          <!-- 参数名称输入框 -->
          <el-form-item label="参数名称" prop="configName">
            <el-input 
              v-model="queryParams.configName" 
              placeholder="请输入参数名称" 
              clearable 
              style="width: 240px" 
              @keyup.enter="handleQuery" 
            />
          </el-form-item>
          <!-- 参数键名输入框 -->
          <el-form-item label="参数键名" prop="configKey">
            <el-input 
              v-model="queryParams.configKey" 
              placeholder="请输入参数键名" 
              clearable 
              style="width: 240px" 
              @keyup.enter="handleQuery" 
            />
          </el-form-item>
          <!-- 系统内置选择器 -->
          <el-form-item label="系统内置" prop="configType">
            <el-select v-model="queryParams.configType" placeholder="系统内置" clearable>
              <el-option v-for="dict in sys_yes_no" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
          <!-- 创建时间范围选择器 -->
          <el-form-item label="创建时间" style="width: 308px;">
            <el-date-picker
              v-model="dateRange"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
            />
          </el-form-item>
          <!-- 操作按钮组 -->
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <!-- ==================== 数据表格区域 ==================== -->
    <!-- 卡片容器包装表格 -->
    <el-card shadow="never">
      <!-- 卡片头部插槽，包含操作按钮组 -->
      <template #header>
        <el-row :gutter="10" class="mb8">
          <!-- 新增按钮 -->
          <el-col :span="1.5">
            <el-button 
              type="primary" 
              plain 
              icon="Plus" 
              @click="handleAdd" 
              v-hasPermi="['system:config:add']"
            >
              新增
            </el-button>
          </el-col>
          <!-- 修改按钮 -->
          <el-col :span="1.5">
            <el-button 
              type="success" 
              plain 
              icon="Edit" 
              :disabled="single" 
              @click="handleUpdate()" 
              v-hasPermi="['system:config:edit']"
            >
              修改
            </el-button>
          </el-col>
          <!-- 删除按钮 -->
          <el-col :span="1.5">
            <el-button 
              type="danger" 
              plain 
              icon="Delete" 
              :disabled="multiple" 
              @click="handleDelete()" 
              v-hasPermi="['system:config:remove']"
            >
              删除
            </el-button>
          </el-col>
          <!-- 导出按钮 -->
          <el-col :span="1.5">
            <el-button 
              type="warning" 
              plain 
              icon="Download" 
              @click="handleExport" 
              v-hasPermi="['system:config:export']"
            >
              导出
            </el-button>
          </el-col>
          <!-- 刷新缓存按钮 -->
          <el-col :span="1.5">
            <el-button 
              type="danger" 
              plain 
              icon="Refresh" 
              @click="handleRefreshCache" 
              v-hasPermi="['system:config:remove']"
            >
              刷新缓存
            </el-button>
          </el-col>
          <!-- 右侧工具栏组件 -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
        </el-row>
      </template>

      <!-- ==================== 参数配置数据表格 ==================== -->
      <!-- 表格数据加载状态、选择变化事件处理 -->
      <el-table v-loading="loading" :data="configList" @selection-change="handleSelectionChange">
        <!-- 多选列 -->
        <el-table-column type="selection" width="55" align="center" />
        <!-- 参数主键列（隐藏） -->
        <el-table-column label="参数主键" align="center" prop="configId" v-if="false" />
        <!-- 参数名称列 -->
        <el-table-column label="参数名称" align="center" prop="configName" :show-overflow-tooltip="true" />
        <!-- 参数键名列 -->
        <el-table-column label="参数键名" align="center" prop="configKey" :show-overflow-tooltip="true" />
        <!-- 参数键值列 -->
        <el-table-column label="参数键值" align="center" prop="configValue" :show-overflow-tooltip="true" />
        <!-- 系统内置列（字典标签显示） -->
        <el-table-column label="系统内置" align="center" prop="configType">
          <template #default="scope">
            <dict-tag :options="sys_yes_no" :value="scope.row.configType" />
          </template>
        </el-table-column>
        <!-- 备注列 -->
        <el-table-column label="备注" align="center" prop="remark" :show-overflow-tooltip="true" />
        <!-- 创建时间列 -->
        <el-table-column label="创建时间" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <!-- 操作列 -->
        <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
          <template #default="scope">
            <!-- 修改按钮 -->
            <el-tooltip content="修改" placement="top">
              <el-button 
                link 
                type="primary" 
                icon="Edit" 
                @click="handleUpdate(scope.row)" 
                v-hasPermi="['system:config:edit']"
              />
            </el-tooltip>
            <!-- 删除按钮 -->
            <el-tooltip content="删除" placement="top">
              <el-button 
                link 
                type="primary" 
                icon="Delete" 
                @click="handleDelete(scope.row)" 
                v-hasPermi="['system:config:remove']"
              />
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 -->
      <pagination 
        v-show="total > 0" 
        :total="total" 
        v-model:page="queryParams.pageNum" 
        v-model:limit="queryParams.pageSize" 
        @pagination="getList" 
      />
    </el-card>

    <!-- ==================== 新增/编辑参数配置对话框 ==================== -->
    <!-- 对话框标题、显示状态、宽度设置 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <!-- 表单内容区域 -->
      <el-form ref="configFormRef" :model="form" :rules="rules" label-width="80px">
        <!-- 参数名称输入 -->
        <el-form-item label="参数名称" prop="configName">
          <el-input v-model="form.configName" placeholder="请输入参数名称" />
        </el-form-item>
        <!-- 参数键名输入 -->
        <el-form-item label="参数键名" prop="configKey">
          <el-input v-model="form.configKey" placeholder="请输入参数键名" />
        </el-form-item>
        <!-- 参数键值输入 -->
        <el-form-item label="参数键值" prop="configValue">
          <el-input v-model="form.configValue" placeholder="请输入参数键值" />
        </el-form-item>
        <!-- 系统内置单选按钮组 -->
        <el-form-item label="系统内置" prop="configType">
          <el-radio-group v-model="form.configType">
            <el-radio v-for="dict in sys_yes_no" :key="dict.value" :label="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 备注文本域 -->
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      
      <!-- 对话框底部操作按钮 -->
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Config" lang="ts">
/**
 * ==================== 系统参数配置页面脚本 ====================
 * 功能：管理系统配置参数，包括增删改查、导出、缓存刷新等操作
 * 支持搜索筛选、分页显示、权限控制等功能
 */

// ==================== 导入模块和类型定义 ====================
import { listConfig, getConfig, delConfig, addConfig, updateConfig, refreshCache } from "@/api/system/config";  // 系统配置相关API
import { ConfigForm, ConfigQuery, ConfigVO } from "@/api/system/config/types";                                   // 配置相关类型定义
import { ComponentInternalInstance } from "vue";                                                                  // Vue内部实例类型
import { DateModelType, ElForm } from 'element-plus';                                                            // Element Plus类型定义

// ==================== Vue实例和字典数据获取 ====================
const { proxy } = getCurrentInstance() as ComponentInternalInstance;  // Vue实例代理对象
const { sys_yes_no } = toRefs<any>(proxy?.useDict("sys_yes_no"));    // 是/否字典数据对象

// ==================== 响应式数据定义 ====================
const configList = ref<ConfigVO[]>([]);              // 参数配置列表数据
const loading = ref(true);                          // 表格加载状态
const showSearch = ref(true);                       // 搜索区域显示状态
const ids = ref<Array<number | string>>([]);        // 选中项ID数组
const single = ref(true);                           // 单选状态（只能选择一项）
const multiple = ref(true);                         // 多选状态（可选择多项）
const total = ref(0);                               // 数据总条数
const dateRange = ref<[DateModelType, DateModelType]>(['', '']);  // 日期范围选择器

// ==================== 组件引用定义 ====================
const queryFormRef = ref(ElForm);                   // 查询表单组件引用
const configFormRef = ref(ElForm);                  // 配置表单组件引用

// ==================== 对话框状态管理 ====================
const dialog = reactive<DialogOption>({
    visible: false,                                 // 对话框显示状态
    title: ''                                       // 对话框标题
});

// ==================== 表单初始化数据 ====================
const initFormData: ConfigForm = {                  // 表单初始化数据
    configId: undefined,                            // 配置ID
    configName: '',                                 // 配置名称
    configKey: '',                                  // 配置键名
    configValue: '',                                // 配置键值
    configType: "Y",                                // 系统内置（Y-是，N-否）
    remark: ''                                      // 备注信息
};

// ==================== 页面数据和验证规则 ====================
const data = reactive<PageData<ConfigForm, ConfigQuery>>({
    form: {...initFormData},                        // 表单数据对象
    queryParams: {                                  // 查询参数
        pageNum: 1,                                 // 页码
        pageSize: 10,                               // 每页条数
        configName: '',                             // 配置名称
        configKey: '',                              // 配置键名
        configType: '',                             // 系统内置类型
    },
    rules: {                                        // 表单验证规则
        configName: [{ required: true, message: "参数名称不能为空", trigger: "blur" }],
        configKey: [{ required: true, message: "参数键名不能为空", trigger: "blur" }],
        configValue: [{ required: true, message: "参数键值不能为空", trigger: "blur" }]
    }
});

const { queryParams, form, rules } = toRefs(data);  // 解构响应式数据

// ==================== 数据查询方法 ====================
/**
 * 查询参数配置列表数据
 * 根据查询条件获取配置列表，支持分页和日期范围筛选
 */
const getList = async () => {
    loading.value = true;                           // 设置加载状态
    const res = await listConfig(proxy?.addDateRange(queryParams.value, dateRange.value));
    configList.value = res.rows;                    // 设置列表数据
    total.value = res.total;                        // 设置总条数
    loading.value = false;                          // 取消加载状态
};

// ==================== 对话框操作方法 ====================
/**
 * 取消按钮操作
 * 关闭对话框并重置表单数据
 */
const cancel = () => {
    reset();                                       // 重置表单
    dialog.visible = false;                        // 隐藏对话框
};

/**
 * 表单重置操作
 * 清空表单数据并重置表单验证状态
 */
const reset = () => {
    form.value = {...initFormData};                // 重置表单数据
    configFormRef.value.resetFields();             // 重置表单验证
};

// ==================== 搜索和重置操作 ====================
/**
 * 搜索按钮操作
 * 重新查询配置列表，重置页码为第一页
 */
const handleQuery = () => {
    queryParams.value.pageNum = 1;                 // 重置页码
    getList();                                     // 重新查询
};

/**
 * 重置按钮操作
 * 清空查询条件并重新查询
 */
const resetQuery = () => {
    dateRange.value = ['', ''];                    // 清空日期范围
    queryFormRef.value.resetFields();              // 重置查询表单
    handleQuery();                                 // 重新搜索
};

// ==================== 表格选择操作 ====================
/**
 * 多选框选中数据处理
 * 更新选中项ID数组，更新按钮启用状态
 * @param {ConfigVO[]} selection - 选中的行数据数组
 */
const handleSelectionChange = (selection: ConfigVO[]) => {
    ids.value = selection.map(item => item.configId);  // 提取选中项ID
    single.value = selection.length != 1;              // 单选状态：只有一项时启用
    multiple.value = !selection.length;                // 多选状态：有选择项时禁用
};

// ==================== CRUD操作方法 ====================
/**
 * 新增按钮操作
 * 打开新增配置对话框
 */
const handleAdd = () => {
    dialog.visible = true;                         // 显示对话框
    dialog.title = "添加参数";                      // 设置对话框标题
    nextTick(() => {                               // 等待DOM更新
        reset();                                   // 重置表单
    });
};

/**
 * 修改按钮操作
 * 打开修改配置对话框并加载数据
 * @param {ConfigVO} row - 要修改的行数据（可选）
 */
const handleUpdate = (row?: ConfigVO) => {
    dialog.visible = true;                         // 显示对话框
    dialog.title = "修改参数";                      // 设置对话框标题
    const configId = row?.configId || ids.value[0];  // 获取配置ID
    nextTick(async () => {                         // 等待DOM更新
        reset();                                   // 重置表单
        const res = await getConfig(configId);     // 获取配置详情
        form.value = res.data;                     // 填充表单数据
    });
};

/**
 * 提交表单数据
 * 处理新增或修改配置的保存操作
 */
const submitForm = () => {
    configFormRef.value.validate(async (valid: boolean) => {
        if (valid) {                               // 表单验证通过
            // 根据表单中是否有configId判断是新增还是修改
            form.value.configId ? await updateConfig(form.value) : await addConfig(form.value);
            proxy?.$modal.msgSuccess("操作成功");   // 显示成功消息
            dialog.visible = false;                // 隐藏对话框
            getList();                             // 重新查询列表
        }
    });
};

/**
 * 删除按钮操作
 * 删除选中的配置项
 * @param {ConfigVO} row - 要删除的行数据（可选）
 */
const handleDelete = async (row?: ConfigVO) => {
    const configIds = row?.configId || ids.value;   // 获取要删除的ID
    // 确认删除对话框
    await proxy?.$modal.confirm('是否确认删除参数编号为"' + configIds + '"的数据项？');
    await delConfig(configIds);                     // 调用删除API
    getList();                                      // 重新查询列表
    proxy?.$modal.msgSuccess("删除成功");           // 显示成功消息
};

// ==================== 导出和缓存操作 ====================
/**
 * 导出按钮操作
 * 导出配置列表数据为Excel文件
 */
const handleExport = () => {
    // 调用下载接口，传入查询参数
    proxy?.download("system/config/export", {
        ...queryParams.value
    }, `config_${new Date().getTime()}.xlsx`);      // 生成带时间戳的文件名
};

/**
 * 刷新缓存按钮操作
 * 刷新系统配置缓存
 */
const handleRefreshCache = async () => {
    await refreshCache();                           // 调用刷新缓存API
    proxy?.$modal.msgSuccess("刷新缓存成功");       // 显示成功消息
};

// ==================== 生命周期钩子 ====================
/**
 * 组件挂载时初始化
 * 页面加载时自动查询配置列表
 */
onMounted(() => {
    getList();                                      // 初始化查询列表数据
});
</script>
