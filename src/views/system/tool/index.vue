<template>
  <!-- ============================== 页面主容器 (Main Page Container) ============================== -->
  <div class="index-page-data">
    <!-- ============================== 页面头部区域 (Page Header Area) ============================== -->
    <div class="top">
      <!-- 页面标题 (Page Title) -->
      <h1>应用管理</h1>
    </div>
    
    <!-- ============================== 用户表格容器 (User Table Container) ============================== -->
    <div class="user-table merge-panel">
      <!-- ============================== 搜索表单区域 (Search Form Area) ============================== -->
      <!-- 搜索区域过渡动画效果 (Search Area Transition Animation) -->
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <!-- 搜索表单容器 (Search Form Container) -->
        <div class="search-form" v-show="showSearch">
          <!-- 搜索表单 (Search Form) -->
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" @submit.native.prevent>
            <!-- 应用名称搜索项 (Application Name Search Item) -->
            <el-form-item label="名称" prop="toolName">
              <el-input
                v-model="queryParams.toolName"
                placeholder="请输入应用名称"
                clearable
                style="width: 160px"
                @blur="handleQuery"
                @keyup.enter.native="(event:any)=>event.target.blur()"
               />
            </el-form-item>
          </el-form>
        </div>
      </transition>
      
      <!-- ============================== 数据展示卡片 (Data Display Card) ============================== -->
      <el-card shadow="never">
        <!-- ============================== 卡片头部操作区域 (Card Header Operation Area) ============================== -->
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <!-- 新增按钮 (Add Button) -->
              <el-button type="primary" @click="handleAdd('')">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
              </el-button>
            </el-col>
          </el-row>
        </template>
        
        <!-- ============================== 工具数据表格 (Tool Data Table) ============================== -->
        <el-table
          ref="contentFormRef"
          v-loading="loading"
          :data="toolList"
          tooltip-effect="dark myTooltips"
        >
          <!-- 序号列 (已注释) (Serial Number Column - Commented Out) -->
          <!-- <el-table-column label="序号" width="60" type="index"></el-table-column> -->
          
          <!-- 应用名称列 (Application Name Column) -->
          <el-table-column label="名称" prop="toolName" min-width="60" show-overflow-tooltip />
          
          <!-- 更新人列 (Update By Column) -->
          <el-table-column label="更新人" prop="updateByName" min-width="120" />
          
          <!-- 更新时间列 (Update Time Column) -->
          <el-table-column label="更新时间" prop="updateTime" min-width="160" />
          
          <!-- ============================== 操作列 (Operation Column) ============================== -->
          <el-table-column fixed="right" label="操作" width="140">
            <template #default="scope">
              <!-- 编辑按钮 (Edit Button) -->
              <el-button link type="primary" @click="handleAdd(scope.row)">编辑</el-button>
              <!-- 删除按钮 (Delete Button) -->
              <el-button link type="danger"  @click="handleDelete(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- ============================== 分页组件 (Pagination Component) ============================== -->
        <pagination
          v-if="total > 0"
          v-model:total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-card>
    </div>
    
    <!-- ============================== 新增/编辑工具对话框 (Add/Edit Tool Dialog) ============================== -->
    <el-dialog title="应用新增/编辑" v-model="dialog.visible" destroy-on-close append-to-body width="600px" @close="cancel">
      <!-- ============================== 表单内容区域 (Form Content Area) ============================== -->
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="140px">
        <!-- 应用名称（中文）表单项 (Application Name (Chinese) Form Item) -->
        <el-form-item label="应用名称（中文）" prop="toolName">
          <el-input v-model="form.toolName" placeholder="请输入应用名称" :maxlength="100" />
        </el-form-item>
        
        <!-- 应用介绍（中文）表单项 (Application Description (Chinese) Form Item) -->
        <el-form-item label="应用介绍（中文）" prop="toolDesc">
          <el-input v-model="form.toolDesc" type="textarea" :rows="2" :maxlength="500" show-word-limit placeholder="请输入应用介绍" />
        </el-form-item>
        
        <!-- 应用名称（英文）表单项 (Application Name (English) Form Item) -->
        <el-form-item label="应用名称（英文）" prop="toolEnName">
          <el-input v-model="form.toolEnName" placeholder="请输入应用名称" :maxlength="100" />
        </el-form-item>
        
        <!-- 应用介绍（英文）表单项 (Application Description (English) Form Item) -->
        <el-form-item label="应用介绍（英文）" prop="toolEnDesc">
          <el-input v-model="form.toolEnDesc" type="textarea" :rows="2" :maxlength="500" show-word-limit placeholder="请输入应用介绍" />
        </el-form-item>
        
        <!-- 应用地址表单项 (Application URL Form Item) -->
        <el-form-item label="应用地址" prop="toolUrl">
          <el-input v-model="form.toolUrl" placeholder="请输入应用地址" />
        </el-form-item>
        
        <!-- 模块代码表单项 (Module Code Form Item) -->
        <el-form-item label="模块代码">
          <el-input v-model.trim="form.roleModuleCode" placeholder="请输入模块代码" />
        </el-form-item>
        
        <!-- ============================== 应用封面上传区域 (Application Cover Upload Area) ============================== -->
        <el-form-item label="应用封面" prop="toolImgUrl">
          <!-- 文件上传容器 (File Upload Container) -->
          <div class="upload">
            <!-- 图片上传组件 (Image Upload Component) -->
            <el-upload action="#" list-type="picture-card" accept=".jpg,.JPG,.png,.PNG,.JPEG,.jpeg" :auto-upload="false" :limit="1"
              :on-preview="handlePictureCardPreview" :on-change="imgPcHandleChange" :on-remove="handleRemove"
              :file-list="fileList" :class="{ 'hide': hideUploadBtn }">
              <!-- 上传按钮图标 (Upload Button Icon) -->
              <p>
                <el-icon><Plus /></el-icon>
              </p>
            </el-upload>
            
            <!-- 上传提示信息 (Upload Tip Information) -->
            <div class="upload-tip">
              <i class="iconfont icon-xinxi-quan"></i>
              <div class="tip-text">
                <p>支持上传jpg、png格式，大小不可超过2M，建议尺寸400*225px</p>
              </div>
            </div>
          </div>
        </el-form-item>
      </el-form>
      
      <!-- ============================== 对话框底部操作区域 (Dialog Footer Operation Area) ============================== -->
      <template #footer>
        <div class="dialog-footer">
          <!-- 取消按钮 (Cancel Button) -->
          <el-button @click="cancel">取 消</el-button>
          <!-- 确定按钮 (Confirm Button) -->
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
    
    <!-- ============================== 图片预览对话框 (Image Preview Dialog) ============================== -->
    <el-dialog title="预览" v-model="dialogPicVisible" width="400px">
      <img w-full :src="dialogImageUrl" alt="" style="width: 100%;height: 225px;object-fit: scale-down;" />
    </el-dialog>
  </div>
