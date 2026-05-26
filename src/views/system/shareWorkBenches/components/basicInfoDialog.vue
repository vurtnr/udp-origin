<template>
  <el-dialog :title="getLangLabel('RP0001-112')" v-model="visible" width="1220px" top="5vh" :footer="null" :close-on-click-modal="false"
    :close-on-press-escape="false" destroy-on-close :append-to-body="appendToBody" @close="close" class="basic-info-dialog">
    <div class="detail-card" v-if="busiType == '1'">
      <h1>
        {{ baseInfo.title }}
        <span @click="showUpdateRecord(baseInfo.langType)"><i class="iconfont icon-xinxi-quan"></i>{{ baseInfo?.serviceVersion }}</span>
        <template v-if="from !== 'refCard'">
          <el-button v-if="baseInfo.ifCollect == '1'"  @click="updateCollectChange(baseInfo)"><img src="@/assets/images/tianhe/u164.svg" class="icon-star" />{{getLangLabel('DATA-MARKET-0037')}}</el-button>
          <el-button v-else @click="updateCollectChange(baseInfo)"><img src="@/assets/images/tianhe/u160.svg" class="icon-star" />{{getLangLabel('MC0001-1')}}</el-button>
        </template>
      </h1>
      <p>
        <p>
          {{ tag1 }}：
          <span v-if="baseInfo?.busiLabelNameNoPath?.split(',').length > 0">
          <el-tag v-for="labelItem in baseInfo?.busiLabelNameNoPath?.split(',')" :key="labelItem">{{ labelItem }}</el-tag>
        </span>
        </p>
        <div class="baseInfo-desc" :class="lang == 'en' && 'lang-en'">{{getLangLabel('RP0001-138')}}<div v-html="baseInfo?.description" /></div>
      </p>
      <el-descriptions title="" :column="3" class="column-3">
        <el-descriptions-item :label="`${getLangLabel('DATA-WGY-WORKBENCH-018')}：`">{{ baseInfo?.originCreateName || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('WB-INDEX-0047')}：`" :span="2">{{ baseInfo?.fromSys || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('DATA-MARKET-0065')}：`">{{ baseInfo?.serviceInterval || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('DATA-MARKET-0064')}：`" :span="2" width="66%" v-if="baseInfo?.serviceDims?.length > 0">
          <el-tooltip placement="top" v-if="baseInfo?.serviceDims?.map((el:any)=> {return el?.dimName}).toString().length > 50">
            <template #content>
              <span style="display: inline-block;max-width: 400px;">{{ baseInfo?.serviceDims?.map((el:any)=> {return el?.dimName}).toString() }}</span>
            </template>
            <span>{{ baseInfo?.serviceDims?.map((el:any)=> {return el?.dimName}).toString().substring(0,50) }}...</span>
          </el-tooltip>
          <span v-else>{{ baseInfo?.serviceDims?.map((el:any)=> {return el?.dimName}).toString() }}</span>
        </el-descriptions-item>
      </el-descriptions>
      <div class="include-combination">
        <p>{{ getLangLabel('DATA-COMMON-0091') }}：</p>
        <div>
          <el-button link type="primary" v-for="sitem in baseInfo.refCombinationList" :key="sitem.langConfigId" @click="combinationDeital(sitem)">
            {{sitem.combinationName}}
          </el-button>
        </div>
      </div>
    </div>
    <div class="detail-card" v-if="busiType == '0'">
      <h1>
        {{ baseInfo.reportName }}
        <el-button v-if="baseInfo.ifCollect == '1'"  @click="updateCollectChange(baseInfo)"><img src="@/assets/images/tianhe/u164.svg" class="icon-star" />{{getLangLabel('DATA-MARKET-0037')}}</el-button>
        <el-button v-else @click="updateCollectChange(baseInfo)"><img src="@/assets/images/tianhe/u160.svg" class="icon-star" />{{getLangLabel('MC0001-1')}}</el-button>
      </h1>
      <div>
        <p>
          {{tag2}}：
          <span v-if="baseInfo?.orgLabelNames?.split(',').length > 0">
            <el-tag v-for="labelItem in baseInfo?.orgLabelNames?.split(',')" :key="labelItem">{{ labelItem }}</el-tag>
          </span>
        </p>
        <div class="baseInfo-desc" :class="lang == 'en' && 'lang-en'">{{getLangLabel('RP0001-138')}}<div v-html="baseInfo?.reportTitle" /></div>
      </div>
      <el-descriptions title="" :column="3" class="column-3">
        <el-descriptions-item :label="`${getLangLabel('DATA-MARKET-0012')}：`">{{ baseInfo?.cycleValue || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('DATA-MARKET-0013')}：`" :span="2">{{ baseInfo?.updateTime || '-' }}</el-descriptions-item>
      </el-descriptions>
      <div class="include-combination">
        <p>{{ getLangLabel('DATA-COMMON-0091') }}：</p>
        <div>
          <el-button link type="primary" v-for="sitem in baseInfo.refCombinationList" :key="sitem.langConfigId" @click="combinationDeital(sitem)">
            {{sitem.combinationName}}
          </el-button>
        </div>
      </div>
    </div>
    <div class="img-box indicator" v-if="indicatorList?.length > 0 && busiType == '1'">
      <p>{{getLangLabel('DATA-MARKET-0038')}}（{{ indicatorList.length }}）</p>
      <ul class="indicator-list" v-if="indicatorShow">
        <li v-for="(item, index) in indicatorList" :key="index">
          <p>{{ item.indName }}</p>
          <p><span><img src="@/assets/images/tianhe/u1901.svg" height="16" width="16" />{{getLangLabel('DATA-MARKET-0039')}}：</span><span>{{ item.srcSys }}</span></p>
          <p><span><img src="@/assets/images/tianhe/u1900.svg" height="16" width="16" />{{getLangLabel('DATA-MARKET-0040')}}：</span><span>{{ item.rspnDept }}</span></p>
          <p><span><img src="@/assets/images/tianhe/u1908.svg" height="16" width="16" />{{getLangLabel('DATA-MARKET-0041')}}：</span><span>{{ item.indOwner }}</span></p>
        </li>
      </ul>
      <div class="show-hide-btn" @click="showHideList" :class="indicatorShow?'arrow-up':'arrow-down'"><span>{{indicatorShow? getLangLabel('DATA-COMMON-0080'):getLangLabel('DATA-COMMON-0081')}}<svg t="1753928419557" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2360" xmlns:xlink="http://www.w3.org/1999/xlink" width="200" height="200"><path d="M992.01127 416.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 424.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z" p-id="2361"></path><path d="M992.01127 159.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 167.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z" p-id="2362"></path></svg></span></div>
    </div>
    <div class="img-box" v-if="baseInfo.dszPcImgUrl && busiType == '1'">
      <p>{{getLangLabel('DATA-MARKET-0042')}}（{{getLangLabel('DATA-COMMON-0082') }}）</p>
      <div class="file-img">
        <div><img :src="baseInfo.dszPcImgUrl" style="border-radius: 12px;" alt="" /></div>
      </div>
    </div>
    <div class="img-box" v-if="baseInfo.dszAppImgUrl && busiType == '1'">
      <p>{{getLangLabel('DATA-MARKET-0042')}}（{{getLangLabel('DATA-COMMON-0083') }}）</p>
      <div class="file-img">
        <div><img :src="baseInfo.dszAppImgUrl" style="border-radius: 12px;" alt="" /></div>
      </div>
    </div>
    <!-- <div class="img-box no-data-container" v-if="!baseInfo.dszPcImgUrl && !baseInfo.dszAppImgUrl && busiType == '1'">
      <p>{{getLangLabel('DATA-MARKET-0042')}}
        <span v-if="!baseInfo.dszFileListPc && baseInfo.dszAppFileList">（{{getLangLabel('DATA-COMMON-0082') }}）</span>
        <span v-if="!baseInfo.dszAppFileList && baseInfo.dszFileListPc">（{{getLangLabel('DATA-COMMON-0083') }}）</span>
      </p>
      <img src="@/assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
      <p>{{getLangLabel('DATA-MARKET-0043')}}</p>
    </div> -->
    <el-dialog
      v-model="showRecordDialog"
      width="60%"
      :title="getLangLabel('RP0001-141')"
      @close="closeRecordDialog"
      class="verson-dialog"
    >
      <el-table
        ref="queryRecord"
        v-loading="loading"
        :data="updateRecordList"
        tooltip-effect="dark myTooltips"
        :height="440"
      >
        <el-table-column :label="getLangLabel('RP0001-142')" prop="serviceVersion" min-width="50" />
        <el-table-column :label="getLangLabel('RP0001-143')"  prop="updateDesc" min-width="60" show-overflow-tooltip />
        <el-table-column :label="getLangLabel('DATA-MARKET-0013')" prop="onlineDate" min-width="50"/>
      </el-table>
      <pagination
        v-if="queryRecordTotal > 0"
        v-model:total="queryRecordTotal"
        v-model:page="queryRecordParams.pageNum"
        v-model:limit="queryRecordParams.pageSize"
        @pagination="queryUpdateRecord"
        :lang="lang"
      />
    </el-dialog>
  </el-dialog>
</template>
<script lang="ts" setup>
import { getDgServiceOnlineDetailByIdLang, getOnLineReportInfoByLangId } from "@/api/system/home";
import { listUpdateRecord } from "@/api/marketManage/marketManage";
import { queryServiceTagList } from "@/api/dataReport/report";
import useLanguage from "@/configs/language";
// import nariTooltip from '../../../mySubscription/components/nariTooltip.vue';
import {openWindowInBrowser} from "@/utils";
const { getLangLabel } = useLanguage();

defineProps({
  from: {
    type: String,
    default: ''
  },
  appendToBody:  {
    type: Boolean,
    default: true
  },
})

const emit = defineEmits(['updateCollectChange','refresh']);
const visible = ref(false);
const tag1 = ref('');
const tag2 = ref('');
const busiType = ref('');
const baseInfo = ref<any>({});
const indicatorList = ref<any>([]);
const indicatorShow = ref(false);
const loading = ref(false);
const showRecordDialog = ref(false);
const updateRecordList = ref<any>([]);
const queryRecordTotal = ref(0);
const queryRecordParams = ref<any>({
  pageNum: 1,
  pageSize: 10
});
const lang = localStorage.getItem('userLang')||'zh-cn';
const getDetail = async(data: any) => {
  busiType.value = data.busiType ? data.busiType : '1';
  if(busiType.value == '1') {
    let res = await getDgServiceOnlineDetailByIdLang({langConfigId: data.langConfigId});
    if(res && res.code === 200 && res.data) {
      baseInfo.value = res.data;
      baseInfo.value.busiType = '1';
      indicatorList.value = res.data.refIndicatorList;
    }
  }
  if(busiType.value == '0') {
    let res = await getOnLineReportInfoByLangId({langConfigId: data.langConfigId});
    if(res && res.code === 200 && res.data) {
      baseInfo.value = res.data;
      baseInfo.value.busiType = '0';
    }
  }
}
const showHideList = () => {
  indicatorShow.value = !indicatorShow.value;
}

const queryUpdateRecord = async (langType: string) => {
  try {
    loading.value = true
    let params = {
      ...queryRecordParams.value,
      langConfigId: baseInfo.value.langConfigId,
      langType: langType
    };
    const res = await listUpdateRecord(params)
    updateRecordList.value = res.rows;
    queryRecordTotal.value = res.total;
  } finally {
    loading.value = false
  }
}

const showUpdateRecord=(langType: string)=> {
  showRecordDialog.value = true;
  queryUpdateRecord(langType);
}

const closeRecordDialog=()=>{
  showRecordDialog.value = false;
}

const close = () => {
  visible.value = false;
  emit("refresh");
};

const show = async (data: any) => {
  await getDetail(data);
  visible.value = true;
};

const updateCollectChange = async (data : any) => {
  emit("updateCollectChange",{ifCollect: data.ifCollect, id:data.langConfigId,type:data.busiType});
  //await getDetail(data);
  baseInfo.value.ifCollect = data.ifCollect == "0"?'1':'0';
};

const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag1.value = res.data[0].title;
    tag2.value = res.data[1].title;
  }
};

const combinationDeital=(info:any)=>{
  openWindowInBrowser('/combinationDetails?langConfigId='+info.langConfigId+'&from=marketCombination'+'&opType=0'+'&langType='+info.langType+'&positionId='+baseInfo.value.langConfigId)
}

onMounted(() => {
  initTagName();
});

defineExpose({
  show,
});
</script>
<style lang="scss">
.verson-dialog {
  .el-dialog__body {
    min-height: unset;
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.no-data-container {
  min-height: unset !important;
}
.no-data-container p:last-of-type {
  text-align: center !important;
  font-size: 16px !important;
  color: #666;
  &::before {
    display: none !important;
  }
}
.basic-info-dialog {
  position: relative;

  .detail-card {
    padding: 12px 0 0;
    margin-bottom: 20px;
    border-radius: 5px;
    background-color: rgba($color: #fff, $alpha: 0.9);
    h1,p {
      margin: 0 0 10px 0;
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
        &:first-of-type {
          font-size: 14px;
          color: var(--el-color-primary);
          cursor: pointer;
          .iconfont {
            margin-right: 5px;
            font-size: 14px;
          }
        }
        &:last-child {
          .el-tag {
            display: inline-block;
            height: 24px;
            padding: 0 12px;
            line-height: 24px;
            border-color: var(--el-color-bg-light);
            border-radius: 2px;
            font-size: 12px;
          }
          .el-tag + .el-tag {
            margin-left: 10px;
          }
        }
      }
      >.el-button {
        position: absolute;
        right: 0;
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
      .el-tag {
        margin-right: 8px;
        background-color: var(--el-color-bg-light);
        border-color: var(--el-color-bg-light);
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
    .icon-star {
      width: 16px;
      height: 16px;
      vertical-align: middle;
      margin: -2px 8px 0 0;
    }
  }
  .img-box {
    position: relative;
    width: 100%;
    //min-height: calc(100vh - 300px);
    //padding: 20px;
    border-radius: 6px;
    //box-shadow: 0px 4px 16px rgba(0, 0, 0, 0.078);
    background-color: #fff;
    text-align: center;
    >p {
      text-align: left;
      font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
      font-weight: 500;
      font-size: 16px;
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
    >img {
      width: 100%;
      height: fit-content;
    }
    .indicator-list {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      margin: 10px 0 0;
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
    &.indicator {
      height: auto;
      min-height: unset;
    }
    & + .img-box {
      margin-top: 20px;
    }
    .show-hide-btn {
      display:flex;
      align-items: center;
      margin-top: 12px;
      cursor: pointer;
      color: var(--el-color-primary);
      &.arrow-up {
        svg{transform: rotate(-180deg);}
      }
      svg {width: 12px;height: 12px; margin-left: 12px; fill: var(--el-color-primary);}
      span {
        width: 10%;
        display: flex;
        align-items: center;
        justify-content: center;
        svg{ margin-top: 3px}
      }
      &:before,&:after {
        content:"";
        display: block;
        width:45%;
        height: 1px;
        background: #e3e2e2;
      }
    }
  }
  .file-img {
    padding: 10px;
    >div {
      margin-bottom: 20px;
      >p {
        text-align: left;
      }
      >img {
        width: inherit;
        height: inherit;
        max-width: 100%;
        max-height: 400px;
        object-fit: scale-down;
      }
    }
  }
}
.include-combination{
  display: flex;
  align-items: baseline;
  >p {
    margin: 0 !important;
    //width:100px;
    color: #171A1D;
  }
  >div{
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 8px;
  }
  :deep(.el-button){
    vertical-align: text-top;
    text-decoration: underline;
    & + .el-button {
      margin-left: 0;
    }
    span{
      font-size: 14px;
      font-weight: normal;
    }
  }
  .el-button:first-child{ margin-left: 0  }
}
.baseInfo-desc{
  display: flex;
  align-items: baseline;
  &.lang-en {
    >div {
      width: calc(100% - 140px);
      margin-left: 10px;
    }
  }
  >div {
    width: calc(100% - 80px);
    min-height: 22px;
    :deep(>p) {
      margin: 0;
    }
  }
}
</style>
