<template>
  <div class="add-market">
    <div class="add-market-cont">
      <!-- <TitleCard :use-title="title"></TitleCard> -->
      <div class="add-market-continner">
        <div class="add-market-head">
          <my-steps :currentStep="stepIndex" />
        </div>
        <el-divider />
        <div class="add-market-content">
          <el-form :model="formData" :rules="formRules" ref="addFormRef" label-width="120px" class="form-dom" v-if="isFormReady">
            <template v-if="stepIndex == 1">
              <el-form-item label="支持语言">
                <div class="defalut-lang_set">
                  <el-checkbox-group v-model="langCheckList">
                    <el-checkbox  v-for="langItem in allLangList" :label="langItem.langTitle" :value="langItem.langTitle"  @change="(val:any)=>chooseLangVal(val,langItem.langTitle)"/>
                  </el-checkbox-group>
                  <el-form-item label="默认语言">
                    <el-tooltip
                      class="box-item"
                      effect="dark"
                      content="当用户访问系统时指定的语言未配置时，将按默认语言进行显示！"
                      placement="top"
                    >
                      <i class="iconfont icon-xinxi-quan"></i>
                    </el-tooltip>

                    <el-select v-model="formData.defaultLangType" placeholder="请选择" style="width: 275px;">
                      <el-option v-for="item in langList" :key="item.langType" :label="item.langTitle" :value="item.langType" />
                    </el-select>
                  </el-form-item>
                </div>
              </el-form-item>
              <el-form-item label="开发工具" prop="sourceType">
                <el-select v-model="formData.sourceType" disabled placeholder="请选择" style="width: 570px" @change="chooseSourchType">
                  <el-option v-for="item in BIList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
                </el-select>
              </el-form-item>
              <el-form-item label="模块代码">
                <el-input v-model.trim="formData.roleModuleCode" maxlength="150" clearable style="width: 570px"  placeholder="请输入模块代码" />
              </el-form-item>
              <div>
                <el-tabs v-model="langVal" @tab-click="handleClick" class="index-langList">
                  <el-tab-pane v-for="(dynaicIitem,key) in formData.dgServiceBoList" :key="dynaicIitem.langText" :label="dynaicIitem.langText" :name="dynaicIitem.langText">
                    <el-form-item>
                      <lang-from-con :ref="'langForm'+key" :formData="dynaicIitem" :sourceType="formData.sourceType" :formDataKey="key" :lang="dynaicIitem" :disableHomeStoreFallback="true" />
                    </el-form-item>
                  </el-tab-pane>
                </el-tabs>
              </div>
<!--              <el-form-item label="是否需申请" prop="needApply">
                <el-radio-group v-model="formData.needApply">
                  <el-radio label="0">否</el-radio>
                  <el-radio label="1">是</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="数据市场可见" prop="marketShow">
                <el-radio-group v-model="formData.marketShow">
                  <el-radio label="0">默认可见</el-radio>
                  <el-radio label="1">授权可见</el-radio>
                </el-radio-group>
              </el-form-item>-->
              <!-- <el-form-item label="关联指标卡">
                <div class="related-reports">
                  <el-tag v-for="tag in cardIndexTags" :key="tag" closable :disable-transitions="false"  @close="cardIndexTagsClose(tag)">
                    {{ tag.indexName }}
                  </el-tag>
                  <el-button class="add-relatedReports" @click="relatedCardIndex" type="primary">添加</el-button>
                </div>
              </el-form-item> -->
              <div style="display: flex;">
                <el-form-item label="数据管家" prop="chargeName" >
                  <el-autocomplete
                    v-model="formData.chargeName"
                    :fetch-suggestions="searchCharge"
                    :trigger-on-focus="false"
                    value-key="nickName"
                    clearable
                    style="width: 570px"
                    placeholder="请输入姓名或工号"
                    @select="handleChargeSelect"
                  />
                </el-form-item>
<!--                <el-form-item label="天讯号" prop="chargeByTianxun" class="half-width">
                  <el-input v-model="formData.chargeByTianxun"  maxlength="50" show-word-limit clearable style="width: 570px" />
                </el-form-item>-->
              </div>
              <div style="display: flex;">
                <el-form-item label="业务对接人" prop="originCreateName">
                  <el-autocomplete
                    v-model="formData.originCreateName"
                    :fetch-suggestions="searchCharge"
                    :trigger-on-focus="false"
                    value-key="nickName"
                    clearable
                    style="width: 570px"
                    placeholder="请输入姓名或工号"
                    @select="handleOriginCreateSelect"
                  />
                </el-form-item>
              </div>
              <div v-if="formData.sourceType === '3'">
                <el-form-item label="关联报表">
                  <div class="related-reports">
                    <el-tag v-if="reportTags?.length > 0" v-for="tag in reportTags" :key="tag"
                      :disable-transitions="false" >
                      {{ tag.serviceTitle || tag.serviceName }}
                    </el-tag>
                  </div>
                </el-form-item>

              </div>
              <div>
                <el-form-item label="关联指标卡">
                  <div class="related-reports">
                    <el-tag v-for="tag in cardIndexTags" :key="tag"  :disable-transitions="false"
                      >
                      {{ tag.indexName }}
                    </el-tag>
                  </div>
                </el-form-item>
              </div>
              <!-- <el-form-item label="角色模块代码">
                <el-input v-model.trim="formData.roleModuleCode" maxlength="150" clearable style="width: 570px"  placeholder="请输入角色模块代码" />
              </el-form-item> -->
            </template>
            <template v-if="stepIndex == 2">
              <el-form-item label="数据报表标签" prop="busiLabelIds">
                <el-tree-select
                  ref="busiRef"
                  v-model="formData.busiLabelIds"
                  :data="treeBusiData"
                  :props="{ value: 'id', label: 'title', children: 'children' }"
                  node-key="id"
                  placeholder="请选择"
                  :teleported="false"
                  clearable
                  filterable
                  multiple
                  :multiple-limit="5"
                  check-strictly
                  :max-collapse-tags="5"
                  collapse-tags
                  collapse-tags-tooltip
                  popper-class="tree-popper"
                  @change="handleSelectBusi"
                  style="width: 528px;margin-right: 10px;"
                ></el-tree-select>
                <span>({{ formData.busiLabelIds.length }}/5)</span>
              </el-form-item>
