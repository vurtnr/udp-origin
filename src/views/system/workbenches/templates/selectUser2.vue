<template>
  <el-dialog :title="title" v-model="visible" width="1000px" top="5vh" append-to-body :close-on-click-modal="false"
    :close-on-press-escape="false" @close="close">
    <div class="top" v-if="reportLangConfigId && !isComeFromWorkbench">
      <p class="tip-text" :style="!isWorkbenches ? 'width: 100%' : ''">
        <i class="iconfont icon-xinxi-quan"></i>
        <span>{{ getLangLabel('WB-INDEX-0096') }}</span>
      </p>
      <el-button type="primary" plain @click="goToShare" v-if="isWorkbenches">{{ getLangLabel('WB-INDEX-0097')
      }}</el-button>
    </div>
    <div class="top" v-if="isComeFromWorkbench">
      <p class="tip-text" style="width:100%;">
        <i class="iconfont icon-xinxi-quan"></i>
        <span>添加共享用户后，可查看该用户所缺少的数据应用内容权限</span>
      </p>
    </div>
    <div class="table-transfer-container">
      <div class="left-container cont-container">
        <p class="title">{{ getLangLabel('WB-INDEX-0098') }}</p>
        <div class="transfer-body">
          <el-form :inline="true" style="margin-top:18px" @submit.native.prevent>
            <el-form-item prop="keywords">
              <el-input v-model="queryParams.keywords" :placeholder="`${getLangLabel('WB-INDEX-0084')}`"
                class="input-with-select" style="width: 180px" @keyup.enter="searchTableList">
                <template #append>
                  <el-button :icon="Search" @click="searchTableList" />
                </template>
              </el-input>
            </el-form-item>
          </el-form>
          <el-table :data="tableData" style="width: 100%;" height="400px" @selection-change="handleSelectionChange"
            ref="leftTableRef" v-loading="loading">
            <el-table-column type="selection" width="60" />
            <!-- <el-table-column property="userName" label="工号" min-width="140" /> -->
            <el-table-column property="nickName" :label="`${getLangLabel('WB-INDEX-0099')}`" min-width="140"
              show-overflow-tooltip />
            <el-table-column property="authFlag" :label="`${getLangLabel('DATA-WGY-WORKBENCH-066')}`" min-width="140">
              <template #default="scope">
                {{ scope.row.authFlag == 2 ? getLangLabel('DATA-WGY-WORKBENCH-067') :
                  getLangLabel('DATA-WGY-WORKBENCH-068') }}
              </template>
            </el-table-column>
          </el-table>
          <pagination v-show="leftTotal > 0" :total="leftTotal" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" layout="prev, pager, next" @pagination="searchTableList" />
        </div>
      </div>
      <div class="transfer-button">
        <el-button type="primary" plain :disabled="tableData && tableData.length == 0"
          @click="toRightTable">&gt;</el-button>
        <el-button type="primary" plain :disabled="rightTableData && rightTableData.length == 0" @click="toLeftTable"
          style="margin-left:0;margin-top:10px">&lt;</el-button>
      </div>
      <div class="cont-container right-container">
        <p class="title">{{ getLangLabel('WB-INDEX-0101') }}</p>
        <div class="transfer-body">
          <el-table :data="rightTableData" ref="rightTableRef" style="width: 100%;" height="400px"
            @selection-change="handleSelection" :empty-text="getLangLabel('DATA-MARKET-0007')">
            <el-table-column type="selection" width="60" />
            <!-- <el-table-column property="userName" label="工号" min-width="140" /> -->
            <el-table-column property="nickName" :label="`${getLangLabel('WB-INDEX-0099')}`" min-width="140"
              show-overflow-tooltip />
            <el-table-column property="authFlag" :label="`${getLangLabel('DATA-WGY-WORKBENCH-066')}`" min-width="140"
              v-if="type === 'qx'">
              <template #default="scope">
                {{ scope.row.authFlag === '2' ? `${getLangLabel('DATA-WGY-WORKBENCH-067')}` :
                  `${getLangLabel('DATA-WGY-WORKBENCH-068')}` }}
              </template>
            </el-table-column>
            <el-table-column property="qxqk" :label="`权限情况`" min-width="140" v-else />

            <el-table-column fixed="right" align="center" label="" min-width="100" v-if="isComeFromWorkbench">
              <template #default="scope">
                <el-button link type="primary" size="small" @click="handleOpenAuthDetail(scope.row)">
                  查看详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <div v-if="serviceId || indexId">
      <el-input v-model="message" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit
        :placeholder="`${getLangLabel('WB-INDEX-0102')}`" clearable></el-input>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="close">{{ getLangLabel('WB-INDEX-0085') }}</el-button>
        <el-button @click="submit" type="primary" :loading="buttonLoading">{{ getLangLabel('WB-INDEX-NEWS-0004')
        }}</el-button>
      </div>
    </template>

    <el-dialog v-model="innerVisible" width="900" title="授权详情提示" append-to-body>
      <div class="top">
        <p class="tip-text" style="width:100%;">
          <i class="iconfont icon-xinxi-quan"></i>
          <span> {{ `提示:您分享给${u_name}的${auth_items}暂时没有以下权限，您需要告知他需要申请权限后，才能完整访问内容` }}</span>
        </p>
      </div>
      <div class="flex w-full">
        <el-table :data="detailData" :border="false" :preserve-expanded-content="false" style="width: 100%">
          <el-table-column label="类型" prop="type" />
          <el-table-column label="名称" prop="name" />
          <el-table-column label="描述" prop="description" />
        </el-table>
      </div>
    </el-dialog>

  </el-dialog>
