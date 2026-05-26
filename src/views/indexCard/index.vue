<template>
  <div class="indexConfig-wrap">
  <div class="index-config-top">
     <h2 class="title" v-if="editCurrentLangTitle"><span class="icon iconfont icon-fanhui" @click="goBack" />指标卡配置{{formDate.indexConfigType==='0'? '('+editCurrentLangTitle+')' :''}}</h2>
    <div class="head-btn-group">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="保存">
        <span class="icon iconfont icon-save" @click="save"/>
      </Tooltip>
      <!-- <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="预览">
        <span class="icon iconfont icon-priview" @click="preview"/>
      </Tooltip> -->
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="基本信息">
        <span class="icon iconfont icon-baseInfo" @click="basicInfo"/>
      </Tooltip>

    </div>
  </div>
    <div class="index-config-top">
      <span :class="['pc-phone-title', {'active':pcSwitch}]" @click="pcSwitch=true">PC端</span>
      <span :class="['pc-phone-title', {'active':!pcSwitch}]" @click="showAppContainer">手机端</span>
    </div>
    <div class="indexConfig-con" v-show="pcSwitch">
      <div class="echarts-setting-container">
        <div class="canvs">
          <GridLayout
            class="grid"
            v-model:layout="state.layout"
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
              v-show="item.y<state.layout[0].y+state.layout[0].h"
            >
            </GridItem>
            <GridItem
              v-for="item in state.layout"
              :key="item.i"
              :static="item.static"
              :x="item.x"
              :y="item.y"
              :w="item.w"
              :h="item.h"
              :i="item.i"
              :min-w="item.minW"
              :min-h="item.minH"
              @resized="resizedEvent"
              @click.stop="showBasicTab"
              drag-allow-from=".drag-area"
            >
              <div class="drag-area">
                <!-- 拖拽区域,当前宽{{ item.w }}高{{ item.h }} -->
                <!-- <span @click="deleteComp(item.i)">删除</span> -->
                <!-- <i class="iconfont icon-yidongheng"></i> -->
              </div>
              <card-combination :height="item.h" :parentLayout="state.layout" :info="item" :parentRowHeight="state.rowHeight"
                                :condition="state.condition" ref="cardCombinationRef" @resizeComp="(newH)=>combinationResize(item,newH)"
                                :id="indexId" @load-index-card="loadIndexCard"   @setCombinationWH="wh=>setCombinationWH(item,wh)"></card-combination>
  <!--            <div class="setMinSize" @click="setMinWH(item)"><span class="icon iconfont icon-set"></span>设置为最小尺寸（{{item.w}}*{{item.h}}）</div>-->
            </GridItem>
          </GridLayout>
        </div>
        <div class="update-record">
          <p class="title"><span>更新说明</span><el-button type="primary" @click="updataRecordShow"><span class="icon iconfont icon-updateRecord"></span>更新记录</el-button></p>
          <el-input type="textarea" :autosize="{ minRows: 3, maxRows: 7 }" v-model="updateRecord" placeholder="请输入">{{updateRecord}}</el-input>
        </div>
      </div>
      <div class="property-config-tabs">
        <el-tabs v-model="current" @tab-click="chooseSetTab">
          <el-tab-pane label="基础" name="base">
            <data-source-manage :state="state" :layoutBaseInfo="state.layoutBaseInfo" @addCompToCanvas="addCompToCanvas"></data-source-manage>
          </el-tab-pane>
          <el-tab-pane label="查询条件" name="condition" class="condition-wrap">
            <condition-setting :condition="state.condition" :layoutBaseInfo="state.layoutBaseInfo" @addCondition="addCondition" @deleteCondition="deleteCondition" @changeCondition="changeCondition"></condition-setting>
          </el-tab-pane>
          <el-tab-pane label="图表配置" name="data" :disabled="Object.keys(currentComp).length===0">
            <bar-setting v-if="['ELine','EColumn','EStackColumn','ELineArea'].includes(currentComp.name)" :condition="state.condition"/>
            <ebar-setting v-if="['Ebar'].includes(currentComp.name)" :condition="state.condition"/>
            <table-setting v-if="['ETable'].includes(currentComp.name)" :condition="state.condition" @changeData="changeData" />
            <ecolumn-line-setting v-if="currentComp.name == 'EColumnLine'" :condition="state.condition"/>
            <pie-setting v-if="['EPie','ECircular'].includes(currentComp.name)" :condition="state.condition"/>
            <card-setting v-if="currentComp.name == 'Card'" :condition="state.condition"></card-setting>
            <card-chart-setting v-if="currentComp.name == 'CardWithPie'" :condition="state.condition" />
            <card-chart-line-setting v-if="currentComp.name == 'CardWithLine'" :condition="state.condition" />
            <card-chart-bar-setting v-if="currentComp.name == 'CardWithBar'" :condition="state.condition" />
            <progress-setting v-if="currentComp.name == 'Progress'" :condition="state.condition" />
            <top-rank-setting v-if="currentComp.name == 'TopRank'" :condition="state.condition" />
          </el-tab-pane>
        </el-tabs>
      </div>
  </div>
  <div v-if="!pcSwitch" class="container-app">
    <div class="left">
      <div class="container-phone">
        <app-card-combination v-if="appSortDataCpu.length>0" :info="state.layout[0]" :parentRowHeight="state.rowHeight"
                              :condition="state.condition" :isAppWorkbenches="true"
                              :_data="{layout:appLayout, layoutBaseInfo: state.layoutBaseInfo}"
                              :id="indexId"></app-card-combination>
      </div>
    </div>
    <div class="container-sort">
      <chart-sort :layout="appLayout" :appSortData="appSortData" @update-layout="updateAppLayout"></chart-sort>
    </div>
  </div>
  <CardConfigDrawer ref="cardConfigDrawer" :key="'cardConfigDrawerIndexCard'"></CardConfigDrawer>
  <basic-info-dialog ref="basicInfoDialogRef" :layoutBaseInfo="state.layoutBaseInfo" @saved="updateFormData" @getAllLang="getAllLang"></basic-info-dialog>
  <update-record-modal ref="updateRecordDialogRef"></update-record-modal>
  </div>
