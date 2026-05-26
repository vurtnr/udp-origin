<template>
  <div class="card-list-item combination-carl-list-item"
    :class="[type == '2' ? 'item2' : type == '1' ? 'item4' : '', dataSource.reportType !== '0' ? 'item-new' : '']">
    <div :class="['panel-highlight-service']">
      <button class="btn" @click="showManage" v-if="isYw">管理</button>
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
      <h3 v-if="type == '5'" class="combination-item">
        <el-tooltip v-if="dataSource.combinationName?.length > 20">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.combinationName" />
          </template>
          <span class="long-text" v-html="dataSource.combinationName" @click="goToDetail(dataSource)" />
          <!--          <collect-start @collect-change="updateCollectChange" type="3" :if-collect="dataSource.ifCollect " :id="dataSource.langConfigId"></collect-start>-->
        </el-tooltip>
        <span v-else class="long-text" v-html="dataSource.combinationName" @click="goToDetail(dataSource)" />
        <!--        <collect-start @collect-change="updateCollectChange" type="3" :if-collect="dataSource.ifCollect " :id="dataSource.langConfigId"></collect-start>-->
      </h3>
      <ol style="height: 24px;" v-if="type == '5' && dataSource.busiLabelNameNoPath">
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
      <el-tooltip placement="top" v-if="dataSource.combinationDesc.length > 15">
        <template #content>
          <p style="max-width: 400px;">{{dataSource.combinationDesc}}</p>
        </template>
        <p class="combination-intro">{{ dataSource.combinationDesc }}</p>
      </el-tooltip>
      <p class="combination-intro" v-else>{{ dataSource.combinationDesc }}</p>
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
              <img :src="dataSource?.pcSmallImgUrl || dataSource.pcImgUrl" alt="" v-if="!!dataSource.pcImgUrl"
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
          <el-button type="primary" @click="goToDetailOpenTab(dataSource)">{{ getLangLabel('DATA-MARKET-0047')
            }}</el-button>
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
        <el-carousel :interval="5000" arrow="always" :autoplay="false" class="scroll-cons"
          :class="dataSource.refBusiList.length === 1 || dataSource.refBusiList.length === 0 ? 'refBusiList-one-list' : ''">
          <el-carousel-item v-for="(item, key) in dataSource.refBusiList" :key="key">
            <h3 text="2xl" justify="center">{{ item.busiName }}</h3>
            <img v-bind:src="item?.pcSmallImgUrl || item.pcImgUrl" alt="" v-if="!!item.pcImgUrl && item.busiType === '1'" />
            <img v-if="item.busiType === '0' || !item.pcImgUrl" src="@/assets/report/defaultImg.png" alt="" />
          </el-carousel-item>
          <h3 text="2xl" justify="center" v-if="dataSource.refBusiList.length===0"></h3>
          <img v-if="dataSource.refBusiList.length===0" src="@/assets/report/defaultImg.png" alt="" />
        </el-carousel>

        <div class="card-list-item__footer">
          <el-button type="primary" @click="goToDetail(dataSource)">{{ getLangLabel('DATA-MARKET-0014') }}</el-button>
          <el-button type="primary" v-if="dataSource.btnStatus === '0'" @click="goReport(dataSource)">{{ getLangLabel('DATA-MARKET-0015') }}</el-button>
          <el-button type="primary" v-if="dataSource.btnStatus === '1'"
            @click="applySendReport(dataSource)">{{ getLangLabel('RP0001-139') }}</el-button>
          <el-button type="primary" v-if="dataSource.btnStatus === '2'" @click="applySendReport(dataSource)">{{ getLangLabel('DATA-COMMON-0095') }}</el-button>
          <!-- <el-button type="primary" v-if="dataSource.btnStatus === '3'" disabled>{{ getLangLabel('DATA-COMMON-0084') }}</el-button> -->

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
    <application-dialog v-if="dialogVisible" :dialogVisible="dialogVisible" :data="serviceInfo" from="report"
      @cancel="unApplyReport" />
  </div>
