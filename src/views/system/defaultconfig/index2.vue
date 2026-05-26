<template>
  <div :class="edit?'config-con-edit':''">
    <div class="default-header" v-if="!isIndex && !isIndexView">
      <div class="default-title" v-if="!isView">
        名称：
        <el-input v-model="pageTitle" style="width: 340px" placeholder="请输入页面名称" :disabled="pageId === '1'"
                  maxlength="20" show-word-limit/>
      </div>
      <div class="default-right" v-if="!isView">
        <el-tooltip effect="dark" content="复制已有首页" placement="bottom">
          <i class="iconfont icon-fuzhiyiyou" @click="openCopyDialog"></i>
        </el-tooltip>
        <!-- <el-tooltip effect="dark" content="设置可见范围" placement="bottom">
          <i class="iconfont icon-shezhikejian1" @click="handleOpenChooseUser"></i>
        </el-tooltip> -->
        <el-tooltip effect="dark" content="预览" placement="bottom">
          <i class="iconfont icon-yulan" @click="toPcView"></i>
        </el-tooltip>
        <el-tooltip effect="dark" content="保存" placement="bottom">
          <i class="iconfont icon-baocun" @click="saveConfig"></i>
        </el-tooltip>
        <el-tooltip effect="dark" content="发布" placement="bottom" v-if="homeType === '0'">
          <i class="iconfont icon-fabu" @click="publishConfig"></i>
        </el-tooltip>
        <el-tooltip effect="dark" content="退出" placement="bottom">
          <i class="iconfont icon-tuichu" @click="toManager"></i>
        </el-tooltip>
      </div>
      <div v-if="isView">
        <el-button type="primary" @click="router.push({ path: route.query.from, query: { type: 'back' } })">返回
        </el-button>
      </div>
    </div>
    <div class="default-back-config no-select default-inner-index" v-loading="loading"
         :class="{'default-inner-edit':edit,'indexPreiew':indexPreiew}">
      <div @click="drawer=true" class="show-set-com" v-if="updateAuthCpu">
        <span></span>
      </div>
      <el-drawer v-model="drawer" title="配置" direction="rtl" class="my-custom-drawer">
        <span v-if="(!isView && isIndex) || isIndex" @click="openCopyDialog" class="copy-home-page">复制已有首页</span>
        <el-card shadow="hover" v-for="(item,index) in protalTmp" @click="cloneRule(item)">
          <div class="custom-com-list">
            <i :className="`iconfont ${comTypeIcon(index)}`" />
            <div>{{ item.dictLabel }}<p>{{comDesc(index)}}</p></div>
          </div>
        </el-card>
      </el-drawer>
      <div :class="['default-back-inner-content',{'needTop':needTop}]" :style="{width:edit?'':appWarpWidth+'px'}">
        <div class="main-container">
          <div class="main-container-content" ref="wrapper" :class="edit?'contentEdit contentIndex':'contentIndex'">
            <grid-layout :ref="setRef" v-model:layout="indexData" :col-num="12" :row-height="10" :is-draggable="true"
                         :is-resizable="false" :vertical-compact="true" :use-css-transforms="true"
                         :prevent-collision="false"
                         :margin="[20, 20]" class="grid-layout">
              <grid-item v-for="item in indexData" :x="item.x" :y="item.y" :w="item.w" :h="item.h" :i="item.i"
                         :key="item.i" :isDraggable="!isView||isIndex"
                         :static="item.static || item.element.dictValue === 'statement' || !updateAuthCpu"
                         @move="hideAllSetting"
                         @moved="moveStatementToEnd" :class="item.element.dictValue">
                <div class="banner" v-if="item.element.dictValue == 'banner'">
                  <div class="rectangle"
                       :style="{'margin':!isHomePage?'0 0':appInnerWidth>1440?`0 -${(appInnerWidth-1440)/2+30}px`:`0 -260px`}">
                    <template v-if="updateAuthCpu">
                      <el-tooltip v-if="isSystemHomePageEdit" effect="dark" placement="bottom" content="设置">
                        <div class="tag-config setting pos48px" @click.prevent="ConfigDailogShowOpr('banner')">
                          <img :src="setIcon"/>
                        </div>
                      </el-tooltip>

                        <div class="tag-config rabbish">
                          <el-popover
                            placement="bottom"
                            :width="100"
                            trigger="click"
                            popper-class="del-com"
                          >
                            <template #reference>
                              <img src="../../../assets/images/firstPage/dot.svg" />
                            </template>
                            <template #default>
                              <el-button class="m-2"  @click.prevent="deleteComponent('banner')">删除</el-button>
                            </template>
                          </el-popover>
                        </div>
<!--                        <div class="tag-config rabbish">-->
<!--                          <img :src="delIcon" @click.prevent="deleteComponent('banner')"/>22-->
<!--                        </div>-->

                    </template>
                    <swiper-banner v-show="(bannerSourceData.attachFiles || []).length > 0"
                                   :sourceData="bannerSourceData"
                                   @initBanner="initBanner"></swiper-banner>
                    <div class="element" v-if="(bannerSourceData.attachFiles || []).length == 0">轮播占位</div>
                  </div>
                </div>
                <div v-if="item.element.dictValue == 'card'" class="business-card">
                  <div class="cardwrap">
                    <grid-layout ref="gridCardLayout" v-model:layout="item.module.data" :col-num="12" :row-height="10"
                                 :is-draggable="true" :is-mirrored="false" :margin="[20, 0]"
                                 :isResizable="updateAuthCpu"
                                 :vertical-compact="false" class="grid-card-layout">

                      <grid-item v-for="(el, index) in item.module.data" :x="el.x" :y="el.y" :w="el.w" :h="el.h"
                                 :i="el.i" :isResizable="el.dataType !== 'cardHeader' && updateAuthCpu" :static="el.static || !updateAuthCpu"
                                 :key="el.i" @move="resetCardH" :isDraggable="!isView||isIndex"
                                 @moved="movedCard" @resized="resizedEvent"
                                 @resize="resizeEvent" class="no-select">
                        <div class="card">
                          <div v-if="el.dataType !== 'cardHeader' && updateAuthCpu">
                            <el-tooltip effect="dark" placement="bottom"
                                        v-if="!!el.condDesc && el.condDesc.length > 0 && isView">
                              <template #content>
                                <div v-for="i in el.condDesc">{{ i }}</div>
                              </template>
                              <div class="tag-config" @click.prevent="ConfigDailogShowOpr('card', el, index);">
                                <img :src="u959"/>
                              </div>
                            </el-tooltip>
                            <el-tooltip effect="dark" placement="bottom"
                                        v-if="(!el.condDesc || el.condDesc.length === 0) && isView"
                                        content="请在首页配置中设置该指标卡的查询条件">
