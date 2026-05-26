<template>
  <!-- 版本管理对话框 -->
  <el-dialog :title="getLangLabel('WB-INDEX-RP-0024')" v-model="visible" width="900px" top="5vh" :footer="null" append-to-body @close="close">
    <!-- 操作按钮区域 -->
    <div class="top">
      <el-button type="primary" @click="openLangModal">{{getLangLabel('WB-INDEX-RP-0025')}}</el-button>
    </div>
    <!-- 版本列表表格 -->
    <el-table
      :data="tableData"
      style="width: 100%;"
      height="440px"
      ref="tableRef"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
      v-loading="loading"
    >
      <!-- 周期值列 -->
      <el-table-column :label="getLangLabel('WB-INDEX-RP-0022')" prop="cycleValue" min-width="150" />
      <!-- 状态列（启用/停用开关） -->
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
      <!-- 更新时间列 -->
      <el-table-column :label="getLangLabel('WB-INDEX-RP-0006')" prop="updateTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="150" />
      <!-- 操作列 -->
      <el-table-column fixed="right" :label="getLangLabel('WB-INDEX-RP-0029')" min-width="300">
        <template #default="scope">
          <!-- 多个语言版本的编辑按钮 -->
          <template v-if="scope.row.cycleLangInfoList.length > 1 && scope.row.cycleStatus == '1'">
            <el-button link type="primary" v-for="(btnItem,j) in scope.row.cycleLangInfoList" :key="j" @click="handleAdd(scope.row,btnItem)">{{getLangLabel('WB-INDEX-RP-0030')}}{{btnItem.langText}}</el-button>
          </template>
          <!-- 单个语言版本启用状态的编辑按钮 -->
          <el-button link type="primary" @click="handleAdd(scope.row,scope.row.cycleLangInfoList[0])" v-else-if="scope.row.cycleLangInfoList.length===1 && scope.row.cycleStatus == '1'">{{getLangLabel('WB-INDEX-RP-0030')}}</el-button>
          <!-- 单个语言版本停用状态的编辑按钮 -->
          <el-button link type="primary" v-else-if="scope.row.cycleLangInfoList.length===1 && scope.row.cycleStatus !== '1'" @click="handleAdd(scope.row,scope.row.cycleLangInfoList[0])">{{getLangLabel('WB-INDEX-RP-0008')}}</el-button>
          <!-- 多个语言版本停用状态的编辑按钮 -->
          <template v-else-if="scope.row.cycleLangInfoList.length > 1 && scope.row.cycleStatus !== '1'">
            <el-button link type="primary" v-for="(btnItem,j) in scope.row.cycleLangInfoList" @click="handleAdd(scope.row,btnItem)" :key="j">{{getLangLabel('WB-INDEX-RP-0008')}} {{btnItem.langText}}</el-button>
          </template>
          <!-- 删除按钮（仅停用状态可见） -->
          <el-button link type="danger" @click="handleDel(scope.row)" v-if="scope.row.cycleStatus == '0'">{{getLangLabel('RP0001-47')}}</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
  
  <!-- 语言选择对话框 -->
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
    <!-- 语言选项 -->
    <el-radio-group v-model="editLangVal">
      <el-radio  v-for="item in reportLangList" :value="item.langType">{{item.langText}}</el-radio>
    </el-radio-group>
    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="langModalCancel">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
        <el-button type="primary" @click="langConfirm">{{getLangLabel('WB-INDEX-RP-0023')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
// 导入依赖和工具函数
import { getReportCycleListLang, enableOrNotCycleLang, delReportCycleLang } from '@/api/dataReport/report'; // 报表周期相关API
import {ComponentInternalInstance, ref} from "vue"; // Vue响应式API
import router from '@/router'; // 路由实例
import { useMainStore } from '@/store/report'; // 报表状态管理
import { encrypt } from '@/utils/jsencrypt'; // 加密工具
import {listCycleLang} from "@/api/login"; // 周期语言列表API
import useLanguage from "@/configs/language"; // 国际化语言配置
import {addReportStatistics} from "@/api/marketManage/marketManage"; // 报表统计API

// 实例和上下文获取
const mainStore = useMainStore()
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { getLangLabel } = useLanguage();

// 组件属性定义
const props = defineProps({
  reportInfo: {
    type: Object,
    default: () => {
      return {}
    }
  }
})

const route = useRoute();

// 响应式数据定义
const loading = ref(false); // 加载状态
const visible = ref(false); // 版本管理对话框可见性
const defaultSort = ref<any>({ prop: 'onShelfTime', order: null }); // 默认排序
const tableData = ref<any>([]); // 表格数据
const queryParams = ref<any>({ // 查询参数
  reportId: '',
  // pageNum: 1,
  // pageSize: 10,
});
const chooseLangDisable = ref(false); // 语言选择对话框可见性
const editLangVal = ref(''); // 选择的语言值
const reportLangList = ref<any>([]); // 报表语言列表
const emit = defineEmits(['refresh']); // 刷新事件

// 初始化方法：搜索表格数据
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

// 版本管理相关方法
// 添加版本（编辑/新增）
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

  // 如果周期状态为启用，先停用
  if(row.cycleStatus == '1') {
    await enableOrNotCycleLang({
      cycleId: langData.cycleId,
      cycleStatus: '0'
    }).then(()=>{
      searchTableList();
    });
  }

  // 跳转到编辑页面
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
    // 跳转到新增页面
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

// 删除版本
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

// 启用/停用版本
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

// 对话框控制方法
// 关闭对话框
const close = () => {
  visible.value = false;
  emit('refresh');
};

// 显示对话框
const show = ()=>{
  nextTick(async()=>{
    //console.log(props.reportInfo,'props.reportInfo')
    queryParams.value.reportId = props.reportInfo.reportId;
    await searchTableList();
    visible.value = true;
  })
}

// 语言选择相关方法
// 确认语言选择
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

// 取消语言选择
const langModalCancel=()=>{
  chooseLangDisable.value=false;
}

// 打开语言选择模态框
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
    // 如果有多个语言，显示语言选择对话框
    if(reportLangList.value.length > 1) {
      chooseLangDisable.value=true;
      editLangVal.value= reportLangList.value[0].langType;
      visible.value=false;
    } else {
      // 单个语言直接跳转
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

// 暴露方法给父组件
defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
// 顶部操作区域样式
.top {
  margin-bottom: 12px;
}
</style>