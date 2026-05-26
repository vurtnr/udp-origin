<template>
  <!-- 页面主容器 - 报表分组管理页面根容器 -->
  <div class="index-page-data">
    <!-- 页面顶部标题区域 -->
    <div class="top">
      <!-- 页面主标题 - 报表分组管理 -->
      <h1>报表分组管理</h1>
    </div>
    
    <!-- 用户表格和操作面板 - 主要内容区域容器 -->
    <div class="user-table merge-panel">
      <!-- 面板副标题和说明信息 -->
      <div class="sub-title-sty">
        <!-- 信息图标 -->
        <i class="iconfont icon-xinxi-quan"></i>
        <!-- 功能说明文本 -->
        <span>支持对报表的分组进行管理</span>
      </div>
      
      <!-- 搜索表单区域 - 可展开折叠的搜索表单 -->
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div class="search-form" v-show="showSearch">
          <!-- 搜索表单 - 内联布局，阻止表单默认提交行为 -->
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" @submit.native.prevent>
            <!-- 分组名称搜索项 -->
            <el-form-item label="分组名称" prop="keyword">
              <el-input
                v-model="queryParams.keyword"
                placeholder="请输入分组名称"
                clearable
                style="width: 160px"
                @blur="handleQuery"
                @keyup.enter="handleQuery"
               />
            </el-form-item>
            <!-- 搜索操作按钮组 -->
            <el-form-item class="form-btns">
              <!-- 重置按钮 -->
              <el-button @click="resetQuery"> 
                <svg-icon icon-class="restart-line" /> 
                重置 
              </el-button>
              <!-- 查询按钮 -->
              <el-button @click="handleQuery" type="primary"> 
                <svg-icon icon-class="search-line" /> 
                查询 
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </transition>
      
      <!-- 表格卡片容器 - 数据展示区域 -->
      <el-card shadow="never">
        <!-- 卡片头部 - 操作按钮组 -->
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <!-- 新增按钮 -->
              <el-button type="primary" @click="handleAdd">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />
                新增
              </el-button>
            </el-col>
          </el-row>
        </template>
        
        <!-- 数据表格 - 分组信息展示 -->
        <el-table
          ref="contentFormRef"
          v-loading="loading"
          :data="dataSourceList"
          tooltip-effect="dark myTooltips"
          :height="440"
        >
          <!-- 序号列 -->
          <el-table-column label="序号" width="60" type="index"></el-table-column>
          <!-- 分组名称列 -->
          <el-table-column label="分组名称" prop="groupName" min-width="60" show-overflow-tooltip />
          <!-- 分组描述列 -->
          <el-table-column label="分组描述" prop="groupDescribe" min-width="50" show-overflow-tooltip />
          <!-- 备注列 -->
          <el-table-column label="备注" prop="remark" min-width="50" show-overflow-tooltip />
          <!-- 排序列 -->
          <el-table-column label="排序" prop="sort" min-width="50" show-overflow-tooltip />
          <!-- 操作列 - 固定在右侧 -->
          <el-table-column fixed="right" label="操作" width="160">
            <template #default="scope">
              <!-- 编辑按钮 -->
              <el-button link type="primary" @click="handleAdd(scope.row)">编辑</el-button>
              <!-- 删除按钮 -->
              <el-button link type="danger"  @click="handleDelete(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页组件 - 数据分页显示 -->
        <pagination
          v-if="total > 0"
          v-model:total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-card>
    </div>
    
    <!-- 新增/编辑对话框 - 分组信息表单 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" destroy-on-close append-to-body width="600px" @close="cancel">
      <!-- 表单内容区域 -->
      <el-form ref="formRef" :model="form" label-width="100px">
        <!-- 分组名称输入项 - 必填项 -->
        <el-form-item label="分组名称" prop="groupName" required>
          <el-input v-model="form.groupName" maxlength="50" show-word-limit placeholder="请输入分组名称" />
        </el-form-item>
        <!-- 分组描述输入项 -->
        <el-form-item label="分组描述" prop="groupDescribe">
          <el-input v-model="form.groupDescribe" maxlength="200" show-word-limit placeholder="请输入分组描述" />
        </el-form-item>
        <!-- 备注输入项 -->
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark"  placeholder="请输入备注" />
        </el-form-item>
        <!-- 排序输入项 -->
        <el-form-item label="排序" prop="sort">
          <el-input-number :controls="false"  v-model="form.sort" show-word-limit placeholder="请输入排序" />
        </el-form-item>
      </el-form>
      
      <!-- 对话框底部操作按钮 -->
      <template #footer>
        <div class="dialog-footer">
          <!-- 取消按钮 -->
          <el-button @click="cancel">取 消</el-button>
          <!-- 确定按钮 -->
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="columnManage" lang="ts">
/**
 * @fileoverview 报表分组管理页面
 * @description 提供报表分组的增删改查功能，支持分组名称搜索、分组信息管理和排序功能
 * @author 系统开发团队
 * @date 2024年
 */