</template>
<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue';
import { ComponentInternalInstance } from "vue";
import { saveReportShare, initReportShareList, initStateShareList, shareWorkApi, queryIndexAndReport, getHomePageServList } from "@/api/system/home";
import { shareToTianxun } from "@/api/marketManage/marketManage";
import router from '@/router';
import useLanguage from "@/configs/language";
import useHomeStore from '@/store/modules/home';
import { useReportListStore } from '@/store/modules/reportList'
const reportStore = useReportListStore()
const { getLangLabel } = useLanguage();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const loading = ref(false);
const buttonLoading = ref(false);
const visible = ref(false);
const combId = ref<any>(null);
const serviceId = ref<any>(null);
const reportLangConfigId = ref<any>(null);
const indexId = ref<any>(null);
const homeStore = useHomeStore();
const queryParams = ref<any>({
  reportId: '',
  keywords: '',
  pageNum: 1,
  pageSize: 10,
});
const title = ref('');
const parentIds = ref('');
const message = ref('');
const leftTableRef = ref();
const rightTableRef = ref();
const leftCurentSlection = ref<any>([]);
const rightCurentSlection = ref<any>([]);
const tableData = ref<any>([]);
const leftTotal = ref(0);
const rightTableData = ref<any>([]);
const dialogType = ref<any>('');
const recmendType = ref<number>(0)
const emit = defineEmits(['ok'])

// 授权对象，用于授权详情弹窗标题显示
const u_name = ref<string>('测试')

// 授权项，，用于授权详情弹窗标题显示
const auth_items = ref<string>('测试');
// 授权详情 弹窗
const innerVisible = ref<boolean>(false)
const detailData = ref<Record<any, object>[]>([])
/***
 * 首页 -> 推荐工作台/分享快照  => 控制参数
 * select-user组件有其他业务功能在使用
 * 工作台应用 推荐工作该/分享快照 功能沿用之前的组件
 * 在组件基础上增加了isComeFromWorkbench进行组件差异化渲染的控制
 * 只有工作台左侧分享按钮点击之后出现的 推荐工作台 按钮传递 flag = true 然后调用changeWorkbenchFlag方案修改isComeFromWorkbench=true来控制页面所有相关逻辑
 */
const isComeFromWorkbench = ref<boolean>(false)

