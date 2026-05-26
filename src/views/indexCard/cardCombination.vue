<template>
  <!--  2025年5月26日15:56:34 增加外部引入url-->
  <div
    v-if="(baseInfo.indexStatus !== '22' && (baseInfo.authFlag !== '99' && baseInfo.authFlag !== '0' && baseInfo.authFlag !== '100')) && baseInfo.indexConfigType==='1' "
    style="height: 100%;"
  >
    <div class="card-container updown font-large-box" v-if="baseInfo.authFlag === '2' && baseInfo.yonghongAuthFlag === '0'&& props.hideHeader">
      <span>{{ baseInfo.indexName }}：{{ getLangLabel('DATA-WGY-WORKBENCH-050') }}</span>
    </div>
    <div class="card-container updown font-large-box" v-else-if="baseInfo.authFlag === '2' && baseInfo.yonghongAuthFlag === '1' && props.hideHeader">
      <span>{{ baseInfo.indexName }}：{{ getLangLabel('DATA-WGY-WORKBENCH-017') }}</span>
    </div>
    <div class="card-container updown font-large-box" v-else-if="baseInfo.authFlag === '2' && baseInfo.yonghongAuthFlag === '3' && props.hideHeader">
      <span>{{ baseInfo.indexName }}：{{ getLangLabel('DATA-WGY-WORKBENCH-081') }}</span>
    </div>
    <div class="card-container updown font-large-box" v-else-if="baseInfo.authFlag === '2' && baseInfo.jubaoAuthFlag === '0' && props.hideHeader">
      <span>{{ baseInfo.indexName }}：{{ getLangLabel('DATA-WGY-WORKBENCH-047') }}</span>
    </div>
    <div v-else style="height: 100%;border: 1px solid #d9d9d9;border-radius: 12px;">
      <div class="top-head-con">
        <div class="card-info-title" @click="copyIndexName(baseInfo.indexName)">{{ baseInfo.indexName }}</div>
        <span class="index-header">
          <!-- <span
            style="cursor: pointer;"
            @click="handleOpenBasic"
            v-if="(isWorkbenches && !isPreview) || isReport || isWorkbenchesSet || isRedirectReport"
            ><i class="iconfont icon-u1642 icon-infotip"></i
          ></span> -->
          <span v-if="hasFilter" class="filter-icon">已筛选：{{filterText}}</span>
          <span class="more-list" v-if="((isWorkbenches && !isPreview) || isWorkbenchesSet)">
            <el-dropdown
              placement="bottom-end"
              popper-class="dropdown-menu"
              trigger="click"
              ref="dropdownRef"
              @visible-change="handleVisible"
              :teleported="true"
            >
              <img src="@/assets/images/tianhe/u1511.svg" width="16" height="16" />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="deleteIndexCard"
                    ><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item
                  >
                  <el-dropdown-item @click="relatedReports"
                    ><el-button link type="primary">{{getLangLabel('WB-INDEX-0072')}}</el-button></el-dropdown-item
                  >
                  <el-dropdown-item @click="relatedIndexCard"
                    ><el-button link type="primary">{{getLangLabel('WB-INDEX-0073')}}</el-button></el-dropdown-item
                  >
                  <el-dropdown-item @click.stop="handleOpenChooseUser"
                    ><el-button link type="primary">{{getLangLabel('WB-INDEX-0074')}}</el-button></el-dropdown-item
                  >
                  <el-dropdown-item @click.stop="showFeedback"
                    ><el-button link type="primary">{{getLangLabel('WB-INDEX-0075')}}</el-button></el-dropdown-item
                  >
                  <el-dropdown-item @click.stop="showZbCardManage" v-if="isYw"
                    ><el-button link type="primary">{{getLangLabel('DATA-MARKET-0017')}}</el-button></el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </span>

          <span v-if="isReport" class="more-list">
            <el-dropdown placement="bottom-end" popper-class="dropdown-menu" :teleported="false">
              <img src="@/assets/images/tianhe/u1511.svg" width="16" height="16" />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="relatedReports"
                    ><el-button link type="primary">{{getLangLabel('WB-INDEX-0072')}}</el-button></el-dropdown-item
                  >
                  <el-dropdown-item @click="addToWorkbench" v-if="layout && layout?.findIndex(el=>el.id == info.langConfigId) == -1"
                    ><el-button link type="primary">{{getLangLabel('WB-INDEX-0039')}}</el-button></el-dropdown-item
                  >
                  <el-dropdown-item disabled v-else
                    ><el-button link type="primary" disabled>{{getLangLabel('WB-INDEX-0076')}}</el-button></el-dropdown-item
                  >
                  <el-dropdown-item @click.stop="handleOpenChooseUser"
                    ><el-button link type="primary">{{getLangLabel('WB-INDEX-0074')}}</el-button></el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </span>
        </span>
      </div>
      <div class="card-container updown font-large" v-if="baseInfo.authFlag === '2' && baseInfo.yonghongAuthFlag === '0'">
        <span class="text-font">
          <!--        {{baseInfo.indexName}}{{getLangLabel('DATA-WGY-WORKBENCH-050')}}【<a @click="goToLink">{{baseInfo.indexName}}</a>】{{getLangLabel('DATA-WGY-WORKBENCH-051')}}-->
          {{getLangLabel('DATA-WGY-WORKBENCH-050')}}
        </span>
        <!-- <span>{{ getLangLabel('DATA-WGY-WORKBENCH-016') }}</span> -->
      </div>
      <div class="card-container updown font-large" v-else-if="baseInfo.authFlag === '2' && baseInfo.yonghongAuthFlag === '1'">
        <!-- {{baseInfo.indexName}}{{getLangLabel('DATA-WGY-WORKBENCH-050')}}【<a @click="goToLink">{{baseInfo.indexName}}</a>】{{getLangLabel('DATA-WGY-WORKBENCH-051')}} -->
        <span class="text-font">{{ getLangLabel('DATA-WGY-WORKBENCH-017') }}</span>
      </div>
      <div class="card-container updown font-large" v-else-if="baseInfo.authFlag === '2' && baseInfo.yonghongAuthFlag === '3'">
        <span class="text-font">{{ getLangLabel('DATA-WGY-WORKBENCH-081') }}</span>
      </div>
      <div class="card-container updown font-large" v-else-if="baseInfo.authFlag === '2' && baseInfo.jubaoAuthFlag === '0'">
        <span class="text-font">{{ getLangLabel('DATA-WGY-WORKBENCH-047') }}</span>
      </div>
      <template v-else>
        <div v-if="target==='thumbnail'" style="height: 80%;">
          <img v-if="imgSrc" :src="imgSrc" style="max-width: 100%;min-width: 100%;max-height: 100%;min-height: 100%;" />
        </div>
        <iframe
          v-else
          :src="baseInfo.pcFormUrl"
          width="100%"
          height="80%"
          frameborder="0"
          scrolling="auto"
          class="iframe2"
          style="border-radius:0 0 12px 12px;height: calc(100% - 40px);"
        ></iframe>
      </template>
      <div class="rule" v-if="props.editFlag && !isRedirectReport">{{ props.width }} * {{ props.height }}</div>
    </div>
  </div>
  <template
    v-else-if="(baseInfo.indexStatus !== '22' && (baseInfo.authFlag !== '99' && baseInfo.authFlag !== '0' && baseInfo.authFlag !== '100')) || isIndexCardSetting"
  >
    <component
      v-if="stateLayoutCpu.length===1 && loaded"
      :condition="conditionCpu"
      :indexCardInfo="info"
      :showCondition="true"
      :is="getChartRawComp(state.layout[1].name)"
      @deleteComp="deleteComp"
      :target="target"
      @click.stop="showCompInfo(state.layout[1])"
      :cardInfo="state.layout[1]"
      :isIndexCardSetting="isIndexCardSetting"
    >
      <conditionComp
        :them="1"
        :condition="conditionCpu"
        :baseInfo="baseInfo"
        :indexCardInfo="info"
        :layoutBaseInfo="state.layoutBaseInfo"
        @deleteIndexCard="()=>deleteIndexCard()"
      ></conditionComp>
      <template v-slot:delete v-if="isIndexCardSetting">
        <span class="delete-btn" @click="deleteComp(state.layout[1].i)">
          <img src="@/assets/images/tianhe/u1939.svg" width="24" height="24" />
        </span>
      </template>
    </component>
    <div class="card-container" v-else>
      <conditionComp
        v-if="!props.hideHeader"
        style="padding: 10px;margin-bottom: -15px"
        :them="2"
        :condition="conditionCpu"
        :baseInfo="baseInfo"
        :indexCardInfo="info"
        :layoutBaseInfo="state.layoutBaseInfo"
        @deleteIndexCard="()=>deleteIndexCard()"
      ></conditionComp>
      <GridLayout
        :class="{'grid-combination':enable}"
        ref="gridCombination"
        v-model:layout="stateLayoutCpu"
        :margin="state.margin"
        :col-num="state.colNum"
        :row-height="state.rowHeight"
        :is-draggable="state.draggable"
        :is-resizable="state.resizable"
        :vertical-compact="true"
        :use-css-transforms="true"
        @layout-updated="layoutUpdatedEvent"
        @layout-mounted="compBgLayout"
      >
        <!--      <div style="position: absolute;right: 20px;z-index: 9999999999999;width: 400px">
                <conditionComp :them="2" :condition = "conditionCpu" :indexCardInfo="info" :layoutBaseInfo="state.layoutBaseInfo"></conditionComp>
              </div>-->
        <GridItem
          class="bg-item"
          v-for="item in state.bgLayout"
          :key="item.i"
          :static="item.static"
          :x="item.x"
          :y="item.y"
          :w="item.w"
          :h="item.h"
          :i="item.i"
          v-if="isIndexCardSetting"
          v-show="item.y<props.height"
        >
        </GridItem>
        <GridItem
          :class="{'card-item':true, 'show-border':isCurrent(item),'condition-con':item.name==='Condition'}"
          v-for="(item,l_index) in stateLayoutCpu"
          :key="item.i"
          :static="item.static"
          :x="item.x"
          :y="item.y"
          :w="item.w"
          :h="item.h"
          :i="item.i"
          :min-w="item.minW"
          :min-h="item.minH"
          drag-ignore-from=".echart-card"
        >
          <component
            v-if="loaded"
            :is="getChartRawComp(item.name)"
            :indexCardInfo="info"
            :condition="conditionCpu"
            @click.stop="showCompInfo(item)"
            :cardInfo="item"
            @deleteComp="deleteComp"
            :baseInfo="baseInfo"
            :isIndexCardSetting="isIndexCardSetting"
            :target="target"
            @deleteIndexCard="deleteIndexCard"
          >
            <template v-slot:delete v-if="isIndexCardSetting">
              <span class="delete-btn" @click="deleteComp(item.i)">
                <img src="@/assets/images/tianhe/u1939.svg" width="24" height="24" />
              </span>
            </template>
          </component>
        </GridItem>
      </GridLayout>
    </div>
  </template>
  <template v-else>
    <div class="top-head-con">
      <div class="index-header no-w">
        <div v-if="isWorkbenches" class="more-list">
          <el-dropdown placement="bottom-end" popper-class="dropdown-menu">
            <img src="@/assets/images/tianhe/u1511.svg" width="16" height="16" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="deleteIndexCard"
                  ><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item
                >
                <el-dropdown-item @click.stop="showFeedback"
                  ><el-button link type="primary">{{getLangLabel('WB-INDEX-0075')}}</el-button></el-dropdown-item
                >
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>
    <div class="card-container updown" v-if="baseInfo.indexStatus === '22'">{{ baseInfo.indexName }}-{{getLangLabel('DATA-APP-044') }}</div>
    <div class="card-container updown" v-else-if="baseInfo.authFlag === '99' || baseInfo.authFlag === '0'">
      <div v-if="target==='thumbnail'" style="height: 80%;">
        <img v-if="imgSrc" :src="imgSrc" style="max-width: 100%;min-width: 100%;max-height: 100%;min-height: 100%;" />
      </div>
      <div v-else>
        <span
          >{{ getLangLabel('DATA-WGY-WORKBENCH-094') }}【 {{baseInfo.indexName}} 】{{ getLangLabel('DATA-WGY-WORKBENCH-095') }}，
          {{ getLangLabel('DATA-WGY-WORKBENCH-097')


          }}<span style="color: var(--el-color-primary);cursor: pointer;" @click="goToLink">{{ getLangLabel('DATA-WGY-WORKBENCH-096')  }}</span>
        </span>
      </div>
    </div>
    <div class="card-container updown" v-else-if="baseInfo.authFlag === '100'">
      <div v-if="target==='thumbnail'" style="height: 80%;">
        <img v-if="imgSrc" :src="imgSrc" style="max-width: 100%;min-width: 100%;max-height: 100%;min-height: 100%;" />
      </div>
      <div v-else>
        <span>{{ getLangLabel('DATA-WGY-WORKBENCH-094') }}【 {{baseInfo.indexName}} 】{{ getLangLabel('DATA-WGY-WORKBENCH-095') }}，
          {{ getLangLabel('DATA-WGY-WORKBENCH-097')
          }}<span style="color: var(--el-color-primary);cursor: pointer;" @click="goToLink">{{ getLangLabel('DATA-WGY-WORKBENCH-096')  }}</span>
        </span>
      </div>
    </div>
  </template>
  <select-user ref="selectRef" type="qx" />
  <basic-info-dialog ref="basicInfoRef" :status="(isWorkbenches && !isPreview) || isReport || isWorkbenchesSet || isRedirectReport" />

  <report-dialog ref="reportRef" />
  <index-card-dialog ref="indexCardRef" />
