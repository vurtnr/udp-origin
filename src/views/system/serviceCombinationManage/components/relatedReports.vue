<template>

  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <div class="search" v-show="showSearch">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="报表名称">
          <el-input
            v-model="queryParams.busiName"
            placeholder="请输入名称关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="原报表路径">
          <el-input
            v-model="queryParams.originPath"
            placeholder="请输入"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <custom-tag-tree type="1" parent-id="0" v-model:selected="queryParams.busiLabel" width="260" @change="handleQuery"></custom-tag-tree>
        <el-form-item label="开发工具">
          <el-select v-model="queryParams.sourceType" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
            <el-option v-for="item in fromList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="queryParams.busiType" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
            <el-option v-for="dict in report_type" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="更新人">
          <el-input
            v-model="queryParams.updateUserName"
            placeholder="请输入名称关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="上架时间">
          <el-date-picker
            v-model="dateRangeOnShelf"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :disabled-date="disableDateFn"
            @change="handleQuery"
            style="width: 255px"
            :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="owner">
          <el-input
            v-model.trim="queryParams.ownerName"
            placeholder="请输入关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
      </el-form>
    </div>
  </transition>
  <el-card shadow="never">
    <el-table
      ref="contentFormRef"
      :height="440"
      v-loading="loading"
      :data="statementList"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
      row-key="langConfigId"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
