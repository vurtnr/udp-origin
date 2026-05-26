<template>
  <div class="index-page-data">
    <div class="top">
      <p>临时分配</p>
    </div>
    <div class="user-table merge-panel">
      <el-form ref="roleFormRef" label-width="auto" :model="subForm">
        <el-form-item label prop="type">
          <el-radio-group v-model="subForm.type">
            <el-radio value="0">报告</el-radio>
            <el-radio value="1">报表</el-radio>
            <el-radio value="2">指标卡片</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="选择要分配的" prop="busiId">
          <el-select  v-if="subForm.type === '0'" v-model="subForm.busiId" placeholder="请选择报告（这里面查询的是已上架的）" clearable>
            <el-option v-for="item in reportList" :key="item.reportId" :label="item.reportName" :value="item.reportId"></el-option>
          </el-select>
          <el-select v-else-if="subForm.type === '1'" v-model="subForm.busiId" placeholder="请选择报表（这里面查询的是已上架的）" clearable>
             <el-option v-for="item in serviceList" :key="item.id" :label="item.title" :value="item.id"></el-option>
          </el-select>
          <el-select v-else v-model="subForm.busiId" placeholder="请选择指标卡片（这里面查询的是已上架的）" clearable>
             <el-option v-for="item in indexList" :key="item.id" :label="item.indexName" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="分配给" prop="busiId">
          <el-input v-model="subForm.userName" placeholder="输入工号，如果不知道的话，可以在天讯上面查看" ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSubmit">提交</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup name="ContentManage" lang="ts">
import { ComponentInternalInstance } from 'vue';
import { ElForm, DateModelType } from 'element-plus';
import {getOnlineReport} from "@/api/dataReport/report";
import {getShowServiceList} from "@/api/dataMarket/dataMarket";
import {getDataMarketIndex,saveTmpSubInfo} from "@/api/dataIndex";
import { ElLoading } from 'element-plus'

const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const roleFormRef = ref(ElForm);
const queryFormRef = ref(ElForm);
const contentFormRef = ref(ElForm);
const fullscreenLoading = ref(false)


const subForm = reactive<any>({
  busiId: '',
  type: '0',
  userName: ''
}); // any - 提交表单对象 (object)

const serviceList = ref<any>([]); // any - 服务列表数组 (array)
const reportList = ref<any>([]); // any - 报告列表数组 (array)
const indexList = ref<any>([]); // any - 指标卡片列表数组 (array)

const queryParams = ref<any>({
  categoryIdLevel0: '',
  reportName: '',
  labelId: '0',
  reportType: '',
  pageSize: 1000,
  pageNum: 1,
}); // any - 查询参数对象 (object)


const getServiceListApi = async (params?: any) => { // any - 查询参数对象 (object)
  params = { ...params, ...queryParams.value };
  const result = await getShowServiceList(params);
  if (result.code == 200) {
    serviceList.value = result.rows;
  }

};
const getReportListApi = async (params?: any) => { // any - 查询参数对象 (object)
  params = { ...params, ...queryParams.value };
  const result = await getOnlineReport(params);
  if (result.code == 200) {
    reportList.value = result.rows;
  }
};
const getIndexListApi = async (params?: any) => { // any - 查询参数对象 (object)
  params = { ...params, ...queryParams.value };
  const result = await getDataMarketIndex(params);
  if (result.code == 200) {
    indexList.value = result.rows;
  }
};

const onSubmit = () => {
  roleFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      const loadingInstance = ElLoading.service({
        lock: true,
        text: '提交中',
        background: 'rgba(0, 0, 0, 0.7)',
      });
      try {
        const result = await saveTmpSubInfo(subForm);
        if (result.code === 200) {
          ElMessage.success('提交成功');
        }
      } catch (error) {
        console.error('提交失败:', error);
      } finally {
        loadingInstance.close();
      }
    } else {
      return false;
    }
  });
};

onMounted(() => {
  getServiceListApi();
  getReportListApi();
  getIndexListApi();
});
</script>
<style lang="scss" scoped>
:deep(.publish-dialog) {
  .el-dialog__body {
    min-height: 200px;
  }
}
</style>