</template>
<script setup>
import {reactive} from 'vue';
import {addIndexToHomePage, getDefaultHomePage, saveHomePage} from "@/api/system/home";
import {GridLayout, GridItem} from 'vue-grid-layout-v3';
import {getChartRawComp} from "@/views/indexCard/components/charts/chartsMap";
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {getIndexDetailLang, getIndexDetailOnLineLang,GetIndexManageListLang} from "@/api/dataIndex";
import conditionComp from "@/views/indexCard/components/charts/Condition.vue";
import {decrypt} from "@/utils/jsencrypt";
import _ from 'lodash';
import { ElMessageBox } from 'element-plus'
import eventBus from "@/utils/eventBus";
import useHomeStore from '@/store/modules/home';
import { copyText } from '@/utils/report/clipboard';

import useLanguage from "@/configs/language";
import SelectUser from "../system/workbenches/templates/selectUser.vue";
import BasicInfoDialog from "./components/comps/basicInfoDialog.vue";
import ReportDialog from "./components/comps/reportDialog.vue";
import IndexCardDialog from "./components/comps/indexCardDialog.vue";
import {getYongHongImg} from "@/views/report/api"
// 导入用户Store
import useUserStore from '@/store/modules/user'
const homeStore = useHomeStore();
const store = indexCardSettingStore();
const { getLangLabel } = useLanguage();

