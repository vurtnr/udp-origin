<template>
  <div class="add-market lang-from-con">
    <div class="add-market-content">
      <el-form :model="formData" :rules="rules" ref="childFormRef">
        <el-form-item label="报表名称" prop="title">
          <el-input v-model="title" placeholder="请输入"  maxlength="50" show-word-limit clearable style="width: 570px" />
        </el-form-item>
        <!-- <el-form-item label="pc地址" prop="originLink">
          <el-input v-model="formData.originLink" style="width: 570px" readOnly />
          <div class="originButton">
            <el-button
              type="primary"
              @click="openUrlDialog('pc')"
              style="margin-left: 10px"
            >选择</el-button>
             <el-button
             class="dangerButton"
              type="danger"
              @click="clearFormUrl('pc')"
              style="margin-left: 10px"
            >删除</el-button>
          </div>
        </el-form-item>
        <el-form-item label="参数字段" :prop="'pcFormParam'">
          <el-input v-model="formData.pcFormParam" style="width: 570px">
          </el-input>
        </el-form-item>
        <el-form-item label="原始报表名称" prop="originTitle">
          <el-input v-model="formData.originId" disabled style="width: 570px" />
        </el-form-item>
        <el-form-item label="手机端地址" prop="appOriginLink">
          <el-input v-model="formData.appOriginLink" style="width: 570px" />
          <el-button
            type="primary"
            @click="openUrlDialog('app')"
            style="margin-left: 10px"
          >选择</el-button>
        </el-form-item>
          <el-form-item label="参数字段" prop="appFormParam">
          <el-input v-model="formData.appFormParam" style="width: 570px">
          </el-input>
        </el-form-item>
        <el-form-item label="原始报表名称" prop="appOriginTitle">
          <el-input v-model="formData.appOriginId" disabled style="width: 570px" />
        </el-form-item> -->
        <el-form-item label="报表介绍" prop="description" class="tinymce-con">
          <Tinymce v-model:modelValue="description" :ref="`TinymceRef${formDataKey+1}`"></Tinymce>
<!--          <el-input-->
<!--            v-model="formData.description"-->
<!--            type="textarea"-->
<!--            :autosize="{ minRows: 4, maxRows: 8 }"-->
<!--            maxlength="200"-->
<!--            show-word-limit-->
<!--            placeholder="请输入"-->
<!--            clearable-->
<!--            style="width: 570px"-->
<!--          />-->
        </el-form-item>
        <el-form-item label="版本号" prop="serviceVersion">
          <span style="margin-right: 12px;">V</span>
          <el-input
            v-model="formData.serviceVersion"
            clearable
            disabled
            :controls="false"
            @input="validateInput"
            style="width: 550px"
          />
            <el-button
            type="primary"
            @click="showUpdateRecord"
            style="margin-left: 10px">版本记录</el-button>
          <!-- <el-input v-model="formData.serviceVersion" placeholder="示例：1.0，1.1，2.3" clearable style="width: 550px" /> -->
        </el-form-item>
        <el-form-item label="版本说明" prop="versionDesc">
          <el-input
            v-model="formData.versionDesc"
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 8 }"
            maxlength="200"
            show-word-limit
            placeholder="请输入"
            clearable
            style="width: 570px"
          />
        </el-form-item>
        <el-form-item label="数据来源" prop="fromSys">
          <el-input v-model="formData.fromSys" placeholder="请输入" maxlength="50" show-word-limit clearable style="width: 570px" />
        </el-form-item>
        <el-form-item label="数据更新周期" prop="serviceInterval">
          <el-input v-model="formData.serviceInterval" placeholder="请输入" maxlength="50" show-word-limit clearable style="width: 570px" />
        </el-form-item>
        <el-form-item label="脱敏样例" class="full-width upload" required>
          <upload-component ref="upLoadRef1" @updatePcImgId="handPcImgIdValue" @updateAppImgId="handAppImgIdValue"></upload-component>
        </el-form-item>
      </el-form>
    </div>
    <el-drawer v-model="chooseIndexListVisible" title="选择指标" :width="460" destroyOnClose :close-on-click-modal="false" :close-on-press-escape="false">
      <data-index-list pageType="indexConfig" @closeIndex="closeIndexModal" @choosedIndexList="choosedIndexList" :indexTags="indexTags" />
    </el-drawer>
    <Modal v-model:visible="chooseReportVisible" title="关联报表" :footer="null" centered :width="1200" :bodyStyle="{'overflow-y':'auto'}" destroyOnClose :maskClosable="false">
      <onLineReport @chooseReport="(item:any)=>chooseReportItem(item)" :ids="reportTags.map((el:any)=>{ return el.serviceId})" @closeReport="closeReportModal" pageType="indexConfig" />
    </Modal>
  </div>
  <el-dialog
    v-model="showUrlDialog"
    width="60%"
    title="选择地址"
    @close="closeUrlDialog"
  >
    <div class="query-origin" style="margin-bottom:10px;">
      名称：
      <el-input v-model.trim="queryOriginParams.originName"
        style="width: 240px;"
        placeholder="请输入关键字"
        @blur="fetchAddressList"
        @keyup.enter="$event.target.blur()"
      />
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
      <el-table-column label="名称" v-if="formData.sourceType == '0'" prop="originId" min-width="60"/>
      <el-table-column label="名称" v-if="formData.sourceType == '1' || formData.sourceType == '2'" prop="originName" min-width="60"/>
      <el-table-column label="地址" prop="originUrl" min-width="50" />
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button
            type="text"
            @click="selectAddress(scope.row,urlType)"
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
</template>
<script setup lang="ts">
import UploadComponent from '@/components/PcMobileImageUpload/index.vue';
import dataIndexList from '@/components/dataIndex/chooseIndexListModal/dataIndexList.vue'
import { queryServiceTagList} from '@/api/dataReport/report';
import { ElForm, ElMessage } from 'element-plus';
import Tinymce from '@/components/Tinymce/index.vue';
import {
  uploadFile,
  getDictList,
  getDgCategoryList,
  getRefGroups,
  queryServiceOrigin,
  generateServiceVersion,
  listUpdateRecord,
  getDimList, updateData
} from '@/api/marketManage/marketManage';
import {ComponentInternalInstance, ref} from 'vue';
import useHomeStore from '@/store/modules/home';
import {getListUser} from "@/api/dataIndex";
const homeStore = useHomeStore();
const TinymceRef1 = ref();
const TinymceRef2 = ref();

