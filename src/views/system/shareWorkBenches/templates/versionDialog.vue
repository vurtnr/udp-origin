<template>
  <el-dialog :title="getLangLabel('WB-INDEX-RP-0024')" v-model="visible" width="900px" top="5vh" :footer="null" append-to-body @close="close">
    <div class="top">
      <el-button type="primary" @click="openLangModal">{{getLangLabel('WB-INDEX-RP-0025')}}</el-button>
    </div>
    <el-table
      :data="tableData"
      style="width: 100%;"
      height="440px"
      ref="tableRef"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
      v-loading="loading"
    >
      <el-table-column :label="getLangLabel('WB-INDEX-RP-0022')" prop="cycleValue" min-width="150" />
      <el-table-column :label="getLangLabel('WB-INDEX-RP-0026')" prop="cycleStatus" min-width="140">
        <template #default="scope">
          <span @click.stop="">
            <el-switch
              v-model="scope.row.cycleStatus"
              inline-prompt
              :active-text="getLangLabel('WB-INDEX-RP-0027')"
              :inactive-text="getLangLabel('WB-INDEX-RP-0028')"
              active-value="1"
              inactive-value="0"
              @change="()=>handleOnOrOff(scope.row,scope.row.cycleStatus)"
            />
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="getLangLabel('WB-INDEX-RP-0006')" prop="updateTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="150" />
      <el-table-column fixed="right" :label="getLangLabel('WB-INDEX-RP-0029')" min-width="300">
        <template #default="scope">
          <template v-if="scope.row.cycleLangInfoList.length > 1 && scope.row.cycleStatus == '1'">
            <el-button link type="primary" v-for="(btnItem,j) in scope.row.cycleLangInfoList" :key="j" @click="handleAdd(scope.row,btnItem)">{{getLangLabel('WB-INDEX-RP-0030')}}{{btnItem.langText}}</el-button>
          </template>
          <el-button link type="primary" @click="handleAdd(scope.row,scope.row.cycleLangInfoList[0])" v-else-if="scope.row.cycleLangInfoList.length===1 && scope.row.cycleStatus == '1'">{{getLangLabel('WB-INDEX-RP-0030')}}</el-button>
          <el-button link type="primary" v-else-if="scope.row.cycleLangInfoList.length===1 && scope.row.cycleStatus !== '1'" @click="handleAdd(scope.row,scope.row.cycleLangInfoList[0])">{{getLangLabel('WB-INDEX-RP-0008')}}</el-button>
          <template v-else-if="scope.row.cycleLangInfoList.length > 1 && scope.row.cycleStatus !== '1'">
            <el-button link type="primary" v-for="(btnItem,j) in scope.row.cycleLangInfoList" @click="handleAdd(scope.row,btnItem)" :key="j">{{getLangLabel('WB-INDEX-RP-0008')}} {{btnItem.langText}}</el-button>
          </template>
          <el-button link type="danger" @click="handleDel(scope.row)" v-if="scope.row.cycleStatus == '0'">{{getLangLabel('RP0001-47')}}</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
  <el-dialog
    :title="getLangLabel('DATA-COMMON-0016')"
    class="publish-dialog"
    v-model="chooseLangDisable"
    @close="langModalCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    append-to-body
    width="560px"
  >
    <el-radio-group v-model="editLangVal">
      <el-radio  v-for="item in reportLangList" :value="item.langType">{{item.langText}}</el-radio>
    </el-radio-group>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="langModalCancel">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
        <el-button type="primary" @click="langConfirm">{{getLangLabel('WB-INDEX-RP-0023')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
import { getReportCycleListLang, enableOrNotCycleLang, delReportCycleLang } from '@/api/dataReport/report';
import {ComponentInternalInstance, ref} from "vue";
import router from '@/router';
import { useMainStore } from '@/store/report';
import { encrypt } from '@/utils/jsencrypt';
import {listCycleLang} from "@/api/login";
const mainStore = useMainStore()
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import useLanguage from "@/configs/language";
import {addReportStatistics} from "@/api/marketManage/marketManage";
const { getLangLabel } = useLanguage();
const props = defineProps({
  reportInfo: {
    type: Object,
    default: () => {
      return {}
    }
  }
})

const route = useRoute();
const loading = ref(false);
const visible = ref(false);
const defaultSort = ref<any>({ prop: 'onShelfTime', order: null });
const tableData = ref<any>([]);
const queryParams = ref<any>({
  reportId: '',
  // pageNum: 1,
  // pageSize: 10,
});
const chooseLangDisable = ref(false);
const editLangVal = ref('');
const reportLangList = ref<any>([]);
const emit = defineEmits(['refresh']);
const searchTableList = async () => {
  loading.value = true;
  const res = await getReportCycleListLang(queryParams.value);
  if (res.code == 200) {
    tableData.value = res.rows;
    loading.value = false;
  }
};
/** 排序触发事件 */
const handleSortChange = (column: any) => {
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  searchTableList();
};
const handleAdd = async(row: any,langData:any) => {
  console.log('周期列表的row---',row,'props.reportInfo--',props.reportInfo)
  let params={}
  params={
    langConfigId: props.reportInfo.langConfigId,
    cycleLangId: row.cycleLangId,
    reportId: props.reportInfo.reportId,
    cycleId: props.reportInfo.cycleId,
    langType: props.reportInfo.langType,
    reportType: props.reportInfo.reportType,
    reportName: props.reportInfo.reportName,
    cycleValue: props.reportInfo.cycleValue
  };

  if(row.cycleStatus == '1') {
    await enableOrNotCycleLang({
      cycleId: langData.cycleId,
      cycleStatus: '0'
    }).then(()=>{
      searchTableList();
    });
  }

  if (row) {
    mainStore.setReportParmas(params)
    console.log('params--',params)
    const encryptParams:any = encrypt(JSON.stringify({
      langConfigId: props.reportInfo.langConfigId,
      cycleLangId: row.cycleLangId,
      reportId: props.reportInfo.reportId,
      cycleId: langData.cycleId,
      langType: langData.langType,
      reportType: props.reportInfo.reportType,
      saveType:'edit',
      from: 'workspace'
    }));
    const href = router.resolve({
      path: `/report/edit`,
      query: { p: encryptParams}
    }).href;
    //记录操作日志
    addReportStatistics({busiId:props.reportInfo.langConfigId,cycleId:langData.cycleId,opType:'2'});

    window.open(href, "_self");
  } else {
    params={
      reportName: props.reportInfo.reportName,
      cycleValue: '',
      cycleId: ''
    };
    mainStore.setReportParmas(params)
    const encryptParams:any = encrypt(JSON.stringify({
      reportId: props.reportInfo.reportId,
      langConfigId: props.reportInfo.langConfigId,
      saveType:'add',
      langType: props.reportInfo.langType,
      cycleId: '',
      from: 'workspace'
    }));
    const href = router.resolve({
      path: `/report/add`,
      query: { p: encryptParams }
    }).href;
    window.open(href, "_self");
  }
};
const handleDel = async(row:any) => {
  await ElMessageBox.confirm(`${getLangLabel('RP0001-132')}${row.cycleValue}`, getLangLabel('RP0001-131'), {
    confirmButtonText:getLangLabel('RP0001-92'),
    cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),
    type: 'warning'
  })
  await delReportCycleLang({ cycleLangId: row.cycleLangId });
  searchTableList();
  proxy?.$modal.msgSuccess(getLangLabel('RP0001-130'));
};
const handleOnOrOff = (row:any,status:string) => {
  let msg = status == '0' ? `${getLangLabel('WB-INDEX-RP-0045')}：` : `${getLangLabel('WB-INDEX-RP-0046')}：`;
  ElMessageBox.confirm(
    `${msg}${row.cycleValue}`,
    getLangLabel('RP0001-131'),
    {
      confirmButtonText: `${getLangLabel('RP0001-YS-52')}`,
      cancelButtonText: `${getLangLabel('RP0001-36')}`,
      type: 'warning',
      customClass: 'custom-message-box'
    }
  ).then(async() => {
    let res = await enableOrNotCycleLang({
      cycleLangId: row.cycleLangId,
      cycleStatus: status
    });
    if (res.code==200) {
      searchTableList();
      proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-STATE-0013')}`);
    }
  }).catch(() => {
    searchTableList();
  });
}
const close = () => {
  visible.value = false;
  emit('refresh');
};
const show = ()=>{
  nextTick(async()=>{
    //console.log(props.reportInfo,'props.reportInfo')
    queryParams.value.reportId = props.reportInfo.reportId;
    await searchTableList();
    visible.value = true;
  })

}
const langConfirm=()=>{
  chooseLangDisable.value = false;
  console.log('saveRerportInfo.value---',props.reportInfo)
  const {langConfigId,cycleLangId,reportId,cycleId} = props.reportInfo;
  const encryptParams:any = encrypt(JSON.stringify({
    reportId: reportId,
    cycleId,
    langConfigId,
    saveType:'add',
    cycleLangId,
    langType:editLangVal.value,
    from: 'workspace'
  }));
  router.push({ path: `/report/add`, query: { p: encryptParams}})
}
const langModalCancel=()=>{
  chooseLangDisable.value=false;
}
const openLangModal=async()=>{
  const {langConfigId,reportId} = props.reportInfo;
  const params={
    langConfigId: langConfigId,
    reportId,
  };
  const res = await listCycleLang(params);
  if(res.code==200){
    reportLangList.value=res.data;
    console.log('res.data--',res.data)
    if(reportLangList.value.length > 1) {
      chooseLangDisable.value=true;
      editLangVal.value= reportLangList.value[0].langType;
      visible.value=false;
    } else {
      const {langConfigId,cycleLangId,reportId,cycleId} = props.reportInfo;
      const encryptParams:any = encrypt(JSON.stringify({
        reportId: reportId,
        cycleId,
        langConfigId,
        saveType:'add',
        cycleLangId,
        langType:reportLangList.value[0].langType,
        from: 'workspace'
      }));
      router.push({ path: `/report/add`, query: { p: encryptParams}})
    }
  }
}

defineExpose({
  show,
});
</script>
<style lang="scss" scoped>
.top {
  margin-bottom: 12px;
}
</style>