const props = defineProps({
  type: {
    type: String,
    default: ''
  },
  pageId: {
    type: String,
    default: ''
  },
  pageTitle: {
    type: String,
    default: ''
  },
  fileUrl: {
    type: String,
    default: ''
  },
  reportObjList: {
    type: Object,
    default: {}
  }
})

const isWorkbenches = route.name === 'Index' || route.name === 'add-workbenches' || route.name === 'edit-workbenches';//工作台的路由
const toRightTable = async () => {
  let selectData = leftCurentSlection.value;
  // 过滤重复数据
  leftCurentSlection.value.forEach((item: any) => {
    if (rightTableData.value.some((val: any) => val.userId === item.userId)) {
      selectData = selectData.filter((val: any) => val !== item);
    }
  });
  console.log(selectData, 'select');
  let layout = homeStore.getLayout
  let arr = [];
  //指标卡
  layout.filter(v => v.langConfigId).forEach(v => {
    arr.push({
      langConfigId: v.langConfigId,
      subscribeType: 'index'
    })
  });
  (async function loop(i) {
    if (i < selectData.length) {
      let params = {
        userId: selectData[i].userId,
        langConfigIds: arr.concat(props.reportObjList)
      }

      let res = await queryIndexAndReport(params)
      selectData[i].qxqk = `${res.data.indexCount}张指标卡，${res.data.reportCount}张报表内容未授权`
      selectData[i].permissionList = res.data.indexInfoVoList.map(v => {
        return {
          type: '指标卡',
          name: v.indexName,
          description: v.indexDesc
        }
      }).concat(res.data.reportBaseInfoList.map(v => {
        return {
          type: '报表',
          name: v.indexName,
          description: v.indexDesc
        }
      }))
      loop(++i)
    }else{
      rightTableData.value = [...rightTableData.value, ...selectData];
  leftTableRef.value?.clearSelection();
  let selectedUserIds = rightTableData.value.map((item: any) => {
    return item.userId;
  });
  queryParams.value.selectedUserIds = selectedUserIds.toString();
  await searchTableList();
    }
  }(0))
  
};

const toLeftTable = async () => {
  let selectIds = rightCurentSlection.value.map((item: any) => {
    return item.userId;
  });
  tableData.value = [...tableData.value, ...rightCurentSlection.value]
  rightTableData.value = rightTableData.value.filter((item: any) => {
    return !selectIds.includes(item.userId);
  });
  rightTableRef.value?.clearSelection();
  let selectedUserIds = rightTableData.value.map((item: any) => {
    return item.userId;
  });
  queryParams.value.selectedUserIds = selectedUserIds.toString();
  await searchTableList();
};

const handleSelectionChange = (val: any[]) => {
  leftCurentSlection.value = [...val];
};

const handleSelection = (val: any[]) => {
  rightCurentSlection.value = [...val];
};

const searchTableList = async () => {
  loading.value = true;
  if (dialogType.value == 'report') {
    const res = await initStateShareList({ ...queryParams.value });
    if (res.code == 200) {
      tableData.value = res.rows;
      leftTotal.value = res.total;
      loading.value = false;
    }
  } else {
    const res = await initStateShareList({ ...queryParams.value });
    if (res.code == 200) {
      tableData.value = res.rows;
      leftTotal.value = res.total;
      loading.value = false;
    }
  }
};

const resetTable = () => {
  // 清空右侧所选，清空左侧选中状态
  queryParams.value.keywords = '';
  queryParams.value.selectedUserIds = [];
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  rightTableData.value = [];
  message.value = '';
  leftTableRef.value?.clearSelection();
  rightTableRef.value?.clearSelection();
}

const close = () => {
  resetTable();
  visible.value = false;
};
//提交腿脚工作台、分享
const submit = async () => {

  // console.log(props, rightTableData.value, 'props,,,,,,');
  let { fileUrl, pageId, pageTitle } = props
  await shareWorkApi({
    fileUrl,
    homepageName: pageTitle,
    homepageId: pageId,
    type:recmendType.value,
    homepageMailBos:rightTableData.value.map(v=>{
      return {
        recommendName:v.nickName,
        recommendMail:v.email,
        permissionList:v.permissionList
      }
    })
  })
  proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0104')}`);
  visible.value = false
  
  
};
/**
 *
 * @param flag 是否是从工作台首页分享跳转到人员选择页
 */