<!--                              <div class="tag-config">-->
<!--                                <img :src="u959"/>-->
<!--                              </div>-->
                            </el-tooltip>
                            <template v-if="!isView|| isIndex">
                                <div class="tag-config rabbish">
                                  <el-popover
                                    placement="bottom"
                                    :width="100"
                                    trigger="click"
                                    popper-class="del-com"
                                  >
                                    <template #reference>
                                      <img src="../../../assets/images/firstPage/dot.svg" />
                                    </template>
                                    <template #default>
                                      <el-button class="m-2"  @click.prevent="deleteCard(index)">删除</el-button>
                                    </template>
                                  </el-popover>
                                </div>
                            </template>
                          </div>
                          <indexCard :indexId="el.indexId" :showType="el.showType" :title="el.name" v-if="!el.dataType || el.dataType==='indexData'"
                                :cycle_type="el.cycle_type" :cardHeaderParams="item.module.data[0]"
                                :business_platform="el.business_platform" :compareQueryValue="el.compareQueryValue"
                                :theme="el.theme" :indexSubDesc="el.indexSubDesc" :cardInfo="el" pageType="index"
                                @changePeriodDesc="changePeriodDesc"/>
                          <component v-else :is="el.displayComp" :cardInfo="el" @change="onCardCompChange"/>

                        </div>
                      </grid-item>
                    </grid-layout>
                  </div>
                </div>
                <template
                  v-if="item.element.dictValue == 'myCommon' || item.element.dictValue == 'myToDo' || item.element.dictValue == 'news' || item.element.dictValue == 'statement' || item.element.dictValue == 'dataBus'">
                  <component class="comp-pos" :key="item.i" :is="item.element.displayComp"
                             :name="item.element.dictLabel"
                             :code="item.element.dictCode" :tempIdx="item.element.id" :sourceData="item.module.data"
                             @change="onCompChange" @initData="onCompInitData">
                    <template #tempateOprBtns v-if="(!isView|| isIndex) && updateAuthCpu">
                      <div
                        v-if="item.element.dictValue == 'dataBus' && isSystemHomePageEdit"
                        class="tag-config setting pos48px" @click.prevent="ConfigDailogShowOpr('comps')">
                        <el-tooltip effect="dark" placement="bottom" content="设置">
                          <img :src="setIcon"/>
                        </el-tooltip>
                      </div>
                      <div class="tag-config rabbish">
                        <el-popover
                          placement="bottom"
                          :width="100"
                          trigger="click"
                          popper-class="del-com"
                        >
                          <template #reference>
                            <img src="../../../assets/images/firstPage/dot.svg" />
                          </template>
                          <template #default>
                            <el-button class="m-2"  @click.prevent="deleteComponent(item.element.dictValue)">删除</el-button>
                          </template>
                        </el-popover>
                      </div>
                    </template>
                  </component>
                </template>
              </grid-item>
            </grid-layout>
          </div>
        </div>
      </div>
      <div class="default-back-setting-box" v-if="!isView">
        <!-- 轮播图设置 -->
        <swipper-setting ref="swiperSet" :initForm="bannerSourceData" v-if="swipperSettingVisible"
                         @chang-setting="changSwiperSetting"/>
<!--        <card-setting :dataConditionList="dataConditionList" @changSetting="changSetting" v-if="cardSettingVisible"/>-->
        <operate-setting ref="operateSetRef" :initTagsInfo="operateSourceData?.tagsInfo"
                         :changeActiveName="changeActiveName" @update="updateOperate" v-if="compSettingVisble"/>
      </div>
      <!--发布（立即 定时）-->
      <el-dialog title="发布" v-model="publishType.visible" width="500px" class="publish-dialog"
                 @close="publishCloseCallBack">
        <div class="publish-box">
          <el-radio-group v-model="publishType.optType" @change="changePublishOpr">
            <el-radio value="1" key="1">立即发布</el-radio>
            <el-radio value="2" key="2">定时发布</el-radio>
          </el-radio-group>
          <p v-if="publishType.optType == '2'">
            <el-date-picker v-model="publishType.date" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD"
                            :editable="false" placeholder="请选择日期" :disabled-date="disableDate"
                            style="width: 160px;"
                            @change="changeDate"></el-date-picker>
            <el-select v-model="publishType.time" placeholder="请选择时间" style="width: 140px;margin-left: 10px;"
                       :disabled="!publishType.date">
              <el-option v-for="item in timeOptions" :key="item.value" :label="item.label" :value="item.value"
                         :disabled="item.disabled"/>
            </el-select>
          </p>
          <p><span style="color:red;font-size:12px;font-weight:bold">*</span>确定后，系统将对当前配置信息进行保存后再发布，是否确定执行?
          </p>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="publishType.visible = false">取消</el-button>
            <el-button @click="submitPublish" type="primary">确定</el-button>
          </div>
        </template>
      </el-dialog>
      <el-dialog title="指标选择" v-model="chooseIndexVisible" :key="cardDialogKey" width="980px" class="publish-dialog"
                 append-to-body
                 :footer="null" @close="indexDialogCancel">
        <dataIndex @chooseCard="(item) => chooseCardItem(item)"/>
      </el-dialog>
      <!--复制首页-->
      <el-dialog title="选择要复制的首页" v-model="copyVisible" width="500px" class="publish-dialog" append-to-body
                 @close="copyDialogCancel">
        <p class="copy-tips"><img src="@/assets/images/firstPage/caliberIcon.svg"/>复制后已编辑内容将被覆盖，请谨慎操作
        </p>
        <el-form ref="copyFormRef" label-width="auto" :model="copyData" :rules="rules">
          <el-form-item label="页面选择：" prop="pageId" style="margin-right: 0;">
            <el-select v-model="copyData.pageId" placeholder="请选择" style="width: 100%;">
              <el-option v-for="item in pageList" :key="item.id" :label="item.homeName" :value="item.id"
                         :disabled="item.id == 1"/>
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="copyDialogCancel">取 消</el-button>
            <el-button type="primary" @click="copyDialogConfirm">确 定</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import {markRaw, reactive} from "vue";
import _ from 'lodash';
import draggable from 'vuedraggable';
import SwiperBanner from './templates/swiperBanner.vue';
import SwipperSetting from './components/SwipperSetting.vue';
import OperateSetting from './components/OperateSetting.vue';
import setIcon from '@/assets/images/thumbnail/normal_u549.svg';
import u959 from '@/assets/images/firstPage/caliberIcon.svg';
import delIcon from '@/assets/images/thumbnail/normal_u602.svg';
import {v4 as uuidv4} from 'uuid';
import {
  typeByCdn,
} from '@/api/system/defaultConfig/index';
import {ComponentInternalInstance} from 'vue';
import {TEMPLATE_COFIG, getIcon, getPageTemplates} from './config';
import {ElForm, ElMessageBox} from 'element-plus';
import dataIndex from '@/components/dataIndex/chooseIndexModal/dataIndex.vue';
import indexCard from '@/components/dataIndex/components/indexCard.vue';
import CardSetting from "@/views/system/defaultconfig/components/CardSetting.vue";
import {
  getCopyHomePageList,
  getHomePageInfo,
  saveHomePage,
  onlineOrOffHomePage,
  getInitOnLine,
  getEditHomePageInfo
} from "@/api/system/home";

const {proxy} = getCurrentInstance() as ComponentInternalInstance;
const loading = ref(false);
const router = useRouter();
const route = useRoute();
const drawer = ref(false)
const props = defineProps({
  /**
   * 预览 用于隐藏菜单的开关
   */
  isView: {
    type: Boolean,
    default: false
  },
  isIndex: {
    type: Boolean,
    default: false
  },
  isIndexView: {
    type: Boolean,
    default: false
  },
  storeData: {
    type: Object,
    default: () => ({})
  }
})

const isIndex = ref(props.isIndex && !route.query.id);
const updateAuthCpu = computed(() => {
  if (edit.value) {
    return true;
  }
  if (isIndex.value) {
    return storeDataCpu.value.updateAuth == '1';
  }
  return false;
})

interface itemType {
  dictCode: string | number;
  dictSort: string | number;
  dictLabel: string;
  dictValue: string;
  dictType: string;
  cssClass: string;
  listClass: string;
  isDefault: string;
  status: string;
  remark: string;
  createTime: string;
  active: boolean;
  icon: any;
  displayComp: any;
}

let pageId: any = route.params.id;
let homeType: any = route.params.type || '1';
const isSystemHomePageEdit = useRoute().params.id === '1';
const protalTmp: itemType[] = reactive<itemType[]>([]);
const pageTitle = ref<any>('');
const copyVisible = ref<any>(false);
const copyData = ref<any>({});
const pageList = ref<any>([]);
const copyFormRef = ref(ElForm);
const rules = {
  pageId: [
    {required: true, message: "请选择要复制的页面！"}
  ],
};
let dataConditionList = ref([]);
const swiperSet = ref();
const swipperSettingVisible = ref(false);
const cardSettingVisible = ref(false);
const tagsSettingVisible = ref(false);
const compSettingVisble = ref(false);