const props = defineProps({
  editFlag: {
    type: Boolean,
    default: false
  },
  hideHeader: {
    type: Boolean,
    default: false
  },
  height: {
    type: Number,
    default: 4,
  },
  parentRowHeight: {
    type: Number,
    default: 100,
  },
  enable:{
    type: Boolean,
    default: true
  },
  id:{
    type: String,
    default: null,
  },
  condition: {
    type: Array,
    default: () => [],
  },
  info: {
    type: Object,
    default: () => {
    }
  },
  target:{
    type: String,
    required: false,
  },
  parentLayout:{
    type: Object,
    default: () => {
    }
  },
  parentRowWidth: {
    type: Number,
  },
  width: {
    type: Number,
    default: 12,
  },
});
// console.log(props.info,'infowqq');

const state = reactive({
  layout: [],
  condition: [],
  draggable: true && props.enable,
  resizable: true && props.enable,
  margin: [20, 20],
  colNum: 12,
  rowHeight: 100,
  bgLayout: [],
  bgLayoutH: 0,
});

const emits = defineEmits(['resizeComp', 'loadIndexCard','showCardConfig', 'change', 'delete', 'setCombinationWH']);
const route = useRoute();
const router = useRouter();
// 使用用户Store
const userStore = useUserStore();
const isIndexCardSetting = ref(route.name === 'indexCardSetting');
const isWorkbenches = route.name === 'Index';//工作台的路由
const isWorkbenchesSet = route.name === 'add-workbenches' || route.name === 'edit-workbenches';//系统工作台配置的路由
const isReport = route.path === '/viewReport/see' || route.path === '/report/edit' || route.path === '/report/add';
const isPreview = route.query.type === 'preview';//是否预览
const isRedirectReport = route.name === 'redirectReport';//报表详情页路由（只读模式）
const selectRef = ref(SelectUser);     //分享弹窗元素
const basicInfoRef = ref(BasicInfoDialog);   //基本信息弹窗元素
const reportRef = ref(ReportDialog);    //关联报表弹窗元素
const indexCardRef = ref(IndexCardDialog);  //关联指标卡弹窗元素
const layout = computed(() => {return homeStore.layout}); //指标卡内容发生变化
const isYw = computed(()=>userStore.roles.indexOf('businessApproval')>-1)
// 报告背景图片：默认背景
import reportBg from '@/assets/report/reportBg.png'
const baseInfo = ref({});   // 基本信息数据
// 下拉菜单引用：控制下拉菜单显示状态
const dropdownRef = ref();
const hasFilter = ref(false);
const currentPcFormUrlItem = computed(() => {
  return homeStore.pcFormUrlList?.find(item => item.langConfigId === baseInfo.value.langConfigId)||{};
});