const props =defineProps({
  formData: {
    type: Object,
    default: () => {
      return {}
    }
  },
  lang: {
    type: String,
    default: ''
  },
  sourceType: {
    type: String,
    default: ''
  },
  formDataKey: {
    type: Number,
    default: null
  },
  childFormRules:{
    type: Object,
    default: () => {
      return {}
    }
  },
  disableHomeStoreFallback: {
    type: Boolean,
    default: false
  }
});

const rules = ref({
  title: [{ required: true, message: '请输入报表名称', trigger: 'blur' }],
  fromSys: [{ required: true, message: '请输入数据来源', trigger: 'blur' }],
  serviceInterval: [{ required: true, message: '请输入数据更新周期', trigger: 'blur' }],
})

const loading = ref(false);
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const reportTypeList = ref<any>([]); // any - 报表类型列表
const refGroupList = ref<any>([]); // any - 参考分组列表
const privacyList = ref<any>([]); // any - 隐私级别列表
const secretList = ref<any>([]); // any - 密级列表
const BIList = ref<any>([]); // any - BI工具列表
const serviceDimsList = ref<any>([]); // any - 服务维度列表
const isDisabledPreview = ref(true);
const treeOrgData = ref<any>([]); // any - 组织标签树数据
const treeBusiData = ref<any>([]); // any - 业务标签树数据
const tag1 = ref('');
const tag2 = ref('');
const showUrlDialog = ref(false);
const addressUrlList = ref<any>([]); // any - 地址列表
const queryOriginParams = ref<any>({ // any - 查询原始地址参数
  pageNum: 1,
  pageSize: 10,
  originName: '',
});
const queryOriginTotal = ref(0);
const showRecordDialog = ref(false);
const updateRecordList = ref<any>([]); // any - 更新记录列表
const queryRecordTotal = ref(0);
const queryRecordParams = ref<any>({ // any - 查询记录参数
  pageNum: 1,
  pageSize: 10
});

