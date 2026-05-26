<template>
  <el-dialog v-model="drawer" :title="'基本信息'" width="60%">
    <el-form :model="formData" :rules="formRules" label-width="220px" ref="contextFormRef" class="p-6">
      <!-- 语言设置 -->
      <el-row :gutter="20" class="flex items-center">
        <el-col :span="10">
          <el-form-item label="支持语言" class="flex items-center">
            <el-checkbox-group v-model="langCheckList">
              <el-checkbox v-for="langItem in language_array" :label="langItem.langTitle" :value="langItem.langTitle" />
            </el-checkbox-group>
          </el-form-item>
        </el-col>
        <el-col :span="14">
          <el-form-item label-position="right" label="默认语言" class="flex items-center" label-width="100px">
            <div class="flex items-center gap-2">
              <el-tooltip class="box-item" content="当用户访问系统时指定的语言未配置时，将按默认语言进行显示！" placement="top">
                <i class="iconfont icon-xinxi-quan"></i>
              </el-tooltip>
              <el-select v-model="formData.defaultLangType" placeholder="请选择" style="width:20rem">
                <el-option v-for="item in language_array" :key="item.langType" :label="item.langTitle"
                  :value="item.langType" />
              </el-select>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-form-item label="工作台编码" class="flex items-center">
          <el-input v-model="formData.roleModuleCode" style="width: 40rem" maxlength="150" show-word-limit />
        </el-form-item>
      </el-row>
      <!-- 语言设置tab -->
      <el-row>
        <el-tabs v-model="activeName" class="w-screen">
          <el-tab-pane label="中文" name="chinese"></el-tab-pane>
        </el-tabs>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="报表名称" class="flex items-center">
          <el-input v-model="formData.title" style="width: 30rem" maxlength="150" show-word-limit />
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="报表介绍">
          <div class="tinymce-con">
            <Tinymce v-model:modelValue="formData.description"></Tinymce>
          </div>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="版本号">
          <el-input v-model="formData.serviceVersion" style="width: 30rem" disabled placeholder="Please Input">
            <template #prepend>V</template>
          </el-input>
          <div class="w-4"></div>
          <el-button type="primary" @click="showUpdateRecord">版本记录</el-button>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="版本说明">
          <el-input v-model="formData.versionDesc" style="width: 30rem" :autosize="{ minRows: 4, maxRows: 5 }"
            type="textarea" placeholder="请输入" maxlength="200" show-word-limit />
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="数据更新周期" class="flex items-center">
          <el-input v-model="formData.serviceInterval" style="width: 30rem" maxlength="50" show-word-limit />
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="授权维度" class="flex items-center">
          <!-- <el-input v-model="formData.b" style="width: 30rem" maxlength="50" show-word-limit /> -->
          <el-tree-select ref="dimRef" v-model="formData.dimCodeList" :data="serviceDimsList"
            :props="{ value: 'dimCode', label: 'dimName', children: '' }" node-key="dimCode" placeholder="请选择"
            :teleported="false" clearable filterable multiple check-strictly :max-collapse-tags="3" collapse-tags
            collapse-tags-tooltip popper-class="dim-popper" show-checkbox :check-on-click-node="true"
            style="width: 30rem"></el-tree-select>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="数据来源" class="flex items-center">
          <el-input v-model="formData.fromSys" style="width: 30rem" maxlength="50" show-word-limit />
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="脱敏样例" class="full-width upload" required>
          <upload-component ref="upLoadRef1" @updatePcImgId="handPcImgIdValue"
            @updateAppImgId="handAppImgIdValue"></upload-component>
        </el-form-item>
      </el-row>
      <!-- <el-row>
        <el-form-item label="是否需业务对接人审批" prop="needApprove" required lable-width="170px">
          <el-tooltip class="box-item" effect="dark" content="注:无需业务对接人审批，bpm系统中将直接流转到系统管理员审批" placement="top">
            <i class="iconfont icon-xinxi-quan mar10 mr-2"></i>
          </el-tooltip>
          <el-radio-group v-model="formData.needApprove">
            <el-radio value="1">是</el-radio>
            <el-radio value="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-row> -->
      <el-row>
        <el-form-item label-width="160px" label="业务对接人" prop="originCreateName" required>
          <el-autocomplete v-model="formData.originCreateName" :fetch-suggestions="searchCharge"
            :trigger-on-focus="false" value-key="nickName" clearable style="width: 30rem" placeholder="请输入姓名或工号"
            @select="handleOriginCreateSelect" />
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="数据管家" prop="chargeName">
          <el-autocomplete v-model="formData.chargeName" :fetch-suggestions="searchCharge" :trigger-on-focus="false"
            value-key="nickName" clearable style="width: 30rem" placeholder="请输入姓名或工号" @select="handleChargeSelect" />
        </el-form-item>
      </el-row>
      <!-- <el-row>
        <el-form-item label-width="160px" label="数据市场可见" prop="marketShow" required>
          <el-radio-group v-model="formData.marketShow">
            <el-radio label="0">默认可见</el-radio>
            <el-radio label="1">授权可见</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-row> -->
      <el-row>
        <el-form-item label-width="160px" label="数据报表标签" prop="busiLabelIds" required>
          <el-tree-select ref="busiRef" v-model="formData.busiLabelIds" :data="treeBusiData"
            :props="{ value: 'id', label: 'title', children: 'children' }" node-key="id" placeholder="请选择"
            :teleported="false" clearable filterable multiple :multiple-limit="5" check-strictly :max-collapse-tags="5"
            collapse-tags collapse-tags-tooltip popper-class="tree-popper" @change="handleSelectBusi"
            style="width: 30rem;margin-right: 10px;"></el-tree-select>
          <span>({{ formData.busiLabelIds.length }}/5)</span>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="类型" prop="serviceType" required>
                <el-radio-group v-model="formData.serviceType" @change="handleServiceTypeChange">
                  <el-radio label="1">数据报表</el-radio>
                  <el-radio label="2">会议报告</el-radio>
                </el-radio-group>
              </el-form-item>
      </el-row>
      <el-row>
         <el-form-item label-width="160px" :label="'所属会议场景'" prop="orgLabelIds" v-if="formData.serviceType == '2'">
               <el-tree-select
                  ref="orgRef"
                  v-model="formData.orgLabelIds"
                  :data="treeOrgData"
                  :props="{ value: 'id', label: 'title', children: 'children' }"
                  node-key="id"
                  placeholder="请选择"
                  :teleported="false"
                  clearable
                  filterable
                  multiple
                  :multiple-limit="1"
                  check-strictly
                  :max-collapse-tags="1"
                  collapse-tags
                  collapse-tags-tooltip
                  popper-class="tree-popper"
                  @change="handleSelectOrg"
                  style="width: 528px;margin-right: 10px;"
                ></el-tree-select>
                <span>({{ formData.orgLabelIds.length }}/1)</span>
              </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="关联报表">
          <template #default>
            <span>{{ relationReportList.join(',') }}</span>
          </template>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label-width="160px" label="关联指标卡">
          <template #default>
            <span>{{ zbCardListString }}</span>
          </template>
        </el-form-item>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button>取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </div>
    </template>
  </el-dialog>
  <el-dialog v-model="showRecordDialog" width="60%" title="版本记录" @close="closeRecordDialog">
    <el-table ref="queryRecord" v-loading="loading" :data="updateRecordList" tooltip-effect="dark myTooltips"
      :height="440">
      <el-table-column label="版本编号" prop="serviceVersion" min-width="50" />
      <el-table-column label="版本说明" prop="updateDesc" min-width="60" show-overflow-tooltip />
      <el-table-column label="上架时间" prop="onlineDate" min-width="50" />
    </el-table>
    <pagination v-if="queryRecordTotal > 0" v-model:total="queryRecordTotal" v-model:page="queryRecordParams.pageNum"
      v-model:limit="queryRecordParams.pageSize" @pagination="queryUpdateRecord" />
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, ComponentInternalInstance, onMounted } from 'vue'
import { useRoute } from 'vue-router';
import { computedAsync } from '@vueuse/core'
import type { FormInstance } from 'element-plus'
import { getAllListOverallLanguageLang } from "@/api/login";
import Tinymce from '@/components/Tinymce/index.vue';
import UploadComponent from '@/components/PcMobileImageUpload/index.vue';
import { getListUser } from "@/api/dataIndex";
import useHomeStore from '@/store/modules/home';
import {useReportListStore} from '@/store/modules/reportList'
import { getHomePageServList } from "@/api/system/home";
import {
  getDgCategoryList,
  listUpdateRecord,
  generateServiceVersion,
  getDimList,
  updateServeLang
} from '@/api/marketManage/marketManage';
const homeStore = useHomeStore();
const reportStore = useReportListStore()
const route = useRoute();
const treeBusiData = ref<Array<Record<string, any>>>([])
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const drawer = ref<boolean>(false)
const isEdit = ref<boolean>(false)
const loading = ref<boolean>(false);
const treeOrgData = ref<Record<any,object>[]>([])
const formData = ref<Record<string, any>>({ busiLabelIds: [],defaultLangType:'0',orgLabelIds:[], needApprove: "1", marketShow: "0" })
const contextFormRef = ref<FormInstance | null>(null)
const showRecordDialog = ref<boolean>(false);
const updateRecordList = ref<Record<any, object>[]>([]);
const serviceDimsList = ref<Record<any, object>[]>([]);
const langCheckList = ref<Array<string>>(['中文']);
const activeName = ref<string>('chinese')
const queryRecordTotal = ref(0);
const queryRecordParams = ref<any>({
  pageNum: 1,
  pageSize: 10
});
const formRules = {
    title: [{ required: true, message: '报表名称不能为空', trigger: 'blur' }],
    serviceVersion: [{ required: true, message: '版本号不能为空', trigger: 'blur' }],
    originLink: [{required: true, message: '报表地址不能为空'}],
    serviceType: [{ required: true, message: '报表类型不能为空' }],
    sourceType: [{ required: true, message: '开发工具不能为空', trigger: 'change' }],
    orgLabelIds: [{ required: true, message: '不能为空' }],
    busiLabelIds: [{ required: true, message: `不能为空` }],
    // secretLevel: [{ required: true, message: '密级不能为空' }],
    //chargeName: [{ required: true, message: '开发者不能为空', trigger: 'blur'  }],
    originCreateName: [{ required: true, message: '业务对接人不能为空',trigger: 'blur' }],
    needApply: [{ required: true, message: '请选择是否需要申请', trigger: 'blur'  }],
    marketShow: [{ required: true, message: '请选择数据市场可见', trigger: 'blur'  }],
    dgServiceBoList:[],
  }