const filterText = ref('');

watch(currentPcFormUrlItem, () => {
  console.log(currentPcFormUrlItem.value,'currentPcFormUrlItem.value');
  if(currentPcFormUrlItem.value.pcFormUrl){
    hasFilter.value = true;
    baseInfo.value.pcFormUrl = currentPcFormUrlItem.value.pcFormUrl
    filterText.value = currentPcFormUrlItem.value.dimBaseInfo?.map(item => lang === 'zh-cn'? item.dimName : item.dimNameEn||item.dimName).join('、') || ''
  }
}, { deep: true });

/* ======================== Store设置 ======================== */
// 设置布局数据到store
store.setLayout(state.layout);

/* ======================== 计算属性 ======================== */
// 布局数据计算属性：过滤掉条件组件，获取图表组件列表
const stateLayoutCpu = computed({
  get() {
    return state.layout.filter(item => item.name!=='Condition');
  },
  set(val) {
    let filter = state.layout.filter(item => item.name === 'Condition');
    state.layout = val;
    state.layout.unshift(filter[0])
  }
})

// 条件数据计算属性：根据不同模式返回对应的条件数据
let _condition = ref([]);
const conditionCpu = computed(()=>{
  if (isIndexCardSetting.value) {
    return props.condition;
  } else {
    return _condition.value;
  }
})

// 元数据和基本信息：存储组件的元数据和基本信息
let metaData = {};


/* ======================== 常量定义 ======================== */
// 高度比例系数：用于计算网格项高度
const _h_radio = 1;
// 网格布局引用：用于调用布局方法
const gridCombination = ref(null);
// 头部高度：标题栏高度
const _header_height = 40;
// 语言设置：当前语言
const lang = localStorage.getItem('userLang')||'zh-cn';  //语言
// 组件实例：当前组件实例
const { proxy } = getCurrentInstance()

/* ======================== 核心功能函数 ======================== */