const chooseIndexVisible = ref(false);
const cardDialogKey = ref(new Date().getTime());

const changeActiveName = ref();

let lastSavedData = {homeName: '', content: []};

const needTop = computed(() => {
  //是否有banner
  let findBanner = indexData.value.findIndex(item => item.element.dictValue === 'banner');
  return findBanner === -1;
})

const publishType = ref<any>({
  visible: false,
  optType: '1', //立即发布
  date: '',
  time: '',
  id: ''
});
let layoutRef;

function setRef(e: any) {
  layoutRef = e;
}


const comTypeIcon=(index:any)=>{
  switch (index) {
    case 0: // 第一季度
      return 'icon-com-banner';
      break;
    case 1: // 第一季度
      return 'icon-com-news';
      break;
    case 2: // 第一季度
      return 'icon-com-popular';
      break;
    case 3: // 第一季度
      return 'icon-com-representative';
      break;
    case 4: // 第一季度
      return 'icon-com-index';
      break;
  }
}

const comDesc=(index:any)=>{
  switch (index) {
    case 0: // 第一季度
      return '点击后添加至左侧画布';
      break;
    case 1: // 第一季度
      return '点击后添加至左侧画布';
      break;
    case 2: // 第一季度
      return '点击后添加至左侧画布';
      break;
    case 3: // 第一季度
      return '点击后添加至左侧画布';
      break;
    case 4: // 第一季度
      return '点击后选择指标（可多选）';
      break;
  }
}


const indexData = ref<any>([]);
const timeOptions = ref([
  {
    value: 0,
    label: '00:00:00'
  },
  {
    value: 1,
    label: '01:00:00'
  },
  {
    value: 2,
    label: '02:00:00'
  },
  {
    value: 3,
    label: '03:00:00'
  },
  {
    value: 4,
    label: '04:00:00'
  },
  {
    value: 5,
    label: '05:00:00'
  },
  {
    value: 6,
    label: '06:00:00'
  },
  {
    value: 7,
    label: '07:00:00'
  },
  {
    value: 8,
    label: '08:00:00'
  },
  {
    value: 9,
    label: '09:00:00'
  },
  {
    value: 10,
    label: '10:00:00'
  },
  {
    value: 11,
    label: '11:00:00'
  },
  {
    value: 12,
    label: '12:00:00'
  },
  {
    value: 13,
    label: '13:00:00'
  },
  {
    value: 14,
    label: '14:00:00'
  },
  {
    value: 15,
    label: '15:00:00'
  },
  {
    value: 16,
    label: '16:00:00'
  },
  {
    value: 17,
    label: '17:00:00'
  },
  {
    value: 18,
    label: '18:00:00'
  },
  {
    value: 19,
    label: '19:00:00'
  },
  {
    value: 20,
    label: '20:00:00'
  },
  {
    value: 21,
    label: '21:00:00'
  },
  {
    value: 22,
    label: '22:00:00'
  },
  {
    value: 23,
    label: '23:00:00'
  },
]);

const currentHour = (() => {
  return new Date().getHours();
});
const currentDate = (() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
})

const changeDate = (val: any) => {
  console.log(val, 'val=====')
  if (val == currentDate()) {
    timeOptions.value.forEach((item: any) => {
      if (item.value < currentHour() + 1) {
        item.disabled = true;
      } else {
        item.disabled = false;
      }
    })
  } else {
    timeOptions.value.forEach((item: any) => {
      item.disabled = false;
    })
  }
}

const updateOperate = (updateInfo: any) => {
  let obj = indexData.value.find((item: any) => item.element.dictValue == updateInfo.dictValue);
  obj.module.data = updateInfo;
};

const publishConfig = async () => {
  publishType.value.id = pageId ? pageId : '';
  await getInitOnLine(pageId).then((res: any) => {
    if (res.code === 200) {
      if (res.data.onlineTime) {
        publishType.value.optType = '2';
        publishType.value.date = res.data.onlineTime?.split(' ')[0];
        publishType.value.time = timeOptions.value.find((el: any) => el.label == res.data.onlineTime?.split(' ')[1])?.value || '';
      } else {
        publishType.value.optType = '1';
        publishType.value.date = '';
        publishType.value.time = '';
      }
    }
  })
  publishType.value.visible = true;
};

//关闭发布弹窗
const publishCloseCallBack = () => {
  publishType.value.visible = false;
  publishType.value = {
    visible: false,
    optType: '1', //立即发布
    date: '',
    time: '',
    id: ''
  };
};

const openCopyDialog = () => {
  copyVisible.value = true;
  getCopyHomePageList({homeType, currHomeId: pageId}).then((res: any) => {
    if (res.code === 200) {
      pageList.value = res.rows;
    }
  })
};

const copyContent = () => {
  copyVisible.value = false;
  indexData.value = JSON.parse(pageList.value.find((i: any) => i.id === copyData.value.pageId).content);
  indexData.value.forEach((item: any) => {
    item.element.displayComp = shallowRef(TEMPLATE_COFIG[item.element.dictCode].displayComp);
  });
};

const onCompChange = (data: any) => {
  if (data.dictValue === 'dataBus') {
    changeActiveName.value = data.activeName;
  }
};
const onCompInitData = (data: any) => {
  if (data.dictValue === 'dataBus') {
    operateSourceData.value = data.data;
  }
};
//切换发布方式
const changePublishOpr = (val: any) => {
  publishType.value.optType = val;
  if (publishType.value.optType == '1') {
    publishType.value.date = '';
    publishType.value.time = '';
  }
};

/* 限制天 */
const disableDate = (time: any) => {
  return time.getTime() < Date.now() - 8.64e7;
}

const copyDialogCancel = () => {
  copyFormRef.value.resetFields();
  copyVisible.value = false;
};

const copyDialogConfirm = async () => {
  copyFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true;
      copyContent()
      proxy?.$modal.msgSuccess("复制成功");
      loading.value = false;
      copyDialogCancel();
    }
  });
};

//发布提交
const submitPublish = async () => {
  if (publishType.value.optType == '2' && (publishType.value.date == '' || publishType.value.time == '')) {
    proxy?.$modal.msgError('请选择定时上架时间！');
    return;
  }
  let time = timeOptions.value.find((el: any) => el.value == publishType.value.time)?.label || '';
  let onlineTime = publishType.value.date.concat(' ' + time);
  if (publishType.value.optType == '1') {
    onlineTime = ''
  }
  await onlineOrOffHomePage({
    id: pageId ? pageId : '',
    homeStatus: '12',
    onlineTime: onlineTime
  });
  proxy?.$modal.msgSuccess('上架成功');
  publishCloseCallBack();
};

//获取模版分类 （初始化）
const getTypeByCdnApi = async () => {
  const {data} = await typeByCdn('portal_tmp_type');
  let res = await getHomePageInfo({id: 1});
  let defaultData = [];
  if (res.code === 200 && !!res.data.content) {
    defaultData = JSON.parse(res.data.content);
  }
  const mustInDefault = ['banner'];
  data.filter((item: any) => getPageTemplates(homeType, pageId).includes(item.dictValue)).forEach((item: any) => {
    protalTmp.push({
      ...item,
      active: false,
      icon: getIcon(item.dictCode),
      displayComp: TEMPLATE_COFIG[item.dictCode]?.displayComp,
      //banner要在默认首页里配置了才能拖动
      isDraggable: !mustInDefault.includes(item.dictValue) || defaultData.findIndex((i: any) => mustInDefault.includes(item.dictValue) && i.element.dictCode === item.dictCode) > -1
    });
  });
};

