<template>
  <!-- 保存为对话框主容器 -->
  <el-dialog
    v-model="applyVisible"
    @close="unReqService"
    :title="`${getLangLabel('DATA-WGY-WORKBENCH-027')}`"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="500px"
  >
    <!-- 保存为描述输入区域 -->
      <el-form-item :label="`${getLangLabel('DATA-WGY-WORKBENCH-028')}`" class="mar-r-0">
        <el-input v-model="applyDesc" @keyup.enter="submitForm"></el-input>
      </el-form-item>
    <!-- 按钮操作区域 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">{{ getLangLabel('DATA-MARKET-0024') }}</el-button>
        <el-button type="primary" @click="submitForm">{{ getLangLabel('WB-INDEX-NEWS-0004') }} </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
/**
 * 保存为对话框组件
 * 用于提供保存为功能的用户界面
 */

// 导入语言配置工具
import useLanguage from "@/configs/language";

// 获取语言标签工具函数
const { getLangLabel } = useLanguage();

// 事件定义
const emit = defineEmits(['confirm', 'cancel']);

// 响应式数据定义
const applyVisible = ref(true); // 对话框可见性状态
const applyDesc = ref(''); // 保存为描述内容

/**
 * 取消按钮点击事件
 * 触发取消事件并关闭对话框
 */
const cancel = () => {
  emit('cancel');
}

/**
 * 提交表单事件
 * 验证输入内容并触发确认事件
 */
const submitForm = async (event) => {
  if (applyDesc.value == '') {
    // 如果输入为空，提示用户输入描述
    ElMessage.info(`${getLangLabel('DATA-WGY-WORKBENCH-029')}`);
    return;
  }
  emit('confirm', applyDesc.value);
}

/**
 * 关闭对话框时执行的操作
 * 清理相关资源
 */
const unReqService = () => {
  // 清理相关资源或状态
}
</script>
<style lang="scss">
// 对话框样式定义
.basic-info-dialog {
  .el-dialog__body {
    // height: 630px; // 最小高度设置
    min-height: 300px;
  }
}

.view-dialog {
  .el-dialog__body {
    height: 650px; // 查看对话框高度设置
  }
}
</style>