/**复制标题 */
const copyIndexName = (indexName) => {
  copyText(indexName)
  proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-0057'));
}

/**计算高度 */
const computeH = () => {
    let parentNode = gridCombination?.value?.$el.parentNode.parentNode;
    if (!parentNode) {
      return;
    }
    let offsetHeight = parentNode.offsetHeight;
    if (isIndexCardSetting.value) {
      let number = ((offsetHeight - 20) / (_h_radio * props.height));
      state.rowHeight = number - 20 - (_header_height / props.height);
    } else {
      state.rowHeight = (offsetHeight - _header_height - 20) / (metaData.h || 4) - 20;
    }
};

/**退出全屏 */
const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

/**打开基本信息弹窗 */
const handleOpenBasic = () => {
  exitFullscreen();
  basicInfoRef.value.show(baseInfo.value.langConfigId);
}

/** 分享 */
const handleOpenChooseUser = () => {
  // console.log('selectRef.value', selectRef.value)
  exitFullscreen();
  selectRef.value.show(props.id,'index');
}

/**关联报表 */
const relatedReports = () => {
  console.log('todo关联报表', props.info);
  exitFullscreen();
  reportRef.value.show(props.id);
}

/**关联指标卡 */
const relatedIndexCard = () => {
  console.log('todo关联报表', props.info);
  exitFullscreen();
  indexCardRef.value.show(props.id);
}

/**反馈 */
const showFeedback = () => {
  eventBus.emit('showFeedbackDialog', {moduleId : '5', busiId: props.id, type: '2'});
};

/* ======================== 广播频道 ======================== */
// 广播频道：用于跨组件通信
const channel = new BroadcastChannel('my-channel');

/**添加到工作台 */
const addToWorkbench = async() => {
 const res = await getDefaultHomePage()
  if (!!res.data) {
    homeStore.setLayout(JSON.parse(res.data?.content||"{}")?.layout || []);
  }
  // console.log(homeStore.layout.length)
  await homeStore.addCardLayout(props.info)
  setTimeout(() => {
  // console.log(homeStore.layout.length)
    saveHomePage({
      ...res.data,
      content: JSON.stringify(homeStore)
    })
  }, 1500);
  // channel.postMessage(JSON.stringify(props.info));

  // await addIndexToHomePage({indexId: props.info.id}).then(res => {
  //   if (res.code === 200) {
  //     ElMessageBox.alert(`${getLangLabel('WB-INDEX-0077')}！`, `${getLangLabel('WB-INDEX-0054')}`, {
  //       confirmButtonText: `${getLangLabel('WB-INDEX-0055')}`,
  //       type: 'success'
  //     });
  //   } else {
  //     ElMessageBox.alert(`${getLangLabel('WB-INDEX-0078')}！${res.msg}`, `${getLangLabel('WB-INDEX-0054')}`, {
  //       confirmButtonText: `${getLangLabel('WB-INDEX-0055')}`,
  //       type: 'warning'
  //     });
  //   }
  // })
};

/* ======================== 事件处理函数 ======================== */

/**下拉菜单显示状态处理 */
const handleVisible = (visible) => {
  if (visible) {
    exitFullscreen();
  }
};

/**跳转 */
const goToLink = () => {
  router.push({
    path: '/index/detail',
    query: { id: baseInfo.value.id,langConfigId: baseInfo.value.langConfigId, langType: baseInfo.value.langType, from: 'workbench' },
  })

}

/* ======================== 监听器 ======================== */

/**监听高度变化重新计算高度 */
watch(() => props.parentRowHeight, () => {
  nextTick(() => {
    computeH();
  })
})

/**监听enable属性变化，更新拖拽和缩放状态 */
watch(() => props.enable, (newVal) => {
  state.draggable = newVal;
  state.resizable = newVal;
}, { immediate: false })

// 尺寸观察器：监听元素尺寸变化
let resizeObserver = null;

/**元素尺寸变化监听 */
const observeHeightChange = (el) => {
  if (resizeObserver) {
    resizeObserver.disconnect();
  }
  resizeObserver = new ResizeObserver(entries => {
    computeH();
    compBgLayout();
  });
  resizeObserver.observe(el);
};

/* ======================== 布局计算函数 ======================== */

/**重新计算布局 */
const compBgLayout = (newLayout = state.layout) => {
  if (!isIndexCardSetting.value) {
    return;
  }
  //获取当前页面的最大高度
  let clientHeight2 = gridCombination?.value?.$el.parentNode.parentNode?.clientHeight;
  if (!clientHeight2) {
    return;
  }
  let clientHeight = Math.max(clientHeight2);
  let optionalParams = Math.round(clientHeight / (state.rowHeight + 20));
  // state.bgLayout.splice(state.bgLayout.findIndex(item=>item.y === optionalParams),state.bgLayout.length)
  // state.bgLayout = state.bgLayout.filter(item => item.y <= optionalParams);
  //计算newLayout中y+h的最大值
  let maxY = Math.max(...newLayout.map(item => item.y + item.h));
  optionalParams = Math.max(optionalParams, maxY);
  state.bgLayoutH = optionalParams;
  // console.log('复合指标卡==当前拖拽区域最大高度', state.rowHeight + 20, clientHeight, optionalParams);
  for (let i = 0; i < state.colNum; i++) {
    for (let j = 0; j < optionalParams; j++) {
      if (state.bgLayout.findIndex(item => item.x === i && item.y === j) > -1) {
        continue;
      }
      state.bgLayout.push({x: i, y: j, w: 1, h: 1, static: true,})
    }
  }
}