</template>

<script setup name="toolManage" lang="ts">
// ============================== 依赖导入说明 (Dependency Import Description) ==============================
import { ElForm } from 'element-plus';
import { ComponentInternalInstance } from 'vue';
import { uploadFile } from "@/api/marketManage/marketManage"; // 文件上传API (File Upload API)
import { getHomepageTool, saveHomePageTool, delHomePageTool } from '@/api/system/tool/index'; // 工具管理API (Tool Management API)
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ============================== 响应式数据定义 (Reactive Data Definition) ==============================
// 查询参数 (Query Parameters)
const queryParams = ref<any>({
  pageNum: 1,
  pageSize: 20,
  toolName: '',
});

// 表单引用 (Form References)
const queryFormRef = ref(ElForm);
const showSearch = ref(true); // 搜索框显示状态 (Search Box Display State)
const total = ref(0); // 总记录数 (Total Records)
const toolList = ref([]); // 工具列表数据 (Tool List Data)
const loading = ref(true); // 加载状态 (Loading State)
const formRef = ref(ElForm); // 表单引用 (Form Reference)

// 对话框配置 (Dialog Configuration)
const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

// ============================== 初始化表单数据 (Initialize Form Data) ==============================
const initFormData = {
  id: "", // 工具ID (Tool ID)
  toolUrl: "", // 应用地址 (Application URL)
  toolName: "", // 应用名称（中文）(Application Name (Chinese))
  toolDesc: "", // 应用介绍（中文）(Application Description (Chinese))
  toolEnName: "", // 应用名称（英文）(Application Name (English))
  toolEnDesc: "", // 应用介绍（英文）(Application Description (English))
  toolImgUrl: "", // 应用封面图片URL (Application Cover Image URL)
  roleModuleCode: '' // 模块代码 (Module Code)
}