<!--              <el-form-item label="报表类型" prop="reportType">
                <el-select
                  v-model="formData.reportType"
                  filterable
                  collapse-tags
                  collapse-tags-tooltip
                  :max-collapse-tags="3"
                  placeholder="请选择"
                  style="width: 570px"
                >
                  <el-option v-for="item in reportTypeList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
                </el-select>
              </el-form-item>-->
              <!-- <el-form-item prop="refGroupStr">
                <template #label>
                  报表分组
                  <span>
                    <el-tooltip content="分组类似CMBU管理看板概念，在报表访问时，同一分组下报表方便快速切换访问" placement="top">
                      <svg-icon icon-class="question" class-name="icon-question" style="margin-left: 2px"/>
                    </el-tooltip>
                  </span>
                </template>
                <el-select
                  v-model="formData.refGroup"
                  multiple
                  collapse-tags
                  placeholder="请选择"
                  style="width: 528px;margin-right: 10px;"
                >
                  <el-option
                    v-for="item in refGroupList"
                    :key="item.id"
                    :label="item.groupName"
                    :value="item.id"
                  />
                </el-select>
                <el-button
                  type="primary"
                  @click="openGroupManage"
                  style="margin-left: 10px"
                >分组管理</el-button>
              </el-form-item> -->
<!--              <el-form-item label="关联报表" prop="refIndicator">
                <div class="related-reports">
                  <el-tag
                    v-for="tag in reportTags"
                    :key="tag.serviceId"
                    closable
                    :disable-transitions="false"
                    @close="reportTagsClose(tag)"
                  >
                    {{ tag.serviceTitle }}
                  </el-tag>
                  <el-button class="add-relatedReports" type="primary" @click="relatedReport">添加</el-button>
                </div>
              </el-form-item>-->
              <el-form-item label="类型" prop="serviceType">
                <el-radio-group v-model="formData.serviceType" :disabled="true" @change="handleServiceTypeChange">
                  <el-radio label="1">数据报表</el-radio>
                  <el-radio label="2">会议报告</el-radio>
                  <el-radio label="3">天玑工作台</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item :label="tag1" prop="orgLabelIds" v-if="formData.serviceType == '2'">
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

              <el-form-item label="关联指标" prop="refIndicator">
                <div class="related-reports">
                  <el-tag
                    v-for="tag in indexTags"
                    :key="tag"
                    closable
                    :disable-transitions="false"
                    @close="indexTagsClose(tag)"
                  >
                    {{ tag.indName }}
                  </el-tag>
                  <el-button class="add-relatedReports" type="primary" @click="relatedIndex">添加</el-button>
                </div>
              </el-form-item>
<!--              <el-form-item label="关键指标说明" prop="desc">
                <el-input
                  v-model="formData.calcCaliber"
                  type="textarea"
                  :rows="10"
                  maxlength="1000"
                  show-word-limit
                  placeholder="请输入"
                  clearable
                  style="width: 570px"
                />
              </el-form-item>-->
              <el-form-item label="授权维度" prop="dimCodeList">
                <el-tree-select
                  ref="dimRef"
                  v-model="formData.dimCodeList"
                  :data="serviceDimsList"
                  :props="{ value: 'dimCode', label: 'dimName', children: '' }"
                  node-key="dimCode"
                  placeholder="请选择"
                  :teleported="false"
                  clearable
                  filterable
                  multiple
                  check-strictly
                  :max-collapse-tags="3"
                  collapse-tags
                  collapse-tags-tooltip
                  popper-class="dim-popper"
                  show-checkbox
                  :check-on-click-node="true"
                  style="width: 570px"
                ></el-tree-select>
              </el-form-item>
              <el-form-item label="密级" prop="secretLevel">
                <el-select v-model="formData.secretLevel" placeholder="请选择" clearable style="width: 570px">
                  <el-option v-for="item in secretList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
                </el-select>
              </el-form-item>
              <!-- <el-form-item label="隐私" prop="privacyLevel">
                <el-select v-model="formData.privacyLevel" placeholder="请选择" clearable style="width: 570px">
                  <el-option v-for="item in privacyList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
                </el-select>
              </el-form-item> -->
            </template>
          </el-form>
          <!-- <div v-if="stepIndex == 3">
            <p class="title-step3">脱敏报表样例上传</p>
            <el-tabs v-model="langVal" @tab-click="handleClickSetp3">
              <el-tab-pane v-for="(dynaicIitem,key) in formData.dgServiceBoList" :label="dynaicIitem.langText" :name="dynaicIitem.langText">
                <el-form-item class="full-width upload" required>
                  <desens-img :formData="dynaicIitem" :formDataKey="key" :lang="dynaicIitem"></desens-img>
                </el-form-item>
              </el-tab-pane>
            </el-tabs>
          </div> -->
        </div>
        <div class="oper-btns">
          <el-button plain @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="handleBefore" v-if="stepIndex !== 1">上一步</el-button>
          <el-button type="primary" @click="handleNext(stepIndex)" v-if="stepIndex !== 2">下一步</el-button>
<!--
          <el-button type="primary" @click="submitForm" v-if="stepIndex == 3" v-loading.fullscreen.lock="loading">保存</el-button>