const indexTags = ref<any>([]); // any - 指标标签列表
const reportTags = ref<any>([]); // any - 报告标签列表
const chooseIndexListVisible=ref(false)
const chooseReportVisible=ref(false)
// 优先使用 formData 中已有的值，如果没有则使用 homeStore 中的默认值
// 这样在上一步返回时，可以保留用户已修改的值
const title = ref(props.formData?.title || homeStore.getPageTitle)
const description = ref(props.formData?.description || (props.disableHomeStoreFallback ? '' : homeStore.getDesc))
let upLoadRef1 = ref<any>(null); // any - 上传组件引用
const {formData}=toRefs(props);

const urlType=ref('')

const clearFormUrl = (type: string) => { // string - 类型参数 'pc' | 'app'
  if(type === 'pc') {
    formData.value.originLink = ''
  } else if (type === 'app') {
    formData.value.appOriginLink = ''
  }
}
const handUpdateData = async () => {
  await proxy?.$modal.confirm(`系统自动于每日凌晨进行自动同步，手动触发同步可获得最新的地址信息，但时间可能较久（2-3分钟），确定触发同步？`);
  loading.value = true;
  await updateData({type:formData.value.sourceType}).then(() => {
    loading.value = false;
    proxy?.$modal?.msgSuccess('更新成功');
    fetchAddressList();
  })
    .catch((error) => {
      loading.value = false;
      console.error('更新失败:', error);
    });

};