/**获取预览布局数据 */
const getPreviewLayout = async () => {
  let indexCardData = localStorage.getItem('indexCardData');
  return {
    code: 200,
    data: {
      indexDetail: indexCardData,
    }
  }
}

/* ======================== 键盘事件处理 ======================== */

/**监听键盘事件 */
const handleKeydown = (event) => {
  if (event.key === 'Delete') {
    const selectedComp = state.layout.find(item => isCurrent(item));
    if (selectedComp) {
      deleteComp(selectedComp.i);
    }
  }
};

/* ======================== 响应式数据 ======================== */
// 组件加载状态：标识组件是否已加载完成
const loaded = ref(false);

// 解密路由参数缓存：避免重复解密
let decryptRoute = null;

/**解密路由参数 */
const getDecryptRouteParam = () => {
  try{
    if(decryptRoute==null){
      const {p} = route.query;
      decryptRoute = JSON.parse(decrypt(p));
    }
    return decryptRoute;
  }catch (e){
    return route.query;
  }
}

/* ======================== 临时对象监听 ======================== */
// 解决默认未更新问题
const tempObj=ref(null)

/**临时对象监听器 */
watch(()=>tempObj.value,(newValue,oldValue)=>{
  tempObj.value=newValue;
})

// 图片资源：永洪图片源
const imgSrc=ref('');

/**获取永洪图片列表 */
const getYongHongList=async ()=>{
  if(props.id){
    const res=await getYongHongImg('',props.id);
    if(res.code==200){
      if(res.msg){
        imgSrc.value=res.msg;
      }
      else{
        imgSrc.value=reportBg;
      }
    }
  }
}

/* ======================== 生命周期钩子 ======================== */

onMounted(async() => {
  // 获取路由参数
  const{langConfigId,langType}=getDecryptRouteParam()||route.query;
  // console.log(langConfigId,langType,'langTypelangType');

  if (props.id) {
    // console.log('ssss---props.id---',props.id)

    // 根据不同模式选择不同的API接口
    let sev = props.id === '$preview' ? getPreviewLayout() :
      isIndexCardSetting.value ? getIndexDetailLang({langConfigId,langType}) : getIndexDetailOnLineLang({langConfigId: props.id});

    // 处理API响应
    sev.then(res => {
      if (res.code === 200) {
        // 如果是外部表单类型，直接显示基本信息
        if (res.data?.indexConfigType === '1') {
          let obj = res.data.indexLangList?.find(item => langType ? item.langType === langType : item.langTypeTitle === lang) || {};
          if(Object.keys(obj).length === 0) {
            obj = res.data.indexLangList.find(item => item.langType === res.data.defaultLangType);
          }

          baseInfo.value = obj;
          baseInfo.value.authFlag = res.data.authFlag;
          baseInfo.value.yonghongAuthFlag = obj.yonghongAuthFlag;
          baseInfo.value.jubaoAuthFlag = obj.jubaoAuthFlag;
          // console.log(baseInfo.value,'baseInfo');

          emits('loadIndexCard', {baseInfo: baseInfo.value});
          return;
        }

        // 组合图表模式：处理布局数据
        let obj = props.id === '$preview'?res.data:res.data?.indexLangList?.find(item => langType ? item.langType === langType : item.langTypeTitle === lang) || {};
        if(Object.keys(obj).length === 0) {
          obj = props.id === '$preview'?res.data:res.data?.indexLangList?.find(item => item.langType === res.data.defaultLangType) || {};
        }
        tempObj.value=obj;

        // 解析布局数据
        let _metaData = obj.indexDetail ? JSON.parse(obj.indexDetail) : {};
        metaData = _metaData;
        state.layout = _metaData?.layoutData || [];
        state.layoutBaseInfo = _metaData?.layoutBaseInfo || {};

        // 设置基本信息
        baseInfo.value.indexName = state.layout.length === 2 ? state.layout[1].title : obj.indexName;
        baseInfo.value.indexStatus = obj.indexStatus;
        baseInfo.value.id = obj.id;
        baseInfo.value.langConfigId = obj.langConfigId;
        baseInfo.value.authFlag = res.data.authFlag;
        _condition.value = metaData?.condition || [];

        // 如果有两个组件，显示第二个组件信息
        if(state.layout.length >= 2 && state.layout[0].name == 'Condition') {
          showCompInfo(state.layout[1]);
        }

        // 初始化条件数据
        _condition.value = _metaData?.condition || [];
        initCondition();

        // 设置元数据基本信息
        _metaData.baseInfo = baseInfo.value;

        // 触发加载完成事件
        emits('loadIndexCard', _metaData);

        // 设置加载完成状态
        loaded.value = true;

        // 等待DOM更新后执行布局计算
        nextTick(() => {
          compBgLayout(state.layout);
          layoutUpdatedEvent(state.layout);
        })
      }
    });
  } else {
    // 无ID模式：直接初始化
    initCondition();
    loaded.value = true;
    nextTick(() => {
      compBgLayout(state.layout);
    });
  }

  // 缩略图模式：获取图片资源
  if(props.target=='thumbnail'){
    getYongHongList(props.id)
  }

  // 设置尺寸监听
  const jdiv = gridCombination.value?.$el.parentNode.parentNode;
  if (jdiv) {
    observeHeightChange(jdiv);
  }

  // 添加窗口大小变化监听
  window.addEventListener('resize', computeH);

  // 设置模式下添加键盘监听
  if (isIndexCardSetting) {
    window.addEventListener('keydown', handleKeydown);
  }

  // if(!isWorkbenchesSet) {
  //   await getDefaultHomePage().then(res => {
  //     if (!!res.data) {
  //       homeStore.setLayout(JSON.parse(res.data?.content||"{}")?.layout || []);
  //     }
  //   });
  // }

});