// 文件上传相关数据 (File Upload Related Data)
const fileList = ref<any>([]); // 文件列表 (File List)
const hideUploadBtn = ref(false); // 隐藏上传按钮状态 (Hide Upload Button State)
const dialogPicVisible = ref(false); // 图片预览对话框显示状态 (Image Preview Dialog Display State)
const dialogImageUrl = ref(''); // 预览图片URL (Preview Image URL)

// 表单数据和验证规则 (Form Data and Validation Rules)
const data = reactive<any>({
  form: { ...initFormData }, // 表单数据 (Form Data)
  formRules: { // 表单验证规则 (Form Validation Rules)
    toolName: [{ required: true, message: '请输入应用名称', trigger: 'blur' }],
    toolDesc: [{ required: true, message: '请输入应用介绍', trigger: 'blur' }],
    toolEnName: [{ required: true, message: '请输入应用名称', trigger: 'blur' }],
    toolEnDesc: [{ required: true, message: '请输入应用介绍', trigger: 'blur' }],
    toolUrl: [{ required: true, message: '请输入应用地址', trigger: 'blur' }],
    toolImgUrl: [{ required: true, message: '' }],
  }
})

const { form, formRules } = toRefs(data)

// ============================== 图片上传处理函数 (Image Upload Handler Function) ==============================
/**
 * 图片上传处理函数 (Image Upload Handler Function)
 * @param file 当前选择的文件 (Current Selected File)
 * @param fileList 文件列表 (File List)
 * @returns 是否通过验证 (Whether Pass Validation)
 */
const imgPcHandleChange = (file:any, fileList:any) => {
  // 文件格式验证 (File Format Validation)
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info('请上传png/jpg格式的图片！');
    fileList.pop();
    return false
  } else if (file.size / 1024 / 1024 > 2) {
    ElMessage.info('图片大小不能超过2M！')
    fileList.pop();
    return false
  }

  // 更新文件列表 (Update File List)
  fileList.value = [...fileList];
  let formData = new FormData();
  formData.append('file', file.raw);
  
  // 上传图片 (Upload Image)
  uploadFile(formData).then((res:any) => {
    console.log(res, 'res');
    if (res.code == 200) {
      form.value.toolImgUrl = res.data.fileUrl;
      ElMessage.success("上传成功");
    }
  })
  
  // 控制上传按钮显示 (Control Upload Button Display)
  hideUploadBtn.value = fileList.value.length >= 1;
}

// ============================== 图片预览处理函数 (Image Preview Handler Function) ==============================
/**
 * 图片预览处理函数 (Image Preview Handler Function)
 * @param file 要预览的文件 (File to Preview)
 */
const handlePictureCardPreview = (file:any) => {
  dialogImageUrl.value = file.url || ''
  dialogPicVisible.value = true
}

// ============================== 文件移除处理函数 (File Remove Handler Function) ==============================
/**
 * 文件移除处理函数 (File Remove Handler Function)
 * @param file 被移除的文件 (Removed File)
 * @param fileList 更新后的文件列表 (Updated File List)
 */
const handleRemove = (file:any, fileList:any) => {
  form.value.toolImgUrl = '';
  fileList.value = [...fileList];
  hideUploadBtn.value = fileList.length >= 1;
}

// ============================== 表单提交函数 (Form Submit Function) ==============================
/**
 * 表单提交函数 (Form Submit Function)
 * 处理新增/编辑工具的表单提交 (Handle Form Submission for Add/Edit Tool)
 */
const submitForm = () => {
  // 封面图片必填验证 (Cover Image Required Validation)
  if(!form.value.toolImgUrl) {
    ElMessage({ type: 'error', message: '请上传应用封面！' });
    return;
  }
  
  // 表单验证 (Form Validation)
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      // 保存工具数据 (Save Tool Data)
      await saveHomePageTool(form.value);
      proxy?.$modal.msgSuccess("操作成功");
      dialog.visible = false;
      getList();
    }
  })
};

// ============================== 搜索处理函数 (Search Handler Function) ==============================
/**
 * 搜索处理函数 (Search Handler Function)
 * 执行工具列表搜索 (Execute Tool List Search)
 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

// ============================== 获取列表数据函数 (Get List Data Function) ==============================
/**
 * 获取列表数据函数 (Get List Data Function)
 * 获取工具管理列表数据 (Get Tool Management List Data)
 */