</template>
<script setup>
import {reactive} from 'vue';
import eventBus from "@/utils/eventBus";
import {GridItem, GridLayout} from 'vue-grid-layout-v3';
import CardCombination from "@/views/indexCard/cardCombination.vue";
import BarSetting from "@/views/indexCard/echartsSetting/barSetting.vue";
import PieSetting from "@/views/indexCard/echartsSetting/pieSetting.vue";
import EcolumnLineSetting from "@/views/indexCard/echartsSetting/ecolumnLineSetting.vue";
import EbarSetting from "@/views/indexCard/echartsSetting/EbarSetting.vue";
import CardSetting from "@/views/indexCard/echartsSetting/cardSetting.vue";
import CardChartSetting from "@/views/indexCard/echartsSetting/cardChartSetting.vue";
import CardChartLineSetting from "@/views/indexCard/echartsSetting/cardChartLineSetting.vue";
import CardChartBarSetting from "@/views/indexCard/echartsSetting/cardChartBarSetting.vue";
import TableSetting from "@/views/indexCard/echartsSetting/tableSetting.vue";
import ProgressSetting from "@/views/indexCard/echartsSetting/progressSetting.vue";
import TopRankSetting from "@/views/indexCard/echartsSetting/topRankSetting.vue";
import DataSourceManage from "@/views/indexCard/components/dataSourceManage.vue";
import _ from "lodash";
import layoutSetting from "@/views/system/workbenches/layoutSetting";
import basicInfoDialog from './components/basicInfoDialog.vue';
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import ConditionSetting from "@/views/indexCard/components/conditionSetting.vue";
import { saveIndexDescLang} from "@/api/dataIndex";
import {getIndexDetailLang} from '@/api/dataIndex/index';
import updateRecordModal from './components/updateRecordModal.vue';
import {useRouter} from 'vue-router'
import UpdateRecordModal from "./components/updateRecordModal";
import {ElLoading} from 'element-plus'
import AppCardCombination from "@/views/indexCard/appCardCombination.vue";
import ChartSort from "@/views/indexCard/components/comps/chartSort.vue";
import CardConfigDrawer from './components/cardConfigDrawer.vue'
import {decrypt} from "@/utils/jsencrypt";

