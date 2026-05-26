<template>
  <!-- 栏目管理页面主容器 -->
  <div class="index-page-data">
    <!-- 页面顶部标题区域 -->
    <div class="top">
      <h1>栏目管理</h1>
    </div>
    
    <!-- 表格内容区域 -->
    <div class="user-table merge-panel">
      <!-- 功能说明区域 -->
      <div class="sub-title-sty">
        <i class="iconfont icon-xinxi-quan"></i>
        <span>支持对内容文章的分类栏目进行维护管理</span>
      </div>
      
      <!-- 数据卡片 -->
      <el-card shadow="never">
        <!-- 卡片头部操作区域 -->
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <!-- 新增按钮 -->
              <el-button type="primary" @click="handleAdd">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
              </el-button>
            </el-col>
          </el-row>
        </template>
        
        <!-- 栏目列表表格 -->
        <el-table
          ref="contentFormRef"
          v-loading="loading"
          :data="columnList"
          tooltip-effect="dark myTooltips"
          :height="440"
        >
          <!-- 序号列 -->
          <el-table-column label="序号" width="60" type="index"></el-table-column>
          
          <!-- 栏目名称列 -->
          <el-table-column label="栏目名称" prop="columnName" min-width="180" show-overflow-tooltip />
          
          <!-- 栏目描述列 -->
          <el-table-column label="描述" prop="columnDesc" min-width="240" show-overflow-tooltip />
          
          <!-- 排序数列 -->
          <el-table-column label="排序" prop="sort" min-width="50" show-overflow-tooltip />
          
          <!-- 操作列 -->
          <el-table-column fixed="right" label="操作" width="160">
            <template #default="scope">
              <!-- 编辑按钮 -->
              <el-button link type="primary" @click="handleAdd(scope.row)">编辑</el-button>
              <!-- 删除按钮 -->
              <el-button
                link
                type="danger"
                :disabled="scope.row.id == '1'"
                @click="handleDelete(scope.row)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
    
    <!-- 新增/编辑对话框 -->
    <el-dialog 
      :title="dialog.title" 
      v-model="dialog.visible" 
      destroy-on-close 
      :close-on-click-modal="false"
      :close-on-press-escape="false" 
      append-to-body 
      width="600px" 
      @close="cancel" 
    >
      <!-- 表单 -->
      <el-form ref="formRef" :model="form" :rules="rules" label-width="150px">
        <!-- 栏目名称（中文） -->
        <el-form-item label="栏目名称（中文）" prop="columnName" required>
          <el-input v-model="form.columnName" maxlength="10" show-word-limit placeholder="请输入栏目名称（中文）" />
        </el-form-item>
        
        <!-- 栏目名称（英文） -->
        <el-form-item label="栏目名称（英文）" prop="columnEnName" required>
          <el-input v-model="form.columnEnName" maxlength="100" show-word-limit placeholder="请输入栏目名称（英文）" />
        </el-form-item>
        
        <!-- 栏目描述 -->
        <el-form-item label="描述" prop="columnDesc">
          <el-input 
            v-model="form.columnDesc" 
            type="textarea" 
            :autosize="{ minRows: 4, maxRows: 8 }" 
            maxlength="200" 
            show-word-limit 
            placeholder="请输入描述" 
          />
        </el-form-item>
        
        <!-- 排序 -->
        <el-form-item label="排序" prop="sort">
          <el-input-number 
            :controls="false"   
            @change="validatePositiveInteger" 
            v-model="form.sort" 
            show-word-limit 
            placeholder="请输入排序" 
          />
        </el-form-item>
      </el-form>
      
      <!-- 对话框底部按钮 -->
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="columnManage" lang="ts">
// 导入必要的组件和API
import { ElForm } from 'element-plus';
import { ComponentInternalInstance, getCurrentInstance,ref, reactive, toRefs, onMounted } from 'vue';
import { getColumnList, deleteColumn, saveColumn, updColumn, checkRepeatName } from '@/api/column/index';

// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 定义响应式数据
const columnList = ref([]); // 栏目列表数据
const loading = ref(true); // 表格加载状态
const formRef = ref<typeof ElForm>(); // 表单引用

// 对话框配置
const dialog = reactive<DialogOption>({
  visible: false, // 对话框可见性
  title: '' // 对话框标题
});

// 表单初始数据
const initFormData = {
  id: "",
  columnName: "",
  columnDesc: ""
};

// 正整数验证函数
const validatePositiveInteger = (value: number) => {
  if (value < 1 || !Number.isInteger(value)) {
    form.value.sort = ''; // 清空输入框
    proxy?.$modal.msgWarning('排序字段请输入正整数');
  }
};

/**
 * 验证栏目名称是否重复
 * @param rule - 验证规则对象
 * @param value - 栏目名称值
 * @param callback - 验证回调函数
 */
const validateName = async (rule: any, value: string, callback: any) => {
  if(value==undefined){
    callback('请输入栏目名称');
  }
  value = value.replace(/\s+/g, "");
  if (!value) {
    callback('请输入栏目名称');
  }
  else {
    const params = {name: value, enName: value}
    await checkRepeatName(params).then(() => {
      callback();
    }).catch(() => {
      callback('栏目名称已存在');
    })
  }
};

// 表单数据和验证规则
const data = reactive<any>({
  form: { ...initFormData }, // 表单数据
  rules: {
    columnName: [{ required: true, validator: validateName, trigger: "blur" }],
    columnEnName: [{ required: true, validator: validateName, trigger: "blur" }]
  } // 验证规则
});

// 解构响应式数据
const { form, rules } = toRefs(data);

/**
 * 查询栏目列表
 */
const getList = async () => {
  loading.value = true;
  const res = await getColumnList();
  columnList.value = res.data;
  loading.value = false;
};

/**
 * 删除按钮操作
 * @param row - 要删除的栏目数据
 */
const handleDelete = async (row?: any) => {
  await proxy?.$modal.confirm('确定删除该栏目？');
  await deleteColumn({id: row.id});
  getList();
  proxy?.$modal.msgSuccess('删除成功');
};

/**
 * 取消按钮操作
 */
const cancel = () => {
  dialog.visible = false;
};

/**
 * 新增/编辑按钮操作
 * @param row - 要编辑的栏目数据对象，新增时为undefined
 */
const handleAdd = async(row?: any) => {
  dialog.visible = true;
  dialog.title = row ? '修改' : '添加';
  if(row) form.value = JSON.parse(JSON.stringify(row));
};

/**
 * 提交按钮操作
 */
const submitForm = () => {
  // 验证排序字段是否为正整数
  if (form.value.sort < 1 || !Number.isInteger(form.value.sort)) {
    form.value.sort = ''; // 清空输入框
    proxy?.$modal.msgWarning('排序字段请输入正整数');
    return;
  }

  // 验证表单
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      // 根据是否有ID判断是新增还是修改
      form.value.id ? await updColumn(form.value) : await saveColumn(form.value);
      proxy?.$modal.msgSuccess("操作成功");
      dialog.visible = false;
      getList(); // 重新加载列表
    }
  });
};

/**
 * 组件挂载时执行
 */
onMounted(() => {
  getList(); // 加载栏目列表
});
</script>
<style lang="scss">
/* 自定义工具提示样式 */
.myTooltips {
  max-width: 400px;
}
</style>

<style lang="scss" scoped>
/* 导入变量样式 */
@import '@/assets/styles/variables.module.scss';

/* 自定义卡片头部样式 */
:deep(.user-table .el-card__header) {
  margin-top: 12px;
}

/* 自定义图标样式 */
.iconfont.icon-xinxi-quan {
  margin: 0 5px;
  font-size: 14px;
  color: var(--el-color-primary);
}
</style>