</template>
<script setup lang="ts">
import {eventBus} from "@/utils/eventBus";
import '@/assets/styles/common.scss';
// 导入认证工具
import { getToken } from '@/utils/auth';
// 导入Vue核心API
import { ref, computed, onMounted,ComponentInternalInstance, getCurrentInstance } from 'vue';
// 导入路由
import { useRouter } from 'vue-router';
// 导入申请对话框组件
import applicationDialog from '../../mySubscription/components/applicationDialog.vue'
// 导入数据市场API
import { subReport, UpdateCollect } from "@/api/dataMarket/dataMarket";
// 导入收藏组件
import collectStart from './collectStart.vue'
// 导入卡片图片组件
import cardImage from '@/components/dataIndex/components/cardImage.vue';
// 导入用户Store
import useUserStore from '@/store/modules/user'
// 导入设置Store
import useSettingsStore from '@/store/modules/settings'
// 导入语言工具
import useLanguage from "@/configs/language";
// 导入市场管理API
import { addFormStatistics } from "@/api/marketManage/marketManage";
// 导入加密工具
import { encrypt } from '@/utils/jsencrypt';

const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { getLangLabel } = useLanguage();

// 临时数据
const intro = ref('组合介绍本报表按月、季、年呈现电池生产的成本相关信息，包括电池产量(MW)、成本(M¥)、单位成本(¥/W),其中分产品硅分产品硅');
const dataIndexList = ref([
  { name: '主材分析总览', url: "https://phegda-test.trinasolar.com/minio/udp/202507/8bb0a3824e3941f784f05bf7790e6798.png" },
  { name: '主材分析总览222', url: "https://phegda-test.trinasolar.com/minio/udp/202507/f5a4dc33f7584a3dac9ac01fd2f641cd.png" }
])
// 定义组件事件
const emit = defineEmits(['refresh'])

// 定义组件属性
const props = defineProps({
  dataSource: {
    default: (): any => { }
  },
  type: {
    default: '1' // 卡片类型
  }
});
// 定义响应式数据
const serviceInfo = ref({ type: '', id: '', name: '' }); // 服务信息
const dialogVisible = ref(false); // 对话框可见性
const applyVisible = ref(false); // 申请对话框可见性
const reportInfo = ref<any>({}); // 报告信息对象
const applyDesc = ref(''); // 申请描述
const applyReportId = ref(''); // 申请报告ID

// 获取用户信息
const userStore = useUserStore();
const userId = ref(userStore.userId);
const theme = computed(() => { return useSettingsStore().theme });
const isYw = computed(()=>userStore.roles.indexOf('businessApproval')>-1)
const goReport = (data:any) => {
  const findData = data.refBusiList.filter(item => item.authFlag === '2')[0]
  if (!findData) {
    return
  }

  if(findData.busiType === '1') {
    const params: any = encrypt(JSON.stringify({ id: findData.langConfigId + '', langType: findData.langType }));
    const href = router.resolve({
      path: `/subscription/redirect-report`,
      query: { p: params }
    }).href;
    window.open(href, "_blank");
  } else if(findData.busiType === '0') {
    const { busiId, cycleId, cycleValue, langConfigId, langType} = findData;

    // 加密参数并打开报告
    const params = encrypt(JSON.stringify({
      reportId: busiId,
      cycleId: cycleId,
      cycleValue: cycleValue,
      langConfigId: langConfigId,
      queryType: '1',
      langType: langType,
      saveType: 'see',
      form: 'dataMark'
    }));
    const href = router.resolve({
      path: `/viewReport/see`,
      query: { p: params}
    }).href;
    window.open(href, "_blank");
  }
}
const applySendReport = (indexInfo:any) => {
  const href = router.resolve({
    path: `/system/combinationSub`,
    query: {
      langConfigId: indexInfo.langConfigId,
      combinationName: indexInfo.combinationName
    }
  }).href;
  window.open(href, "_blank");
}

