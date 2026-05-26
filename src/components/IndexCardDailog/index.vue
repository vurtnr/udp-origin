<template>
  <!-- 指标卡片申请对话框组件 -->
  <el-dialog
    v-model="applyVisible"
    @close="unReqService"
    :title="`${getLangLabel('DATA-MARKET-0044')}`"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="500px">
    <!-- 表单容器 -->
    <el-form>
      <!-- 指标名称字段 -->
      <el-form-item :label="`${getLangLabel('DATA-MARKET-0045')}`" class="mar-r-0">
        <el-input v-model="indexInfo.name" disabled></el-input>
      </el-form-item>
      <!-- 申请描述字段 -->
      <el-form-item :label="`${getLangLabel('DATA-MARKET-0022')}`" class="mar-r-0" required>
        <el-input
          v-model="applyDesc"
          type="textarea"
          :autosize="{ minRows: 4, maxRows: 8 }"
          maxlength="200"
          show-word-limit
          :placeholder="`${getLangLabel('DATA-MARKET-0023')}`"
          clearable />
      </el-form-item>
    </el-form>
    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="unReqService">{{ getLangLabel('DATA-MARKET-0024') }}</el-button>
        <el-button type="primary" @click="submitForm" :loading="loading">{{ getLangLabel('DATA-MARKET-0025') }} </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
// 导入API
import { subIndex } from "@/api/dataMarket/dataMarket";
import { addFormStatistics } from "@/api/marketManage/marketManage";
// 导入国际化工具
import useLanguage from "@/configs/language";
// 导入Vue组合式API
import { ref } from 'vue';
// 导入Element Plus消息组件
import { ElMessage } from 'element-plus';

const emit = defineEmits(['confirm', 'cancel']);
// 定义组件属性
const props = defineProps({
  /**
   * 指标信息对象
   */
  indexInfo: {
    type: Object,
    // eslint-disable-next-line vue/require-valid-default-prop
    default: {},
  },

});

// 使用国际化工具
const { getLangLabel } = useLanguage();

//请求发起loading
const loading = ref(false);

// 响应式变量：对话框可见性
const applyVisible = ref(true);

// 控制台打印属性（调试用）
console.log(props);

// 响应式变量：指标信息
const indexInfo = ref({
  type: '',
  langConfigId: props.indexInfo.langConfigId,
  langType: props.indexInfo.langType,
  name: props.indexInfo.indexName
});

// 响应式变量：申请描述
const applyDesc = ref('');

/**
 * 关闭对话框并重置表单
 */
const unReqService = () => {
  indexInfo.value.langConfigId = '';
  indexInfo.value.name = '';
  indexInfo.value.langType = '';
  applyDesc.value = '';
  applyVisible.value = false;
};

/**
 * 获取URL查询参数
 * @returns {Object} 查询参数对象
 */
const getQueryParams = () => {
  const params = {};
  const search = window.location.search.slice(1); // 去掉开头的?
  if (search) {
    search.split('&').forEach(item => {
      const [key, value] = item.split('=');
      params[key] = decodeURIComponent(value); // 解码中文
    });
  }
  return params;
};

/**
 * 提交申请表单
 */
const submitForm = async () => {
  // 验证申请描述是否为空

  if (applyDesc.value == '') {
    ElMessage.info(`${getLangLabel('DATA-MARKET-0046')}`);
    return;
  }

  // 准备提交参数
  let params = {
    indexLangConfigId: indexInfo.value.langConfigId,
    langType: indexInfo.value.langType,
    applyDesc: applyDesc.value
  };

  /**全屏日志 */
  if(props.indexInfo.origin === 'data-market'){
    addFormStatistics({opType:'27',busiId:indexInfo.value.langConfigId || ''});
  }else if(props.indexInfo.origin === 'card-detail'){
    addFormStatistics({opType:'26',busiId:indexInfo.value.langConfigId || '',anyDog:JSON.stringify({kpiId:getQueryParams().langConfigId || ''})});
  }else if(props.indexInfo.origin === 'report-detail'){
    addFormStatistics({opType:'15',busiId:indexInfo.value.langConfigId || '',anyDog:JSON.stringify({comId:props.indexInfo.combLangConfigId || '',formId:props.indexInfo.singleLangConfigId || ''})});
  }

  loading.value = true;
  let result: any = {};
  // 提交申请
  try{
    result = await subIndex(params);
  }catch(err: any){
    console.error(err);
    ElMessage.error(err.msg || err.message || '申请失败');
  }finally{
    loading.value = false;
  }
  if (result.code == 200) {
    ElMessage.success(`${getLangLabel('DATA-MARKET-0031')}`);
    unReqService();
    emit('confirm', applyDesc.value);
  }

};
</script>
<style lang="scss">
/* 基础信息对话框样式 */
.basic-info-dialog {
  .el-dialog__body {
    // height: 630px;
    min-height: 300px; /* 最小高度 */
  }
}

/* 查看对话框样式 */
.view-dialog {
  .el-dialog__body {
    height: 650px; /* 固定高度 */
  }
}
</style>