-->
          <el-button type="primary" @click="submitForm('1')" v-if="stepIndex == 2" v-loading.fullscreen.lock="loading">保存并关闭</el-button>
        </div>
      </div>
    </div>
    <el-drawer v-model="chooseIndexListVisible" title="选择指标" :width="460" destroyOnClose :close-on-click-modal="false" :close-on-press-escape="false">
      <data-index-list pageType="indexConfig" @closeIndex="closeIndexModal" @choosedIndexList="choosedIndexList" :indexTags="indexTags" />
    </el-drawer>
    <Modal v-model:visible="chooseReportVisible" title="关联报表" :footer="null" centered :width="1200" :bodyStyle="{'overflow-y':'auto'}" destroyOnClose :maskClosable="false">
      <onLineReport @chooseReport="(item:any)=>chooseReportItem(item)" :serviceId="route.params.id" :ids="reportTags.map((el:any)=>{ return el.serviceId})" @closeReport="closeReportModal" pageType="indexConfig" />
    </Modal>
  </div>
  <el-dialog
    v-model="showUrlDialog"
    width="60%"
    title="选择地址"
    @close="closeUrlDialog"
  >
    <div class="query-origin">
      名称：
      <el-input v-model.trim="queryOriginParams.originName"
        style="width: 240px;"
        placeholder="请输入关键字"
        @blur="fetchAddressList"
        @keyup.enter="fetchAddressList"/>
      <el-button type="primary" style="margin-left:10px;" @click="handUpdateData">同步BI应用地址</el-button>
    </div>
    <el-table
      ref="queryOrigin"
      v-loading="loading"
      :data="addressUrlList"
      tooltip-effect="dark myTooltips"
      :height="440"
    >
      <el-table-column label="序号" width="60" type="index"></el-table-column>
      <el-table-column label="名称" prop="originId" min-width="60"/>
      <el-table-column label="地址" prop="originUrl" min-width="50"  />
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button
            type="text"
            @click="selectAddress(scope.row)"
          >选择</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-if="queryOriginTotal > 0"
      v-model:total="queryOriginTotal"
      v-model:page="queryOriginParams.pageNum"
      v-model:limit="queryOriginParams.pageSize"
      @pagination="fetchAddressList"
    />
  </el-dialog>

  <el-dialog
    v-model="showRecordDialog"
    width="60%"
    title="版本记录"
    @close="closeRecordDialog"
  >
    <el-table
      ref="queryRecord"
      v-loading="loading"
      :data="updateRecordList"
      tooltip-effect="dark myTooltips"
      :height="440"
    >
      <el-table-column label="版本编号" prop="serviceVersion" min-width="50" />
      <el-table-column label="版本说明" prop="updateDesc" min-width="60" show-overflow-tooltip />
      <el-table-column label="上架时间" prop="onlineDate" min-width="50"/>
    </el-table>
    <pagination
      v-if="queryRecordTotal > 0"
      v-model:total="queryRecordTotal"
      v-model:page="queryRecordParams.pageNum"
      v-model:limit="queryRecordParams.pageSize"
      @pagination="queryUpdateRecord"
    />
  </el-dialog>

  <el-dialog title="关联指标卡" :footer="null" v-model="chooseIndexVisible"
    :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="1205px" :append-to-body="true">
    <!-- <Modal v-model:visible="chooseIndexVisible" title="关联指标卡" :footer="null" centered :width="1205" :bodyStyle="{'overflow-y':'auto'}" destroyOnClose :maskClosable="false"> -->
    <dataIndex @chooseCard="(val)=>chooseCardItem(val)"
      :ids="formData.cardIndexTags?.map((el:any)=>{ return el.indexId})" pageType="indexConfig" />
    <!-- </Modal> -->
  </el-dialog>

</template>
<script setup lang="ts">
import dataIndexList from '@/components/dataIndex/chooseIndexListModal/dataIndexList.vue'
//import onlineReport from '@/components/dataReport/chooseReportModal/onlineReport.vue'
import { queryServiceTagList} from '@/api/dataReport/report';
import MySteps from './components/mySteps.vue';
import {ElForm, ElMessage, ElMessageBox, FormInstance} from 'element-plus';
import {
  getDictList,
  getDgCategoryList,
  getRefGroups,
  queryServiceOrigin,
  generateServiceVersion,
  listUpdateRecord,
  getDimList, updateServeLang, getDetailByIdLang,updateData
} from '@/api/marketManage/marketManage';
import {ComponentInternalInstance, ref} from 'vue';
import {getListUser} from "@/api/dataIndex";
import LangFromCon from "@/views/marketManage/components/langFromCon2.vue";
import { getAllLangCon } from '@/api/login';
import dataIndex from '@/components/dataIndex/chooseIndexModal/dataIndex.vue'

const props = defineProps(['manageData'])
const emits = defineEmits(['closeDrawer'])
//语言列表
const allLangList=ref<any>([]);
const langList=ref<any>([]);
const langVal=ref('');
const langCheckList=ref(['中文']);

const loading = ref(false);
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();
const stepIndex = ref(1);
const addFormRef = ref(ElForm);
const refGroupList = ref<any>([]);
const privacyList = ref<any>([]);
const secretList = ref<any>([]);
const BIList = ref<any>([]);
const serviceDimsList = ref<any>([]);
const isDisabledPreview = ref(true);
const treeOrgData = ref<any>([]);
const treeBusiData = ref<any>([]);
const orgRef = ref();
const busiRef = ref();
const tag1 = ref('');
const tag2 = ref('');
const showUrlDialog = ref(false);
const addressUrlList = ref<any>([]);
const queryOriginParams = ref<any>({
  pageNum: 1,
  pageSize: 10,
  originName: '',
});
const queryOriginTotal = ref(0);
const showRecordDialog = ref(false);
const updateRecordList = ref<any>([]);
const queryRecordTotal = ref(0);
const queryRecordParams = ref<any>({
  pageNum: 1,
  pageSize: 10
});

const tabIndex=ref(0)

//选择的开发工具
const sourceTypeVal=ref('')