const { proxy } = getCurrentInstance();
const cardConfigDrawer = ref()
const editCurrentLangTitle=ref('');
const router = useRouter()
const store = indexCardSettingStore();

store.clearState();
const route = useRoute();
const indexId = ref(route.query.id || null);//编辑时从管理页传过来的
let pcSwitch = ref(true);
const appLayout = ref([]);
const appSortData = ref(null);

const current = computed({
  get() {
    return store.getCurrentTab;
  },
  set(value) {
    store.setCurrentTab(value);
  }
});
const updateRecord=computed({
  get() {
    return store.getUpdateRecord;
  },
  set(value) {
    store.setUpdateRecord(value);
  }
});

const basicInfoDialogRef = ref();
const updateRecordDialogRef = ref(null);

const currentComp = computed(() => {
  return store.getCurrentComp;
});

let formDate = {};
const state = reactive(_.cloneDeep(layoutSetting));
//默认数据 为了在页面上显示一个可拖拽区域
state.layout.push({
  id: '1', name: 'CardCombination', title: '复合指标卡',myMinW: null, myMinH: null,
  x: 0, y: 0, w: 8, h: 6, i: '6', static: false, minW: 2, minH: 2, isOne: true,
  data: {},
});

let perWidth = ref(0);
const _w_h_radio = layoutSetting._w_h_radio;//格栅的宽高比
const updatePerWidth = () => {
  let element = document.querySelector('.echarts-setting-container');
  if (element) {
    perWidth.value = (element.clientWidth) / 12;
    state.rowHeight = Math.round(perWidth.value / _w_h_radio);
    document.documentElement.style.setProperty('--per-width2', `${state.rowHeight + 20}px`);
  }
};

const chooseSetTab=(tab)=>{
   console.log('切换选择的tab---',tab.props.name)
}
//参数解密
let decryptRoute = null;
const getDecryptRouteParam = () => {
  try{
    if(decryptRoute==null){
      const {p} = route.query;
      decryptRoute = JSON.parse(decrypt(p));
      console.log('decryptRoute----',decryptRoute)
    }
    return decryptRoute;
  }catch (e){
    return route.query;
  }
}
const allLangList=ref(null);

const getAllLang=(list)=>{
  allLangList.value=list;
  const {langType,type}=route.query;

  const editCurrentLang=list.allData.filter(item=>item.langType ===langType);
  if(route.params.type==='add'){
    //editCurrentLangTitle.value=formDate.value.langType;
  }
  else{
    editCurrentLangTitle.value=editCurrentLang[0]?.langTitle;
  }
}