/* ======================== 组件销毁处理 ======================== */

/**组件销毁释放监听事件 */
onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect();
  }
  window.removeEventListener('resize', computeH);
  window.removeEventListener('keydown', handleKeydown);
  channel.close();
  // 仅取消本组件注册的事件监听，避免影响全局总线上的其他监听（如意见反馈）
  eventBus.off('changeDataSet', onChangeDataSet);
});
const showZbCardManage = () => {
   eventBus.emit('showCardConfigDrawer1',{langConfigId:props.info.langConfigId,name:props.info.indexName});
}
const layoutUpdatedEvent = (newLayout) => {
  nextTick(() => {
    let h = 3;//单个图形的高度
    if (newLayout.length > 2) {
      //计算newLayout中y+h的最大值
      let maxY = Math.max(...newLayout.map(item => item.y + item.h));
      h = maxY % _h_radio === 0 ? maxY / _h_radio : Math.ceil(maxY / _h_radio);
      emits('resizeComp', {h});
    }
    if (newLayout.length === 2) {
      emits('resizeComp', {h: newLayout[1].minH});
    }
    nextTick(() => {
      computeH();
      compBgLayout(newLayout);
    });
  })
};

/* ======================== 组件操作函数 ======================== */

/**添加组件到组合布局 */
const addCompToCombination = (comp) => {
  let maxY = Math.max(...state.layout.filter(item => item.name!=='Condition').map(item => item.y),0);
  let max_h = Math.max(...state.layout.filter(item => item.name!=='Condition' && item.y === maxY).map(item => item.h),0);
  let newComp = _.cloneDeep({...comp, i: new Date().getTime(), x: 0,
    y: max_h === 0 ? 0 : maxY + max_h + 1, firstAdd: true});
  state.layout.push(newComp);
  store.setLayout(state.layout);
  if (state.layout.length === 2) {
    emits('resizeComp', {h: state.layout[1].minH});
  }
  showCompInfo(newComp);
};

/**删除组件 */
const deleteComp = (i) => {

  ElMessageBox.confirm('您确定要删除组件吗?','提示')
    .then(() => {
      state.layout = state.layout.filter(item => item.i !== i);
      layoutUpdatedEvent(state.layout);
      store.deleteComp(i);
      store.setLayout(state.layout);
      state.layout.length === 2 && store.setCurrentComp(state.layout[1]);
      store.setCurrentTab('base');
      if (state.layout.length === 2) {
        emits('setCombinationWH', {w:state.layout[1].w, h: state.layout[1].h});
      }
    })
    .catch(() => {
      // catch error
    })

};

/**删除指标卡 */
const deleteIndexCard = () => {
  emits('delete', props.info?.i || state.layout[1].i);
};

/**显示组件信息 */
const showCompInfo = (item) => {
  if (!isIndexCardSetting.value) {
    return;
  }
  if (item.name==='Condition') {
    return;
  }
  store.setCurrentComp(item);
  store.setCurrentTab('data');
};

/**判断是否为当前选中的组件 */
const isCurrent = (item) => {
  return store.getCurrentComp?.i === item.i;
};

/**获取布局数据 */
const getLayoutData = ()=>{
  return state.layout;
}

/* ======================== 条件组件配置 ======================== */

// 条件组件配置对象
const conditionInfo = {
  id: '0', name: 'Condition', title: '查询条件',
  x: 0, y: 0, w: 12, h: 1, i: '0', static: true, minW: 12, minH: 1, isOne: true,
  info: {condition: []},
};