const zbCardListString = ref<string>()
const relationReportList = ref<string[]>([])
const language_array = computedAsync(
  async () => {
    const { data } = await getAllListOverallLanguageLang()
    return data.map(({ langType, langTitle }: Record<string, any>) => ({ langType, langTitle }))
  },
  null
)
const showUpdateRecord = () => {
  showRecordDialog.value = true;
  queryUpdateRecord();
}
const queryUpdateRecord = async () => {
  try {
    loading.value = true
    let params = {
      ...queryRecordParams.value,
      langConfigId: route.params.id,
      langType: formData.value.langType
    };
    const res = await listUpdateRecord(params)
    updateRecordList.value = res.rows
    queryRecordTotal.value = res.total;
  } finally {
    loading.value = false
  }
}
const handleChangeDrawer = () => {
  drawer.value = !drawer.value
}
const closeRecordDialog = () => {
  showRecordDialog.value = false;
}
const handleOriginCreateSelect = (item: any) => {
  formData.value.originCreateBy = item.userName;
  formData.value.originCreateDept = item.deptId;
  formData.value.createName = item.nickName;
}

const handPcImgIdValue = (value: any, list: any) => {
  formData.value.dszImgId = value.pcImgId;
  formData.value.dszSmallImgId = value.smallFileId;
  formData.value.dszFileListPc = list;
};