// 动态添加组件
const cloneRule = (element: any) => {
  drawer.value = false;
  let newElement = _.cloneDeep(element);
  newElement.displayComp = shallowRef(newElement.displayComp)
  console.log('选择组件', newElement);
  // 判断数组中是否存在该元素
  if (indexData.value.some((item: any) => item.element.dictValue === newElement.dictValue) && newElement.dictValue !== 'card') {
    ElMessageBox.alert('该组件已存在，请勿重复添加！', '提示', {
      confirmButtonText: '确定',
      type: 'warning'
    });
    return;
  }
  hideAllSetting();
  //组件默认高度
  const _h = {dataBus: 22, banner: 4.9, statement: 20, myCommon: 15, myToDo: 15, news: 15, card: 6};
  const _w = {dataBus: 12, banner: 12, statement: 12, myCommon: 6, myToDo: 6, news: 6, card: 12};
  // 组件默认y轴 顺序向下放 banner特殊 放到第一的位置
  let _y;
  if (newElement.dictValue !== 'banner' && indexData.value.length > 0) {
    let sort = indexData.value.sort((a: any, b: any) => a.y - b.y);
    _y = sort[sort.length - 1].y + sort[sort.length - 1].h;
  } else {
    _y = 0;
  }
  if (newElement.dictValue == 'card') {
    cardDialogKey.value = new Date().getTime();
    chooseIndexVisible.value = true;
    if (!indexData.value.some((item: any) => item.element.dictValue === newElement.dictValue)) {
      let item = {
        x: 0,
        y: _y,
        w: _w.card,
        h: _h.card,
        // i: gridIndex.value,
        i: new Date().getTime(),
        element: newElement,
        module: {
          data: [{
            static: true,
            x: 0,
            y: 0,
            w: 12,
            h: 5,
            dataType: 'cardHeader',
            displayComp: markRaw(TEMPLATE_COFIG['cardHeader'].displayComp),
            i: new Date().getTime(),
            id: uuidv4(),
          }]
        }
      };
      indexData.value.push(item);
      moveStatementToEnd(item.i, item.x, item.y);
    }
  } else {
    let data = [];
    if (newElement.dictValue == 'banner') {
      data = {};
    }
    const item = {
      x: 0,
      y: _y,
      w: _w[newElement.dictValue] || 12,
      h: _h[newElement.dictValue] || 5,
      i: new Date().getTime(),
      element: newElement,
      static: newElement.dictValue === 'banner',
      module: {
        data
      }
    };
    if (newElement.dictValue == 'banner') {
      indexData.value.unshift(item);
      scrollToBottom('top');
      realTimeSave()
    } else {
      indexData.value.push(item);
      moveStatementToEnd(item.i, item.x, item.y);
      scrollToBottom('bottom');
    }
  }
};

const indexDialogCancel = () => {
  let obj = indexData.value.find((item: any) => item.element.dictValue === 'card');
  if (obj.module.data.length == 1) {
    indexData.value.forEach((item: any, idx: number) => {
      if (item.element.dictValue === 'card') {
        indexData.value.splice(idx, 1);
      }
    })
    hideAllSetting();
  }
  chooseIndexVisible.value = false;
};

const echartsComp = {
  '0': 'barCard',
  '1': 'lineCard',
}

const chooseCardItem = (cardInfo: any) => {
  console.log('传递过来了卡片类型了吗--', cardInfo)
  let obj = indexData.value.find((item: any) => item.element.dictValue === 'card');
  let _y = 0;//自动向下一行放置
  let sort = obj.module.data.sort((a: any, b: any) => a.y - b.y);
  if (sort.length > 0) {
    _y = sort[sort.length - 1].y + sort[sort.length - 1].h;
  }
  let item = _.cloneDeep(cardInfo);
  if (!cardInfo.indexType || cardInfo.indexType === '2') {
    const conf = {
      '0': {h: 16, w: 3},
      '1': {h: 16, w: 3},
      '2': {h: 16, w: 3},
      '3': {h: 16, w: 3},
      '4': {h: 16, w: 4},
    };// 卡片类型对应高度和高度
    //获取obj.module.data中y的最大值
    let new_item = {
      ...item,
      x: 0,
      y: _y, // puts it at the bottom
      w: conf[item.indexCardType]['w'] || 3,
      h: conf[item.indexCardType]['h'] || 6,
      // i: obj.module.data.length + 1,
      i: new Date().getTime(),
      id: uuidv4(),
      width: item.indexCardType == '4' ? 450 : 360,
      height: 150,
      showType: item.indexCardType,
      dataType: 'indexData',
      name: item.indexCardName,
      theme: 'blue',
      indexId: item.id,
      cycleChooseType: '年度',
      cycle_type: '',
      business_platform: '',
      compareQueryValue: '',
      compareQueryLabel: '',
      indexSubDesc: item.dataItemList.length>0 && !!item.dataItemList[0].indexSubDesc ? item.dataItemList[0].indexSubDesc : ''
    };

    console.log(new_item, 'new_item');
    obj.module.data.push(new_item);
    chooseIndexVisible.value = false;
    ConfigDailogShowOpr(obj.element.dictValue, new_item, obj.module.data.length - 1);
    if (obj.module.data.length > 1) {
      resetCardH();
    }
  } else {
    //获取obj.module.data中y的最大值
    let new_item = {
      ...item,
      x: 0,
      y: _y, // puts it at the bottom
      w: 12,
      h: 42,
      indexId: item.id,
      dataType: echartsComp[item.indexType],
      displayComp: markRaw(TEMPLATE_COFIG[echartsComp[item.indexType]].displayComp),
      // i: obj.module.data.length + 1,
      i: new Date().getTime(),
      id: uuidv4(),
    };

    console.log('echarts_item', new_item);
    obj.module.data.push(new_item);
    chooseIndexVisible.value = false;
    if (obj.module.data.length > 1) {
      resetCardH();
    }
  }
  scrollToCard();
  realTimeSave();
};
const initBanner = (data: any) => {
  bannerSourceData.value = data;
}
let bannerSourceData = computed({
  get: () => {
    return indexData.value.find((i: any) => i.element.dictValue === 'banner')?.module.data;
  },
  set: (newValue) => {
    indexData.value.find((i: any) => i.element.dictValue === 'banner').module.data = newValue;
  }
})
const operateSourceData = computed({
  get: () => {
    return indexData.value.find((i: any) => i.element.dictValue === 'dataBus')?.module.data;
  },
  set: (newValue) => {
    indexData.value.find((i: any) => i.element.dictValue === 'dataBus').module.data = newValue;
  }
})
const movedCard = ()=>{
  realTimeSave();
}
// 拖动事件
const resetCardH = (i?: any, newX?: any, newY?: any) => {
  setTimeout(() => {
    let find = indexData.value.find((i: any) => i.element.dictValue === 'card');
    if (!find) {
      return
    }
    let clientHeight = document.querySelector('.cardwrap')?.clientHeight || 0;
    let number = Number(((clientHeight + 20) / 30).toFixed(4));
    find.h = number > 5 ? number : 6;
  }, 300);
};
//缩放完成
const resizedEvent = (i: any, newX: any, newY: any) => {
  realTimeSave();
}
//缩放
const resizeEvent = (i: any, newX: any, newY: any) => {
  resetCardH();
}
//从新计算其他容器高度 暂时废弃
const reCalculateHeight = (index: number) => {
  nextTick(() => {
    let findIndex = indexData.value.findIndex((i: any) => i.element.dictValue === 'card');
    if (findIndex === undefined) {
      return;
    }
    let find = indexData.value.filter((i: any) => {
      return i.y > indexData.value[findIndex].y
    });
    let newH = indexData.value[findIndex].y + indexData.value[findIndex].h;
    for (let i = 0; i < find.length; i++) {
      let valueElement = find[i];
      valueElement.y = newH;
      newH = valueElement.y + valueElement.h;
    }
  })
}