const openReportUrl = (data: any) => {
  if (data.busiType == '1') {
    //跳转到查看报表页面
    //openWindowInBrowser(`redirect-report/${data.id}`)

    //改成新增页面
    //router.push({ path: `subscription/redirect-report/${data.id}/1`})
    const params: any = encrypt(JSON.stringify({ id: data.langConfigId + '', langType: data.langType }));
    const href = router.resolve({
      path: `/subscription/redirect-report`,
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

//跳转到我创建的报告列表
const openMyCreateReport = (data: any) => {
  const params: any = encrypt(JSON.stringify({ type: 'report', name: 'second', reportName: data.title, source: 'market' }));
  const href = router.resolve({
    path: `/subscription/my-report`,
    query: { p: params }
  }).href;
  window.open(href, "_blank");
}
const showManage = () => {
  console.log(props.dataSource,'data');
  eventBus.emit('showReportConfigDrawer',{langConfigId:props.dataSource.langConfigId,opType:'1'});
}
//点击图片跳转
const openFormAndReport = (data: any) => {
  if (data.busiType == '1') {
    if (data.authFlag == '2') {
      // 有权限，直接打开报告
      openReportUrl(data);
    } else {
      // 无权限，跳转到详情页
      goToDetail(data);
    }
  } else {
    // 报告的图片不支持跳转
    return;
  }
}

// 申请报告
const applyReport = (info: any) => {
  reportInfo.value = info;
  applyReportId.value = info.id;
  applyVisible.value = true; // 显示申请对话框
}

// 收藏操作
const updateCollectChange = async ({ id, ifCollect, type }: any) => {
  try {
    const { code } = await UpdateCollect({ busiId: id, type: type });
    if (code === 200) {
      ElMessage({
        message: ifCollect == "0" ? `${getLangLabel('DATA-MARKET-0026')}` : `${getLangLabel('DATA-MARKET-0027')}`,
        type: 'success'
      });
      // 更新收藏状态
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

// 取消申请
const cancel = () => {
  reportInfo.value = {};
  applyReportId.value = '';
  applyVisible.value = false;
  applyDesc.value = '';
}

// 提交申请表单
const submitForm = async () => {
  // 验证申请描述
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
    emit('refresh'); // 刷新列表
    cancel(); // 取消申请
  }
}

// 取消申请
const unApplyReport = () => {
  dialogVisible.value = false; // 关闭对话框
}

// 跳转到详情页
const goToDetail = (info: any) => {
  const { langConfigId, langType } = info;
  console.log('跳转的内容呀', info)
  // const url = router.resolve({
  //   path: '/combinationDetails',
  //   query: { langConfigId: langConfigId, from: 'marketCombination', langType, opType: '0' }
  // }).href;

  // window.open(url, "_blank");
  router.push({path: '/combinationDetails', query: {langConfigId: langConfigId,from:'marketCombination',langType,opType:'0'}});

};
const goToDetailOpenTab = (info: any) => {
  window.open(info.applyPath, '_blank');
}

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
.btn{
  position: absolute;
  right: 10px;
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

.combination-intro {
  position: relative;
  z-index: 1;
  height: 18px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin: 10px 0 5px 0;
  color: rgba(23, 26, 29, 0.6);
  //line-height: 18px;
  font-size: 12px;
}

:deep(.el-carousel__container) {
  height: 225px;
}

.scroll-cons {
  height: 100%;

  h3 {
    height: 12px;
    margin-bottom: 6px;
    font-size: 12px;
    color: #333;
    font-weight: normal
  }

  :deep(.el-carousel__arrow--left) {
    left: 0;
  }

  :deep(.el-carousel__indicators) {
    display: none;
  }

  :deep(.el-carousel__arrow--right) {
    right: 0;
  }

  img {
    width: 100%;
    height: calc(100% - 40px);
    object-fit: contain;
    border-radius: 15px;
  }
}

.long-text {
  overflow: inherit;
}

.refBusiList-one-list {
  :deep(.el-carousel__arrow) {
    display: none;
  }
}

h3.combination-item {
  width: 98%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