import { ElForm } from 'element-plus';
import { ComponentInternalInstance } from 'vue';
import { getDgServiceGroupList, saveDgServiceGroup, updateDgServiceGroup, deleteDgServiceGroup } from '@/api/system/dgServiceGroup/index';

// ================================ 依赖导入模块 ================================

// ================================ 全局实例获取模块 ================================

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ================================ 查询参数定义模块 ================================

/** 查询参数定义 - 分页信息和搜索关键词 */
const queryParams = ref<any>({
  pageNum: 1,    // 当前页码
  pageSize: 10,  // 每页显示数量
  keyword: '',   // 搜索关键词
});

// ================================ 响应式数据定义模块 ================================

const queryFormRef = ref(ElForm);        // 查询表单实例引用
const showSearch = ref(true);            // 搜索表单显示状态
const total = ref(0);                    // 数据总数量
const dataSourceList = ref([]);          // 数据源列表
const loading = ref(true);               // 加载状态
const formRef = ref(ElForm);             // 表单实例引用

// ================================ 对话框配置模块 ================================

/** 对话框配置选项 */
const dialog = reactive<DialogOption>({
  visible: false,  // 对话框显示状态
  title: ''        // 对话框标题
});

// ================================ 表单数据初始化模块 ================================

/** 表单初始数据 - 空白的分组信息 */
const initFormData = {
  id: "",                // 分组ID
  groupName: "",         // 分组名称
  groupDescribe: "",     // 分组描述
  remark: "",            // 备注信息
  sort: ""               // 排序号
}

/** 表单数据响应式对象 */
const data = reactive<any>({
  form: { ...initFormData }
})

const { form } = toRefs(data)

// ================================ 核心业务函数模块 ================================

/**
 * 提交表单 - 新增或更新分组信息
 * @description 验证表单数据，调用相应API接口，处理成功后的界面更新
 */
const submitForm = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      // 根据是否有ID判断是新增还是更新
      form.value.id ? await updateDgServiceGroup(form.value) : await saveDgServiceGroup(form.value);
      // 显示成功消息并关闭对话框
      proxy?.$modal.msgSuccess("操作成功");
      dialog.visible = false;
      // 刷新数据列表
      getList();
    }
  })
};

/**
 * 查询按钮操作 - 执行数据查询
 * @description 重置页码为1，执行数据查询
 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/**
 * 重置按钮操作 - 清空搜索条件
 * @description 重置查询表单字段并重新查询数据
 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    handleQuery();
};

/**
 * 查询分组信息列表 - 获取分页数据
 * @description 根据查询参数获取分组列表数据，更新界面显示
 */
const getList = async () => {
  loading.value = true;  // 开始加载状态
  let params = {
    ...queryParams.value
  };
  const res = await getDgServiceGroupList(params);
  dataSourceList.value = res.rows;  // 设置数据源
  total.value = res.total;          // 设置总数量
  loading.value = false;            // 结束加载状态
};

// ================================ 界面交互函数模块 ================================

/**
 * 删除按钮操作 - 删除分组信息
 * @description 确认删除后调用API删除指定分组，刷新数据列表
 * @param row 要删除的行数据
 */
const handleDelete = async (row?: any) => {
  // 显示确认对话框
  await proxy?.$modal.confirm('确定删除该分组？');
  // 调用删除API
  await deleteDgServiceGroup({id: row.id});
  // 刷新数据列表
  getList();
  // 显示删除成功消息
  proxy?.$modal.msgSuccess('删除成功');
};

/**
 * 取消按钮操作 - 关闭对话框
 * @description 隐藏对话框，不保存任何修改
 */
const cancel = () => {
  dialog.visible = false;
}

/**
 * 新增按钮操作 - 打开新增/编辑对话框
 * @description 根据传入的数据决定是新增还是编辑模式
 * @param row 要编辑的行数据（可选）
 */
const handleAdd = async(row?: any) => {
  dialog.visible = true;                    // 显示对话框
  dialog.title = row ? '修改' : '添加';      // 设置对话框标题
  if(row) form.value = JSON.parse(JSON.stringify(row));  // 编辑模式：复制行数据到表单
}

// ================================ 生命周期钩子模块 ================================

onMounted(() => {
  getList(); // 组件挂载时获取分组列表数据
});
</script>

<style lang="scss">
/**
 * @fileoverview 基础样式定义
 * @description 全局工具提示样式
 */

// 工具提示样式 - 设置最大显示宽度
.myTooltips {
  max-width: 400px;
}
</style>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/**
 * @fileoverview 作用域样式定义
 * @description 页面专用样式，包含卡片、图标等组件样式
 */

// 卡片头部样式调整 - 设置顶部外边距
:deep(.user-table .el-card__header) {
  margin-top: 12px;
}

// 信息图标样式 - 设置图标外观
.iconfont.icon-xinxi-quan {
  margin: 0 5px;                    // 左右外边距
  font-size: 14px;                  // 字体大小
  color: var(--el-color-primary);   // 主色调
}
</style>