onMounted(() => {
  console.log('getDecryptRouteParam----1111---',getDecryptRouteParam())
  window.addEventListener('resize', updatePerWidth);
  const {langConfigId,langType}=route.query;
  // console.log(langConfigId,langType,'langConfigId,langType');
  
  nextTick(() => {
    updatePerWidth(); // 初始化时调用一次
    if(!route.query.id){
      basicInfoDialogRef.value.show();
      document.title = '未命名指标卡配置';
    } else {
      const loadingInstance = ElLoading.service({ fullscreen: true })
      getIndexDetailLang({langConfigId,langType}).then(res => {
        if (res.code === 200) {
          document.title = route.query.indexName + '配置';
          store.setIndexId(route.query.id);

          let obj = res.data;
          let objLangType = res.data.indexLangList.filter(item => item.langType === langType)[0];

          console.log('你走到这里了吗---333',objLangType);

          let indexDetail = null;
          let appIndexDetail = null;

          if(!!objLangType.indexDetail){
            indexDetail = JSON.parse(objLangType.indexDetail);
          }
          if(!!objLangType.appIndexDetail){
            appIndexDetail = JSON.parse(objLangType.appIndexDetail);
          }


          formDate = {...obj, indexDetail: null};

          !formDate.indexConfigType && (formDate.indexConfigType = '0');
          if (formDate.indexConfigType === '1') {
            basicInfoDialogRef.value.show(res.data);
          }
          if (indexDetail) {
            console.log('indexDetail.w---11',indexDetail.w)
            state.layout[0].w = indexDetail.w;
            state.layout[0].h = indexDetail.h;
            state.layoutBaseInfo = indexDetail.layoutBaseInfo || {};
            state.condition = indexDetail.condition || [];
            // if (!!indexDetail.layoutData[1]) {
            //   store.setCurrentComp(indexDetail.layoutData[1]);
            //   store.setCurrentTab('data');
            // }
            appLayout.value = appIndexDetail || [];
          }
          store.setIndexId(objLangType.id)
          store.setIndexName(objLangType.indexName);
          store.setUpdateRecord(objLangType.updateDesc);
          nextTick(() => {
            compBgLayout(state.layout);
          });
        }
      }).finally(() => {
        loadingInstance.close();
      });
    }
  })
});

const updataRecordShow=()=>{
  updateRecordDialogRef.value.open()
}

onUnmounted(() => {
  window.removeEventListener('resize', updatePerWidth);
});
const showCardConfigDrawer = () => {
  // cardConfigDrawer.value.visible = true
}
const loadIndexCard = (metaData) => {
  if (metaData) {
    state.layout[0] = {
      ...state.layout[0],
      ...{
        w: metaData.w,
        h: metaData.h,
        myMinW: metaData.myMinW,
        myMinH: metaData.myMinH,

      }
    };
    nextTick(() => {
      compBgLayout(state.layout);
    });
  }
}

const combinationResize = (item, {h, outOfBounds}) => {
  item.minH = h;
  if (item.h < h) {
    item.h = h;
  }
  nextTick(()=>{
    compBgLayout(state.layout);
  });
};
const setCombinationWH = (item, {w, h}) => {
  // item.w = w;
  item.h = h;
};
const cardCombinationRef = ref(null);
const addCompToCanvas = (comp) => {
  cardCombinationRef.value[0].addCompToCombination(comp);
}
const layoutUpdatedEvent = (newLayout) => {
  nextTick(() => {
    compBgLayout(newLayout);
  });
}
const setMinWH = (item) => {
  item.myMinW = item.w;
  item.myMinH = item.h;
}
const showCompInfo = (item) => {
  store.setCurrentTab('data');
  store.setCurrentComp(item);
};

const compBgLayout = (newLayout) => {
  if (!!newLayout) {
    //获取当前页面的最大高度
    let clientHeight2 = document.querySelector('.vue-grid-layout')?.clientHeight;
    let clientHeight = Math.max(clientHeight2) || 0;
    let optionalParams = Math.round(clientHeight / (state.rowHeight + 20));
    // state.bgLayout.splice(state.bgLayout.findIndex(item=>item.y === optionalParams),state.bgLayout.length)
    // state.bgLayout = state.bgLayout.filter(item => item.y <= optionalParams);
    //计算newLayout中y+h的最大值
    let maxY = Math.max(...newLayout.map(item => item.y + item.h));
    optionalParams = Math.max(optionalParams, maxY);
    // console.log('当前拖拽区域最大高度', clientHeight2, clientHeight, optionalParams);
    for (let i = 0; i < state.colNum; i++) {
      for (let j = 0; j < optionalParams; j++) {
        let _i = `${i}-${j}`;
        if (state.bgLayout.findIndex(item => item.x === i && item.y === j)>-1) {
          continue;
        }
        state.bgLayout.push({x: i, y: j,w:1, h: 1, static: true,})
      }
    }
  }
}

const resizedEvent = ()=>{
  cardCombinationRef.value[0].compBgLayout();
}

