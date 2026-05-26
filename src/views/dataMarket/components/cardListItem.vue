<template>
  <div class="card-list-item"
    :class="[type == '2' ? 'item2' : type == '1' ? 'item4' : '', dataSource.reportType !== '0' ? 'item-new' : '']">
    <div :class="['panel-highlight-service']">
      <button class="btn" @click="showCardManage" v-if="isYw">管理</button>
      <h3 v-if="type == '1'">
        <el-tooltip v-if="dataSource.title?.length > 20">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.title" />
          </template>
          <span class="long-text" :class="dataSource.busiType !== '1' && 'no-cursor'" v-html="dataSource.title"
            @click="openFormAndReport(dataSource)" />
          <collect-start @collect-change="updateCollectChange" :type="dataSource.busiType"
            :if-collect="dataSource.ifCollect" :id="dataSource.langConfigId"></collect-start>
        </el-tooltip>
        <span v-else class="long-text" :class="dataSource.busiType !== '1' && 'no-cursor'" v-html="dataSource.title"
          @click="openFormAndReport(dataSource)" />
        <collect-start @collect-change="updateCollectChange" :type="dataSource.busiType"
          :if-collect="dataSource.ifCollect" :id="dataSource.langConfigId"></collect-start>

      </h3>
      <h3 v-if="type == '2'">
        <el-tooltip v-if="dataSource.applyName?.length > 20">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.applyName" />
          </template>
          <span class="long-text" v-html="dataSource.applyName" @click="goToDetailOpenTab(dataSource)" />
        </el-tooltip>
        <span v-else class="long-text" v-html="dataSource.applyName" @click="goToDetailOpenTab(dataSource)" />
      </h3>
      <h3 v-if="type == '4'">
        <el-tooltip v-if="dataSource.reportName?.length > 20">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.reportName" />
          </template>
          <span class="long-text" v-html="dataSource.reportName" />
          <collect-start @collect-change="updateCollectChange" type="2" :if-collect="dataSource.ifCollect"
            :id="dataSource.langConfigId"></collect-start>
        </el-tooltip>
        <span v-else class="long-text" v-html="dataSource.reportName" />
        <collect-start @collect-change="updateCollectChange" type="2" :if-collect="dataSource.ifCollect"
          :id="dataSource.langConfigId"></collect-start>
      </h3>
      <h3 v-if="type == '5'">
        <el-tooltip v-if="dataSource.indexName?.length > 20">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.indexName" />
          </template>
          <span class="long-text" v-html="dataSource.indexName" @click="goToDetail(dataSource)" />
          <collect-start @collect-change="updateCollectChange" type="3" :if-collect="dataSource.ifCollect"
            :id="dataSource.langConfigId"></collect-start>
        </el-tooltip>
        <span v-else class="long-text" v-html="dataSource.indexName" @click="goToDetail(dataSource)" />
        <collect-start @collect-change="updateCollectChange" type="3" :if-collect="dataSource.ifCollect"
          :id="dataSource.langConfigId"></collect-start>
      </h3>
      <ol style="height: 24px;" v-if="type == '1' && dataSource.busOrgName">
        <li v-for="(tag, index) in dataSource.busOrgName" :key="index" class="tag-line tag-line__blue">{{ tag }}</li>
      </ol>
      <ol style="height: 24px;" v-else-if="(type == '4' || type == '5') && dataSource.busiLabelNameNoPath">
        <li v-for="(tag, index) in dataSource.busiLabelNameNoPath?.split(',')" :key="index"
          class="tag-line tag-line__blue">
          <el-tooltip placement="top" v-if="tag?.length > 4">
            <template #content>
              <span>{{ tag }}</span>
            </template>
            <span>{{ tag }}</span>
          </el-tooltip>
          <span v-else>{{ tag }}</span>
        </li>
      </ol>
      <div style="height: 24px;" v-else></div>
      <!--
        <span class="version-flag" v-if="type == '1'">版本更新</span>
      -->
      <template v-if="type == '1'">
        <div class="img-box" :class="{ 'pointer': dataSource.busiType == '1' }">
          <div class="report-con" v-if="dataSource.busiType === '2'">

            <p class="report-title"> {{ dataSource.title }}</p>
            <img src="@/assets/report/reportBg.png" alt="" @click="openFormAndReport(dataSource)" />
          </div>

          <!--          <img :src="dataSource.pcImgUrl" alt="" v-if="!!dataSource.pcImgUrl" @click="openFormAndReport(dataSource)"/>-->
          <div class="defalut-report-info" v-else>
            <span>{{ dataSource.formName }}</span>
            <div class="heiAuto" v-if="!!dataSource.pcImgUrl">
              <img :src="item?.pcSmallImgUrl || dataSource.pcImgUrl" alt="" v-if="!!dataSource.pcImgUrl"
                @click="openFormAndReport(dataSource)" />
            </div>
            <div v-else>
              <img src="@/assets/report/defaultImg.png" alt="" @click="openFormAndReport(dataSource)"
                v-if="theme == 'blue' || theme == 'black'" />
              <img src="@/assets/images/theme-green/defaultImg.png" @click="openFormAndReport(dataSource)" alt=""
                v-if="theme == 'green'" />
              <img src="@/assets/images/theme-orange/defaultImg.png" @click="openFormAndReport(dataSource)" alt=""
                v-if="theme == 'orange'" />
              <img src="@/assets/images/theme-red/defaultImg.png" @click="openFormAndReport(dataSource)" alt=""
                v-if="theme == 'red'" />
            </div>
          </div>
        </div>

        <div class="inner-content">
          <p class="desc">{{ dataSource.description }}</p>
          <p class="desc-item">
            <span v-if="dataSource.busiType == '2' && dataSource.cycleValue && dataSource.reportType == '0'">
              <span>{{ getLangLabel('DATA-MARKET-0012') }}：</span>
              <span>
                <el-tooltip v-if="dataSource.cycleValue?.length > 10">
                  <template #content>
                    <span style="max-width:150px" v-html="dataSource.cycleValue" />
                  </template>
                  <span>{{ dataSource.cycleValue.substring(0, 10) }}...</span>
                </el-tooltip>
                <span v-else>{{ dataSource.cycleValue || '-' }}</span>
              </span>
            </span>
            <span v-if="dataSource.busiType == '2'">
              <img src="../../../assets/images/tianhe/u109.svg" v-if="theme == 'blue' || theme == 'black'" />
              <img src="../../../assets/images/theme-green/u109.svg" v-if="theme == 'green'" />
              <img src="../../../assets/images/theme-orange/u109.svg" v-if="theme == 'orange'" />
              <img src="../../../assets/images/theme-red/u109.svg" v-if="theme == 'red'" />
              <span>{{ getLangLabel('DATA-MARKET-0013') }}：</span>
              <span>{{ dataSource.reportUpdateTime || '-' }}</span>
            </span>
          </p>
        </div>
        <div class="card-list-item__footer">
          <el-button v-if="dataSource.busiType == '1'" type="primary" @click="goToDetail(dataSource)">{{
            getLangLabel('DATA-MARKET-0014') }}</el-button>
          <el-button v-if="dataSource.authFlag == '2' && dataSource.busiType == '1'" type="primary"
            @click="openReportUrl(dataSource)">{{ getLangLabel('DATA-MARKET-0015') }}</el-button>
          <el-button
            v-if="(dataSource.editable == '0' || dataSource.editable == '1' || dataSource.authFlag == '2') && dataSource.busiType == '2'"
            type="primary" @click="openReportUrl(dataSource)">{{ getLangLabel('DATA-MARKET-0016') }}</el-button>
          <el-button v-if="(dataSource.editable == '1') && dataSource.busiType == '2'" type="primary"
            @click="openMyCreateReport(dataSource)">{{ getLangLabel('DATA-MARKET-0017') }}</el-button>
          <el-button
            v-if="dataSource.createBy != userId && dataSource.shareUserId != userId && dataSource.busiType == '2' && dataSource.authFlag == '0'"
            type="primary">{{ getLangLabel('DATA-MARKET-0018') }}</el-button>
          <el-button
            v-if="dataSource.createBy != userId && dataSource.editable == null && dataSource.shareUserId != userId && dataSource.busiType == '2' && (dataSource.authFlag == '1' || dataSource.authFlag == '99')"
            type="primary" @click="applyReport(dataSource)">{{ getLangLabel('DATA-MARKET-0019') }}</el-button>

          <!-- <el-button v-if="dataSource.authFlag == '2' && dataSource.busiType == '2' && dataSource.serviceStatus == '12'" type="primary" @click="openReportUrl(dataSource)">访问报告</el-button>
          <el-button v-if="dataSource.authFlag == '0' && dataSource.busiType == '2' && dataSource.serviceStatus == '12'" type="primary" >订阅审批中</el-button>
          <el-button v-if="dataSource.authFlag !=='2' && dataSource.authFlag !=='0' && dataSource.busiType == '2' && dataSource.serviceStatus == '12'"
                     type="primary" @click="applyReport(dataSource)">申请报告</el-button>
          <el-button v-if="dataSource.serviceStatus !== '12' && dataSource.busiType == '2'" type="primary" @click="openMyCreateReport(dataSource)">管理</el-button> -->
        </div>
      </template>
      <template v-if="type == '2'">
        <div class="img-box">
          <img :src="dataSource.imgUrl" alt="" v-if="dataSource.imgUrl" />
          <img src="../../../assets/images/tianhe/u2867.png" alt="" v-else />
        </div>

        <div class="inner-content">
          <el-tooltip placement="top">
            <template #content>
              <span class="high-text" style="max-width:360px;" v-html="dataSource.applyDesc" />
            </template>
            <p class="desc">{{ dataSource.applyDesc }}</p>
          </el-tooltip>
        </div>
        <div class="card-list-item__footer">
          <el-button type="primary" @click="goToDetailOpenTab(dataSource)">{{ getLangLabel('DATA-MARKET-0047')}}</el-button>
        </div>
      </template>
      <template v-if="type == '4'">
        <div class="img-box">
          <img :src="dataSource.homePage" alt="" v-if="!!dataSource.homePage" />
          <div class="defalut-report-info" v-else>
            <span>{{ dataSource.formName }}</span>
            <img src="@/assets/report/defaultImg.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
            <img src="@/assets/images/theme-green/defaultImg.png" alt="" v-if="theme == 'green'" />
            <img src="@/assets/images/theme-orange/defaultImg.png" alt="" v-if="theme == 'orange'" />
            <img src="@/assets/images/theme-red/defaultImg.png" alt="" v-if="theme == 'red'" />
          </div>
        </div>

        <div class="inner-content">
          <p class="desc">{{ dataSource.reportTitle }}</p>
          <p class="desc-item">
            <span>
              <!--              <img src="../../../assets/images/tianhe/u97.svg" alt="" />-->
              <span>{{ getLangLabel('DATA-MARKET-0012') }}：</span>
              <span>
                <el-tooltip v-if="dataSource.cycleValue?.length > 10">
                  <template #content>
                    <span style="max-width:150px" v-html="dataSource.cycleValue" />
                  </template>
                  <span>{{ dataSource.cycleValue.substring(0, 10) }}...</span>
                </el-tooltip>
                <span v-else>{{ dataSource.cycleValue || '-' }}</span>
              </span>
            </span>
            <span>
              <img src="../../../assets/images/tianhe/u109.svg" v-if="theme == 'blue' || theme == 'black'" />
              <img src="../../../assets/images/theme-green/u109.svg" v-if="theme == 'green'" />
              <img src="../../../assets/images/theme-orange/u109.svg" v-if="theme == 'orange'" />
              <img src="../../../assets/images/theme-red/u109.svg" v-if="theme == 'red'" />
              <span>{{ getLangLabel('DATA-MARKET-0013') }}：</span>
              <span>{{ dataSource.updateTime || '-' }}</span>
            </span>
          </p>
        </div>
        <div class="card-list-item__footer">
          <el-button v-if="dataSource.authFlag == '2'" type="primary" @click="openReportUrl(dataSource)">{{
            getLangLabel('DATA-MARKET-0016') }}</el-button>
          <el-button v-else-if="dataSource.authFlag == '0'" type="primary">{{ getLangLabel('DATA-MARKET-0018')
          }}</el-button>
          <el-button v-else type="primary" @click="applyReport(dataSource)">{{ getLangLabel('DATA-MARKET-0019')
          }}</el-button>
        </div>
      </template>
      <template v-if="type == '5'">
        <div class="img-box item5">
          <img :src="dataSource.indexPcImg || dataSource?.indexPcSmallImg" alt="" v-if="dataSource.indexPcImg" />
          <template v-else>
            <img src="../../../assets/images/tianhe/no-fm.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
            <img src="../../../assets/images/theme-green/no-fm.png" alt="" v-if="theme == 'green'" />
            <img src="../../../assets/images/theme-orange/no-fm.png" alt="" v-if="theme == 'orange'" />
            <img src="../../../assets/images/theme-red/no-fm.png" alt="" v-if="theme == 'red'" />
          </template>
        </div>
        <div class="card-list-item__footer">
          <el-button type="primary" @click="goToDetail(dataSource)">{{ getLangLabel('DATA-MARKET-0014') }}</el-button>
          <el-button type="primary" v-if="dataSource.authFlag == '99' || dataSource.authFlag == '100'" @click="indexCardApply(dataSource)">
            {{ getLangLabel('DATA-MARKET-0036') }}
          </el-button>
          <el-button type="primary" v-if="dataSource.authFlag == '2' && dataSource.indexConfigType === '1'"
            @Click="toView(dataSource)">
            {{ getLangLabel('INDEX_DATA_001') }}
          </el-button>
          <el-button type="primary" v-if="dataSource.authFlag == '0'" disabled>{{ getLangLabel('DATA-COMMON-0084') }}</el-button>
        </div>
      </template>
    </div>
    <el-dialog v-model="applyVisible" @close="cancel" :title="`${getLangLabel('DATA-MARKET-0020')}`"
      :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="500px">
      <el-form label-width="85px">
        <el-form-item :label="`${getLangLabel('DATA-MARKET-0021')}`" class="mar-r-0">
          <el-input v-model="reportInfo.title" disabled></el-input>
        </el-form-item>
        <el-form-item :label="`${getLangLabel('DATA-MARKET-0022')}`" class="mar-r-0" required>
          <el-input v-model="applyDesc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200"
            show-word-limit :placeholder="`${getLangLabel('DATA-MARKET-0023')}`" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ getLangLabel('DATA-MARKET-0024') }}</el-button>
          <el-button type="primary" @click="submitForm">{{ getLangLabel('DATA-MARKET-0025') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="viewVisible" class="view-dialog" @close="viewVisible = false" :title="iframeName" :footer="null"
      :close-on-click-modal="false" :close-on-press-escape="false" append-to-body destroy-on-close width="1000px" height="80%">
      <div class="iframe-box" v-if="combineItem.yonghongAuthFlag == 0">{{ getLangLabel('DATA-WGY-WORKBENCH-001') }}</div>
      <div class="iframe-box" v-else-if="combineItem.yonghongAuthFlag == 1">{{ getLangLabel('DATA-WGY-WORKBENCH-004') }}</div>
      <div class="iframe-box" v-else-if="combineItem.yonghongAuthFlag == 3">{{ getLangLabel('DATA-WGY-WORKBENCH-081') }}</div>
      <div class="iframe-box" v-else-if="combineItem.jubaoAuthFlag == 0">{{ getLangLabel('DATA-WGY-WORKBENCH-043') }}</div>
      <iframe v-else :src="iframeUrl" style="border: 1px solid #d9d9d9;border-radius: 5px;" width="100%" height="80%" frameborder="0" scrolling="auto" class="iframe2" @load="addFormStatisticsApi()"></iframe>
    </el-dialog>
    <application-dialog v-if="dialogVisible" :dialogVisible="dialogVisible" :data="serviceInfo" from="report"
      @cancel="unApplyReport" />
  </div>
</template>
<script setup lang="ts">
// 导入公共样式
import '@/assets/styles/common.scss';
import eventBus from "@/utils/eventBus";
import { getToken } from '@/utils/auth';
// 导入申请对话框组件
import applicationDialog from '../../mySubscription/components/applicationDialog.vue'
// 导入数据市场API
import { subReport, UpdateCollect, checkYongHongAuthFlag } from "@/api/dataMarket/dataMarket";
// 导入收藏组件
import collectStart from './collectStart.vue'
// 导入Vue核心API
import { ComponentInternalInstance, ref, computed, onMounted,onBeforeUnmount, getCurrentInstance } from 'vue';
// 导入指标卡对话框组件
import IndexCardDialog from '@/components/IndexCardDailog/IndexCardDailog'
// 导入用户Store
import useUserStore from '@/store/modules/user'
// 导入设置Store
import useSettingsStore from '@/store/modules/settings'
// 导入市场管理API
import { addFormStatistics } from "@/api/marketManage/marketManage";
// 导入路由
import { useRouter } from 'vue-router';
const router = useRouter();
// 获取组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
// 导入语言工具
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
// 导入加密工具
import { encrypt } from '@/utils/jsencrypt';
// 定义事件
const emit = defineEmits(['refresh'])

// 定义组件属性
const props = defineProps({
  dataSource: {
    default: (): any => { } // 卡片数据源对象
  },
  type: {
    default: '1' // 卡片类型
  }
});
console.log(props.dataSource,'dataSource');

// 响应式数据定义
const serviceInfo = ref({ type: '', id: '', name: '' }); // 服务信息
const dialogVisible = ref(false); // 对话框可见性
const applyVisible = ref(false); // 申请对话框可见性
const reportInfo = ref<any>({}); // 报告信息对象
const applyDesc = ref(''); // 申请描述
const applyReportId = ref(''); // 申请报告ID

// 使用用户Store
const userStore = useUserStore();
const userId = ref(userStore.userId); // 用户ID
const theme = computed(() => { return useSettingsStore().theme }); // 主题
const isYw = computed(()=>userStore.roles.indexOf('businessApproval')>-1)
// 视图相关数据
const viewVisible = ref(false); // 视图对话框可见性
const iframeUrl = ref(''); // iframe地址
const iframeName = ref(''); // iframe名称
const busiId = ref(''); // 业务ID
const combineItem = ref({}) // 组合项
/**
 * 查看指标卡详情
 * @param data 指标卡视图数据对象
 */
const toView = async (data:any) => {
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

/**
 * 跳转到申请指标卡
 * @param indexInfo 指标卡信息
 */
const indexCardApply = async (indexInfo: any) => {
  indexInfo.origin = 'data-market'
  await IndexCardDialog({ indexInfo })
  // proxy?.$modal.msgSuccess(`${getLangLabel('DATA-MARKET-0031')}`);
  // window.navigation.reload();
  emit('refresh');
}

/**
 * 添加表单统计信息
 */
const addFormStatisticsApi = () => {
  addFormStatistics({opType:'3', busiId: busiId.value})
}

/**
 * 打开报告URL
 * @param data 报告数据
 */
const openReportUrl = (data: any) => {
  if (data.busiType == '1') {
    // 跳转到查看报表页面
    const params: any = encrypt(JSON.stringify({ id: data.langConfigId + '', langType: data.langType }));
    const href = router.resolve({
      path: `subscription/redirect-report`,
      query: { p: params }
    }).href;
    window.open(href, "_blank");
  } else {
    // 跳转到查看报告页面
    const { id, cycleId } = data;
    const params: any = encrypt(JSON.stringify({ reportId: id, cycleId: cycleId, queryType: '1', form: 'dataMark' }));
    const href = router.resolve({
      path: `/viewReport/see`,
      query: { p: params }
    }).href;
    window.open(href, "_blank");
  }
}

/**
 * 跳转到我创建的报告列表
 * @param data 报告数据
 */
const openMyCreateReport = (data: any) => {
  const params: any = encrypt(JSON.stringify({ type: 'report', name: 'second', reportName: data.title, source: 'market' }));
  const href = router.resolve({
    path: `/subscription/my-report`,
    query: { p: params }
  }).href;
  window.open(href, "_blank");
}

/**
 * 点击图片跳转
 * @param data 报告数据
 */
const openFormAndReport = (data: any) => {
  if (data.busiType == '1') {
    if (data.authFlag == '2') {
      openReportUrl(data);
    } else {
      goToDetail(data);
    }
  } else {
    // 报告的图片不支持跳转
    return;
  }
}

/**
 * 申请报告
 * @param info 报告信息
 */
const applyReport = (info: any) => {
  reportInfo.value = info;
  applyReportId.value = info.id;
  applyVisible.value = true;
}
//指标卡管理配置页面
const showCardManage = () => {
  console.log(props,'props');
  eventBus.emit('showCardConfigDrawer',{langConfigId:props.dataSource.langConfigId,langType:props.dataSource.langType,name:props.dataSource.indexName});
}
// 收藏操作
const updateCollectChange = async ({ id, ifCollect, type }: any) => { // any - 收藏变更参数对象
  console.log(id, ifCollect, type);
  try {
    const { code } = await UpdateCollect({ busiId: id, type: type });
    if (code === 200) {
      ElMessage({
        message: ifCollect == "0" ? `${getLangLabel('DATA-MARKET-0026')}` : `${getLangLabel('DATA-MARKET-0027')}`,
        type: 'success'
      });
      // 更新数据源的收藏状态
      props.dataSource.ifCollect = ifCollect == "0" ? '1' : '0';
    } else {
      ElMessage({
        message: `${getLangLabel('DATA-MARKET-0028')}`,
        type: 'error'
      });
    }
  } catch (error) {
    console.error('收藏操作失败:', error);
    ElMessage({
      message: `${getLangLabel('DATA-MARKET-0029')}`,
      type: 'error'
    });
  }
}

/**
 * 取消申请
 */
const cancel = () => {
  reportInfo.value = {};
  applyReportId.value = '';
  applyVisible.value = false;
  applyDesc.value = ''
}

/**
 * 提交申请
 */
const submitForm = async () => {
  if (applyDesc.value == '') {
    proxy?.$modal.msgError(`${getLangLabel('DATA-MARKET-0030')}`);
    return;
  }
  // 调用提交订阅申请接口
  let params = {
    reportId: applyReportId.value,
    applyDesc: applyDesc.value
  };
  const result = await subReport(params);
  if (result.code == 200) {
    proxy?.$modal.msgSuccess(`${getLangLabel('DATA-MARKET-0031')}`);
    emit('refresh');
    cancel();
  }
}

/**
 * 取消申请
 */
const unApplyReport = () => {
  dialogVisible.value = false
}

/**
 * 跳转到详情页
 * @param info 卡片详情信息对象
 */
const goToDetail = (info: any) => {
  if (info.anyDog == '1') {
    router.push({ path: '/combinationDetails', query: { id: info.id, from: 'market', opType: '1' } });
    return;
  }
  const { langConfigId } = info;

  if (props.type == '1') {
    if (info.busiType == '2') {
      return;
    }
    const href = router.resolve({
      path: '/subscription/detail',
      query: { id: langConfigId, pageType: 'market', opType: 0 },
    }).href;
    // 打开新页面到详情页
    window.open(href, "_blank");
  }
  if (props.type == '2' || props.type == '4') {
    // 打开浏览器页签跳转到自主取数详情页面
    window.open(info.applyPath + getToken(), '_blank');
  }
  if (props.type == '5') {
    // 记录全屏日志
    addFormStatistics({opType:'28',busiId:info.langConfigId || ''});
    router.push({ path: '/index/detail', query:  { id: info.id, langConfigId: info.langConfigId, langType: info.langType, from: 'market' } });
  }
};

/**
 * 跳转到详情页并打开新标签
 * @param info 卡片详情信息对象
 */
const goToDetailOpenTab = (info: any) => {
  window.open(info.applyPath, '_blank');
};

onMounted(() => {
  // if (props.dataSource.tags.length > 3) {
  //   more.value = true;
  // } else {
  //   isZk.value = false;
  //   more.value = false;
  // }
  // if (props.dataSource.tags.length == 0) {
  //   isZk.value = false;
  // }
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

.inner-content {
  width: 100%;

  p {
    padding: 0;
  }
}

.mar-r-0 {
  margin-right: 0;
}
.btn{
  position: absolute;
  right: 40px;
}
.card-index-info {
  display: block !important;
  border-left: 4px solid var(--el-color-primary);
  border-top: 1px solid #dfdfdf;
  border-right: 1px solid #dfdfdf;
  border-bottom: 1px solid #dfdfdf;
  box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.15);
  border-radius: 15px;
  height: 186px;
  width: 100%;

  .item {
    color: var(--el-color-primary)
  }

  .index-card-name {
    color: var(--el-color-primary);
    font-size: 18px;
    font-weight: 600;
    margin: 10px 0 20px 20px;
  }

  :deep(.card-item) {
    li {
      margin-top: 40px;

      &.card-type-1 {
        margin-top: 45px;
      }

      &.card-type-2 {
        margin-top: 45px;

        .compart-value {
          top: -10px;
          position: relative;
        }

        .index-value {
          margin-bottom: 0;
          padding-bottom: 0;
        }

      }

      &.card-type-4 {
        margin-top: 10px;
      }

      &.card-type-3 {
        margin-top: 25px;
      }
    }
  }
}

.default-chart-img {
  margin-top: -28px !important;
  width: 90% !important;
  height: 80% !important;
  margin-left: 5%;
}

.report-con {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;

  .report-title {
    position: absolute;
    top: calc((100% - 40px)/2);
    left: 0;
    height: 60px;
    width: 100%;
    color: #fff;
    //font-weight: bold;
    background: rgb(0, 0, 0, 0.32);
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 16px;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-all;
    padding: 0 50px;
    text-align: center;
  }
}

.heiAuto {
  height: 100%;
}
.iframe-box{
  border: 1px solid #d9d9d9;
  border-radius: 5px;
  width: 100%;
  height: 80%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