const data = reactive<any>({
  formData:{
    sourceType:'3',
    langConfigId:'',
    defaultLangType:'',
    serviceVersion:'',
    orgLabelIds:[],
    busiLabelIds:[],
    needApply:'',
    dgServiceBoList:[],
    dimCodeList:[],
    originLink: '',
    originCreateName: '',
    marketShow: '',
    dszAppFileList: [],
    dszFileListPc: [],
    cardIndexTags:[],
    // fileListApp: [],
    // fileListPc: []
  },
  formRules: {
    title: [{ required: true, message: '报表名称不能为空', trigger: 'blur' }],
    serviceVersion: [{ required: true, message: '版本号不能为空', trigger: 'blur' }],
    originLink: [{required: true, message: '报表地址不能为空'}],
    serviceType: [{ required: true, message: '报表类型不能为空' }],
    sourceType: [{ required: true, message: '开发工具不能为空', trigger: 'change' }],
    orgLabelIds: [{ required: true, message: '不能为空' }],
    busiLabelIds: [{ required: true, message: `${tag2.value}不能为空` }],
    // secretLevel: [{ required: true, message: '密级不能为空' }],
    //chargeName: [{ required: true, message: '开发者不能为空', trigger: 'blur'  }],
    originCreateName: [{ required: true, message: '业务对接人不能为空',trigger: 'blur' }],
    needApply: [{ required: true, message: '请选择是否需要申请', trigger: 'blur'  }],
    marketShow: [{ required: true, message: '请选择数据市场可见', trigger: 'blur'  }],
    dgServiceBoList:[],
  },

});
const indexTags = ref<any>([]);
//关联报表
const reportTags = ref<any>(JSON.parse(localStorage.getItem('relateReportList') || '[]'));
//关联指标卡
const cardIndexTags = computed(() => {
  return formData.value.cardIndexTags;
})
const chooseIndexListVisible=ref(false)
const chooseReportVisible=ref(false)
const { formData, formRules } = toRefs(data);
const title = ref('');
const isFormReady = ref(false);
const chooseIndexVisible=ref(false);

const relatedCardIndex=()=>{
  chooseIndexVisible.value=true;
}
const chooseCardItem=(cardInfo:any)=>{
  formData.value.cardIndexTags?.push({'indexId':cardInfo.id,'indexName':cardInfo.indexName})
}
const cardIndexTagsClose = (tag:any) => {
  formData.value.cardIndexTags.splice(formData.value.cardIndexTags.indexOf(tag), 1)
  //store.delCardIndexTags(tag)
}
const handUpdateData = async () => {
  await proxy?.$modal.confirm(`系统自动于每日凌晨进行自动同步，手动触发同步可获得最新的地址信息，但时间可能较久（2-3分钟），确定触发同步？`);
  loading.value = true;
  await updateData({type:'0'}).then(() => {
    loading.value = false;
    proxy?.$modal?.msgSuccess('更新成功');
    fetchAddressList();
  })
    .catch((error) => {
      loading.value = false;
      console.error('更新失败:', error);
    });
};

const handleServiceTypeChange = (val:any) => {
  if(formData.value.serviceType==='2'){

  }else{
    formData.value.orgLabelIds =  [];
  }
}
const selectAddress = (row:any) => {
  formData.value.originTitle = row.originName
  formData.value.originLink= row.originUrl
  formData.value.originId= row.originId
  showUrlDialog.value = false
}
const fetchAddressList = async () => {
  try {
    loading.value = true
    let params = {
      ...queryOriginParams.value,
      type: formData.value.sourceType
    };
    const res = await queryServiceOrigin(params)
    addressUrlList.value = res.rows
    queryOriginTotal.value = res.total;
  } finally {
    loading.value = false
  }
}

const closeUrlDialog=()=>{
  queryOriginParams.value.originName='';
  showUrlDialog.value = false
}

const closeRecordDialog=()=>{
  showRecordDialog.value = false;
}

const queryUpdateRecord = async () => {
  try {
    loading.value = true
    let params = {
      ...queryRecordParams.value,
      serviceId: route.params.id
    };
    const res = await listUpdateRecord(params)
    updateRecordList.value = res.rows
    queryRecordTotal.value = res.total;
  } finally {
    loading.value = false
  }
}

const relatedIndex=()=>{
  chooseIndexListVisible.value=true;
}

const closeIndexModal=(flag:any)=>{
  chooseIndexListVisible.value=flag;
}

const choosedIndexList=(list:any[])=>{
  indexTags.value = list;
}

const indexTagsClose = (tag:any) => {
  indexTags.value.splice(indexTags.value.indexOf(tag), 1)
}

const closeReportModal=(flag:any)=>{
  chooseReportVisible.value=flag;
}

// 卡入报表组件
const insertReport = (reportInfo:any) => {
  reportTags.value.push({'serviceId':reportInfo.serviceId,'serviceTitle':reportInfo.serviceTitle})
}
const chooseReportItem=(reportInfo:any)=>{
  insertReport(reportInfo)
}

