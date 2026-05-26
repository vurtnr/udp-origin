<template>
  <!-- 报告详情页面容器 -->
  <div class="detail-wrapper">
    <!-- 报告详情卡片 -->
    <div class="detail-card">
      <!-- 报告标题和收藏按钮 -->
      <h1>
        <!-- 报告名称 -->
        <div class="head-top-list">
          {{ detailInfo.reportName }}
        </div>
        <!-- 收藏按钮（未收藏状态） -->
        <el-button v-if="ifCollectStatus == '0' && route.query.from==='marketCombination'" @click="collectList(ifCollectStatus)"
          ><img src="@/assets/images/tianhe/u160.svg" class="icon-star" />{{getLangLabel('DATA-MARKET-0032')}}</el-button
        >
        <!-- 收藏按钮（已收藏状态） -->
        <el-button v-else-if="route.query.from==='marketCombination'" @click="collectList(ifCollectStatus)"
          ><img src="@/assets/images/tianhe/u164.svg" class="icon-star" />{{getLangLabel('DATA-MARKET-0037')}}</el-button
        >
      </h1>
      <!-- 报告详情内容区 -->
      <div>
        <!-- 组织标签 -->
        <p class="tag-list">
          {{ tag1 }}：
          <span>
            <el-tag>{{ detailInfo.orgLabelNames }}</el-tag>
          </span>
        </p>
        <!-- 包含的组合列表 -->
        <div class="include-combination">
          <p>{{ getLangLabel('DATA-COMMON-0091') }}：</p>
          <div>
            <el-button
              link
              type="primary"
              v-for="sitem in detailInfo.refCombinationList"
              :key="sitem.id"
              style="margin-right: 10px;"
              @click="combinationDeital(sitem)"
            >
              {{sitem.combinationName}}
            </el-button>
          </div>
        </div>
        <!-- 报告标题 -->
        <p>
          {{ getLangLabel('DATA-MARKET-0063') }}：
          <span v-html="detailInfo.reportTitle"></span>
        </p>
      </div>

      <!-- 报告详情描述信息 -->
      <el-descriptions title="" :column="3" class="column-3">
        <!-- 报告周期（仅当报告类型为0时显示） -->
        <el-descriptions-item
          :label="`${getLangLabel('DATA-MARKET-0012')}：`"
          v-if="detailInfo.reportType == '0'"
          >{{ detailInfo.cycleValue || '-' }}</el-descriptions-item
        >
        <!-- 最后更新时间 -->
        <el-descriptions-item :label="`${getLangLabel('DATA-MARKET-0013')}：`" :span="2">{{ detailInfo.updateTime || '-' }}</el-descriptions-item>
      </el-descriptions>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * 报告详情页面组件
 * 用于展示报告的详细信息，包括基本信息、标签、描述等
 */
// 导入API接口
import {
  getReportInfo,
} from "@/api/marketManage/marketManage";
//import {encrypt} from "@/utils/jsencrypt";
import {UpdateCollect} from "@/api/dataMarket/dataMarket";
import useLanguage from "@/configs/language";

// 导入工具函数
import { openWindowInBrowser } from '@/utils';
import { ref } from "vue";
import {queryServiceTagList} from "@/api/dataReport/report";
// 获取路由信息
const route = useRoute();
// 获取语言标签
const { getLangLabel } = useLanguage();
// 定义组件属性
const props = defineProps({
  reportLangConfigId: {
    type: String,
    default: null,
    description: '报告语言配置ID'
  },
  title: {
    type: String,
    default: null,
    description: '报告标题'
  },
  langType: {
    type: String,
    default: null,
    description: '语言类型'
  },
});
// 定义响应式变量
const tag1 = ref(''); // 标签1
const ifCollectStatus=ref(''); // 收藏状态
const detailInfo=ref<any>({ /** any 为对象 */
  reportTitle:'',
  orgLabelNames:'',
  reportType:''
}); // 报告详情信息
const langConfigId = ref(props.reportLangConfigId || route.query.id); // 语言配置ID
const reportName = ref(props.title || route.query.title); // 报告名称
/**
 * 初始化标签名称
 * 从接口获取标签列表并设置第一个标签的标题
 */