const selectAddress = (row:any,type:string) => { // any - 地址数据对象
  if(type==='pc'){
    formData.value.originTitle = row.originName
    formData.value.originLink= row.originUrl
    formData.value.originId= row.originId
    // formData.value.pcFormParam = props.formData.sourceType == 1? '?': '&';
  }
  if(type==='app'){
    formData.value.appOriginTitle = row.originName
    formData.value.appOriginLink= row.originUrl
    formData.value.appOriginId= row.originId
    // formData.value.appFormParam = props.formData.sourceType == 1? '?': '&';
  }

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
const openUrlDialog= (type:string) => {
  if(formData.value.sourceType){
    queryOriginParams.value.pageNum = 1;
    fetchAddressList();
    showUrlDialog.value = true;
    urlType.value=type
  }else{
    ElMessage.error('请先选择开发工具')
  }
}
const closeUrlDialog=()=>{
  queryOriginParams.value.originName='';
  showUrlDialog.value = false
}

const showUpdateRecord=()=> {
  showRecordDialog.value = true;
  queryUpdateRecord();
}

const closeRecordDialog=()=>{
  showRecordDialog.value = false;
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

const closeIndexModal=(flag:boolean)=>{ // boolean - 关闭标志
  chooseIndexListVisible.value=flag;
}

const choosedIndexList=(list:any[])=>{ // any[] - 选择的指标列表
  indexTags.value = list;
}

const closeReportModal=(flag:boolean)=>{ // boolean - 关闭标志
  chooseReportVisible.value=flag;
}

// 卡入报表组件
const insertReport = (reportInfo:any) => { // any - 报表信息对象
  reportTags.value.push({'serviceId':reportInfo.serviceId,'serviceTitle':reportInfo.serviceTitle})
}
const chooseReportItem=(reportInfo:any)=>{ // any - 报表信息对象
  insertReport(reportInfo)
}

// 输入验证方法
const validateInput = (value:string) => {
  if (value && /[\u4e00-\u9fa5]/g.test(value)) {
    formData.value.serviceVersion = ''
    return
  }
    // 使用正则表达式验证输入
  const regex = /^\d*\.?\d{0,2}$/;
  if (!regex.test(value)) {
    // 如果输入不符合规则，回退到之前的值
    formData.value.serviceVersion = value.slice(0, -1);
  }
};

const handPcImgIdValue = (value: any,list: any) => { // any - value: 图片ID对象, list: 图片列表
  console.log('value,list')
  console.log(value)
  // formData.value.pcImgId = value;
  // formData.value.fileListPc = list;
  formData.value.dszImgId = value.pcImgId;
  formData.value.dszSmallImgId = value.smallFileId;
  formData.value.dszFileListPc = list;
};
const handAppImgIdValue = (value: any,list:any) => { // any - value: 图片ID, list: 图片列表
  // formData.value.appImgId = value;
  // formData.value.fileListApp = list;
  formData.value.appDszImgId = value;
  formData.value.dszAppFileList = list;
};

const getDetailInfoImg=(newVal:any)=>{ // any - 表单数据对象
  //console.log('跳转过来的内容---888',newVal,newVal.fileListPc[0].fileUrl);
  upLoadRef1.value.fileListApp.length = 0;
  upLoadRef1.value.fileListPc.length = 0;

  // newVal.fileListPc && upLoadRef1.value.fileListPc.push({
  //   url: newVal.fileListPc[0].fileUrl
  // });

  // newVal.fileListApp && upLoadRef1.value.fileListApp.push({
  //   url: newVal.fileListApp[0].fileUrl
  // });
  newVal.dszAppFileList && newVal.dszAppFileList.length > 0 && upLoadRef1.value.fileListApp.push({
    url: newVal.dszAppFileList[0].fileUrl
  });

  newVal.dszFileListPc && newVal.dszFileListPc.length > 0 && upLoadRef1.value.fileListPc.push({
    url: newVal.dszFileListPc[0].fileUrl
  });

  upLoadRef1.value.hideUploadBtnApp = upLoadRef1.value.fileListApp.length >= 1;
  upLoadRef1.value.hideUploadBtnPc = upLoadRef1.value.fileListPc.length >= 1;
}
watch(()=>homeStore.getPageTitle,(curr)=>{
  title.value = curr
},{immediate:true})
watch(()=>props.formData.title,(curr)=>{
  title.value = curr
},{immediate:true})
watch(()=>props.formData.description,(curr)=>{
  if (curr !== undefined && curr !== null) {
    description.value = curr
  }
},{immediate:true})
watch(title,(curr)=>{
  formData.value.title = curr
})
watch(description,(curr)=>{
  formData.value.description = curr
})

watch(()=>formData.value,(newVal,oldVal)=>{
  // 只在初始化时（title 为空）设置默认值
  if(!newVal.title || newVal.title.trim() === ''){
    newVal.title = homeStore.getPageTitle
  }
  if(!newVal.description || newVal.description.trim() === ''){
    if (!props.disableHomeStoreFallback) {
      newVal.description = homeStore.getDesc
    }
  }
  getDetailInfoImg(newVal)
},{ deep: true})

const initTreeOrgData = async () => {
  const res = await getDgCategoryList({id:1});
  console.log(res, 'res');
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
  console.log(res, 'res');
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
const treeFindPath = (tree: any, func: (arg0: any) => any, key= "", path:any):any => { // any - tree: 树形数据, func: 查找函数, arg0: 树节点数据, path: 当前路径, 返回值: 查找路径数组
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
  console.log(res, 'res');
  if (res.code == 200) secretList.value = res.rows;
};
const initYinsiList = async () => {
  const dict_type = 'service_privacy_level';
  const res = await getDictList({ dictType: dict_type });
  console.log(res, 'res');
  if (res.code == 200) privacyList.value = res.rows;
};
const initReportType = async () => {
  const dict_type = 'report_type';
  const res = await getDictList({ dictType: dict_type });
  console.log(res, 'res');
  if (res.code == 200) reportTypeList.value = res.rows;
};
const initRefGroups = async () => {
  const res = await getRefGroups();
  console.log(res, 'res');
  if (res.code == 200) refGroupList.value = res.data;
};

const initDimList = async () => {
  const res = await getDimList();
  console.log(res, 'res');
  if (res.code == 200) serviceDimsList.value = res.data;
};

watch(formData, ()=>{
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
  if (res.code == 200) BIList.value = res.rows;
};

onMounted(() => {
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
  if(!!TinymceRef1){
    //TinymceRef1.value.handleSetContent(formData.value.description);
  }
  if(!!TinymceRef2){
    //TinymceRef2.value.handleSetContent(formData.value.description);
  }

  nextTick(()=>{
   getDetailInfoImg(formData.value)

  })


  // if (route.params.id) {
  //   //初始化报表分类下拉框
  //   //initCateList();
  //   //打印id
  //   getDetailInfo(route.params.id);
  // }
  // else {
  //   queryVersion();
  // }
  //数据报表列表
});
</script>
<style lang="scss">
.originButton{
  position: relative;
  .dangerButton{
    position: absolute;

  }
}
.lang-from-con{
  margin-left: -120px;
  .el-form-item__label{
    width: 120px;
  }
  .el-form-item{
    margin-bottom: 22px !important;
  }
}
.tinymce-con{
  .tox-tinymce{
    height: 90px!important;
  }
  .el-form-item__content{
    div:nth-child(1){
      width:100%;
    }
  }
  .tox-editor-header{
    display: none;
  }
  .tox-edit-area{
    height: 100%;
  }
}
</style>