const showBasicTab = () => {
  store.setCurrentTab('base');
}
const getMetaData = () => {
  //容器内的布局数据
  let layoutData = cardCombinationRef.value?.[0]?.getLayoutData();
  return {
    layoutData,
  }
};
const addCondition = (conditionItem) => {
  state.condition.push(conditionItem);
}

const deleteCondition = (index) => {
  state.condition.splice(index, 1)
}

const changeCondition = ({condition, index}) => {
  state.condition = condition;
};

const preview = () => {
  let resolve = router.resolve({
    path: '/index',
    query: {
      type: 'preview',
    }
  });
  let metaData = getMetaData();
  metaData.w = state.layout[0].w;
  metaData.h = state.layout[0].h;
  metaData.myMinW = state.layout[0].myMinW;
  metaData.myMinH = state.layout[0].myMinH;
  metaData.condition = state.condition;
  metaData.indexName = store.getIndexName;
  console.log('预览数据', metaData,formDate)
  localStorage.setItem('indexCardData', JSON.stringify(metaData));
  window.open(resolve.href, '_blank');
}
const checkMetadata = () => {
  let layoutData = getMetaData().layoutData;
  if (!state.layout[0].myMinH || !state.layout[0].myMinW) {
    ElMessage.warning('请设置指标卡的最小尺寸');
    return false;
  }
  if (state.layout[0].h !== state.layout[0].myMinH || state.layout[0].w !== state.layout[0].myMinW) {
    ElMessage.warning('请先将当前尺寸设置为最小尺寸后再保存');
    return false;
  }
  return true;
}

const changeData=(data)=>{
   console.log('改变的data是什么呢---',data)
}

const save = () => {
  /*if (!checkMetadata()) {
    return;
  }*/
  const {langConfigId,langType}=route.query;
  initAppLayout();
  let loadingInstance = ElLoading.service({text: '正在保存，请稍候', background: 'rgba(0, 0, 0, 0.7)'})
  let layoutData = getMetaData().layoutData;
  state.layout[0].myMinH = state.layout[0].h;
  state.layout[0].myMinW = state.layout[0].w;
  console.log('indexDetail.w---22',state.layout[0].w)
  let paramData = {
    id: store.getIndexId,
    indexDetail: encodeURIComponent(JSON.stringify({
      layoutData,
      layoutBaseInfo: state.layoutBaseInfo,
      condition: state.condition,
      w: state.layout[0].w,
      h: state.layout[0].h,
      minH: state.layout[0].myMinH,
      minW: state.layout[0].myMinW,
      myMinW: state.layout[0].myMinW,
      myMinH: state.layout[0].myMinH,
    })),
    appIndexDetail: encodeURIComponent(JSON.stringify(appLayout.value)),
    updateDesc: store.getUpdateRecord,
    //refForm: state.layoutBaseInfo.reportTags.filter(item => !!item.serviceId).map(item => item.serviceId).join(','),
    //refCard: state.layoutBaseInfo.cardIndexTags.filter(item => !!item.indexId).map(item => item.indexId).join(','),
    //refIndicator: state.layoutBaseInfo.indexTags.filter(item => !!item.indNo).map(item => item.indNo).join(','),
    langConfigId:!!langConfigId?langConfigId:formDate.langConfigId,
    langType:!!langConfigId?langType:formDate.langType,
  };

  console.log('appLayout.value---',appLayout.value)

  saveIndexDescLang(paramData).then((res) => {
    if (res.code === 200) {
      !!loadingInstance && loadingInstance.close();
      ElMessage.success('保存成功');
    } else {
      !!loadingInstance && loadingInstance.close();
      ElMessage.error(res.msg);
    }
  });
}
const basicInfo = () => {
  basicInfoDialogRef.value.show(JSON.parse(JSON.stringify(formDate)));
}
const updateFormData = (_formData) => {
  formDate = _formData;
  document.title = _formData.indexName + '配置';
  if(route.params.type==='add'){
    const allLang=allLangList.value.allData;
    const editCurrentLang=allLang.filter(item=>item.langType ===formDate.editLangType);
    editCurrentLangTitle.value=editCurrentLang[0]?.langTitle;
  }
}
const goBack=()=>{
  router.go(-1);
}
const initAppLayout = () => {
  let layoutData = getMetaData().layoutData;
  //按照数组layoutData中的y排序,y相同则x排序
  let sort = layoutData.sort((a, b) => {
    return a.y - b.y || a.x - b.x;
  })
  let chartLayoutData = sort;
  if (appLayout.value.length === 0) {
    appLayout.value = chartLayoutData;
  } else {
    let oldChartLayoutData = chartLayoutData.filter(item => appLayout.value.map(m => m.i).includes(item.i));
    //判断appLayout.value和chartLayoutData顺序是否一致
    let every = appLayout.value.length === oldChartLayoutData.length && appLayout.value.every((item, index) => item.i === oldChartLayoutData[index].i);
    //如果不一致，新增的组件放到最后
    if (!every) {
      appLayout.value = appLayout.value.filter(item => chartLayoutData.map(m => m.i).includes(item.i));
      appLayout.value = [...appLayout.value, ...chartLayoutData.filter(c => !appLayout.value.map(item => item.i).includes(c.i))];
    } else { //如果一致,则按照从左到右,从上到下的排序
      const orderMap = new Map(layoutData.map((item, index) => [item.i, index]));
      appLayout.value = [...layoutData].sort((a, b) => {
        return (orderMap.get(a.i) || 0) - (orderMap.get(b.i) || 0);
      });
    }
  }
}
const showAppContainer = () => {
  initAppLayout();
  pcSwitch.value = false;
}

