<template>
  <div class="detail-wrapper">
    <div class="top" style="margin-left: -20px;" v-if="!(from == 'bpm')">
      <h1>
        <el-button @click="back" v-if="route.query.from !=='feedback'"><el-icon>
            <ArrowLeft />
          </el-icon>{{ getLangLabel('DATA-MARKET-0053') }}</el-button>
        {{ getLangLabel('DATA-MARKET-0034') }}
      </h1>
    </div>

    <!-- BPM Heade with Jump Button -->
    <div class="top bpm-header" style="margin-left: -20px; display: flex; justify-content: flex-end; margin-bottom: 20px;" v-if="from === 'bpm'">
        <el-button @click="goBpm">跳转至BPM审批单</el-button>
    </div>

    <!-- 任务信息 -->
    <div class="info-section" v-if="from === 'bpm'">
      <h3>任务信息</h3>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="BPM 任务ID">{{ bpmTaskId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="申请日期">{{ applyDate || '-' }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <!-- 申请人信息 -->
    <div class="info-section" v-if="from === 'bpm'">
      <h3>申请人信息</h3>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="申请人">{{ applicant || '-' }}</el-descriptions-item>
        <el-descriptions-item label="所属部门">{{ dept || '-' }}</el-descriptions-item>
        <el-descriptions-item label="岗位">{{ position || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ email || '-' }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <el-tabs v-model="langTypeVal" :class="langListLen === 1 ? 'hide-tab-head' : ''" @tab-change="handleChange">
      <el-tab-pane v-for="(indexLangItem, index) in descInfo.indexLangList" :key="index" :label="indexLangItem.langText"
        :name="indexLangItem.langText">
        <div class="detail-card">
          <h1>
            {{ indexLangItem.indexName }}
            <span v-if="descInfo?.busiLabelNameNoPath?.split(',')?.length > 0 && from ==='bpm'">
              <el-tag v-for="item in descInfo?.busiLabelNameNoPath?.split(',')" :key="item">
                <el-tooltip placement="top" v-if="item?.length > 10">
                  <template #content>
                    <span>{{ item }}</span>
                  </template>
                  <span>{{ item.substring(0,10) }}...</span>
                </el-tooltip>
                <span v-else>{{ item }}</span>
              </el-tag>
            </span>
            <el-button v-if="descInfo.ifCollect == '0' && from != 'marketManage'"
              @click="updateCollectChange(indexLangItem?.langConfigId, descInfo.ifCollect)"><img
                src="../../assets/images/tianhe/u160.svg" class="icon-star" />{{ getLangLabel('DATA-MARKET-0032')
                }}</el-button>
            <el-button v-else-if="from != 'marketManage'"
              @click="updateCollectChange(indexLangItem?.langConfigId, descInfo.ifCollect)"><img
                src="../../assets/images/tianhe/u164.svg" class="icon-star" />{{ getLangLabel('DATA-MARKET-0037')
                }}</el-button>
          </h1>
          <el-descriptions title="" :column="3" class="column-3" v-if="indexLangItem.indexDesc">
            <el-descriptions-item :span="3" width="100%">
              <p v-html="indexLangItem?.indexDesc" class="desc-word"></p>
              <!-- <nariTooltip :value="descInfo?.indexDesc" :len="140" /> -->
            </el-descriptions-item>
          </el-descriptions>
          <el-descriptions title="" :column="3" class="column-3 overflow">
            <el-descriptions-item :label="`${getLangLabel('DATA-WGY-WORKBENCH-018')}：`" width="40%">{{ indexLangItem?.indexOwnerName || '-' }}</el-descriptions-item>
            <el-descriptions-item :label="`${getLangLabel('WB-INDEX-0047')}：`" :span="2" width="60%">
              {{ indexLangItem?.indexSource || '-' }}</el-descriptions-item>
            <el-descriptions-item :label="`${getLangLabel('DATA-ZHIBIAOKA-0001')}：`" v-if="indexLangItem?.indexDim" width="40%">{{
              indexLangItem?.indexDim }}</el-descriptions-item>
            <el-descriptions-item :label="`${getLangLabel('DATA-ZHIBIAOKA-0002')}：`" :span="2" width="60%">{{
              indexLangItem?.indexInterval || '-' }}</el-descriptions-item>
            <!-- <el-descriptions-item :label="`${getLangLabel('RP0001-103')}：`">{{ item?.publishTime || '-' }}</el-descriptions-item> -->
          </el-descriptions>

          <div v-if="from != 'marketManage' && from != 'bpm'">
            <el-button type="primary" v-if="descInfo.authFlag == '0'" disabled>
              {{ getLangLabel('DATA-MARKET-0035') }}
            </el-button>
            <!-- 我们这边没有权限 申请指标卡-->
            <el-button type="primary" @click="reqService(indexLangItem)"  v-else-if="descInfo.authFlag != '2'">
              <img src="@/assets/images/tianhe/u5626.svg" height="16" width="16" :alt="getLangLabel('DATA-MARKET-0036')"
                style="margin-right: 5px" />
              {{ getLangLabel('DATA-MARKET-0036') }}
            </el-button>
            <!-- 我们这边有权限 预览指标卡 -->
            <el-button type="primary" @click="toView2(indexLangItem)"  v-else-if="descInfo.authFlag == '2'">
              {{ getLangLabel('INDEX_DATA_001') }}
            </el-button>
            <el-button type="primary" v-else disabled>
              {{ getLangLabel('DATA-COMMON-0086') }}
            </el-button>
            <!-- <el-button
              type="primary"
              @click="toView(indexLangItem)"
              v-if="descInfo.authFlag === '2'
              && descInfo.yonghongAuthFlag !== '0'
              && descInfo.jubaoAuthFlag !== '0'
              && descInfo.indexConfigType === '1'"
            >
              {{ getLangLabel('INDEX_DATA_001') }}
            </el-button> -->
            <el-button type="primary" @click="copyNewWork"> {{ getLangLabel('DATA-WGY-WORKBENCH-087') }}</el-button>
            <el-button type="primary" @click="pushWork"> {{ getLangLabel('DATA-WGY-WORKBENCH-088') }}</el-button>
            <!-- <el-button
              type="primary"
              @click="addToWorkbench(indexLangItem)"
              v-if="descInfo.authFlag == '2' && !showButtonFlag"
            >
              {{ getLangLabel('WB-INDEX-0039') }}
            </el-button>
            <el-button type="primary" disabled v-else> {{ getLangLabel('WB-INDEX-0076') }}</el-button> -->
          </div>

      <!-- <div v-if="dataResourceList?.length > 0">
        <div class="combinationName"><span>*</span>{{ getLangLabel('DATA-COMMON-0006') }}</div>
          <el-input
            type="textarea"
            :placeholder="getLangLabel('DATA-COMMON-0007')"
            maxlength="200"
            show-word-limit
            rows="4"
            v-model="applyDescText"
            readonly
          ></el-input>
          </div> -->
      </div>

        <div class="img-box">
          <p>{{ getLangLabel('DATA-MARKET-0042') }}({{ getLangLabel('DATA-COMMON-0082') }})</p>
          <div class="img-box-content" v-if="indexLangItem.indexPcImg">
            <!-- <img :src="dataSource?.indexPcSmallImg|| indexLangItem.indexPcImg" style="border-radius: 12px;" alt="" /> -->
            <el-image :src="dataSource?.indexPcSmallImg|| indexLangItem.indexPcImg" :preview-src-list="[dataSource?.indexPcSmallImg|| indexLangItem.indexPcImg]" style="border-radius: 12px;border: 1px solid #d9d9d9;;"></el-image>
          </div>
          <template v-else>
            <div class="no-data-container">
              <img src="../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
              <p>{{ getLangLabel('DATA-MARKET-0043') }}</p>
            </div>
          </template>
        </div>
        <div class="img-box" v-if="indexLangItem.indexAppImg">
          <p>{{ getLangLabel('DATA-MARKET-0042') }}({{ getLangLabel('DATA-COMMON-0083') }})</p>
          <div class="img-box-content" v-if="indexLangItem.indexAppImg">
            <!-- <img :src="indexLangItem.indexAppImg" style="border-radius: 12px;" alt="" /> -->
            <el-image :src="indexLangItem.indexAppImg" :preview-src-list="[indexLangItem.indexAppImg]" style="border-radius: 12px;border: 1px solid #d9d9d9;;"></el-image>
          </div>
          <template v-else>
            <div class="no-data-container">
              <img src="../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
              <p>{{ getLangLabel('DATA-MARKET-0043') }}</p>
            </div>
          </template>
        </div>

        <IndicatorCardTable :refServiceList="descInfo.refServiceList" v-if="from != 'bpm'"/>
        <IndexCardTable :refServiceList="descInfo.refCardList" origin="card" v-if="from != 'bpm'" />

        <div class="img-box indicator" v-if="indicatorList?.length > 0 && from != 'bpm'">
          <p>{{ getLangLabel('DATA-MARKET-0038') }}（{{ indicatorList?.length }}）</p>
          <ul class="indicator-list" v-if="indicatorShow">
            <li v-for="(item, index) in indicatorList" :key="index">
              <p>{{ item.indName }}</p>
              <p><span><img src="@/assets/images/tianhe/u1901.svg" height="16" width="16" />{{
                getLangLabel('DATA-MARKET-0039')
                  }}：</span><span>{{ item.srcSys }}</span></p>
              <p><span><img src="@/assets/images/tianhe/u1900.svg" height="16" width="16" />{{
                getLangLabel('DATA-MARKET-0040')
                  }}：</span><span>{{ item.rspnDept }}</span></p>
              <p><span><img src="@/assets/images/tianhe/u1908.svg" height="16" width="16" />{{
                getLangLabel('DATA-MARKET-0041')
                  }}：</span><span>{{ item.indOwner }}</span></p>
            </li>
          </ul>
          <div class="show-hide-btn" @click="showHideList" :class="indicatorShow ? 'arrow-up' : 'arrow-down'">
            <span>{{ indicatorShow ? getLangLabel('DATA-COMMON-0080') : getLangLabel('DATA-COMMON-0081') }}<svg
                t="1753928419557" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg"
                p-id="2360" xmlns:xlink="http://www.w3.org/1999/xlink" width="200" height="200">
                <path
                  d="M992.01127 416.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 424.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z"
                  p-id="2361"></path>
                <path
                  d="M992.01127 159.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 167.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z"
                  p-id="2362"></path>
              </svg></span>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
    <!-- <ApproveList :dataSource="dataResourceList" v-if="dataResourceList?.length > 0 && from ==='bpm'"></ApproveList> -->
    
    <!-- 审批流程 -->
    <div class="img-box" v-if="from === 'bpm'"  style="margin-top: 20px;">
       <p>{{ '审批节点' }}</p>

       <div class="flow-steps">
          <template v-for="(step, index) in approvalSteps" :key="index">
              <div class="step-item">
                  <div class="step-dot"></div>
                  <div class="step-title">{{ step.title }}</div>
                  <div class="step-content">
                      <div class="avatar">{{ getSurname(step.name) }}</div>
                      <div class="info">
                          <div class="name-cn">{{ step.name || '-' }}</div>
                          <div class="name-en" v-if="step.pinyin">{{ step.pinyin }}</div>
                          <div class="dept">{{ step.dept || '-' }}</div>
                      </div>
                  </div>
              </div>
          </template>
           <div v-if="approvalSteps.length === 0" style="width: 100%; text-align: center; color: #999;">
              暂无审批流程信息
          </div>
       </div>
    </div>

     <el-dialog v-model="viewVisible" class="view-dialog" @close="viewVisible = false" :title="iframeName" :footer="null"
      :close-on-click-modal="false" :close-on-press-escape="false" append-to-body destroy-on-close width="1000px" height="80%">
      <div class="iframe-box" v-if="combineItem.yonghongAuthFlag == 0">{{ getLangLabel('DATA-WGY-WORKBENCH-001') }}</div>
      <div class="iframe-box" v-else-if="combineItem.yonghongAuthFlag == 1">{{ getLangLabel('DATA-WGY-WORKBENCH-004') }}</div>
      <div class="iframe-box" v-else-if="combineItem.yonghongAuthFlag == 3">{{ getLangLabel('DATA-WGY-WORKBENCH-081') }}</div>
      <div class="iframe-box" v-else-if="combineItem.jubaoAuthFlag == 0">{{ getLangLabel('DATA-WGY-WORKBENCH-043') }}</div>
      <iframe v-else :src="iframeUrl" style="border: 1px solid #d9d9d9;border-radius: 5px;" width="100%" height="80%" frameborder="0" scrolling="auto" class="iframe2" @load="addFormStatisticsApi()"></iframe>
    </el-dialog>
    <!-- <el-dialog v-model="viewVisible" class="view-dialog" @close="viewVisible = false" :footer="null"
      :close-on-click-modal="false" :close-on-press-escape="false" append-to-body destroy-on-close width="1000px" :title="iframeName">
      <iframe :src="iframeUrl" style="border: 1px solid #d9d9d9;border-radius: 5px;" width="100%" height="80%" frameborder="0" scrolling="auto" class="iframe2"></iframe>
    </el-dialog> -->
    <basicInfoDialog ref="basicInfoRef"></basicInfoDialog>
    <reportBasicInfoDialog ref="reportBasicInfoDialogRef"></reportBasicInfoDialog>
    <!-- <iframe :src="indexUrl" style="display: none;" width="0" height="0" frameborder="0"  class="iframe2"></iframe> -->
  </div>
</template>

<script setup>
// 导入指标卡相关API
import { getIndexDetailOnLineLang } from '@/api/dataIndex/index';
// 导入数据市场相关API
import { UpdateCollect,checkYongHongAuthFlag } from "@/api/dataMarket/dataMarket";
// 导入Vue核心API
import { getCurrentInstance } from 'vue';
// 导入Vue Router
import { useRouter } from 'vue-router';
// 导入语言工具
import useLanguage from "@/configs/language";
// 导入指标卡对话框组件
import IndexCardDialog from '@/components/IndexCardDailog/IndexCardDailog'
// 导入指标卡片表格组件
import IndicatorCardTable from '@/components/IndicatorCardTable'
import IndexCardTable from '@/components/IndexCardTable'
// 导入审批列表组件
import ApproveList from '@/views/mySubscription/components/approveList.vue'
import { ElForm, ElMessageBox } from "element-plus";
// 导入基本信息对话框组件
import basicInfoDialog from '@/views/indexCard/components/comps/basicInfoDialog.vue'
import reportBasicInfoDialog from '@/views/system/workbenches/components/basicInfoDialog.vue'
// 导入首页Store
import useHomeStore from '@/store/modules/home';
// 导入首页相关API
import { getDefaultHomePage} from "@/api/system/home";
// 导入市场管理相关API
import { getApprovelnfo,queryBpmFlow, queryApprove  } from '@/api/marketManage/marketManage.js';
import chooseWorkBenchesDialog from '@/views/redirect/workBenchesTableDialog'
import {addFormStatistics} from "@/api/marketManage/marketManage";
import { getHomePageInfo} from "@/api/system/home";
// 初始化首页URL
const indexUrl = ref(window.location.origin + '/udp-platform-web/index')

// 使用首页Store
const homeStore = useHomeStore();
// 计算布局信息
const layout = computed(() => {return homeStore.layout});
// 获取语言标签
const { getLangLabel } = useLanguage();

// 获取组件实例
const { proxy } = getCurrentInstance();
// 初始化路由
const router = useRouter();
const route = useRoute();

// 响应式数据定义
const descInfo = ref({}) // 指标卡详情信息对象
const from = ref({}) // 来源信息对象
// BPM info
const bpmTaskId = ref('');
const applyDate = ref('');
const applicant = ref('');
const dept = ref('');
const position = ref('');
const email = ref('');
const bpmUrl = ref('');
// 审批流程人员信息
const approveFlowData = ref({
  initiator: '',        // 发起人
  firstApprover: '',    // 一级审批人
  secondApprover: ''    // 二级审批人
});
// 审批流程步骤数据
const approvalSteps = ref([]);

/**
 * 解析姓名，移除(ID)
 * @param {string} str - "Name (ID)"
 * @returns {string} - "Name"
 */
const parseName = (str) => {
    if(!str) return '';
    return str.split('(')[0].trim();
}

/**
 * 获取姓氏/首字符
 * @param {string} name
 * @returns {string}
 */
const getSurname = (name) => {
    if(!name) return '-';
    return name.charAt(0);
}
const applyDescText = ref(''); // 申请描述文本（用于BPM流程显示）
const dataResourceList = ref([]) // 数据资源列表数组
const basicInfoRef = ref(basicInfoDialog); // 基本信息对话框引用
const reportBasicInfoDialogRef = ref(basicInfoDialog); // 举报基本信息对话框引用
const langTypeVal = ref(''); // 选择的语言
const viewVisible = ref(false); // 查看对话框可见性
const iframeUrl = ref(''); // iframe地址
const iframeName = ref(''); // iframe名称
const indicatorList = ref([]); // 指标列表
const indicatorShow = ref(false); // 指标显示状态
const showButtonFlag = ref(false); // 按钮显示标志
const combineItem = ref({}) // 组合项
const busiId = ref(''); // 业务ID
// 获取默认首页信息
const getDefaultHomePageToDetail = async () => {
  const res = await getDefaultHomePage()
  const layout = JSON.parse(res.data.content)
  // 判断指标卡是否已在首页
  showButtonFlag.value = layout.layout.filter(item => item.id === route.query.langConfigId).length > 0
}

// 跳转到指标详情页面
const goIndexDetail = (info) => {
  const href = router.resolve({
    path: '/index/detail',
    query: { id: info.id, langConfigId: info.langConfigId, langType: info.langType, from: 'market' },
  }).href;
  // 打开新页面
  window.open(href, "_blank");
}

// 跳转到举报详情页面
const goReportDetail = (indexCardInfo) => {
  reportBasicInfoDialogRef.value.show(indexCardInfo);
}

// 指标卡申请
const indexCardApply = async (indexInfo) => {
  await IndexCardDialog({
    indexInfo
  })
  init()
}
const showHideList = () => {
  indicatorShow.value = !indicatorShow.value;
}
// 收藏操作
const updateCollectChange = async (id, ifCollect) => {
  console.log(id, ifCollect)
  const { code } = await UpdateCollect({ busiId: id, type: '3' })
  code === 200 && ElMessage({ message: ifCollect == "0" ? `${getLangLabel('DATA-MARKET-0026')}` : `${getLangLabel('DATA-MARKET-0027')}`, type: 'success' });
  descInfo.value.ifCollect = ifCollect == "0" ? '1' : '0';
}
// 申请 - 使用 IndexCardDialog 统一申请逻辑，会先调用 checkIndexSuperior 接口检查用户是否为应用域负责人
const reqService = async (info) => { // info: any - 指标卡信息对象
  const { langConfigId, langType, indexName } = info
  try {
    await IndexCardDialog({
      indexInfo: {
        langConfigId,
        langType,
        indexName,
        origin: 'card-detail'
      }
    })
    // 申请成功后刷新页面数据
    init()
  } catch {
    // 用户取消申请，不做处理
  }
}



// 返回上一页
const back = () => {
  if (route.query.from == 'market') {
    router.push({ path: '/data-market', query: { type: '3' } });
  } else if (route.query.from == 'workbench') {
    router.push({ path: '/index' });
  } else if (route.query.from == 'stationSearch') {
    router.push({ path: '/station-search' });
  } else {
    router.push({ path: '/marketManage/index/indexOnlineManage', query: { name: 'index' } });
  }
}

// 切换内容显示方式
const toggleContent = (row) => {
  row.showFull = !row.showFull;
}
//追加至现有工作台
const pushWork = async() => {
  let id = route.query.id
  //把需要追加的报表id添加到loaclStorage
  // localStorage.setItem('pushWorkId',id)
  let res =  await chooseWorkBenchesDialog({pageId:id, titleKey: 'DATA-WGY-WORKBENCH-093'})
  let res2 = await getHomePageInfo({id:res.id})
  let homeContent = JSON.parse(res2.data.content)
  console.log(res,homeContent,'resssssssssssssssssssss11');
  if (homeContent.layout.find(item => item.langConfigId === route.query.langConfigId)) {
    ElMessageBox.alert(`${getLangLabel('WB-INDEX-0056')}`, `${getLangLabel('WB-INDEX-0054')}`, {
      confirmButtonText: `${getLangLabel('WB-INDEX-0055')}`,
      type: 'warning'
    });
    // channelB.postMessage('repeat');
    return;
  }
  router.push({path:'/index',query:{id:res.id,isZjCard:true,langConfigId:route.query.langConfigId,homeType:res.homeType}})
}
//应用为新的个人工作台
const copyNewWork = () => {
  homeStore.setPageTitle(descInfo.value.indexLangList[0].indexName)
  console.log(descInfo.value.indexLangList[0].indexName,'descInfo.value.indexLangList[0].indexName');

  router.push({path:'/index',query:{isNewWork:true,langConfigId:route.query.langConfigId}})
}

// 查看指标卡
const toView = (data) => {
  addFormStatistics({opType:'21',busiId:data.langConfigId || ''});
  iframeUrl.value = data.pcFormUrl;
  iframeName.value = data.indexName;
  viewVisible.value = true;
};
const toView2 = async (data) => {
  iframeUrl.value = data.pcFormUrl;
  iframeName.value = data.indexName;
  busiId.value = data.langConfigId;
  // 检查永洪权限标识
  let res = await checkYongHongAuthFlag({
    indexConfigType:data.indexConfigType,
    authFlag:data.authFlag,
    sourceType:data.sourceType,
    pcFormUrl:data.pcFormUrl,
    pcFormOriginId:data.pcFormOriginId
  })
  if(res.code === 200){
    combineItem.value = res.data || {}
    viewVisible.value = true;
  }
};
const channel = new BroadcastChannel('my-channel');
const addToWorkbench = async(data) => { // data: any - 指标卡数据对象
  channel.postMessage(JSON.stringify(data));
};
const channelB = new BroadcastChannel('my-channel1');
channelB.onmessage = async(msg) => { // msg: any - 广播消息对象
  //console.log('接收到消息=======9999',msg.data);
  if(msg.data == 'repeat') {
    ElMessageBox.alert('该组件已存在，请勿重复添加！', '提示', {
      confirmButtonText: '确定',
      type: 'warning'
    });
  } else if(msg.data == 'saveComp' || msg.data == 'deleteComp') {
    homeStore.setLayout(JSON.parse(msg.data))
  } else {
    homeStore.setLayout(JSON.parse(msg.data))
    proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0077')}`);
  }
};

onBeforeMount(() => {
  descInfo.value.id = router.currentRoute.value.query.id;
  from.value = router.currentRoute.value.query.from;
})

const langListLen = ref();
//获取系统语言
const lang = localStorage.getItem('userLang') || 'zh-cn';

const handleChange = (tab) => {

  descInfo.value.indexLangList?.forEach(item => {
    if (item.langText === tab) {
      document.title = item.indexName + `${getLangLabel('DATA-MARKET-0034')}`;
    }
  })
}
const init = async () => {
  console.log('descInfo.value---', descInfo.value)
  let res = await getIndexDetailOnLineLang({ langConfigId: route.query.langConfigId });

  let langType = route.query.langType;
  if (res.code == 200) {
    descInfo.value = res.data;
    langTypeVal.value = descInfo.value.indexLangList[0].langText;
    let indexLangList = descInfo.value.indexLangList;
    document.title = descInfo.value.indexLangList[0].indexName + `${getLangLabel('DATA-MARKET-0034')}`;
    if(['market','stationSearch','collect','workbench','feedback'].includes(route.query.from)){
      descInfo.value.indexLangList=indexLangList.filter(item=>item.langType===langType);
      descInfo.value.authFlag = res.data.authFlag;
      descInfo.value.yonghongAuthFlag = descInfo.value.indexLangList[0].yonghongAuthFlag;
      descInfo.value.jubaoAuthFlag = descInfo.value.indexLangList[0].jubaoAuthFlag;
      langTypeVal.value=descInfo.value.indexLangList[0].langText;
      console.log('descInfo.value.indexLangList--',descInfo.value.indexLangList,lang,langTypeVal.value)
      if(route.query.origin === 'tianXun') {
        toView(descInfo.value.indexLangList[0])
      }
    }
    langListLen.value=descInfo.value.indexLangList.length;
    // console.log('langListLen.value=---',langListLen.value)
    indicatorList.value = res.data.refIndicatorList;
  }
}

const queryBpmFlowFn = async () => {
  const res = await getApprovelnfo({
    langConfigId: route.query.langConfigId,
    type: 2,
  })
  applyDescText.value = res.data.applyDesc
  
  // Set BPM info
  bpmTaskId.value = res.data.taskId || res.data.flowId
  applyDate.value = res.data.createDate || res.data.applyDate
  applicant.value = res.data.applyUserName || res.data.startUserName
  dept.value = res.data.deptName
  position.value = res.data.postName || res.data.position
  email.value = res.data.email

  const flow = await queryBpmFlow({
    bpmNo: res.data.flowId
  })
  dataResourceList.value = flow.data.result || []

  // 查询审批人信息
  try {
    const approveRes = await queryApprove({
      flowId: res.data.flowId || res.data.taskId
    })
    if (approveRes.code === 200 && approveRes.data) { // Check code 200 based on combinationSubBpmDetail.vue logic (though original said 0, safe to check data presence mainly, or adapt if API consistency varies)
       // The user's other file checked for 200. Original detail.vue checked for 0. Let's trust the other file's recent working state or check generic success.
       // Actually, let's assume 200 as per other file, or check response structure.
       // The combinationSubBpmDetail.vue uses `approveRes.code === 200`. Use that.
       const d = approveRes.data;

       // Top Info Mapping
       applicant.value = parseName(d.startUser) || res.data.applyUserName; // 申请人
       dept.value = d.startUserAncestorsName || res.data.deptName;       // 部门全路径
       email.value = d.startUserEmail || res.data.email;                 // 邮箱

       // Update Date and Desc from queryApprove
       applyDate.value = d.createTime || res.data.createDate || res.data.applyDate;
       if(d.applyDesc) {
           applyDescText.value = d.applyDesc;
       }
       if (d.bpmUrl) {
           bpmUrl.value = d.bpmUrl;
       }

       let steps = [];
       // 1. 直属上级审批 (First Approve User)
       if(d.firstApproveUser) {
           steps.push({
               title: '直属上级审批',
               name: parseName(d.firstApproveUser),
               dept: d.firstApproveUserDept,
               pinyin: '' 
           });
       }

       // 2. 应用owner审批 (Second Approve User)
       if(d.secondApproveUser) {
           steps.push({
               title: '应用owner审批',
               name: parseName(d.secondApproveUser),
               dept: d.secondApproveUserDept,
               pinyin: ''
           });
       }

       // 3. 用户使用 (Current Applicant)
       steps.push({
           title: '用户使用',
           name: applicant.value, 
           dept: d.startUserDept || dept.value,     
           pinyin: ''            
       });
       approvalSteps.value = steps;

    } else {
       // Fallback if data absent but code not failure?
      applicant.value = res.data.applyUserName || res.data.startUserName;
      dept.value = res.data.deptName;
      email.value = res.data.email;
    }
  } catch (err) {
    console.error('查询审批人信息失败', err)
      // Fallback
    applicant.value = res.data.applyUserName || res.data.startUserName;
    dept.value = res.data.deptName;
    email.value = res.data.email;
  }
}

// 跳转BPM
// 跳转BPM
const goBpm = () => {
   const url = bpmUrl.value;
   if(url && url !== 'undefined' && url !== 'null') {
      window.open(url, '_blank');
   } else {
     ElMessage.warning('未获取到BPM地址');
   }
}

onMounted(async () => {
  init()
  getDefaultHomePageToDetail()
  queryBpmFlowFn()
});
onUnmounted(() => {
  channel.close();
  channelB.close();
});
</script>
<style lang="scss">
.view-dialog {
  .el-dialog__body {
    height: 650px;
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';


.iframe-box{
  border: 1px solid #d9d9d9;
  border-radius: 5px;
  width: 100%;
  height: 80%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.detail-wrapper {
  margin: 0 -260px;
  padding: 20px 260px;

  .top {
    margin: 0 0 20px;
    padding-left: 20px;

    h1,
    p {
      margin: 0;
    }

    h1 {
      display: flex;
      align-items: center;
      gap: 10px;
      line-height: 32px;
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 600;
      font-size: 20px;
      color: #171A1D;
    }

    p {
      font-size: 14px;
      color: rgba(23, 26, 29, 0.8)
    }
  }

  .detail-card {
    padding: 20px 20px 16px;
    margin-bottom: 20px;
    border-radius: 5px;
    background-color: rgba($color: #fff, $alpha: 0.9);

    h1,
    p {
      margin: 0 0 20px 0;
    }

    h1 {
      position: relative;
      display: flex;
      gap: 10px;
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 600;
      font-size: 28px;
      color: #000;

      >span {
        display: inline-flex;
        align-items: center;

        .el-tag {
          display: inline-block;
          height: 24px;
          padding: 0 12px;
          line-height: 24px;
          background-color: var(--el-color-bg-light);
          border: 1px solid var(--el-color-bg-light);
          border-radius: 4px;
          font-size: 12px;
          color: var(--el-color-primary);
        }

        .el-tag+.el-tag {
          margin-left: 10px;
        }
      }

      >.el-button {
        position: absolute;
        right: 0;
        top: 0;
      }
    }

    >p {
      line-height: 22px;
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171A1D;

      .el-button.is-link {
        padding: 0;
        margin-left: 10px;
      }

      :deep(.el-button >span) {
        font-size: 14px;
        text-decoration: underline;
      }
    }

    .column-3 {
      :deep(.el-descriptions__body) {
        background-color: transparent;
      }

      :deep(.el-descriptions__cell) {
        width: 33.33%;
        display: inline-flex;
        vertical-align: top;
        padding-bottom: 10px;

        .el-descriptions__label {
          font-size: 14px;
          font-family: 'PingFangSC-Regular', 'PingFang SC';
          color: #171A1D;
        }

        .el-descriptions__content {
          max-width: calc(100% - 100px);
          font-family: 'PingFangTC-Regular', 'PingFang TC';
          font-size: 14px;
          color: rgba(23, 26, 29, 0.8);
        }
      }
      .desc-word {
        margin: 0;
        word-break: break-word;
        >p {
          margin: 0;
        }
      }
      &.overflow {
        :deep(.el-descriptions__content) {
          height: 24px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }

    .icon-star {
      width: 16px;
      height: 16px;
      vertical-align: middle;
      margin: -2px 8px 0 0;
    }
  }

  .img-box {
    position: relative;
    //width: 100%;
    min-width: 500px;
    // min-height: 800px;
    //min-height: calc(100vh - 340px);
    padding: 20px;
    border-radius: 6px;
    box-shadow: 0px 4px 16px rgba(0, 0, 0, 0.078);
    background-color: #fff;
    text-align: center;

    .bg {
      height: 500px;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: url(@/assets/images/tianhe/u3291.png) no-repeat;
      background-size: 100% 100%;
    }

    >p {
      text-align: left;
      font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
      font-weight: 500;
      font-size: 18px;

      &::before {
        content: '';
        display: inline-block;
        width: 3px;
        height: 21px;
        margin: -3px 10px 0 0;
        vertical-align: middle;
        background-color: var(--el-color-primary);
      }
    }

    &-content {
      //width: 100%;
      padding: 20px 0;

      //background-color: #f8f9fa;
      >img {
        border: 1px solid #d9d9d9;
        width: inherit;
        height: inherit;
        max-width: 100%;
        //max-height: 600px;
        object-fit: scale-down;
      }
    }

    &.indicator {
      min-height: unset;

      .show-hide-btn {
        display: flex;
        align-items: center;
        margin-top: 20px;
        cursor: pointer;
        color: var(--el-color-primary);

        &.arrow-up {
          svg {
            transform: rotate(-180deg);
          }
        }

        svg {
          width: 12px;
          height: 12px;
          margin-left: 12px;
          fill: var(--el-color-primary);
        }

        span {
          width: 10%;
          display: flex;
          align-items: center;
          justify-content: center;

          svg {
            margin-top: 3px
          }
        }

        &:before,
        &:after {
          content: "";
          display: block;
          width: 45%;
          height: 1px;
          background: #e3e2e2;
        }
      }
    }

    &+.img-box {
      margin-top: 20px;
    }

    .indicator-list {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      margin: 0;

      >li {
        width: calc(33.33% - 20px);
        padding: 16px;
        text-align: left;
        //background: linear-gradient(to bottom, #edf1f5 0%, #ffffff 20%);
        border: 1px solid #e9eaeb;
        border-radius: 5px;

        >p {
          margin: 0;

          &:first-child {
            margin-bottom: 20px;
            font-size: 20px;
            color: #171a1d;
            font-family: PingFangSC-Semibold, "PingFang SC Semibold", "PingFang SC";
            font-weight: 650;
          }

          &:not(:first-child) {
            margin-top: 10px;
            font-size: 14px;

            >span {
              line-height: 20px;
              color: #171a1d;
              font-family: 'PingFangSC-Regular', 'PingFang SC';
              font-weight: 400;

              &:first-child {
                color: rgba(23, 26, 29, 0.6);

                >img {
                  margin-right: 4px;
                  margin-top: -3px;
                  vertical-align: middle;
                }
              }
            }
          }
        }
      }
    }
  }
}

.hide-tab-head {
  :deep(.el-tabs__header) {
    display: none;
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

.info-section {
  padding: 20px;
  background-color: rgba(255, 255, 255, 0.9);
  border-radius: 5px;
  margin-bottom: 20px;
  h3 {
    color: #409EFF;
    margin-bottom: 15px;
    font-size: 16px;
    font-weight: bold;
    font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
    margin-top: 0;
  }
  :deep(.el-descriptions__label) {
     background: #fafafa;
     width: 150px;
  }
}

.flow-steps {
    display: flex;
    justify-content: space-between; // Distribute evenly
    max-width: 900px;
    margin: 0 auto;
    padding-top: 20px;
    padding-bottom: 20px;
}

.step-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    flex: 1;

    // The Line (Horizontal connector)
    &::after {
        content: '';
        position: absolute;
        top: 7px; // Center of dot (approx 16px/2 - 1px)
        left: 50%; // Start from center of current
        width: 100%; // Extend to next
        height: 2px;
        background: #e4e7ed;
        z-index: 0;
    }
    
    // Hide line for last item
    &:last-child::after {
        display: none;
    }

    &::after {
       background: #409EFF; 
    }

    .step-dot {
        width: 14px;
        height: 14px;
        background: #409EFF;
        border-radius: 50%;
        z-index: 1;
        margin-bottom: 20px; 
        border: 2px solid #fff;
        box-shadow: 0 0 0 2px #409EFF; // Ring effect
    }

    .step-title {
        font-size: 15px;
        color: #333;
        font-weight: 500;
        margin-bottom: 15px;
    }

    .step-content {
        display: flex;
        align-items: center;
        gap: 12px;
        text-align: left;
        background: #fff;
        padding: 5px; 
        
        .avatar {
            width: 48px;
            height: 48px;
            background: #409EFF;
            border-radius: 50%;
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            box-shadow: 0 4px 10px rgba(64, 158, 255, 0.2);
        }
        
        .info {
            .name-cn {
                font-size: 15px;
                color: #409EFF; // Match screenshot name color
                font-weight: bold;
                margin-bottom: 4px;
            }
            .name-en {
                font-size: 12px;
                color: #999;
                margin-bottom: 2px;
                text-transform: uppercase;
            }
            .dept {
                font-size: 12px;
                color: #666;
            }
        }
    }
}

:deep(.el-tabs--bottom>.el-tabs__header .el-tabs__item:nth-child(2)),
:deep(.el-tabs--top>.el-tabs__header .el-tabs__item:nth-child(2)) {
  padding-left: 20px;
}

:deep(.el-tabs--bottom>.el-tabs__header .el-tabs__item:last-child),
:deep(.el-tabs--top>.el-tabs__header .el-tabs__item:last-child) {
  padding-right: 20px;
}
.combinationName{
  margin-top: 10px;
  padding-bottom: 10px;
  display: flex;
  align-items: center;
  span{
    padding-top: 5px;
    color: #f00;
    font-weight: normal;
  }
}
</style>