const handAppImgIdValue = (value: any, list: any) => {
  formData.value.appDszImgId = value;
  formData.value.dszAppFileList = list;
};

const handleChargeSelect = (item: any) => {
  formData.value.chargeBy = item.userName;
  formData.value.chargeDept = item.deptId;
  formData.value.nickName = item.nickName;
}

const searchCharge = async (queryString: string, cb: (args: []) => void) => {
  if (queryString) {
    getListUser({ name: queryString }).then((res: any) => {
      //console.log("从后台查询数据", res);
      if (res && res.code === 200 && res.data) {
        const results = queryString
          ? res.data.filter((tmp: any) => {
            return tmp.nickName.toLowerCase().indexOf(queryString.toLowerCase()) != -1;
          })
          : res.data;
        cb(results);
      }
    });
  }
}

const handleSelectBusi = () => {
  if (formData.value.busiLabelIds.length > 5) {
    proxy?.$modal.msgError('最多选择五个标签！');
    formData.value.busiLabelIds = formData.value.busiLabelIds.slice(0, 5);
  }
}

const initTreeBusiData = async () => {
  const res = await getDgCategoryList({ id: 0 });
  if (res.code == 200) {
    // 禁止选择第一层，只能选择第二级
    res.data.forEach(item => {
      item.disabled = true
    })
    treeBusiData.value = res.data;
  }
};
const queryVersion = async () => {
  const res = await generateServiceVersion();
  if (res.code == 200) {
    formData.value.serviceVersion = res.data;
  }
};
const initDimList = async () => {
  const res = await getDimList();
  //console.log(res, 'res');
  if (res.code == 200) serviceDimsList.value = res.data;
};
//获取工作台的报表
const getTreeList = async (componentId?: string) => {
  let res = await getHomePageServList({ homePageId: homeStore.id, componentId, homeType: route.name === 'Index' ? '1' : '0' });

}
const handleSubmit = async() => {
  //默认天玑
  formData.value.sourceType = '0'
  formData.value.reportType = '0';
  formData.value.serviceVersion = "V" + formData.value.serviceVersion;
  await updateServeLang(formData.value)
}
onMounted(async () => {
  await initTreeBusiData()
  await queryVersion();
  await initDimList()
  console.log(homeStore.getLayout, 'getLayout');
  getZbCardAndReport()
  initTreeOrgData()
})
const handleSelectOrg = () => {
  if(formData.value.orgLabelIds.length > 1) {
    proxy?.$modal.msgError('最多选择1个会议场景！');
    formData.value.orgLabelIds = formData.value.orgLabelIds.slice(0,1);
  }
}
const initTreeOrgData = async () => {
  const res = await getDgCategoryList({id:1});
  //console.log(res, 'res');
  if (res.code == 200){
    treeOrgData.value = res.data;
  }
};
const handleServiceTypeChange = (val:any) => {
  if(formData.value.serviceType==='2'){

  }else{
    formData.value.orgLabelIds =  [];
  }
}
const getZbCardAndReport = () => {
  //获取指标卡
  const zbCardList = homeStore.getLayout.filter(v => v.title == '指标卡')
  zbCardListString.value = zbCardList.map(v => v.indexName).join(',')
  //获取报表
  const reportList = homeStore.getLayout.filter(v => v.title == '报表');
  let currReportList = [];
  (function loop(i) {
    if (i < reportList.length) {
      getHomePageServList(
        {
          homePageId: homeStore.id,
          componentId:reportList[i].id,
          homeType: route.name === 'Index' ? '1' : '0'
        }
      ).then(res=>{
        console.log(res,'res');
        res.data.forEach(v=>v.children.map(item=>relationReportList.value = relationReportList.value.concat((item.title))))

        res.data.forEach(v=>v.children.forEach(item=>{
          currReportList = currReportList.concat((item.langConfigId))
          console.log(currReportList,'currReportListcurrReportListcurrReportList');

        }))
        ++i
      })
    }else{
      console.log(relationReportList.value,'relationReportList.value');
      reportStore.setReportList(currReportList)
    }
  }(0))
}

defineExpose({
  handleChangeDrawer,
  isEdit
})
</script>

<style scoped lang="scss">
.tinymce-con {
  width: 45rem;

  .tox-tinymce {
    height: 160px !important;
  }
}
</style>