<!--      <el-table-column label="序号" width="60" type="index"></el-table-column>-->
      <el-table-column label="数据报表名称" prop="busiName" min-width="180px">
        <template #default="scope">
          <el-tooltip class="box-item" effect="dark" placement="top" v-if="scope.row.busiName && scope.row.busiName.length > 10">
            <template #content>
              <span style="display: inline-block;max-width: 300px;">{{ scope.row.busiName }}</span>
            </template>
            <span @click="handleDetail(scope.row)" style="color: var(--el-color-primary);cursor: pointer;">
              {{ scope.row.busiName.slice(0, 10) + '...' }}
            </span>
          </el-tooltip>
          <span v-else @click="handleDetail(scope.row)" style="color: var(--el-color-primary);cursor: pointer;">
            {{ scope.row.busiName }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="原报表路径" prop="originPath" min-width="480px">
        <template #default="scope">
          <span>{{!!scope.row.originPath?scope.row.originPath:'-'}}</span>
        </template>
      </el-table-column>
      <el-table-column label="开发工具" prop="sourceTypeText" min-width="100px" />
      <el-table-column label="类型" prop="busiType" min-width="90px" >
        <template #default="scope">
          <span>{{scope.row.busiType==='0'?'报告':'报表'}}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="serviceStatus" width="100">
        <template #default="scope">
          <dict-tag :options="active_status" :value="scope.row.busiStatus" />
        </template>
      </el-table-column>
      <el-table-column :label="tag2" prop="busiLabelNameNoPath" min-width="180">
        <template #default="scope">
          <template v-if="scope.row.busiLabelNameNoPath != null && scope.row.busiLabel != null">
            <span v-for="(item,index) in scope.row.busiLabelNameNoPath.split(',')" :key="index">
              <el-tooltip placement="top" popper-class="anchor-tip">
                <template #content>
                  <p>{{scope.row.busiLabel.split(',')[index]}}</p>
                </template>
                <span>{{item}}<el-divider direction="vertical" v-show="index !== scope.row.busiLabelNameNoPath.split(',').length-1" /></span>
              </el-tooltip>
            </span>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="owner" prop="ownerName" min-width="140" show-overflow-tooltip />
      <el-table-column label="更新人" prop="updateUserName" min-width="160"/>
      <el-table-column label="上架时间" prop="onlineTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />

    </el-table>
    <pagination
      v-if="total > 0"
      v-model:total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-card>
  <el-dialog
    :title="upDownDialog.title"
    class="publish-dialog"
    v-model="upDownDialog.visible"
    @close="upDownDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="560px"
  >
    <el-form ref="basicFormRef" :model="upDownDialog.formData" label-width="100px">
      <el-form-item label="报表名称：" prop="busiName">
        <el-input v-model="upDownDialog.data.busiName" placeholder="请输入" disabled />
      </el-form-item>
      <template v-if="upDownDialog.flag == '1'">
        <el-form-item label prop="type">
            <el-radio-group v-model="upDownDialog.formData.type">
              <el-radio value="0">立即下架</el-radio>
              <el-radio value="1">定时下架</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="下架时间" prop="onShelfTime" v-if="upDownDialog.formData.type === '1'">
            <el-date-picker
              v-model="upDownDialog.formData.offShelfTime"
              type="date"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              placeholder="请选择下架日期"
              :disabled-date="disableDate"
              style="width: 160px;"
            />
          </el-form-item>
      </template>
      <el-form-item label="申请说明：" prop="desc">
        <el-input v-model="upDownDialog.formData.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="upDownDialogCancel">取消</el-button>
        <el-button type="primary" @click="handleOnOffShelf(upDownDialog.flag,upDownDialog.data)">确定</el-button>
      </div>
    </template>
  </el-dialog>
  <div class="dialog-footer related-reports-btn">
    <el-button @click="close">取消</el-button>
    <el-button type="primary" @click="confirmSelected">确定
    </el-button>
  </div>
</template>
<script setup lang="ts">
import {
  GetServiceListLang,
  OnOffShelfLang,
  serviceOfflineRef,
  getDictList,
  updateData,
  cancelOffShelfLang,
  getDgCategoryList, getApplyDetail, uploadYonghongJar,
  delServiceLang,
  serviceOffLineRefLang,
  getDetailByIdLang, listServiceAndReport
} from '@/api/marketManage/marketManage';
import { queryServiceTagList} from '@/api/dataReport/report';

import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

import {ComponentInternalInstance, defineProps} from 'vue';
import {ElForm, DateModelType, ElMessageBox, ElMessage} from 'element-plus';
import {openWindowInBrowser} from "@/utils";
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue";
import {UserVO} from "@/api/system/user/types";
const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const fileListJar = ref<any>([]);
const statementList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const queryFormRef = ref(ElForm);
const contentFormRef = ref(ElForm);
const defaultSort = ref<any>({ prop: 'onlineTime', order: 'descending' });
const treeOrgData = ref<any>([]);
const treeBusiData = ref<any>([]);
const treeOrgOption = ref<any>([]);
const treeBusiOption = ref<any>([]);
const hideUploadBtnJar = ref(false)
const tag1 = ref('');
const tag2 = ref('');
const queryParams = ref<any>({
  pageNum: 1,
  pageSize: 10,
  busiName: '',
  originPath:'',
  sourceType: '',
  categoryId: '',
  busiType:'',
  orgLabel: '',
  busiLabel: '',
  updateUserName:'',
  startOnlineDate: '',
  endOnlineDate: '',
  ownerName: '',
  orderByColumn: defaultSort.value.prop,
  isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc',
  selectLangIds: []
});
const lang = localStorage.getItem('userLang')||'zh-cn';
const emit = defineEmits(['closeModal','selectedList'])

const props = defineProps({

  selectedItem: {
    type: Object,
    default: () => {
      return {}
    }
  },

});

const {selectedItem}=props;

const fromList = ref<any>([]);
const dateRangeCreate = ref<[DateModelType, DateModelType]>(['', '']);
const dateRangeOnShelf = ref<[DateModelType, DateModelType]>(['', '']);

const active_status = ref([
  {
    value: '00',
    label: '未上架'
  },
  {
    value: '12',
    label: '上架'
  },
  {
    value: '11',
    label: '上架中'
  },
  {
    value: '22',
    label: '下架'
  },
  {
    value: '21',
    label: '下架中'
  }
]);
const report_type = ref([
  {
    value: '0',
    label: '报告'
  },
  {
    value: '1',
    label: '报表'
  },
]);
const upDownDialog = ref<any>({
  flag: '',
  title: '',
  data: {},
  visible: false,
  formData: {}
});

/* 限制日期 */
const disableDateFn = (time: any) => {
  return time.getTime() > new Date().getTime();
};

const disableDate = (time:any) => {
  return time.getTime() <= new Date().getTime();
}

const UpDownDialog = (data:any,flag: any) => {
  upDownDialog.value.flag = flag;
  upDownDialog.value.title = flag == '0' ? '报表上架' : '报表下架';
  upDownDialog.value.data = data;
  if(flag == '1') {
    upDownDialog.value.formData.type = '0';
  }
  upDownDialog.value.visible = true;
}

const upDownDialogCancel = () => {
  upDownDialog.value.flag = '';
  upDownDialog.value.title = '';
  upDownDialog.value.data = {};
  upDownDialog.value.formData = {};
  upDownDialog.value.visible = false;
}

/**
 * 查询内容信息列表
 */
const getList = async () => {
  queryParams.value.createStartTime = dateRangeCreate.value?.[0] || '';
  queryParams.value.createEndTime = dateRangeCreate.value?.[1] || '';

  queryParams.value.startOnlineDate = dateRangeOnShelf.value?.[0] || '';
  queryParams.value.endOnlineDate = dateRangeOnShelf.value?.[1] || '';

  queryParams.value.selectLangIds = selectedItem.map((item:any) => item.langConfigId).join(',');

  let params = {};
  params = {
    ...queryParams.value,
    orgLabel: queryParams.value.orgLabel.toString(),
    busiLabel: queryParams.value.busiLabel.toString()
  }
  loading.value = true;
  const res = await listServiceAndReport(params);
  if (res.code==200) {
    for(let item of res.rows){
      item.sourceTypeText = parseStr(item.sourceTypeText)
    }
    statementList.value = res.rows;
    total.value = res.total;
    loading.value = false;

    // 初始化选中行（可选）
    nextTick(() => {
      // 假设默认选中id为1和2的行
      //const defaultSelectedIds = [1, 2];
      selectedItem.forEach((selItem:any) => {
        const row = statementList.value.find((item:any) => item.langConfigId === selItem.langConfigId);
        console.log('multipleSelection---',row)
        if (row) {

          contentFormRef.value.toggleRowSelection(row, true);
        }
      });
    });
  }
};

/**
 * 搜索按钮操作
 */
const handleQuery = () => {
  // queryParams.value.pageNum = 1;
  getList();
};
const handUpdateData = async () => {
  await proxy?.$modal.confirm(`您确定要更新数据么`);
  loading.value = true;
  await updateData({type:'0'}).then(() => {
      loading.value = false;
      proxy?.$modal?.msgSuccess('更新成功');
      getList();
    })
    .catch((error) => {
      loading.value = false;
      console.error('更新失败:', error);
    });

};
const handleDelete = async (row?: any) => {
  await proxy?.$modal.confirm(`报表删除后无法恢复，是否确认删除？`);
  //await delService(row.serviceId);
  await delServiceLang(row.langConfigId);
  getList();
  proxy?.$modal.msgSuccess('删除成功');
};
const jarTMHandleChange = async(file: any, fileList: void[]) => {
  if (!/\.(jar)$/.test(file.name)) {
    fileListJar.value = [];
    ElMessage.info('请上传jar格式文件！');
    return false
  } else if (file.size / 1024 / 1024 > 20) {
    fileListJar.value = [];
    ElMessage.info('文件大小不能超过20M！')
    return false
  }

  console.log(file, 'file');
  let formData1 = new FormData();
  formData1.append('file', file.raw);
  //上传jar
  await uploadYonghongJar(formData1).then((res) => {
    console.log(res, 'res');
    if (res.code == 200 && res.data) {
      if('1' == res.data.level){
        ElMessage.success('上传成功');
      }else {
        ElMessage.info('上传失败:', res.data.message);
      }
    }
    fileListJar.value = [];
  });
};
const handleDetail = (row?: any) => {
  // console.log(row);
  openWindowInBrowser('/subscription/detail?id='+row.langConfigId+'&pageType=marketManage'+'&opType=0')
  //router.push({ path: '/subscription/detail', query: { id: row.serviceId, pageType: 'marketManage' } })
};
/**
 * 取消下架弹确认框
 */
const handleCancelOffShelf = async (row: any) => {
  try {
    console.log('row.langConfigId---',row)
    // 初始化
    const result = await getApplyDetail({ serviceId: row.langConfigId });

    let msg = row.busiName + `,确认取消下架？`;
    if ('1' == result.data.confirmStatus && '1' == result.data.offLineType) {
      msg = '系统管理员已确认'+row.busiName + '于' + result.data.offLineTime + '下架，无法取消';
      //弹出提示
      ElMessageBox.alert(msg, getLangLabel('RP0001-131'));
      return;
    }else if ('1' === result.data.offLineType) {
      msg = row.busiName + '已设置' + result.data.offLineTime + '定时下架，确认取消下架？';
    }
    const res = await proxy?.$modal.confirm(msg);
    if (res) {
      const response = await cancelOffShelfLang({
        langConfigId: row.langConfigId,
        approveId: result.data.approveId
      });
      if (response.code === 200) {
        getList();
      }
    }
  } catch (error) {
    console.error('Error in handleCancelOffShelf:', error);
  }
};

/**
 * flg:0 下架 | 1上架 2 取消下架
 * 内容上下架操作
 *  */
const handleOnOffShelf = async (flag: string, row?: any) => {
  flag == '0' ? await proxy?.$modal.confirm(`确认提交“${row.busiName}”上架申请？`) : flag == '1' ? await proxy?.$modal.confirm(`报表下架后数据市场将不再展现该报表，同时已订阅的报表也不可查看，确认下架吗？`) : await proxy?.$modal.confirm(`确认取消下架？`) ;
  const res = flag == '0' ?  await OnOffShelfLang({
    langConfigId: row.langConfigId,
    serviceStatus: row.serviceStatus,
    applyDesc: upDownDialog.value.formData.desc,
  }): await serviceOffLineRefLang({
    langConfigId: row.langConfigId,
    serviceStatus: row.serviceStatus,
    offLineType: upDownDialog.value.formData.type,
    offLineTime: upDownDialog.value.formData.offShelfTime,
    applyDesc: upDownDialog.value.formData.desc
  });
  if (res.code==200) {
    getList();
    flag == '0' ? proxy?.$modal.msgSuccess('上架成功') : flag == '1' ? proxy?.$modal.msgSuccess('下架成功') : proxy?.$modal.msgSuccess('取消下架成功') ;
    upDownDialogCancel();
  }
};

// const handUpdateData = async () => {
//   await proxy?.$modal.confirm(`您确定要更新数据么`);
//   loading.value = true;
//   const res = await updateData();
//   if (res.code==200) {
//     getList();
//     proxy?.$modal.msgSuccess('更新成功');
//     loading.value = false;
//   }
// };

/** 排序触发事件 */
const handleSortChange = (column: any) => {
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

interface User {
  date: string
  name: string
  address: string
}
const multipleSelection = ref<User[]>([])
const handleSelectionChange = (val: User[]) => {

  langConfigIdIds.value = val.map((item:any) => item.langConfigId);
  multipleSelection.value = val;
  console.log('选择的表格内容呀--',multipleSelection.value,langConfigIdIds.value)
}

const handleAdd = () => {
  router.push(`/market-manage/add`);
};
/** 修改内容 */
const handleUpdate = (row: any) => {
  console.log(row, 'row');
  //router.push(`/market-manage/edit/${row.serviceId}`);
  router.push(`/market-manage/edit/${row.langConfigId}`);
};
const initFromList = async () => {
  const dict_type = 'developBI';
  const res = await getDictList({ dictType: dict_type });
  if (res.code == 200){
    for(let item of res.rows){
      item.dictLabel = parseStr(item.dictLabel)
      fromList.value = res.rows;
    }
  }
};
const parseStr =  (str:string) => { try { return JSON.parse(str)[lang] } catch { return str } };
const initTreeOrgData = async () => {
  const res = await getDgCategoryList({id:1});
  if (res.code == 200){
    // 查询条件不需要限制根节点的选择
    treeOrgOption.value = res.data;
    //目前最多三级还可以这么判断 层级多需要递归
    let newData = JSON.parse(JSON.stringify(res.data));
    // newData.forEach((item:any) => {
    //   item.disabled = true;
    //   if(item.children) {
    //     item.children.forEach((el:any)=> {
    //       if(el.children && el.children.length > 0) {
    //         el.disabled = true;
    //       }
    //     })
    //   }
    // })
    treeOrgData.value = newData;
  }
};

const initTreeBusiData = async () => {
  const res = await getDgCategoryList({id:0});
  if (res.code == 200){
    // 查询条件不需要限制根节点的选择
    treeBusiOption.value = res.data;
    //目前最多三级还可以这么判断 层级多需要递归
    let newData = JSON.parse(JSON.stringify(res.data));
    newData.forEach((item:any) => {
      item.disabled = true;
      if(item.children) {
        item.children.forEach((el:any)=> {
          if(el.children && el.children.length > 0) {
            el.disabled = true;
          }
        })
      }
    })
    treeBusiData.value = newData;
  }
};
const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    //tag1.value = res.data[0].title;
    //tag2.value = res.data[1].title;
    tag2.value = res.data[0].title;
  }
};