/**
 * 将报表制作的组件移动到最底部
 * @param i
 * @param newX
 * @param newY
 */
const moveStatementToEnd = (i: any, newX: any, newY: any) => {
  realTimeSave();
  let index = indexData.value.findIndex((i: any) => i.element.dictValue === 'statement');
  if (index > -1 && indexData.value[index].y < newY) {
    setTimeout(() => {
      let cloneDeep = _.cloneDeep(indexData.value[index]);
      cloneDeep.element.displayComp = shallowRef(TEMPLATE_COFIG[cloneDeep.element.dictCode].displayComp);
      cloneDeep.y = newY + cloneDeep.h;
      cloneDeep.i = new Date().getTime();
      indexData.value.push(cloneDeep);
    }, 50);
    setTimeout(() => {
      indexData.value.splice(index, 1);
    }, 100);
  }
}

/**
 * desc:配置项操作
 * params(
 * sign     : banner(轮播图设置) tags(容器设置) comps(组件设置)
 * signIdx  : 标签索引
 * dictCode : 模版ID
 * tempIdx  : 模版索引
 * )
 * ***/
let cardIndex: any = ref(null);
const ConfigDailogShowOpr = (sign: string, el?: any, index?: number) => {
  console.log('点击设置按钮了=========', sign);
  switch (sign) {
    case 'banner':
      hideAllSetting();
      swipperSettingVisible.value = !swipperSettingVisible.value;
      break;
    case 'tags':
      hideAllSetting();
      tagsSettingVisible.value = !tagsSettingVisible.value;
      break;
    case 'card':
      hideAllSetting();
      dataConditionList.value = el.dataConditionList;
      cardIndex.value = index;
      cardSettingVisible.value = true;
      break;
    case 'comps':
      console.log('comps---->' + compSettingVisble.value);
      hideAllSetting();
      compSettingVisble.value = true;
      break;
  }
};

const hideAllSetting = () => {
  swipperSettingVisible.value = false;
  cardSettingVisible.value = false;
  tagsSettingVisible.value = false;
  compSettingVisble.value = false;
};

/**
 * desc:删除组件操作
 * params(
 * sign     : tags(标签) comps(组件)
 * signIdx  : 标签索引
 * dictCode : 模版ID
 * tempIdx  : 模版索引
 * signName : 标签名
 * )
 * ***/
const deleteComponent = async (sign: string) => {
  switch (sign) {
    case 'banner':
      await ElMessageBox.confirm('删除后相关配置将被清空，请谨慎操作', '确认要删除此组件？', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log('删除组件', indexData.value);
        indexData.value.forEach((item: any, idx: number) => {
          if (item.element.dictValue === sign) {
            indexData.value.splice(idx, 1);
          }
        })
        hideAllSetting();
        realTimeSave();
      });
      break;
    default:
      await ElMessageBox.confirm('删除后相关配置将被清空，请谨慎操作', '确认要删除此组件？', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log('删除组件', indexData.value);
        indexData.value.forEach((item: any, idx: number) => {
          if (item.element.dictValue === sign) {
            indexData.value.splice(idx, 1);
          }
        })
        hideAllSetting();
        realTimeSave();
      });
      break;
  }
};

const deleteCard = (index: number) => {
  ElMessageBox.confirm('删除后相关配置将被清空，请谨慎操作', '确认要删除此卡片？', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    cardSettingVisible.value = false;
    indexData.value.forEach((item: any, idx: number) => {
      if (item.element.dictValue === 'card') {
        item.module.data.splice(index, 1);
        if (item.module.data.length <= 1) {
          indexData.value.splice(idx, 1);
        }
        resetCardH();
        realTimeSave();
      }
    })
  });
};

const changSwiperSetting = (val: any) => {
  console.log('轮播图设置', val);
  indexData.value.forEach((item: any) => {
    if (item.element.dictValue === 'banner') {
      item.module.data = val;
    }
  });
};

const changSetting = (dataConditionList: any) => {
  console.log('接收查询条件', dataConditionList);
  let val = _.cloneDeep(dataConditionList);
  indexData.value.forEach((item: any) => {
    if (item.element.dictValue === 'card') {
      item.module.data[cardIndex.value].condDesc = [];
      val.forEach((cond: any) => {
        item.module.data[cardIndex.value].dataConditionList = val;
        if (!!cond.conditionValue) {
          if (cond.conditionType === '0') {
            item.module.data[cardIndex.value].cycle_type = cond.conditionValue;
          } else if (cond.conditionType === '1') {
            item.module.data[cardIndex.value].business_platform = cond.conditionValue;
          } else {
            item.module.data[cardIndex.value].compareQueryValue = cond.conditionValue;

          }
          let find = cond.conditionDictList?.find((i: any) => i.value === cond.conditionValue);
          if (find && cond.conditionType !== '0') {//预览时的条件不显示周期类型
            if (cond.conditionType !== '2') {
              item.module.data[cardIndex.value].condDesc.push(`${cond.conditionName}：${find.label}`);
            }
          }
        }
      })
    }
  });
  console.log('组合查询条件', indexData.value);
};

const changePeriodDesc = ({periodDesc, cardi}: any) => {
  indexData.value.forEach((item: any) => {
    if (item.element.dictValue === 'card') {
      const condDesc = item.module.data.find(i => i.i === cardi).condDesc || [];
      let findIndex = condDesc.findIndex((item: any, index: number) => {
        if (item.includes('周期：')) {
          return true;
        }
      });
      if (findIndex !== -1) {
        condDesc.splice(findIndex, 1, periodDesc);
      } else {
        condDesc.unshift(periodDesc);
      }
    }
  });
};
const onCardCompChange = (params: any) => {
  console.log('onCardCompChange======', params);
  nextTick(() => {
    //找到card组件
    let find = indexData.value.find(i => i.element.dictValue === 'card');
    if (find) {
      find.module.data.forEach((data: any) => {
        //指标卡
        if (data.dataType==='indexData') {
          data.cycle_type = params.cycleValue;
        }
      });
      //保存查询条件
      find.module.data[0].cycleType = params.cycleType;
      find.module.data[0].cycleValue = params.cycleValue;
      // realTimeSave();
    }
  })
};
const getSaveData = () => {
  let data = _.cloneDeep(indexData.value);
  data.forEach((item: any) => {
    delete item.element.displayComp;
    if (item.element.dictValue === 'card') {
      item.module.data.forEach((data: any) => {
        delete data.indexImg;
        delete data.displayComp;
      });
    }
  })
  return data;
};