const updateAppLayout = (_appLayout) => {
  appSortData.value = _appLayout.map(i => i.i);
  // 获取当前布局数据
  const currentLayoutData = getMetaData().layoutData;
  // 创建一个 Map 来加速查找排序索引
  const orderMap = new Map(_appLayout.map((item, index) => [item.i, index]));
  // 按照 _appLayout 的顺序对 currentLayoutData 排序
  appLayout.value = [...currentLayoutData].sort((a, b) => {
    return (orderMap.get(a.i) || 0) - (orderMap.get(b.i) || 0);
  });
}

const appSortDataCpu = computed(() => getMetaData().layoutData);

</script>
<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';
.indexConfig-wrap{
  background-color: #eef2f8;
  height: 100%;
  .index-config-top{
    display: flex;
    line-height: 50px;
    background: #fff;
    align-items: center;
    border-bottom:1px solid #d9d9d9;
    padding-left: 30px;
    .icon-fanhui{ margin-right: 7px; font-size: 18px; }
    .head-btn-group{
      display: flex;
      align-items: center;
      .iconfont{
        font-size:24px;
        margin-right: 25px;
        cursor: pointer;
      }
    }
    .title{
      font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
      font-weight: 500;
      font-style: normal;
      font-size: 20px;
      color: #171A1D;
      margin:0 30px 0 0;
    }
  }
  .indexConfig-con{
    height: calc(100% - 110px);
    display: flex;
    justify-content: space-between
  }
}
:root {
  --per-width2: 120px;
}

/*.grid::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: calc((100% - 10px) / 12) v-bind('state.rowHeight+10 + "px"');
  background-image: linear-gradient(to right, #ffffff 10px, transparent 1px),
  linear-gradient(to bottom, #ffffff 10px, transparent 1px);
  z-index: 0;
  pointer-events: none;
  opacity: 0.3;
}*/

.vue-grid-item:not(.vue-grid-placeholder) {
  box-sizing: content-box;
  background: #ffffff;
  border: 2px solid var(--el-color-primary);
  border-radius: 8px;
  border-bottom-right-radius: 0;
}