const changeWorkbenchFlag = (flag: boolean) => {
  //推荐工作台为0   快照  1
  recmendType.value = flag ? 0 : 1
  isComeFromWorkbench.value = flag
}

const show = async (id: any, type: any, busiId?: any, parentId?: any) => {
  let busiType = ''
  if (type == 'state') {
    title.value = `${getLangLabel('WB-INDEX-0106')}`;
    combId.value = id;
    busiType = 1
    serviceId.value = busiId;
    parentIds.value = parentId || ''
  } else if (type == 'report') {
    title.value = `${getLangLabel('WB-INDEX-0107')}`;
    reportLangConfigId.value = id;
    busiType = 0
  } else {
    title.value = `${getLangLabel('WB-INDEX-0108')}`;
    indexId.value = id;
    busiType = 2
  }
  visible.value = true;
  dialogType.value = type;
  rightTableData.value = [];
  message.value = '';
  queryParams.value.reportLangConfigId = id;
  queryParams.value.reportId = id;
  queryParams.value.busiType = busiType;
  loading.value = true;
  await searchTableList();
  loading.value = false;
}

const goToShare = () => {
  const href = router.resolve({
    path: `/shareReport`,
    query: { reportLangConfigId: reportLangConfigId.value }
  }).href;
  window.open(href, "_blank");
};

/**
 * 授权情况tip 弹窗
 */
const handleOpenAuthDetail = async (record) => {
  detailData.value = record.permissionList
  innerVisible.value = true
}

defineExpose({
  show,
  changeWorkbenchFlag,
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin: 10px 0 20px;

  .tip-text {
    display: flex;
    align-items: baseline;
    width: calc(100% - 126px);
    //height: 40px;
    margin: 0;
    padding: 0 10px;
    line-height: 24px;
    background-color: var(--el-color-bg-light);
    border: 1px solid var(--el-color-bg-light);
    border-radius: 3px;
    box-shadow: none;
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-size: 14px;
    color: rgba(23, 26, 29, 0.6);

    .iconfont {
      margin-right: 8px;
      vertical-align: bottom;
      color: var(--el-color-primary);
    }
  }

  .el-button--primary.is-plain {
    height: 40px;
    border-color: var(--el-color-primary);
    color: var(--el-color-primary);

    &:hover {
      background-color: #fff;
    }
  }
}

.tip-select {
  margin-top: 18px;
  font-size: 12px;
  padding-left: 5px;
}

.table-transfer-container {
  width: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  margin-bottom: 10px;
}

.cont-container {
  width: 444px;
  height: 580px;
  border-radius: 3px;
  border: 1px solid #dcdcdc;
  background-color: #fff;
  box-sizing: border-box;

  &.right-container {
    .transfer-body {
      margin-top: 68px;
    }
  }
}

.transfer-body {
  padding: 0 16px;

  .el-form {
    text-align: right;

    .el-form-item {
      margin-right: 0;
    }
  }

}

.transfer-button {
  width: 32px;
  //margin-top: 18%;
  margin: 18% 20px;
}

.title {
  width: 100%;
  height: 40px;
  display: inline-block;
  padding: 10px;
  margin: 0;
  color: #333;
  border-radius: 3px;
  border-bottom: 1px solid #dcdcdc;
  background-color: #f8f8f8;
}

.transfer-button {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;

  button {
    width: 32px;
    height: 32px;
  }
}

:deep(.pagination-container .page-total) {
  display: none;
}

:deep(.el-pagination__sizes),
:deep(.el-pagination__jump) {
  margin-left: 10px;
}

:deep(.el-pagination__sizes .el-select) {
  width: 95px;
}
</style>