const validateLastData = () => {
  //有修改内容尚未保存，直接退出将丢失编辑内容，是否确认退出？
  let pass = true;
  if (lastSavedData.homeName !== pageTitle.value) {
    pass = false;
  }
  if (lastSavedData.content.length === 0) {
    return true;
  }
  console.log('校验数据是否未保存', lastSavedData)
  for (let i = 0; i < lastSavedData.content.length; i++) {
    let item = lastSavedData.content[i];
    //检验是否被删除和是否修改了内容
    let find = indexData.value.find(i => i.element.dictValue === item.element.dictValue);
    if (!find || find.y !== item.y) {//如果未找到说明有组件被删除了
      console.log('组件被删除或者位置改变');
      pass = false;
    }
    //校验banner
    if (find.element.dictValue === 'banner') {
      const data = find.module.data;
      const lastData = item.module.data;
      if (data.timeInterval !== lastData.timeInterval) {
      }
      if (data.attachFiles.length !== lastData.attachFiles.length) {
        console.log('轮播图数据长度不一致')
        pass = false;
        break;
      }
      for (let j = 0; j < data.attachFiles.length; j++) {
        if (data.attachFiles[j].ossId !== lastData.attachFiles[j].ossId) {
          console.log('轮播图数据ossId不一致')
          pass = false;
          break;
        }
        if (data.attachFiles[j].redirectPath !== lastData.attachFiles[j].redirectPath) {
          console.log('轮播图数据redirectPath不一致')
          pass = false;
          break;
        }
        if (data.attachFiles[j].remark !== lastData.attachFiles[j].remark) {
          console.log('轮播图数据remark不一致')
          pass = false;
          break;
        }
      }
      if (!pass) {
        break;
      }
    }
    //校验数据运营
    if (find.element.dictValue === 'dataBus') {
      const data = find.module.data.tagsInfo;
      const lastData = item.module.data.tagsInfo;
      if (data.length !== lastData.length) {
        console.log('数据运营标签内长度不一致')
        pass = false;
        break;
      }
      for (let j = 0; j < data.length; j++) {
        if (data[j].signName !== lastData[j].signName) {
          console.log('数据运营标签不一致')
          pass = false;
          break;
        }
        let actRptList = data[j].actRptList.map(({actImgUrl, busActiveId}: any) => ({actImgUrl, busActiveId}));
        let lastActRptList = lastData[j].actRptList.map(({actImgUrl, busActiveId}: any) => ({actImgUrl, busActiveId}));
        if (JSON.stringify(actRptList) !== JSON.stringify(lastActRptList)) {
          console.log('数据运营数据不一致')
          pass = false;
          break;
        }
      }
      if (!pass) {
        break;
      }
    }
    //校验卡片
    if (find.element.dictValue === 'card') {
      const data = find.module.data;
      const lastData = item.module.data;
      if (data.length !== lastData.length) {
        console.log('卡片数量不一致')
        pass = false;
        break;
      }
      for (let j = 0; j < data.length; j++) {
        let card = lastData.find(i => i.x === data[j].x && i.y === data[j].y);
        if (!card) {
          console.log('卡片位置不一致')
          pass = false;
          break;
        }
        if (card.indexId !== data[j].indexId) {
          console.log('卡片id不一致')
          pass = false;
          break;
        }
      }
      if (!pass) {
        break;
      }
    }
  }
  return pass;
};

const validateData = (contentData: any, homeName: any) => {
  if (!homeName) {
    ElMessage.error('请输入页面名称');
    return false;
  }
  if (contentData.length === 0) {
    ElMessage.error('未设置任何内容');
    return false;
  }
  let compSetting = contentData.find((item: any) => item.element.dictValue !== 'myCommon'
    && item.element.dictValue !== 'myToDo'
    && item.element.dictValue !== 'news'
    && item.element.dictValue !== 'statement'
    && item.module.data.length === 0);
  if (!!compSetting) {
    ElMessage.error(`${compSetting.element.dictLabel}中未设置任何内容`);
    return false;
  }
  //todo 未完待续
  return true;
};
/**
 * 保存时的id 取后台返回的id
 */
const realTimeSave = async () => {
  if (isIndex.value && storeDataCpu.value.updateAuth=='1') {
    pageTitle.value = '个人工作台';
    homeType = '1';//个人工作台
    pageId = pageId || storeDataCpu.value.pageId;
    console.log('实时保存')
    saveConfig(false);
  }
};
const saveConfig = (showSuccessMsg = true) => {
  let saveData = getSaveData();
  let data = {
    id: pageId,
    homeName: pageTitle.value,
    homeType: homeType || '0',
    content: JSON.stringify(saveData),
    anyDog: storeDataCpu.value.anyDog || null,
  };
  if (!validateData(saveData, data.homeName)) {
    return;
  }
  let loadingInstance = null;
  if (!isIndex.value) {
    loadingInstance = ElLoading.service({text: '正在保存，请稍候', background: 'rgba(0, 0, 0, 0.7)'})
  }
  saveHomePage(data).then((res: any) => {
    if (res.code === 200) {
      showSuccessMsg && ElMessage.success('保存成功');
      // 保存成功按原逻辑不执行跳转
      // let path = homeType === '0' ? '/system/systemIndex' : '/system/personIndex';
      // router.push({path: path});
      lastSavedData = _.cloneDeep({homeName: pageTitle.value, content: saveData});
      pageId = res.data.id;
    } else {
      ElMessage.error(res.msg);
    }
  }).catch((err: any) => {
    console.log(err)
  }).finally(() => {
    !!loadingInstance && loadingInstance.close();
  });
};
const toPcView = () => {
  sessionStorage.setItem('_view', JSON.stringify({
    homeName: pageTitle.value,
    content: getSaveData(),
  }))
  router.push({path: '/system/index2view', query: {from: route.path}})
};
const toManager = () => {
  const pass = validateLastData();
  let path = homeType === '0' ? '/system/systemIndex' : '/system/person-home-manage';
  if (!pass) {
    //确认退出
    proxy?.$modal.confirm(`是否已对修改内容进行保存？请保存后再确认退出。`).then(() => {
      router.push({path: path});
    }).catch(() => {
      ElMessage.info('已取消')
    });
  } else {
    router.push({path: path});
  }
};
const initCardComponent = () => {
  console.log('初始化卡片组件--子组件(卡片容器头,柱状图,折线图)')
  indexData.value.forEach((item: any) => {
    if (item.element.dictValue === 'card') {
      item.module.data.forEach((card: any) => {
        if (card.dataType && card.dataType !== 'indexData') {
          card.displayComp = markRaw(TEMPLATE_COFIG[card.dataType].displayComp);
        }
      });
    }
  });
};
let storeDataCpu = computed(() => props.storeData);
const init = async () => {
  if (props.isView || props.isIndex) {
    pageTitle.value = storeDataCpu.value.homeName ??= '';
    indexData.value = storeDataCpu.value.content;
    indexData.value.forEach((item: any) => {
      item.element.displayComp = shallowRef(TEMPLATE_COFIG[item.element.dictCode].displayComp);
    });
    initCardComponent();
    console.log('预览数据', indexData.value);
  } else if (route.query.type === 'back') {
    let _view = JSON.parse(sessionStorage.getItem('_view') || '[]');
    _view.content.forEach((item: any) => {
      item.element.displayComp = shallowRef(TEMPLATE_COFIG[item.element.dictCode].displayComp);
    })
    indexData.value = _view.content;
    initCardComponent();
    pageTitle.value = _view.homeName;
  } else if (route.name === 'indexEdit') {
    await getEditHomePageInfo({id: pageId}).then((res: any) => {
      if (res.code === 200) {
        indexData.value = !!res.data.content ? JSON.parse(res.data.content) : [];
        indexData.value.forEach((item: any) => {
          item.element.displayComp = shallowRef(TEMPLATE_COFIG[item.element.dictCode].displayComp);
        });
        initCardComponent();
        pageTitle.value = res.data.homeName ?? pageTitle.value;
        lastSavedData = _.cloneDeep({homeName: pageTitle.value, content: indexData.value});
      }
      console.log('编辑-回显数据', indexData.value);
    });
  }
};
const appWarpWidth=ref(/macintosh|mac os x/i.test(navigator.userAgent) ? window.innerWidth : window.innerWidth*window.devicePixelRatio)
const ratio=ref(/macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio);

const appInnerWidth = ref(window.innerWidth)

const edit = ref(false)

const indexPreiew = ref(route.path.indexOf('/system/index2view') !== -1)
const isHomePage = ref(true)

console.log('route.params==', route.query.from?.indexOf('index'))