const confirmSelected=()=>{
  console.log('是否确定了---')

  emit('selectedList',multipleSelection.value)
}

const close=()=>{
  emit('closeModal',false)
}

const langConfigIdIds = ref<Array<string | number>>([]);
//选中的list
const getRowKeys = (row:any) => {
  //记录每行的key值
  return row.langConfigId;
}


onMounted(() => {
  //初始化标签名称
  initTagName();
  //初始化来源下来框
  initFromList();
  //初始化组织标签
  initTreeOrgData();
  //初始化业务标签
  initTreeBusiData();
  getList(); //数据报表列表
   console.log('selectedItem--',selectedItem);
   // nextTick(()=>{
   //   if(selectedItem!=={}){
   //     langConfigIdIds.value = selectedItem.map((item:any) => item.langConfigId);
   //     console.log('langConfigIdIds.value---',langConfigIdIds.value )
   //   }
   // })





});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module';
:deep(.el-card__body) {
  padding-bottom: 16px !important;
}
.form-btn {
  :deep(.el-upload) {
    margin-left: 16px;
    .el-upload-dragger {
      padding: 0;
      border: none;
      border-radius: 0;
    }
  }
  :deep(.el-upload-list) {
    margin: 0;
  }
}
.iconfont.icon-xinxi-quan {
  margin: 0 5px;
  font-size: 14px;
  color: var(--el-color-primary);
}
.related-reports-btn{
  display: flex;
  justify-content: center;
  margin-top: 15px;
}
</style>