const searchCharge = async(queryString: string, cb: (args: []) => void) => {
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
const handleChargeSelect = (item: any) => {
  //console.log("用户选择的：", item);
  formData.value.chargeBy = item.userName;
  formData.value.chargeDept = item.deptId;
  formData.value.nickName = item.nickName;
}

// const indexChargeBlur = () => {
//   formData.value.chargeName = formData.value.nickName;
// }
const handleOriginCreateSelect = (item: any) => {
  formData.value.originCreateBy = item.userName;
  formData.value.originCreateDept = item.deptId;
  formData.value.createName = item.nickName;
}

const indexOriginCreateBlur = () => {
  formData.value.originCreateName = formData.value.createName;
}

const handleSelectOrg = () => {
  if(formData.value.orgLabelIds.length > 1) {
    proxy?.$modal.msgError('最多选择1个会议场景！');
    formData.value.orgLabelIds = formData.value.orgLabelIds.slice(0,1);
  }
}

const handleSelectBusi = () => {
  if(formData.value.busiLabelIds.length > 5) {
    proxy?.$modal.msgError('最多选择五个标签！');
    formData.value.busiLabelIds = formData.value.busiLabelIds.slice(0,5);
  }
}

// const openGroupManage = () => {
//   //新标签页打开分组管理
//   window.open(
//     router.resolve({
//       path: '/marketManage/dgServiceGroup',
//     }).href,
//     '_blank'
//   );
// };

const handleCancel = () => {
  //返回上一页
  // router.push({ path: '/subscription/report' , query: { name: 'second' }});
  if(route.name == 'combinationDetails'){
    emits('closeDrawer')
    return
  }
  router.push({ path: '/marketManage/service/service-manage' });
};

const handleBefore = async () => {
  //上一步
  if (stepIndex.value == 1) {
    return;
  }
  stepIndex.value = stepIndex.value - 1;
  window.scrollTo(0, 0);
};

const handleNext = async(index: any) => {
  //下一步
  // if (index == 3) {
  //   return;
  // }
  if (index == 1) {
    if(langCheckList.value.length == 0) {
      ElMessage({ type: 'error', message: '请至少勾选一种语言！' });
      return;
    }
    const formDataList=formData.value.dgServiceBoList;
    console.log('formDataList---',formDataList)
    // if(formDataList && formDataList.findIndex((el:any) => el.title == '') !== -1) {
    //   ElMessage({ type: 'error', message: '请输入报表名称！' });
    //   return;
    // }
    // if(formDataList && formDataList.findIndex((el:any) => el.originLink == '') !== -1) {
    //   ElMessage({ type: 'error', message: '请选择报表！' });
    //   return;
    // }

    if(formDataList && formDataList.findIndex((el:any) => ((el.dszFileListPc?.length == 0 || !el.dszFileListPc) && (el.dszAppFileList?.length == 0 || !el.dszAppFileList))) !== -1) {
      ElMessage({ type: 'error', message: '请检查所选择支持的语言，对应的必填项信息是否填写！' });
      return;
    }
    await addFormRef.value.validate((valid: any, fields: any) => {
      if (valid) {
        stepIndex.value = stepIndex.value + 1;
        window.scrollTo(0, 0);
        return;
      } else {
        console.log('error submit!', fields)
        //ElMessage({ type: 'error', message: '请填写必填项内容再进行下一步！' });
        return;
      }
    })
  } else if (index == 2) {
      //console.log(222,orgRef.value,langCheckList.value)
      langVal.value=langCheckList.value[0];
      let org_nodes = formData.value.orgLabelIds;
      let busi_nodes = formData.value.busiLabelIds;
      let orgList:any = [];
      let orgIdList:any = [];
      let busiList:any = [];
      let busiIdList:any = [];
      org_nodes && org_nodes.forEach((item:any) => {
        let idPath = treeFindPath(treeOrgData.value, data => data.id === item, "id",['1']);
        let labelPath = treeFindPath(treeOrgData.value, data => data.id === item, "title",['经营组织']);
        orgIdList.push(idPath?.toString()?.replace(/,/g,'/'));
        orgList.push(labelPath?.toString()?.replace(/,/g,'/'));
      })
      busi_nodes && busi_nodes.forEach((item:any) => {
        let idPath = treeFindPath(treeBusiData.value, data => data.id === item, "id",['0']);
        let labelPath = treeFindPath(treeBusiData.value, data => data.id === item, "title",['业务域']);
        busiIdList.push(idPath?.toString()?.replace(/,/g,'/'));
        busiList.push(labelPath?.toString()?.replace(/,/g,'/'));
      })
      formData.value.orgLabel = orgIdList?.toString();
      formData.value.orgLabelName = orgList?.toString();
      formData.value.busiLabel = busiIdList?.toString();
      formData.value.busiLabelName = busiList?.toString();
    await addFormRef.value.validate((valid: any, fields: any) => {
      if (valid) {
        stepIndex.value = stepIndex.value + 1;
        window.scrollTo(0, 0);
        return;
      } else {
        console.log('error submit!', fields)
        ElMessage({ type: 'error', message: '请填写必填项内容再进行下一步！' });
        return;
      }
    })
  }
};

const getDetailInfo = async (id: string | string[]) => {
  formData.value.langConfigId = id;
  //获取详情
  const res = await getDetailByIdLang(id, '1');
  console.log('获取到详情信息了吗---',res)
  if (res.code == 200) {
    document.title = (res.data.title==null?'' : res.data.title) + '编辑';
    title.value = (res.data.title==null?'' : res.data.title) + '编辑';
    formData.value = res.data;
    formData.value.dgServiceBoList=res.data.langDetailList;
    langVal.value=formData.value.dgServiceBoList[0].langText;
    indexTags.value = res.data.refIndicatorList;
    formData.value.cardIndexTags = res.data.selfRefIndexCardList || [];
    //formData.value.dgServiceBoList=res.data.langDetailList;
    if(res.data.langDetailList && res.data.langDetailList.length > 0 && res.data.langDetailList[0].homePageServiceList && res.data.langDetailList[0].homePageServiceList.length > 0){
      reportTags.value = res.data.langDetailList[0].homePageServiceList;
    } else {
      const localList = JSON.parse(localStorage.getItem('relateReportList') || '[]');
      if (localList && localList.length > 0) {
        reportTags.value = localList;
      }
    }

    let langCheckArray=[] as any;
    if(res.data.langDetailList.length>0){

      (res.data.langDetailList).forEach((item:any,key:number)=>{
        console.log(item,'=====item')
        langCheckArray.push(item.langText);

      })
    }

    nextTick(()=>{
      langCheckList.value=langCheckArray;
      langVal.value=langCheckList.value[0];
      langList.value = [];
      langCheckList.value.forEach(item => {
        let obj = allLangList.value.find((el:any) => el.langTitle == item);
        langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
      })
    })

    formData.value.orgLabelIds = res.data.orgLabelId ? res.data.orgLabelId.split(','):[];
    formData.value.busiLabelIds = res.data.busiLabelId ? res.data.busiLabelId.split(','):[];
    formData.value.createName = res.data.originCreateName;
    formData.value.nickName = res.data.chargeName;
  }
};
/** 提交按钮 */
const submitForm = (type: string) => {
  console.log(route,'route');
  if(langCheckList.value.length==0) {
    proxy?.$modal.msgError("请选择语言！");
    return;
  }
  addFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true;
      /*      //如果formData.attrId 不为空且数组长度大于0，转化为字符串
      if (formData.value.attrId && formData.value.attrId.length > 0) {
        formData.value.attrId = formData.value.attrId.join(',');
      }*/
      if (formData.value.refGroup && formData.value.refGroup.length > 0) {
        formData.value.refGroup = Array.isArray(formData.value.refGroup)
          ? formData.value.refGroup.join(',')
          : String(formData.value.refGroup || '');
      }else {
        formData.value.refGroup = "";
      }
      if (indexTags.value && indexTags.value.length > 0) {
        formData.value.refIndicator = indexTags.value.map((item: any) => item.indNo).join(',');;
      }
      if (reportTags.value && reportTags.value.length > 0) {
        formData.value.refServiceList = reportTags.value;
      }
      console.log('保存并关闭formData.value---',formData.value)

      formData.value.serviceVersion = "V" + formData.value.serviceVersion;
      formData.value.langConfigId=props.manageData.langConfigId;

      formData.value.refIndex = formData.value.cardIndexTags.map((item:any)=>item.indexId).join(',');
      formData.value.homepageId = route.query.pageId
      await updateServeLang(formData.value).then((res: any) => {
        if(res.code == 200) {
          proxy?.$modal.msgSuccess('操作成功');
          formData.value.id= res.data;
          console.log('更新操作updateServeLang---res.data---',res.data)
          loading.value = false;
          isDisabledPreview.value = false;
          if ('1' == type) {
            handleCancel();
          }
        }
      })
      .catch(() => {
        loading.value = false;
      })
    }
  });
};

