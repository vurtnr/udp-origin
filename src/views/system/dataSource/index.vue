<template>
  <!-- ==================== 数据源管理页面主容器 ==================== -->
  <div class="index-page-data">
    
    <!-- ==================== 页面标题区域 ==================== -->
    <div class="top">
      <h1>数据源管理</h1>
    </div>
    
    <!-- ==================== 内容主体区域 ==================== -->
    <div class="user-table merge-panel">
      
      <!-- ==================== 子标题区域 ==================== -->
      <div class="sub-title-sty">
        <i class="iconfont icon-xinxi-quan"></i>
        <span>支持对指标卡的数据源进行管理</span>
      </div>
      
      <!-- ==================== 搜索表单区域 ==================== -->
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div class="search-form" v-show="showSearch">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <!-- 数据源名称输入框 -->
            <el-form-item label="数据源名称" prop="keyword">
              <el-input
                v-model="queryParams.keyword"
                placeholder="请输入数据源名称"
                clearable
                style="width: 160px"
                @blur="handleQuery"
                @keyup.enter="handleQuery"
               />
            </el-form-item>
            
            <!-- 操作按钮组 -->
            <el-form-item class="form-btns">
              <!-- 重置按钮：清空搜索条件 -->
              <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
              
              <!-- 查询按钮：执行搜索操作 -->
              <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
            </el-form-item>
          </el-form>
        </div>
      </transition>
      
      <!-- ==================== 数据表格区域 ==================== -->
      <el-card shadow="never">
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <!-- 新增按钮：打开新增数据源对话框 -->
              <el-button type="primary" @click="handleAdd('')">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
              </el-button>
            </el-col>
          </el-row>
        </template>
        
        <!-- 数据源列表表格 -->
        <el-table
          ref="contentFormRef"
          v-loading="loading"
          :data="dataSourceList"
          tooltip-effect="dark myTooltips"
          :height="440"
        >
          <!-- 序号列：显示行号 -->
          <el-table-column label="序号" width="60" type="index"></el-table-column>
          
          <!-- 数据源名称列 -->
          <el-table-column label="数据源名称" prop="name" min-width="60" show-overflow-tooltip />
          
          <!-- 数据源类型列 -->
          <el-table-column label="数据源类型" prop="typeName" min-width="50" show-overflow-tooltip />
          
          <!-- 创建时间列 -->
          <el-table-column label="创建时间" prop="createTime" min-width="50" show-overflow-tooltip />
          
          <!-- 更新时间列 -->
          <el-table-column label="更新时间" prop="updateTime" min-width="50" show-overflow-tooltip />
          
          <!-- 操作列：编辑和删除操作 -->
          <el-table-column fixed="right" label="操作" width="160">
            <template #default="scope">
              <!-- 编辑按钮：打开编辑数据源对话框 -->
              <el-button link type="primary" @click="handleAdd(scope.row)">编辑</el-button>
              
              <!-- 删除按钮：删除当前数据源 -->
              <el-button link type="danger"  @click="handleDelete(scope.row)">删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        
        <!-- ==================== 分页组件区域 ==================== -->
        <pagination
          v-if="total > 0"
          v-model:total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-card>
    </div>
    
    <!-- ==================== 新增/编辑数据源对话框 ==================== -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" destroy-on-close append-to-body width="600px" @close="cancel">
      <!-- 数据源表单 -->
      <el-form ref="formRef" :model="form" :rules="datasourceMangleRlules" label-width="100px">
        <!-- 数据源类型选择 -->
        <el-form-item label="类型" prop="type" >
          <el-select v-model="form.type" placeholder="请选择" style="width: 600px">
            <el-option v-for="dict in dbTypeData" :key="dict.type" :label="dict.typeName" :value="dict.type" />
          </el-select>
        </el-form-item>
        
        <!-- 数据源名称输入 -->
        <el-form-item label="数据源名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入数据源名称" />
        </el-form-item>
        
        <!-- 主机地址输入 -->
        <el-form-item label="主机" prop="ip">
          <el-input v-model="form.ip" placeholder="请输入主机" />
        </el-form-item>
        
        <!-- 端口输入 -->
        <el-form-item label="端口" prop="port">
          <el-input v-model="form.port"  placeholder="请输入端口" />
        </el-form-item>
        
        <!-- 初始数据库输入 -->
        <el-form-item label="初始数据库" prop="dbSchema">
          <el-input v-model="form.dbSchema"  placeholder="请输入初始数据库" />
        </el-form-item>
        
        <!-- 用户名输入 -->
        <el-form-item label="用户名" prop="userName" required>
          <el-input v-model="form.userName"  placeholder="请输入用户名" />
        </el-form-item>
        
        <!-- 密码输入 -->
        <el-form-item label="密码" prop="pwd" required>
          <el-input v-model="form.pwd"  placeholder="请输入密码" type="password" />
        </el-form-item>
      </el-form>
      
      <!-- 对话框底部按钮 -->
      <template #footer>
        <div class="dialog-footer">
          <!-- 取消按钮：关闭对话框并重置表单 -->
          <el-button @click="cancel">取 消</el-button>
          
          <!-- 确定按钮：提交表单数据 -->
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="columnManage" lang="ts">
/**
 * ==================== 数据源管理页面脚本 ====================
 * 功能：管理系统的数据源配置，包括新增、编辑、删除和查询操作
 */

// ==================== 导入模块和类型定义 ====================
import { ElForm,FormRules } from 'element-plus';           // Element Plus表单组件
import { ComponentInternalInstance } from 'vue';           // Vue组件内部实例类型
import { getDataSourceList, saveDataSource, updDataSource, deleteDataSource, getDataSourceDetail } from '@/api/system/dataSource/index';  // 数据源API接口

// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ==================== 查询参数定义 ====================
const queryParams = ref<any>({ 
  pageNum: 1,                               // 当前页码
  pageSize: 10,                             // 每页条数
  keyword: '',                              // 搜索关键词
})

// ==================== 组件引用定义 ====================
const queryFormRef = ref(ElForm)             // 查询表单引用
const formRef = ref(ElForm)                 // 数据源表单引用

// ==================== 页面状态定义 ====================
const showSearch = ref(true)                // 是否显示搜索表单
const total = ref(0)                        // 数据总条数
const dataSourceList = ref([])              // 数据源列表数据
const loading = ref(true)                   // 加载状态

// ==================== 对话框状态定义 ====================
const dialog = reactive<DialogOption>({
  visible: false,                           // 对话框可见性
  title: ''                                 // 对话框标题
})

// ==================== 数据源类型选项数据 ====================
const dbTypeData = ref([
   {"type":"0", "typeName":"hologres数据库"},
   {"type":"1", "typeName":"mysql数据库"}
])

// ==================== 表单数据初始化 ====================
const initFormData = {
  id: "",                                   // 数据源ID
  type: "",                                 // 数据源类型
  name: "",                                 // 数据源名称
  ip: "",                                   // 主机地址
  port: "",                                 // 端口号
  dbSchema: "",                             // 初始数据库
  userName: "",                             // 用户名
  pwd: ""                                   // 密码
}

// ==================== 表单数据响应式定义 ====================
const data = reactive<any>({ 
  form: { ...initFormData }                // 表单数据对象
})
const { form } = toRefs(data)              // 解构响应式数据

// ==================== 表单验证规则 ====================
const datasourceMangleRlules: FormRules = {
  type: [{required: true, trigger: "blur", message: "请选择数据源类型！"}],     // 类型必填验证
  name: [{ required: true, trigger: 'blur', message: '请输入数据源名称！' }],   // 名称必填验证
  ip: [{ required: true, trigger: 'blur', message: '请输入主机Ip！' }],         // IP必填验证
  port: [{ required: true, trigger: 'change', message: '请输入端口！' }],       // 端口必填验证
  userName: [{ required: true, trigger: 'blur', message: '请输入用户名！' }],   // 用户名必填验证
  pwd: [{ required: true, trigger: 'change', message: '请输入密码！' }]        // 密码必填验证
}

/**
 * 提交表单数据
 * 验证表单数据并保存或更新数据源
 */
const submitForm = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      // 根据表单是否有ID判断是新增还是更新操作
      form.value.id ? await updDataSource(form.value) : await saveDataSource(form.value);
      
      // 显示操作成功消息
      proxy?.$modal.msgSuccess("操作成功");
      
      // 关闭对话框并刷新列表
      dialog.visible = false;
      getList();
    }
  })
};

/**
 * 执行搜索操作
 * 重置页码并查询数据源列表
 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;           // 重置页码为第一页
  getList();                              // 执行查询
};

/**
 * 重置搜索条件
 * 清空表单字段并重新查询
 */
const resetQuery = () => {
  queryFormRef.value.resetFields();        // 重置表单字段
  handleQuery();                          // 执行搜索
};

/**
 * 查询数据源列表
 * 根据当前查询参数获取数据源列表数据
 */
const getList = async () => {
  loading.value = true;                   // 设置加载状态
  
  // 构建查询参数
  let params = {
    ...queryParams.value                   // 展开查询参数对象
  };
  
  // 调用API获取数据
  const res = await getDataSourceList(params);
  dataSourceList.value = res.rows;        // 设置表格数据
  total.value = res.total;                // 设置总条数
  loading.value = false;                  // 取消加载状态
};

/**
 * 删除数据源操作
 * @param {Object} row - 数据源行数据
 */
const handleDelete = async (row?: any) => { 
  // 显示确认对话框
  await proxy?.$modal.confirm('确定删除该数据源？');
  
  // 调用删除API
  await deleteDataSource({id: row.id});
  
  // 刷新列表并显示成功消息
  getList();
  proxy?.$modal.msgSuccess('删除成功');
};

/**
 * 取消操作
 * 关闭对话框并重置表单数据
 */
const cancel = () => {
  form.value = { ...initFormData };        // 重置表单数据
  formRef.value.resetFields();            // 重置表单验证
  dialog.visible = false;                 // 关闭对话框
}

/**
 * 新增/编辑数据源操作
 * @param {Object} row - 数据源行数据（空对象表示新增）
 */
const handleAdd = async(row: any) => { 
  dialog.visible = true;                  // 显示对话框
  dialog.title = !!row ? '编辑' : '新增';   // 设置对话框标题
  
  // 如果是编辑操作，填充表单数据
  if(!!row) form.value = JSON.parse(JSON.stringify(row));
}

/**
 * 组件挂载时初始化
 * 页面加载时自动查询数据源列表
 */
onMounted(() => {
  getList();                              // 初始化查询数据源列表
});
</script>

<!-- ==================== 全局工具提示样式 ==================== -->
<style lang="scss">
.myTooltips {
  max-width: 400px;                       // 工具提示最大宽度
}
</style>

<!-- ==================== 数据源管理页面样式 ==================== -->
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';           // 导入样式变量

/* ==================== 卡片头部样式覆盖 ==================== */
:deep(.user-table .el-card__header) {
  margin-top: 12px;                       // 卡片头部上边距
}

/* ==================== 图标样式 ==================== */
.iconfont.icon-xinxi-quan {
  margin: 0 5px;                          // 图标外边距
  font-size: 14px;                        // 图标字体大小
  color: var(--el-color-primary);         // 图标颜色（主色调）
}
</style>