.vue-grid-item.static {
  background: #cce;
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
.bg-item {
  background-color: #fff !important;
  border: 1px dotted #e6e6e6 !important;
}
.echarts-setting-container{
  width: calc(100% - 340px);
  height: 100%;
  background: #EEF2F8;
  .canvs{
    height: calc(100% - 155px);
    overflow:scroll;
    background: #fff;
    //background-color: #ecf0f7;
    margin: 10px 10px 0 10px;
  }
  .update-record{
    height: 144px;
    background: #fff;
    border-top:1px solid #d9d9d9;
    .title{
      font-size: 14px;
      color: #171A1D;
      margin: 10px;
      padding: 0;
      display: flex;
      justify-content:space-between;
      align-items: center;
      .el-button {
        //background: var(--el-color-primary);
        //color:#fff;
        .icon{ margin-right: 5px; }
      }
    }
    :deep(.el-textarea){
      margin: 0 10px;
      border-color: #ebebeb;
      width:calc(100% - 20px);
      background: #fcfcfc;
    }
  }
}
.property-config-tabs{
  width: 340px;
  height: 100%;
  background: #fff;
  border-left:1px solid #d9d9d9;
  :deep(.el-tabs){
    height: 100%;
    overflow:hidden;
  }
  :deep(.el-tabs__content){
    height: calc(100% - 50px);
    overflow-y:scroll;
  }
  :deep(.el-tabs__header){
   margin-bottom: 8px;
}
  :deep(.el-tabs__item){
    height: 49px;
  }

  :deep(.el-tabs--bottom>.el-tabs__header .el-tabs__item:nth-child(2)), :deep(.el-tabs--top>.el-tabs__header .el-tabs__item:nth-child(2)){
    padding-left: 20px;
  }
  :deep(.el-tabs--bottom>.el-tabs__header .el-tabs__item:last-child), :deep(.el-tabs--top>.el-tabs__header .el-tabs__item:last-child){
    padding-right: 20px;
  }

  :deep(.el-tabs__active-bar){
    display: none;
  }
  :deep(.el-tabs__item){
    font-size: 15px;
    color: #171A1D;
    font-weight: 650;
    &.is-active{
      background: url("@/assets/report/tab_selected_bg.png") left top no-repeat;
      background-color: inherit;
      background-size: 100% 51px;
      color: var(--el-color-primary);
    }
    &:hover{
      color: var(--el-color-primary);
    }
  }
  :deep(.el-tabs__nav-wrap:after){
    height: 1px;
    background-color:#d9d9d9;
  }

}

.pc-phone-title {
  font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
  font-weight: 500;
  font-style: normal;
  font-size: 20px;
  color: #171A1D;
  margin: 0 30px 0 0;
  cursor: pointer;
  &:hover {
    color: var(--el-color-primary);
  }

  &:active {
    color: var(--el-color-primary);
  }

  &.active {
    color: var(--el-color-primary);
  }
}

.setMinSize {
  display: flex;
  align-items: center;
  position: absolute;
  bottom: -41px;
  right: -2px;
  background-color: var(--el-color-primary);
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  font-size: 14px;
  color: #fff;
  padding:8px 8px;
  .icon{
    margin-right: 5px;
  }
}
.drag-area {
  width: 60%;
  height: 18px;
  position: absolute;
  left: 20%;
  //background-color: rgba(30, 98, 255, 0.38);
  z-index: 9999999;
  opacity: 0.5;
  text-align: center;
  display: block;

  .icon-yidongheng {
    position: relative;
    top: -12px;
    font-size: 24px;
  }


}
.condition-wrap {
  height: 100%;
}
.container-app {
  height: calc(100% - 115px);
  display: flex;
  justify-content: space-between;
  .left {
    width: calc(100% - 340px);
    margin: 10px;
    display: flex;
    justify-content: center;
    .container-phone {
      width: 400px;
      background-color: #fafafa;
      overflow-y: auto;
      .card-container {
        margin: 10px 12px;
        padding: 10px;
        background: #fff;
        border: 0.5px solid #e7e9ec;
        border-radius: 8px;
        :deep(.top-head-con) {
          padding: 0 !important;
          .index-header {
            gap: 0;
          }
        }
        :deep(.card-item) {
          border: 0.5px solid #e7e9ec;
          border-radius: 8px;
        }
      }
    }
  }
  .container-sort {
    width: 340px;
    background-color: #ffffff;
  }
}
</style>
