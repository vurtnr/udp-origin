<template>
  <!-- 报告卡片申请对话框 -->
  <el-dialog
    v-model="applyVisible"
    @close="unReqService"
    :title="props.indexInfo.combinationName + getLangLabel('DATA-COMMON-0005')"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="800px"
  >
    <!-- 申请表单 -->
    <el-form label-width="100px">
      <!-- 服务类型选择 -->
      <el-form-item :label="`${getLangLabel('DATA-COMMON-0008')}`" class="mar-r-0">
        <el-checkbox-group v-model="form.type" @change="checkChange">
          <el-checkbox :value="value.langConfigId" name="type" v-for="value in groupList" :key="value.langConfigId">{{
            value.title }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <!-- 数据权限配置 -->
      <el-form-item :label="getLangLabel('DATA-COMMON-0009')" class="mar-r-0">
        <DataAuth :ids="(form.type || []).map(item => ({langConfigId: item}))" ref="dataAuthRef" />
      </el-form-item>
      <!-- 申请描述 -->
      <el-form-item :label="`${getLangLabel('DATA-COMMON-0006')}`" class="mar-r-0" required>
        <el-input
          type="textarea"
          :placeholder="getLangLabel('DATA-COMMON-0007')"
          maxlength="200"
          show-word-limit
          rows="4"
          v-model="form.applyDesc"
        ></el-input>
      </el-form-item>
    </el-form>
    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="unReqService">{{ getLangLabel('DATA-MARKET-0024') }}</el-button>
        <el-button type="primary" @click="submitForm">{{ getLangLabel('DATA-MARKET-0025') }} </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
// 导入API接口
import {
  getCombinationDetailReportLists
} from "@/api/marketManage/marketManage";
// 导入数据权限组件
import DataAuth from '@/views/mySubscription/components/dataAuth.vue'
// 导入语言配置
import useLanguage from "@/configs/language";
// 导入订阅组合API
import { subCombination } from "@/api/marketManage/marketManage";
// 导入表单统计API
import {addFormStatistics} from "@/api/marketManage/marketManage";
// 导入路由钩子
import { useRoute } from 'vue-router';
// 定义组件属性
const props = defineProps({
  indexInfo: {
    type: Object,
    // eslint-disable-next-line vue/require-valid-default-prop
    default: {},
  },
})
// 获取语言标签方法
const { getLangLabel } = useLanguage();
// 对话框显示状态
const applyVisible = ref(true);
// 服务组列表
const groupList = ref([])
// 表单数据
const form = ref({})
// 数据权限组件引用
const dataAuthRef = ref(null);
// 路由实例
const route = useRoute();
// 索引信息
const indexInfo = ref({
  type: '',
  langConfigId: props.indexInfo.langConfigId,
  langType: props.indexInfo.langType,
  name: props.indexInfo.indexName
});

// 复选框变化处理
const checkChange = (e) => {
  form.value.type = e
}
// 取消申请服务
const unReqService = () => {
  form.value = {}
  dataAuthRef.value = []
  applyVisible.value = false
}
// 获取URL查询参数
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
}
// 提交表单
const submitForm = async () => {
  if (form.value.applyDesc == '') {
    ElMessage.info(`${getLangLabel('DATA-MARKET-0046')}`);
    return;
  }
  let params = {
    langConfigId: props.indexInfo.langConfigId,
    applyDesc: form.value.applyDesc,
    subServices: groupList.value.filter(item => form.value.type.includes(item.langConfigId)),
    subMeas: dataAuthRef.value.subMeas,
  };
  /**全屏日志 */
  for(let item of form.value.type){
    addFormStatistics({opType:'24',busiId:item || '',anyDog:JSON.stringify({kpiId:getQueryParams().langConfigId || ''})});
  }
  const result = await subCombination(params);
  if (result.code == 200) {
    ElMessage.success(`${getLangLabel('DATA-MARKET-0031')}`);
    unReqService();
  }
}
// 获取服务选项
const getOptions = async () => {
  console.log('indexInfo')
  console.log(indexInfo)
  const params = { langConfigId: indexInfo.value.langConfigId, authFlag: indexInfo.value.authFlag }
  const res = await getCombinationDetailReportLists(params);
  if (res.code == 200) {
    groupList.value = res.data.filter(item => item.authFlag == '99');
  }
}
// 组件挂载后执行
onMounted(() => {
  getOptions()
})
</script>
<style lang="scss">
/* 基本信息对话框样式 */
.basic-info-dialog {
  .el-dialog__body {
    // height: 630px;
    min-height: 300px;
  }
}

/* 查看对话框样式 */
.view-dialog {
  .el-dialog__body {
    height: 650px;
  }
}
</style>