const initTreeOrgData = async () => {
  const res = await getDgCategoryList({id:1});
  //console.log(res, 'res');
  if (res.code == 200){
    //目前最多三级还可以这么判断 层级多需要递归
    // res.data.forEach((item:any) => {
    //   item.disabled = true;
    //   if(item.children) {
    //     item.children.forEach((el:any)=> {
    //       if(el.children && el.children.length > 0) {
    //         el.disabled = true;
    //       }
    //     })
    //   }
    // })
    treeOrgData.value = res.data;
  }
};

const initTreeBusiData = async () => {
  const res = await getDgCategoryList({id:0});
  //console.log(res, 'res');
  if (res.code == 200){
    // 禁止选择第一层，只能选择第二级
    res.data.forEach(item => {
      item.disabled = true
    })
    treeBusiData.value = res.data;
  }
};
/**
 * 显示层级数据
 * @param tree {Array} 树数据
 * @param func {Function} 回调函数
 * @param key{String} 指定返回字段名称
 * @param path {Array} 路径数据
 * @returns {*[]|[]|*}
 */
const treeFindPath = (tree: any, func: (arg0: any) => any, key= "", path:any):any => {
  if (!tree) return []
  for (let data of tree) {
    key=== "" ? path.push(data) : path.push(data[key]);
    if (func(data)) return path
    if (data.children && data.children.length) {
      let findChildren:any = treeFindPath(data.children, func, key, path)
      if (findChildren.length) return findChildren
    }
    path.pop()
  }
  return []
}
const initMijiList = async () => {
  const dict_type = 'secret_level';
  const res = await getDictList({ dictType: dict_type });
  //console.log(res, 'res');
  if (res.code == 200) secretList.value = res.rows.map(item => {
     if(item.dictLabel.startsWith('{')) {
        let labelObj = JSON.parse(item.dictLabel);
        let label = labelObj['zh-cn'];
        item.dictLabel = label;
     }
     return item;
  });
};
const initYinsiList = async () => {
  const dict_type = 'service_privacy_level';
  const res = await getDictList({ dictType: dict_type });
  //console.log(res, 'res');
  if (res.code == 200) privacyList.value = res.rows;
};
// const initReportType = async () => {
//   const dict_type = 'report_type';
//   const res = await getDictList({ dictType: dict_type });
//   //console.log(res, 'res');
//   if (res.code == 200) reportTypeList.value = res.rows;
// };
const initRefGroups = async () => {
  const res = await getRefGroups();
  //console.log(res, 'res');
  if (res.code == 200) refGroupList.value = res.data;
};

const initDimList = async () => {
  const res = await getDimList();
  //console.log(res, 'res');
  if (res.code == 200) serviceDimsList.value = res.data;
};

watch(formData, (newVal,oldVal)=>{
  formData.value=newVal
  isDisabledPreview.value = true;
}, { immediate: true, deep: true })
const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag1.value = res.data[1].title;
    tag2.value = res.data[0].title;
  }
};
const initBIList = async () => {
  const dict_type = 'developBI';
  const res = await getDictList({ dictType: dict_type });
  if (res.code == 200)
  for(let item of res.rows){
      item.dictLabel = parseStr(item.dictLabel)
      if(item.dictLabel.includes('天玑')){
        item.disabled = true
      }
    }
    BIList.value = res.rows;
};
const lang = localStorage.getItem('userLang')||'zh-cn';
const parseStr =  (str:string) => { try { return JSON.parse(str)[lang] } catch { return str } };
const queryVersion = async () => {
  const res = await generateServiceVersion();
  if (res.code == 200) {
    //console.log('版本号---',res)
    formData.value.serviceVersion = res.data;
  }
};

const chooseSourchType=(val:string)=>{
  formData.value.originTitle='';
  formData.value.originLink='';
  formData.value.originId='';
  formData.value.appOriginTitle='';
  formData.value.appOriginLink='';
  formData.value.appOriginId='';
  if(formData.value.dgServiceBoList.length>0){
    formData.value.dgServiceBoList.forEach((item:any,k:number)=>{
      item.originLink='';
      item.originTitle='';
      item.originId='';
      item.appOriginTitle='';
      item.appOriginLink='';
      item.appOriginId='';
      item.sourceType=val;
    })
  }
}

//切换语言tab
const handleClick=(tab:any, event:any)=> {
  //console.log('切换语言tab---',tab, event);

}

const handleClickSetp3=(tab:any, event:any)=> {
  //console.log('第三部handleClickSetp3---',tab, event);
  tabIndex.value=tab.index;
}



//清空默认
const resetForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.resetFields()
}