const getList = async () => {
  loading.value = true;
  let params = {
    ...queryParams.value
  };
  const res = await getHomepageTool(params);
  toolList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

// ============================== 删除按钮操作函数 (Delete Button Operation Function) ==============================
/**
 * 删除按钮操作函数 (Delete Button Operation Function)
 * 处理删除工具操作 (Handle Delete Tool Operation)
 * @param row 要删除的数据行 (Data Row to Delete)
 */
const handleDelete = async (row?: any) => {
  await proxy?.$modal.confirm('确定删除该数据项？');
  await delHomePageTool({id: row.id});
  getList();
  proxy?.$modal.msgSuccess('删除成功');
};

// ============================== 取消按钮操作函数 (Cancel Button Operation Function) ==============================
/**
 * 取消按钮操作函数 (Cancel Button Operation Function)
 * 关闭对话框并重置表单 (Close Dialog and Reset Form)
 */
const cancel = () => {
  dialog.visible = false;
}

// ============================== 新增/编辑按钮操作函数 (Add/Edit Button Operation Function) ==============================
/**
 * 新增/编辑按钮操作函数 (Add/Edit Button Operation Function)
 * 处理新增和编辑工具操作 (Handle Add and Edit Tool Operations)
 * @param row 要编辑的数据行 (Data Row to Edit)
 */
const handleAdd = async(row: any) => {
  dialog.visible = true;
  dialog.title = !!row ? '编辑' : '新增';
  form.value = {};
  fileList.value = [];
  hideUploadBtn.value = false;
  
  // 编辑模式 (Edit Mode)
  if(!!row) {
    form.value = JSON.parse(JSON.stringify(row));
    fileList.value.length = 0;
    row.toolImgUrl && fileList.value.push({
      url: row.toolImgUrl,
    });
    hideUploadBtn.value = fileList.value.length >= 1;
  }
}

// ============================== 页面加载完成后的初始化 (Initialization After Page Load) ==============================
onMounted(() => {
  getList();
});
</script>

<!-- 全局样式定义 (Global Style Definition) -->
<style lang="scss">
.myTooltips {
  max-width: 400px;
}
</style>

<!-- 作用域样式定义 (Scoped Style Definition) -->
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// ============================== 表格容器样式 (Table Container Styles) ==============================
// 卡片头部样式调整 (Card Header Style Adjustment)
:deep(.user-table .el-card__header) {
  margin-top: 12px;
}

// ============================== 文件上传组件样式 (File Upload Component Styles) ==============================
// 图片上传卡片样式 (Picture Upload Card Style)
:deep(.el-upload--picture-card) {
  display: block;
  width: 70px;
  height: 70px;
  padding-top: 22px;
  text-align: center;
  background-color: #fff;

  >p {
    margin: 0;
    line-height: 24px;

    i {
      font-size: 24px;
      color: #666;
      &:hover {
        color: #2e7ce8;
      }
    }
  }
}

// ============================== 文件列表项样式 (File List Item Styles) ==============================
// 图片上传列表项样式 (Picture Upload List Item Style)
:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 70px;
  height: 70px;
  margin: 0;
}

// ============================== 隐藏上传按钮样式 (Hide Upload Button Styles) ==============================
.hide {
  // 隐藏上传按钮 (Hide Upload Button)
  :deep(.el-upload-list--picture-card .el-upload--picture-card) {
    display: none !important;
  }

  // 移除过渡动画 (Remove Transition Animation)
  :deep(.el-upload-list__item) {
    transition: none !important
  }
}

// ============================== 上传提示信息样式 (Upload Tip Information Styles) ==============================
.upload-tip {
  display: inline-flex;
  align-items: flex-start;
  //margin-top: 10px;

  >.iconfont {
    margin-right: 6px;
    margin-top: -4px;
    font-size: 16px;
    color: var(--el-color-primary);
  }

  .tip-text {
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-weight: 400;
    font-size: 12px;
    color: rgba(23, 26, 29, 0.8);

    >p {
      margin: 0;
      line-height: 25px;
    }
  }
}

// ============================== 上传提示文本样式 (Upload Tip Text Styles) ==============================
.upload-tip-text {
  font-family: 'PingFangSC-Regular', 'PingFang SC';
  font-weight: 400;
  font-size: 12px;
  color: rgba(23, 26, 29, 0.8);
}
</style>