onMounted(async () => {
  await getTypeByCdnApi(); //模版分类初始化
  await init();
  console.log("router---", route.params.type)
  if (route.params.type === '0' || route.params.type === '1' || route.query.from?.indexOf('index') !== undefined) {
    isHomePage.value = false;
  }


  nextTick(() => {
    window.addEventListener('resize', () => {
      appInnerWidth.value = window.innerWidth;
      appWarpWidth.value=/macintosh|mac os x/i.test(navigator.userAgent) ? window.innerWidth : window.innerWidth*window.devicePixelRatio;
      ratio.value=/macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;
    })
    edit.value = route.path.includes('edit')|| route.path.includes('add');
  })

});
const scrollToBottom = (type = 'bottom') => {
  nextTick(() => {
    setTimeout(() => {
      const appMain = document.querySelector('.app-main');
      if (appMain) {
        appMain.scrollTo({
          top: type === 'bottom' ? appMain.scrollHeight : 0,
          behavior: 'smooth',
        });
      }
    }, 300)
  });

};
const scrollToCard = async () => {
  setTimeout(() => {
    const appMain = document.querySelector('.app-main');
    const height = document.querySelector('.cardwrap').getBoundingClientRect().top + (document.querySelector('.cardwrap')?.scrollHeight);
    if (appMain) {
      appMain.scrollTo({
        top: height,
        behavior: 'smooth',
      });
    }
  }, 400)
}
defineExpose({
  init
});
</script>

<style lang="scss">
//html #app { overflow-y:hidden}
//html .app-main{height: inherit!important;}

html body #app .app-main .config-con-edit {
  margin: 0 !important;
  padding: 0 !important;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.no-select {
  -webkit-user-select: none;
  /* Safari */
  -moz-user-select: none;
  /* Firefox */
  -ms-user-select: none;
  /* Internet Explorer/Edge */
  user-select: none;
  /* Non-prefixed version, currently supported by Chrome, Opera and Edge */
}