const editFormData=async (val:string)=>{
  console.log('添加的val和k====',val)
  await queryVersion();
  const fromDefaultData= {
    id: '',
    serviceVersion: formData.value.serviceVersion,
    categoryId: '',
    pcImgId: '',
    appImgId: '',
    dszImgId: '',
    appDszImgId:'',
    sourceType:formData.value.sourceType,
    defaultLangType:'',
    secretLevel:'',
    title:'',
    langText:'',
    langType:''
  };
  fromDefaultData.langText = val;
  fromDefaultData.langType = allLangList.value.find((el:any)=>el.langTitle==val)?.langType;
  formData.value.dgServiceBoList.push(fromDefaultData);
}


const addFromData=async (newVal:any)=>{
  await queryVersion();
  //formData.value.dgServiceBoList=[];
  formData.value.dgServiceBoList.forEach((item:any,key:any)=>{
    if(!newVal.includes(item.langText)) {
      formData.value.dgServiceBoList.splice(key,1);
    }
  });
  newVal.forEach((item:any,k:number)=>{
    //添加的from内容 根据选中语言选择
    const fromDefaultData= {
      id: '',
      serviceVersion: formData.value.serviceVersion,
      categoryId: '',
      pcImgId: '',
      appImgId: '',
      dszImgId: '',
      appDszImgId:'',
      sourceType:formData.value.sourceType,
      defaultLangType:'',
      secretLevel:'',
      title:''
    }

    //添加的from的效验内容 根据选中语言选择
    const fromDefaultRule={
      title: [{ required: true, message: '报表名称不能为空', trigger: 'blur' }],
      serviceVersion: [{ required: true, message: '版本号不能为空', trigger: 'blur' }],
      sourceType: [{ required: true, message: '开发工具不能为空' }],
      secretLevel: [{ required: true, message: '密级不能为空' }],
      //chargeName: [{ required: true, message: '开发者不能为空', trigger: 'blur'  }],
      originCreateName: [{ required: true, message: '业务对接人不能为空', trigger: 'blur'  }],
      needApply: [{ required: true, message: '请选择是否需要申请', trigger: 'blur'  }],
      marketShow: [{ required: true, message: '请选择数据市场可见', trigger: 'blur'  }]
    }

    if(formData.value.dgServiceBoList.findIndex((el:any)=>el.langText==item)==-1) {
      formData.value.dgServiceBoList.push(fromDefaultData);
      formRules.value.dgServiceBoList.push(fromDefaultRule);
    }
    formData.value.dgServiceBoList[k].langText = item;
    formData.value.dgServiceBoList[k].langType = allLangList.value.find((el:any)=>el.langTitle==item)?.langType;
  })


  //console.log('formData.value.dgServiceBoList---',formData.value.dgServiceBoList)
}

//监听选择几种语言
watch(()=>langCheckList.value,(newVal,oldVal)=>{
  langList.value = [];
  langCheckList.value=newVal;
  langVal.value=newVal[0];
  langCheckList.value.forEach(item => {
    let obj = allLangList.value.find((el:any) => el.langTitle == item);
    langList.value.push({langType: obj?.langType, langTitle: obj?.langTitle});
  })
  if(langList.value.length == 0){
    formData.value.defaultLangType = '';
  }
  if(!!route.params.id){
    langVal.value = langCheckList.value[0];
  } else {
    formData.value.defaultLangType = allLangList.value.find((el:any) => el.langTitle == langVal.value)?.langType;
  }
  if(!route.params.id) {
    addFromData(newVal)
  }
}, { immediate: true, deep: true })


//获取所有语言
const getAllLanges=async()=>{
  const res = await getAllLangCon();
  if(res.code==200){
    allLangList.value=res.data;
    //console.log('获取路由--',route.params.id)
  }
}

//监听选择的开发工具
watch(sourceTypeVal,(newVal,oldVal)=>{
  console.log('监听到开发工具的变化了吗--',newVal)

  if(formData.value.dgServiceBoList.length>0){
    formData.value.dgServiceBoList.forEach((item:any,k:number)=>{
      item.sourceType=newVal
    })
  }
})

//监听动态数据的变化
watch(()=>formData.value.dgServiceBoList,(newVal,OldVal)=>{
  //console.log('监听动态数据变化了--dgServiceBoList',newVal)
  formData.value.dgServiceBoList=newVal
})