const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag1.value = res.data[1].title;
  }
};
/**
 * 获取报告详情
 * 根据参数从接口获取报告的详细信息
 */
const getReportDetail = async () => {

  let params = {};
  if(props.langType) {
    params = {langConfigId:langConfigId.value,title:reportName.value,langType:props.langType};
  } else {
    params = {langConfigId:langConfigId.value,title:reportName.value};
  }
  const res = await getReportInfo(params);
  if(res.code==200){
    const {reportTitle,orgLabelNames,reportName,cycleValue,updateTime,ifCollect,reportType,refCombinationList}=res.data;
    detailInfo.value.reportName=reportName;
    detailInfo.value.reportTitle=reportTitle;
    detailInfo.value.cycleValue=cycleValue;
    detailInfo.value.updateTime=updateTime;
    detailInfo.value.reportType=reportType;
    detailInfo.value.orgLabelNames=orgLabelNames;
    detailInfo.value.refCombinationList=refCombinationList;
    ifCollectStatus.value=ifCollect;
    console.log('报告详情1111111',detailInfo)
  }
  console.log('报告详情呀res---',res)
}

/**
 * 收藏/取消收藏报告
 * @param status 当前收藏状态
 */
const collectList=async (status:string)=>{
  const { code } = await UpdateCollect({busiId: langConfigId.value, type: '0'});
  if(code === 200){
    console.log('收藏成功了吗')
    ElMessage({
      message: status == "0" ? '收藏成功！' : '取消收藏成功！',
      type: 'success'
    });
    getReportDetail()
  }
}

/**
 * 查看组合详情
 * @param info 组合信息对象
 */
const combinationDeital=(info:any)=>{ /** any 为对象 */
  openWindowInBrowser('/combinationDetails?langConfigId='+info.langConfigId+'&from=marketCombination'+'&opType=0'+'&langType='+info.langType+'&positionId='+langConfigId.value)
}

/**
 * 组件挂载后执行
 * 初始化标签名称和获取报告详情
 */
onMounted(() => {
  initTagName()
  //获取报告详情
  getReportDetail()
})
</script>

<style lang="scss">
/* 报告详情页面样式 */
@import '@/assets/styles/variables.module.scss';

/* 报告详情页面容器样式 */
.detail-wrapper {
  margin: 0 -260px;
  padding: 20px 260px;
  /* 报告详情卡片样式 */
    .detail-card {
    height: 100%;
    padding: 20px 20px 16px;
    margin-bottom: 20px;
    border-radius: 5px;
    background-color: rgba($color: #fff, $alpha: 0.9);
    h1,p,div {
      margin: 0 0 10px 0;
    }
    /* 标题样式 */
      h1 {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
        font-weight: 600;
        font-size: 28px;
        color: #000;
      }
    /* 内容区域样式 */
      >div {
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
      .el-tag {
        margin-right: 8px;
        background-color: var(--el-color-bg-light);
        border-color: var(--el-color-bg-light);
      }
    }
    /* 三列描述信息样式 */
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
          margin-right: 6px;
          font-size: 14px;
          font-family: 'PingFangSC-Regular', 'PingFang SC';
          color: #171A1D;
        }
        .el-descriptions__content {
          max-width: calc(100% - 95px);
          font-family: 'PingFangTC-Regular', 'PingFang TC';
          font-size: 14px;
          color: rgba(23, 26, 29, 0.8);
        }
      }
    }
    /* 收藏图标样式 */
      .icon-star {
      width: 16px;
      height: 16px;
      vertical-align: middle;
      margin: -2px 8px 0 0;
    }
  }
}
/* 包含的组合列表样式 */
.include-combination{
  margin-bottom:0!important;
  display: flex;
  align-items: center;
  div{margin-bottom:0!important}
  p{
    width:100px;
  }
  .el-button{

    text-decoration: underline;
    margin: 5px 12px 15px 0;
    span{
      font-size: 14px;
      font-weight: normal;
    }
  }
  .el-button:first-child{ margin-left: 0  }
}
</style>