.grid-layout {
  //height: auto !important;
  min-height: 90vh !important;
  background: #fff;
  border: none;
}
.grid-card-layout {
  //height: auto !important;
  //min-height: 160px !important;
  border: #0a0a0a 1px;
  margin: 0 -20px;
}
.my-custom-drawer{
  width: 295px!important;
  .el-drawer__body{
    width: 100%;
    overflow:hidden;
    .el-card__body{
      padding: 13px 15px 10px 15px !important;
    }
    .custom-com-list{
      display: flex;
      p{
        margin-bottom: 0;
        font-size: 12px;
        color: rgba(23, 26, 29, 0.4);
      }
    }
    .iconfont{
      margin:4px 8px 0 0;
      font-size: 20px;
      color: #5F6A7D;
    }
    .el-card{
      width: 100%;
      border:0;
      cursor: pointer;
      //border-top:1px solid #EFF2F9;
      border-top:1px solid #EFF2F9;
      background: #fff;
      &:last-child{
        border-bottom:1px solid #EFF2F9;
      }
      &:hover{
        background:#F5F5F5 ;
      }
    }
    .copy-home-page{
      display: flex;
      width:98%;
      padding: 5px 0;
      margin: 0 auto 20px auto;
      border:1px solid #7CADF0;
      border-radius: 5px;
      cursor: pointer;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      color: #171A1D;
      &:hover{
        border: 1px solid #7CADF0;
        color: rgb(46, 124, 232)
      }
      &:before{
        margin-right: 10px;
        content: "";
        display: inline-block;
        width: 16px;
        height: 16px;
        background: url("../../../assets/images/firstPage/copy-homePage.svg") left center no-repeat;
        background-size: 100% 100%;
      }
    }
  }
  .el-drawer__title{
    color: #fff;
    font-size: 14px;
    &:before{
      width: 20px;
      height: 20px;
      display: inline-block;
      content: "";
      position: relative;
      width: 20px;
      top: 5px;

      background: url("../../../assets/images/firstPage/drawerSet.svg") left top no-repeat;
      background-size: 18px 18px;
    }
  }
  .el-drawer__header{
    background: url("../../../assets/images/firstPage/drawer.png") left top no-repeat;
    background-size: 100% 100%;
    .el-drawer__close{
      color: #EEF4FD;
      &:hover{
        color:#fff
      }
    }
  }
}
/* .vue-grid-item {
  display: flex;
  align-items: center;
  justify-content: center;
  border: solid #ccc 1px;
  background-color: #ccc;
} */
.el-popover{
  &.del-com{
    min-width: auto!important;
    border: 0;
    box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.16);
    padding: 10px 0;
    .el-button{
      margin: 0;
      width: 100%;
      border: 0;
      color: #EA6D90;
      padding: 0;
      justify-content: left;
      padding: 10px 10px;
      &:hover{
        background: #FDF1F4;
      }

      border-radius: 0;
    }
  }

}
.main-container-content{
  .card-item{
    .card-title{
      font-size: 15px;
      color: #203A45;
      padding-left: 20px;
    }
    .index-value{
      font-size: 26px;
      font-weight: 550;
    }
    .card-title.card-title-0{
      padding: 18px 0 0 16px;
    }
    .indexLabel3{
      font-size: 13px;
    }
    .card-type-3{
      width: 100%;
      padding-top: 0!important;
    }

    &.card-item-4{
      .index-value{font-size: 26px!important;}
      .compareLabel{font-size: 13px; color:#868686}
      .compareQueryLabel{ margin-top: 3px; }
      .card-type-4{
        width: 98%;
      }
    }
    .card-title.card-title-4{
      padding-bottom: 15px;
    }
    &.card-item-1{
      .subTitle{
        margin-bottom: 0;
      }
      .no-card-data{
        flex-direction: column;
        height: calc(100% - 10px)!important;
      }
      .card-title.card-title-1{
        padding-bottom: 0;
      }
    }
    div:nth-child(2),ul,.card-type-3{
      height: calc(100% - 60px);
    }
    .no-card-data{
      display: flex;
      align-items: center;
      justify-content: center;
      height: calc(100% - 10px)!important;
      margin-top: -20px;

    }
    .card-title-3{
      width: 100%;
    }
    .card-type-3 .card-type-item-3{
      height: 100%;
    display: flex;
    align-items: center;
      justify-content: center;
    }
    ul{
      display: flex;
      align-items: center;
      justify-content: center;
      height: calc(100% - 20px)
    }
    &.card-item-0 ul{
      height: calc(100% - 0px)
    }
    &.card-item-3,&.card-item-2,&.card-item-4{
      .no-card-data{
        height: calc(100% - 50px) !important;
      }
    }
  }
  .card-type-3{
    .indexLabel3{
      margin-bottom: 0;
    }
  }
}
</style>
<style lang="scss" scoped>
.default-header {
  width: 100vw;
  height: 64px;
  display: flex;
  justify-content: space-between;
  align-content: flex-start;
  //margin: 0 -260px;
  padding: 0 20px;
  line-height: 60px;
  background-color: #fff;
  box-sizing: border-box;
  border-bottom: 1px solid #d9d9d9;


  .default-title {
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
    font-weight: 500;
    font-size: 16px;
    color: #171a1d;

    .el-icon {
      vertical-align: middle;
      margin: -2px 0 0 8px;
      color: #1e62ff;
    }
  }

  .default-right {
    display: flex;
    align-items: center;
    gap: 28px;

    .iconfont {
      font-size: 20px;
      cursor: pointer;
    }
  }
}

.opr-btns-cont {
  position: relative;
  z-index: 1000;
}

.default-back-config {
  //width: 100%;
  display: flex;
  justify-content: flex-start;
  align-content: flex-start;
  //margin: 0 -260px;
  overflow-x: hidden !important;
  background-color: rgb(238, 242, 250);
}

.default-back-pos {
  width: 80px;
  margin-right: 20px;
}

.default-back-tooltip {
  // position: fixed;
  // left: 20px;
  margin-top: 35px;
  margin-left: 20px;
}

.operate-layout,
.template-layout {
  margin-bottom: 21px;

  .operate-comps {
    box-shadow: 1px 1px 4px rgba(91, 90, 90, 0.5);
    width: 60px;
    height: auto;
    list-style: none;
    display: flex;
    flex-direction: column;
    padding: 0;
    background-color: #fff;
    border-radius: 15px;
    align-items: center;
    margin: 0;
    padding-top: 28px;

    li,
    .item {
      //width: 20px;
      height: 20px;
      margin-bottom: 42px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;

      &.no-mover {
        color: #ccc;
      }
    }

    img {
      width: 20px;
      height: 20px;
    }

    .comp-name {
      display: inline-block;
      width: 100%;
      font-size: 12px;
      font-weight: normal;
    }
  }
}

.default-back-inner-content {
  //flex: 1;
  //min-width: 1040px;
  width: 1440px;
  //margin-top: 35px;
}

.needTop {
  margin-top: 5px !important;
}

.default-back-setting-box {
  // width: 20%;
  flex: 1;
  width: 350px;
}

@media (width: 1366px) {

  // .default-back-config {
  //   // margin: 0 -50px;
  // }
  .default-back-inner-content {
    min-width: 930px;
  }
}

@media (width: 1440px) {

  // .default-back-config {
  //   // margin: 0 -50px;
  // }
  .default-back-inner-content {
    min-width: 930px;
  }
}

.main-container {
  width: 100%;
  //box-shadow: 1px 1px 3px rgba(91, 90, 90, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  height: auto;
  //padding: 0 16px;
  background-color: rgba(238, 242, 250, 1);
}

.main-container-content {
  &.contentIndex {
    //width: 80%;
    width: 1440px;

    .grid-layout {
      background-color: transparent;
      .card{
        height: 100%;
      }
      .card-item {
        background: #fff;
        //min-height: 160px;
        :deep(.index-value){
          color: #262626;
          //line-height: 58px;
          margin-bottom: 0;
        }
        :deep(.card-title){
          font-size: 15px;
          line-height: 22px;
        }
        &.theme-blue{
          border: 0;
          border-left:0;
          border-radius: 6px;
          box-shadow: 0px 2px 8px rgb(223, 227, 235);
        }
      }
    }
  }

  &.contentEdit {
    width: 100%;
  }

}

.banner {
  width: 100%;
  height: 124px;
  padding: 0 2px 0 2px;
  background-color: rgba(255, 255, 255, 0);
  box-sizing: border-box;
  //margin-top: 10px;
}

.rectangle {
  width: 100%;
  border: 1px dashed #1e62ff;
  height: 124px;
  background-color: #eaf4fb;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;

  &.cardwrap {
    height: auto;
    min-height: 150px;
    background-color: transparent;
  }

  &.card {
    height: 240px;
    background-color: transparent;

    .theme-blue {
      width: 100%;
    }
  }
}

.element {
  width: 180px;
  height: 32px;
  padding: 2px 2px 2px 2px;
  background-color: #eaf4fb;
  box-sizing: border-box;
  font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
  color: #333333;
  text-align: center;
  line-height: normal;
}

.main-container-top-tags {
  position: relative;

  .ul {
    width: 100%;
    min-height: 68px;
    box-sizing: border-box;
    list-style: none;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;

    .li {
      text-decoration: #eeeeee;
      color: #171a1d;
      cursor: pointer;

      + .li {
        margin-left: 58px;
      }

      &:hover {
        text-underline-position: above;
      }
    }
  }
}

.btm-templates-contanier {
  width: 100%;
  min-height: 335px;
}

.main-bottom-contanier {
  border: 1px dashed #1e62ff;
  margin: 22px auto;
}

.main-container-position-comp {
  width: 100%;
  min-height: 451px;
  padding: 2px 2px 2px 2px;
  border: 1px dashed transparent;
  background-color: rgba(255, 255, 255, 0);
  box-sizing: border-box;
  position: relative;
}

.tag-config {
  z-index: 2000;
  width: 33px;
  height: 24px;
  border-radius: 3px;
  position: absolute;
  right: 10px;
  top: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
  //box-shadow: 1px 1px 4px rgba(91, 90, 90, 0.5);
  cursor: pointer;
  &:hover{
    background:#E6E6E6;
  }
}

.setting {
  background-color: #127cf8;
}

.rabbish {
  //background-color: #ff647a;
}

.rabbish2 {
  top: -20px;
}

.pos48px {
  right: 48px;
}

.el-tabs__content {
  width: 100%;
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}

.el-tabs__header {
  width: 60%;
  margin: 10px auto;
}

.publish-box {
  display: flex;
  flex-direction: column;

  :deep(.el-date-editor--date),
  .el-select {
    margin-top: 12px;
  }
}

.position-template {
  width: 100%;
  min-height: 451px;
  padding: 2px 2px 2px 2px;
  border: 1px dashed #008bd6;
  background-color: rgba(255, 255, 255, 0);
  box-sizing: border-box;
  position: relative;
}

.drag-content {
  width: 100%;
  //min-height: 451px;
}

.no-border {
  border: none !important;
}

.comp-pos {
  :deep(.carouse-main) {
    padding: 0;
  }

  :deep(.carouse-main) {
    li {
      width: 33%;
    }
  }

  :deep(.el-carousel__container) {
    min-height: 500px;
  }
}

.publish-dialog {
  .el-dialog__body {
    min-height: 200px;
  }

  .publish-box {
    height: 200px;
  }
}

.copy-tips {
  border: 1px solid rgb(151, 193, 255);
  background-color: #e8f3ff;
  border-radius: 3px;
  height: 40px;
  line-height: 40px;
  margin: 12px 0 20px;
  font-family: PingFangSC-Regular, "PingFang SC";
  font-size: 14px;
  color: rgba(23, 26, 29, 0.6);

  > img {
    width: 16px;
    height: 16px;
    margin: 0 6px 2px 10px;
  }
}

.main-container-content {
  .card-item {
   // height: 160px;
    //border-radius: 8px;
  }
}

html body #app .default-header {
  margin: 0 !important;
  width: 100% !important;
}

.default-inner-edit {

  .default-back-inner-content {
    width: calc(100% - 470px);
  }
}

.indexPreiew {
  .default-back-pos {
    //display: none;
  }

  &.default-inner-edit .default-back-inner-content {
    width: calc(100% - 24px);
    margin-left: 12px;
  }
}

.business-card {
  //background: linear-gradient(0deg, #ffffff 0%, #ffffff 89%, #f3f8ff 100%, #f3f8ff 100%);
  //border: 1px solid #e6e6e6;
  //border-radius: 5px;
  //box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);
  .card-item {
    border-radius: 15px;
  }

  h3 {
    margin: 0 20px 20px 20px;
    padding-left: 20px;
    height: 49px;
    line-height: 56px;
    font-family: PingFangSC-Medium, "PingFang SC Medium", "PingFang SC";
    font-weight: 500;
    font-size: 16px;
    margin-bottom: 0;
    border-bottom: 1px solid #E4E7ED;
  }
}
.show-set-com{
  position: fixed;
  bottom: 50%;
  right: 0;
  color:#2B7BE4;
  display: inline-block;
  background: #fff;
  box-shadow: 0px 2px 8px rgba(223, 227, 235, 1);
  border-radius: 6px;
  padding: 6px 6px 0px 6px;
  cursor: pointer;
  span{
    width: 30px;
    height: 82px;
    display: inline-flex;
    justify-content: center;
    align-items: center;
    background: #D9E7FA  url("../../../assets/images/firstPage/set.svg") center 52px no-repeat;
    background-size: 16px 16px;

    &:before{
      position: absolute;
      top:30px;
      content: "配置";
      transform: rotate(-90deg);
      display: block;
    }

  }
}


</style>