/**条件数据监听器：监听外部条件变化，更新内部条件数据 */
watch(() => props.condition, (newVal, oldVal) => {
  let find = state.layout.find(item => item.name === 'Condition');
  if (find) {
    find.info.condition = newVal;
  }
}, {deep: true, immediate: true});

/**初始化条件组件：确保布局中包含条件组件 */
const initCondition = () => {
  let find = state.layout.find(item => item.name === 'Condition');
  if (!find) {
    state.layout.unshift(conditionInfo);
  }
};

/* ======================== 数据集变更处理 ======================== */

/**更改数据集清空数据：当数据集发生变更时，清空相关组件的配置 */
const cleatData=(id)=>{
  // console.log('更改数据集清空数据id---',id)
  if(!!state.layout){
    let layouts = state.layout.filter(item => item.name !== 'Condition');
    layouts.forEach(item=>{
       if(item.info.dataSetId===id){
        //  console.log('item.name===',item.name)
         // 清空不同类型图表的字段配置
         if(item.name==='EColumn'||item.name==='ELine'||item.name==='ELineArea'||item.name==='Ebar'){
           item.info.dimId='';
           item.info.kpi= [{label:"",value:"",yAxisIndex:0}];
         }
         if(item.name==='EColumnLine'){
           item.info.dimId='';
           item.info.kpi=[{label:"",value:"",yAxisIndex:0,type:'bar'}]
         }

         if(item.name==='EPie'||item.name==='ECircular'){
           item.info.sectorGroupField='';
           item.info.sectorValueField= '';
         }
         if(item.name==='Card'){
           item.info.dimId='';
           item.info.mainFiled='';
           item.info.referenceFiled= '';
         }
         if(item.name==='CardWithPie'){
           item.info.dimId='';
           item.info.mainFiled='';
           item.info.referenceFiled= '';
           item.info.dataSetChartId= null;
           item.info.sectorGroupField= '';
           item.info.sectorValueField= '';
         }
         if(item.name==='CardWithBar'||item.name==='CardWithLine'){
           item.info.mainFiled='';
           item.info.referenceFiled= '';
           item.info.dataSetChartId= null;
           item.info.kpi={label:'',value:''};
           item.info.chartDimId= '';
         }
         if(item.name==='Progress'){
           item.info.targetField=null;
           item.info.achieveField=null;
           item.info.achieveRateField=null;
         }
         if(item.name==='TopRank'){
           item.info.rankFiled='';
           item.info.measureFiled= '';
           item.info.arrowFiled= null;
           item.info.rateName= '';
         }
         if(item.name==='ETable'){
           item.info.columnName=[];
           item.info.columnList=[];
         }
       }
    })

    let Conditions = state.layout.filter(item => item.name === 'Condition');
    state.layout = layouts;
    state.layout.unshift(Conditions[0])
  }
}

/**数据集更改后提交清空配置和显示区域内容：监听数据集变更事件 */
const onChangeDataSet = (dataSetId) => {
  cleatData(dataSetId);
};

eventBus.on('changeDataSet', onChangeDataSet);

/* ======================== 组件暴露方法 ======================== */

/**组件暴露的方法：用于父组件调用 */
defineExpose({
  addCompToCombination, // 添加组件方法
  computeH,             // 计算高度方法
  getLayoutData,        // 获取布局数据方法
  compBgLayout,         // 重新计算布局方法
});
</script>
<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';
.top-head-con {
  display:flex;
  justify-content: space-between;
  align-items: center;
  height: 40px;
  padding: 10px;
  font-size: 16px;
  color: #666;
  .index-header {
    width: unset;
  }
  .no-w {
    width: 100%;
  }
}
.show-border {
  border: 1px solid var(--el-color-primary) !important;
}
.delete-btn {
  position: absolute;
  right: -12px;
  top: -12px;
  cursor: pointer;
}
.vue-grid-item:not(.vue-grid-placeholder) {
  box-sizing: content-box;
  //background: #ccc;
  //border: 1px solid black;
  background: #fff;
  border: 1px solid #e6e6e6;
  border-radius: 4px;
  &.bg-item{
    border-style: dotted;
  }
}
.filter-icon{
  color: var(--el-color-primary);
  font-size: 12px;
  margin-right: 30px;
}
.more-list {
  img{ outline: none }
}
.vue-grid-item.static {
  background: #fff;
}

.vue-grid-item .text {
  font-size: 24px;
  text-align: center;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  margin: auto;
  height: 100%;
  width: 100%;
}
.condition-con{
  z-index: 100;
}

.no-border {
  border: none !important;
}

.updown {
  height: calc(100% - 40px);
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 30px;
  text-align: center;
}
.text-font{
  width: 100%;
  white-space: normal;
}
.font-large{
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  height: calc(100% - 40px);
  font-size: 15px;
  white-space: nowrap;
}
.font-large-box{
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 15px;
  white-space: nowrap;
}
.iframe2{
  //pointer-events: none;
}
.rule{
  position: absolute;
  bottom: 8px;
  right: 14px;
}
</style>