const chooseLangVal= (val:any,title:string)=>{
  if(route.params.id){
    console.log('你进来了吗--chooseLangVal=====================',formData.value.dgServiceBoList)
    if(formData.value.dgServiceBoList.length>0){
       formData.value.dgServiceBoList.forEach((item:any,key:number)=>{
         if(!val){
           if(item.langText===title){
              // 有取消选中的项，弹出确认框
              ElMessageBox.confirm(`删除后，该语言下配置的报告内容将同步删除，是否确定删除？`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(() => {
                // 用户点击确定，更新临时值
                formData.value.dgServiceBoList.splice(key,1);
                formData.value.defaultLangType = formData.value.dgServiceBoList[formData.value.dgServiceBoList.length-1].langType;
              }).catch(() => {
                // 用户点击取消，恢复之前的选中状态
                langCheckList.value.push(item.langText);
                langList.value = [];
                langCheckList.value.forEach(item => {
                  let obj = allLangList.value.find((el:any) => el.langTitle == item);
                  langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
                })
              })
           }
         }
         else{
           editFormData(title)
         }
      })
    }
    else{
      console.log('进到添加了吗--')
      if(val){
        editFormData(title)
      }
    }
    return
  }
}
watch(()=>props.manageData,(curr)=>{
  console.log(curr,'curraas');

getDetailInfo(curr.langConfigId);
},{
  immediate:true,
  deep:true
})
onMounted(async() => {
  //初始化标签名称
  initTagName();
  //初始化BI工具下拉框
  initBIList();
  //初始化组织标签
  initTreeOrgData();
  //初始化业务标签
  initTreeBusiData();

  //初始化密级下拉框
  initMijiList();
  //初始化隐私分级下拉框
  initYinsiList();
  //初始化报表类型下拉框
  //initReportType();
  //初始化报表分组
  initRefGroups();
  initDimList();

  //获取所有语言
  await getAllLanges()

    console.log(route,props,'id');
  if(props.manageData) {
    //初始化报表分类下拉框
    //initCateList();
    //打印id
    getDetailInfo(props.manageData.langConfigId);
  }
  nextTick(()=> {
    isFormReady.value = true;
  })
  queryVersion();
  if(!route.params.id){
    formData.value.reportType = '0';
    formData.value.defaultLangType = '0';
    langCheckList.value = ['中文'];
    langVal.value=langCheckList.value[0];
    langList.value = [];
    langCheckList.value.forEach(item => {
      let obj = allLangList.value.find((el:any) => el.langTitle == item);
      langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
    })
    addFromData(langCheckList.value)
  }
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
:deep(.hide .el-upload--picture-card) {
  display: none;
}
:deep(.el-upload-list--picture-card) {
  width: 100%;
}
:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 100%;
  height: 400px;
}
.upload-default__icon {
  width: 48px;
  height: 48px;
  background: url(@/assets/images/upload_img.png) no-repeat center;
  margin: 0 auto 10px;
}
.el-upload__oprtip {
  font-family: 'PingFangSC-Regular', 'PingFang SC';
  font-weight: 400;
  font-style: normal;
  font-size: 16px;
  color: #171a1d;
  text-align: center;
  line-height: 24px;
}
.img-desc {
  p {
    padding: 0;
    margin: 0;
    font-weight: 400;
    font-size: 12px;
    color: rgba(23, 26, 29, 0.8);
    text-align: left;
    line-height: 25px;
  }
  .el-icon {
    vertical-align: middle;
    margin-top: -1px;
    margin-right: 2px;
  }
}
.title-card {
  height: 80px;
  background-image: none !important;
  :deep(h5) {
    margin: 0;
  }
}
.add-market {
  margin: 0 -260px;
  padding: 0 260px;
  // background: url(../../assets/images/data-report.png) no-repeat;
  // background-size: 100% 309px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.add-market-cont {
  width: 80%;
  width: 1400px;
}
.add-market-continner {
  background-color: #fff;
  border-radius: 3px;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.15);
}

.add-market-head {
  width: 100%;
  height: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  padding-top: 15px;
  margin-bottom: -20px;
  .el-button {
    position: absolute;
    right: 10px;
    top: 15px;
    width: 70px;
  }
}
.add-market-content {
  padding: 20px 8% 80px;
}
.oper-btns {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  height: 60px;
  line-height: 60px;
  box-shadow: 0px -4px 10px rgba(0, 0, 0, 0.07);
  background-color: #fff;
  text-align: center;
  .el-button {
    width: 76px;
  }
}

.title-step3 {
  padding-left: 10px;
  margin-bottom: 20px;
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
  font-weight: 650;
  font-size: 18px;
  color: #171a1d;
  line-height: 25px;
  border-left: 3px solid var(--el-color-primary);
}
.el-form {
  :deep(.el-form-item__label) {
    font-size: 14px;
  }
  :deep(.el-input-number .el-input__inner) {
    text-align: left;
  }
  .form-body {
    padding: 12px;
    margin-top: 16px;
    border: none;
    border-radius: 4px;
    background-color: #f8f8fa;
    :deep(.el-descriptions__body) {
      background-color: transparent;
    }
    :deep(.el-descriptions__cell) {
      display: inline-flex;
      padding-bottom: 5px;
    }
    :deep(.el-descriptions__label) {
      display: inline-block;
      width: 110px;
      margin-right: 10px;
      text-align: right;
      color: #171a1d;
    }
    :deep(.el-descriptions__content) {
      display: inline-block;
      width: calc(100% - 120px);
      word-break: break-word;
      color: rgba(23, 26, 29, 0.8);
    }
  }
}
.form-dom {
  margin-left: 10%;
}

.img-cover {
  width: 600px;
  //height: 212px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 10px;
}
.img-block {
  background-color: rgba(248, 248, 250, 1);
  border-radius: 5px;
  padding: 18px;
}
:deep(.el-upload--picture-card) {
  position: relative;
  background-color: #fff;
  width: 100%;
  //height: 112px;
  margin-right: 8px;
  border: none;
}
.inner-desc {
  position: absolute;
  top: 50%;
}
.img-sample {
  display: block;
  width: 100%;
  height: auto;
}
.half-width {
  width: 35%;
  margin-right: -12px;
}

.add-relatedReports{
  margin-bottom: 10px;
  background-color: var(--el-color-primary);
  border: 1px solid var(--el-color-primary);
}
.related-reports{
    :deep(.el-tag){
      margin: 0 10px 10px 0;
      font-size: 13px;
      color: #333;
      height: 32px;
      line-height: 32px;
      background: #fff;
      border-color: #d9d9d9;
      &:hover{
        border-color:var(--el-color-primary);
        cursor: pointer;
      }
      .el-tag__close{
        color: #fff;
        background:#6D767E;
        &:hover{
          background: #848c93;
        }
        svg{
          transform: scale(0.7,0.7);
        }

      }
    }
}
.query-origin {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
:deep(.myTooltips) {
  display: none;
}

:deep(.dim-popper) {
  .el-tree-node__expand-icon.is-leaf {
    display: none;
  }
  .el-tree-node__content>label.el-checkbox {
    margin-left: 12px;
  }
}
.defalut-lang_set{
  display: flex;
  .iconfont{
    color: var(--el-color-primary);
    margin: 0 5px 0 -5px;
  }
}
:deep(.el-tabs__item) {
  padding: 0 20px !important;
  &.is-active {
    background: rgba(255, 255, 255, 0) !important;
    border-radius: 0;
    border-bottom: 2px solid var(--el-color-primary) !important;
  }
}
:deep(.el-tabs__active-bar) {
  height: 0;
}
.index-langList{
  :deep(.el-tabs__content){
    background: #fdfdfd;
    padding-top: 20px;
    margin-bottom:10px;
    border-bottom: 1px solid #f4f4f4;
  }
  :deep(.el-tabs__header){
    margin: 0;
  }
  :deep(.el-form-item){
    &.upload{margin-bottom: 0;}
  }

}
</style>
