<template>
  <!-- 
  ====================================================================
  主容器区域 (Main Container Area)
  ====================================================================
  - 默认配置页面主容器，使用v-loading实现加载状态
  - 包含三个主要区域：拖拽组件列表、主内容区域、设置面板
  -->
  <div class="default-back-config" v-loading="loading">
    
    <!-- 
    ====================================================================
    拖拽组件列表区域 (Draggable Component List Area)
    ====================================================================
    - 左侧工具栏，包含可拖拽的组件列表和操作按钮
    - 支持组件克隆和拖拽到主内容区域
    -->
    <div class="default-back-pos">
      <div class="default-back-tooltip">
        
        <!-- 拖拽组件列表 -->
        <!-- 模板组件拖拽区域，支持从左侧拖拽到右侧 -->
        <div class="template-layout">
          <draggable 
            class="operate-comps" 
            :list="protalTmp" 
            ghost-class="ghost" 
            :force-fallback="true"
            :group="{ name: 'list', pull: 'clone' }" 
            :sort="false" 
            itemKey="dictCode" 
            handle=".mover"
            :clone="cloneRule">
            <template #item="{ element }">
              <div 
                class="item move"
                :class="['容器', '数据运营', 'banner图', '报表制作'].includes(element.dictLabel) ? 'mover' : 'no-mover'"
                :key="element.name" 
                @selectstart.prevent>
                <span :class="['icon', 'iconfont', element.icon]"></span>
                <span class="comp-name">{{ element.dictLabel }}</span>
              </div>
            </template>
          </draggable>
        </div>
        
        <!-- 
        ====================================================================
        操作按钮列表区域 (Operation Button List Area)
        ====================================================================
        - 页面操作按钮集合，包括发布、保存等操作
        - 点击触发相应的操作逻辑
        -->
        <div class="operate-layout">
          <ul class="operate-comps">
            <li 
              v-for="comp in OPERAT_LIST" 
              :key="comp.name" 
              @click="pageOperate(comp)">
              <span :class="['icon', 'iconfont', comp.icon]"></span>
              <span class="comp-name">{{ comp.name }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
    
    <!-- 
    ====================================================================
    主内容区域 (Main Content Area)
    ====================================================================
    - 页面主体内容展示区域
    - 包含轮播图、标签页、组件配置等内容
    -->
    <div class="default-back-inner-content" :style="{width:appWarpWidth+'px'}">
      <div class="main-container">
        <div class="main-container-content">
          
          <!-- 
          ====================================================================
          轮播图配置区域 (Banner Configuration Area)
          ====================================================================
          - 顶部轮播图组件配置区域
          - 包含轮播图设置按钮和删除按钮
          - 支持轮播图内容的动态展示
          -->
          <div class="banner" v-if="bannerBtnVisible">
            <div class="rectangle">
              <!-- 轮播图设置按钮 -->
              <div class="tag-config setting pos48px" @click.prevent="ConfigDailogShowOpr('swiper')">
                <img :src="setIcon" />
              </div>
              <!-- 轮播图删除按钮 -->
              <div class="tag-config rabbish">
                <img :src="delIcon" @click.prevent="deleteComponent('swiper')" />
              </div>
              <!-- 轮播图组件 -->
              <swiper-banner 
                v-if="swiperSet && (swiperSet as any).form.attachFiles.length > 0"
                :sourceData="(swiperSet as any).form">
              </swiper-banner>
              <!-- 轮播图占位符 -->
              <div class="element" v-else>轮播占位</div>
            </div>
          </div>

          <!-- 
          ====================================================================
          标签页容器区域 (Tab Container Area)
          ====================================================================
          - 主体内容区域，包含标签页和模板组件
          - 支持多标签页切换和组件拖拽配置
          -->
          <div class="main-container-position">
            <div class="main-container-top-tags">
              
              <!-- 
              ====================================================================
              标签页内容容器 (Tab Content Container)
              ====================================================================
              - 标签页主体容器，支持动态显示/隐藏边框
              - 包含标签设置按钮、标签列表和模板内容区域
              -->
              <div :class="[!!!containerBtnVisible ? 'no-border' : '', 'main-bottom-contanier']">
                <div class="top-tags-contanier">
                  
                  <!-- 
                  ====================================================================
                  标签页操作按钮区域 (Tab Operation Button Area)
                  ====================================================================
                  - 标签页设置和删除按钮
                  - 仅在容器按钮可见时显示
                  -->
                  <div class="opr-btns-cont" v-show="containerBtnVisible">
                    <!-- 标签设置按钮 -->
                    <div class="tag-config setting pos48px">
                      <img :src="setIcon" @click.prevent="ConfigDailogShowOpr('tags')" />
                    </div>
                    <!-- 标签删除按钮 -->
                    <div class="tag-config rabbish">
                      <img :src="delIcon" @click.prevent="deleteComponent('tags')" />
                    </div>
                  </div>
                  
                  <!-- 
                  ====================================================================
                  标签页导航组件 (Tab Navigation Component)
                  ====================================================================
                  - 动态标签页导航组件
                  - 支持标签页切换事件
                  -->
                  <my-tabs 
                    :list="tagsListFront" 
                    :curentTag="activeName" 
                    @changeTab="changeTab">
                  </my-tabs>
                </div>

                <!-- 
                ====================================================================
                模板内容区域 (Template Content Area)
                ====================================================================
                - 模板组件容器，支持拖拽操作
                - 根据当前激活的标签页显示对应的模板内容
                -->
                <div class="btm-templates-contanier">
                  
                  <!-- 
                  ====================================================================
                  模板拖拽容器 (Template Draggable Container)
                  ====================================================================
                  - 支持组件拖拽排序和删除
                  - 动态渲染当前标签页的模板组件
                  -->
                  <div class="main-container-position-comp">
                    <template v-for="(tag, tagIdx) in tagsListFront" :key="tagIdx">
                      <div 
                        v-show="activeNameIdx == tagIdx"
                        :class="[!!!containerBtnVisible ? 'no-border' : '', 'position-template']"
                        :name="`position_${tag.signName}`">
                        
                        <!-- 
                        ====================================================================
                        组件拖拽区域 (Component Draggable Area)
                        ====================================================================
                        - 模板组件的拖拽容器
                        - 支持组件的添加、删除、排序操作
                        -->
                        <draggable 
                          :list="templatesFront[`${tag.signName}@${tagIdx}`]?.templates"
                          :itemKey="`position_${tag.signName}`" 
                          :force-fallback="true" 
                          group="list"
                          :fallback-class="true" 
                          :fallback-on-body="true" 
                          class="drag-content operate-comps">
                          
                          <template #item="{ element, index }">
                            <!-- 
                            ====================================================================
                            动态组件渲染区域 (Dynamic Component Rendering Area)
                            ====================================================================
                            - 根据模板类型动态渲染对应的组件
                            - 每个组件包含设置和删除按钮
                            -->
                            <component 
                              class="comp-pos" 
                              :key="`${tagIdx}_${index}`" 
                              :is="element.displayComp"
                              :name="element.dictLabel" 
                              :code="element.dictCode" 
                              :tempIdx="index"
                              :sourceData="element.tpBusinessDataRefs" 
                              :activeName="activeName">
                              
                              <template #tempateOprBtns>
                                <!-- 
                                ====================================================================
                                组件操作按钮 (Component Operation Buttons)
                                ====================================================================
                                - 单个组件的设置和删除按钮
                                - 支持组件级别的配置和删除操作
                                -->
                                <div class="tag-config setting pos48px"
                                  @click.prevent="ConfigDailogShowOpr('comps', tagIdx, element.dictCode, index, tag.signName)">
                                  <img :src="setIcon" />
                                </div>
                                <div class="tag-config rabbish"
                                  @click.prevent="deleteComponent('comps', tagIdx, element.dictCode, index, tag.signName)">
                                  <img :src="delIcon" />
                                </div>
                              </template>
                            </component>
                          </template>
                        </draggable>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 
    ====================================================================
    设置面板区域 (Setting Panel Area)
    ====================================================================
    - 右侧设置面板，包含各种配置组件
    - 根据配置类型动态显示对应的设置组件
    -->
    <div class="default-back-setting-box">
      
      <!-- 
      ====================================================================
      轮播图设置组件 (Banner Setting Component)
      ====================================================================
      - 轮播图配置组件
      - 通过ref和事件与父组件通信
      -->
      <swipper-setting 
        ref="swiperSet" 
        v-if="initData" 
        :initForm="initData" 
        @getSwipperSetting="setSwipperSetting"
        v-show="swipperSettingVisible" 
      />

      <!-- 
      ====================================================================
      标签设置组件 (Tag Setting Component)
      ====================================================================
      - 标签页配置组件
      - 支持标签的增删改操作
      -->
      <tag-setting 
        v-if="initData" 
        :initTagsInfo="tagsListFront" 
        @updateTags="setTagsSetting"
        v-show="tagsSettingVisible" 
      />

      <!-- 
      ====================================================================
      运营组件设置 (Operation Component Setting)
      ====================================================================
      - 运营组件配置组件
      - 支持组件关联配置和数据设置
      -->
      <operate-setting 
        ref="operateSetRef" 
        :initRelateConfig="initRelateConfig" 
        :position="operatePosIdx"
        :posTmpCode="operatePostTmpId" 
        :tmpIndex="operatePostTmpIndex" 
        @upDateContent="setOperateContent"
        v-show="compSettingVisble" 
      />
    </div>
    
    <!-- 
    ====================================================================
    发布配置弹窗 (Publish Configuration Dialog)
    ====================================================================
    - 支持立即发布和定时发布两种方式
    - 包含日期时间选择器和确认操作
    -->
    <el-dialog 
      title="发布" 
      v-model="publishType.visible" 
      width="500px" 
      class="publish-dialog" 
      append-to-body
      @close="publishCloseCallBack">
      
      <div class="publish-box">
        <!-- 
        ====================================================================
        发布方式选择 (Publish Method Selection)
        ====================================================================
        - 单选按钮组：立即发布/定时发布
        -->
        <el-radio-group 
          v-model="publishType.optType" 
          @change="changePublishOpr">
          <el-radio label="1" key="1">立即发布</el-radio>
          <el-radio label="2" key="2">定时发布</el-radio>
        </el-radio-group>
        
        <!-- 
        ====================================================================
        定时发布配置 (Scheduled Publish Configuration)
        ====================================================================
        - 仅在选择定时发布时显示
        - 包含日期选择器和时间选择器
        -->
        <p v-if="publishType.optType == '2'">
          <!-- 日期选择器 -->
          <el-date-picker 
            v-model="publishType.date" 
            type="date" 
            value-format="YYYY-MM-DD" 
            format="YYYY-MM-DD"
            :editable="false" 
            placeholder="请选择日期" 
            :disabled-date="disableDate" 
            :disabled-hours="disabledHour"
            :disabled-minutes="disabledMinute" 
            :disabled-seconds="disabledSecond" 
            style="width: 160px;"
            @change="changeDate">
          </el-date-picker>
          <!-- 时间选择器 -->
          <el-select 
            v-model="publishType.time" 
            placeholder="请选择时间" 
            style="width: 140px;margin-left: 10px;"
            :disabled="!publishType.date">
            <el-option 
              v-for="item in timeOptions" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
              :disabled="item.disabled" 
            />
          </el-select>
        </p>
        
        <!-- 
        ====================================================================
        发布确认提示 (Publish Confirmation Prompt)
        ====================================================================
        - 发布操作确认提示信息
        -->
        <p>
          <span style="color:red;font-size:12px;font-weight:bold">*</span>
          确定后，系统将对当前配置信息进行保存后再发布，是否确定执行?
        </p>
      </div>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="publishType.visible = false">取消</el-button>
          <el-button @click="submitPublish" type="primary">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import _ from 'lodash';
import draggable from 'vuedraggable';
import { getSignAndIdx } from '@/utils/tool';
import MyTabs from './components/myTabs.vue';
import SwiperBanner from './templates/swiperBanner.vue';
import { OPERAT_LIST } from './config.js';
import SwipperSetting from './components/SwipperSetting.vue';
import TagSetting from './components/TagSetting.vue';
import OperateSetting from './components/OperateSetting.vue';
//import TableTransfer from './components/TableTransfer.vue';
import setIcon from '@/assets/images/thumbnail/normal_u549.svg';
import delIcon from '@/assets/images/thumbnail/normal_u602.svg';
import { v4 as uuidv4 } from 'uuid';
import { openWindowInBrowser } from '@/utils';
import { getEftPortalData, saveProtalData, publishProtalData, typeByCdn } from '@/api/system/defaultConfig/index';
import { ComponentInternalInstance } from 'vue';
import { SUBMIT_INFO, TEMPLATES_FRONT_TYPE } from './components/CompnentTypes';
import { TEMPLATE_COFIG, getIcon } from './config';
import { ElMessageBox } from 'element-plus';
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // any - Vue实例代理对象 (any)
const loading = ref(false);
const router = useRouter();
const initTemplatesFront = {
  ['@0']: {
    templates: []
  }
};
const initTagsFront = {
  id: '',
  carouselId: '',
  signName: '',
  init: '',
  actRptList: []
};
const bannerBtnVisible = ref(true);
const changeFrontDataSign = ref(false);
//const initSizePosition = ref(false); //初始化占位
const initData = ref();
const swiperSet = ref();
const swipperSettingVisible = ref(true);
const tagsSettingVisible = ref(false);
const compSettingVisble = ref(false);
const swiperPostData = ref({
  visible: false,
  data: []
});
const publishType = ref({
  visible: false,
  optType: '1', //立即发布
  date: '',
  time: ''
});
const operateSetRef = ref(null);
const activeName = ref('');
const activeNameIdx = computed<number>(() => tagsListFront.value?.findIndex((item) => item.signName === activeName.value) || 0);
const tagsListFront = ref([_.cloneDeep(initTagsFront)]);
const initRelateConfig = ref<any>([]); // any - 关联配置数据数组 (Array<any>)
const templatesFront = ref<any>({}); // any - 模板前端数据对象 (Object<{[key: string]: {templates: Array<any>}}>)
// const articlesFront = ref();
// const curPlaceBoxShow = ref(false);
// const curPlaceBox = ref();
const operatePosIdx = ref(0);
const operatePostTmpId = ref();
const operatePostTmpIndex = ref();
const submitInfo = ref<SUBMIT_INFO>({
  id: 0,
  cpStatus: '00', //00:草稿  12:发布
  optType: '1', // 0保存 1立即发布 2定时发布
  publishTime: '',
  carouselType: '1', //1点选 2箭头
  timeInterval: '0', //时间间隔
  imgFileRefs: [], //轮播图列表
  signLabels: [] //页签列表
});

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
const protalTmp: itemType[] = reactive<itemType[]>([]);
const widgetList = reactive<itemType[]>([]);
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

const changeDate = (val: any) => { // any - 日期值 (string) 
  console.log(val, 'val=====')
  if (val == currentDate()) { // any - 日期值 (string) 
    timeOptions.value.forEach((item: any) => { // any - 时间选项对象 (Object<{value: number, label: string, disabled: boolean}>)  // any - 时间选项对象 (Object<{value: number, label: string, disabled: boolean}>) 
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

//关闭发布弹窗
const publishCloseCallBack = () => {
  publishType.value.visible = false;
  publishType.value = {
    visible: false,
    optType: '1', //立即发布
    date: '',
    time: ''
  };
};

//clone规则
const cloneRule = (element: any) => { // any - 拖拽元素对象 (Object<{dictCode: string, dictLabel: string, icon: string, displayComp: any}>) 
  console.log('0000pppppp', element.dictCode);
  if (element.dictCode == '1866383740441935873') {
    bannerBtnVisible.value = true;
    swipperSettingVisible.value = true;
  } else {
    let obj = tagsListFront.value[activeNameIdx.value] || {};
    console.log(obj, 'obj-----')
    let obj_temp = templatesFront.value[`${obj.signName}@${activeNameIdx.value}`]['templates'];
    console.log(templatesFront.value[`${obj.signName}@${activeNameIdx.value}`], obj_temp, 'obj_temp')
    if (obj_temp?.length > 0 && obj_temp.findIndex((item: any) => item.dictLabel == element.dictLabel) !== -1) {
      return;
    } else {
      let newElement = _.cloneDeep(element);
      newElement.elementId = uuidv4();
      //console.log(newElement,'newEle=================')
      return newElement;
    }
  }
};

//获取模版分类 （初始化）
const getTypeByCdnApi = async () => {
  const { data } = await typeByCdn('portal_tmp_type');
  data.forEach((item: any) => {
    protalTmp.push({
      ...item,
      active: false,
      icon: getIcon(item.dictCode),
      displayComp: TEMPLATE_COFIG[item.dictCode].displayComp
    });
  });
};

//切换tab页面
const changeTab = (val: any) => {
  activeName.value = val;
};

//获取门户配置数据
const getInitData = async () => {
  templatesFront.value = {};
  console.log(templatesFront.value, '=====templatesFront.value ')
  const { data, code } = await getEftPortalData();
  initData.value = { ...data }; //轮播图初始化
  if (data.udpSignDefVos && data.udpSignDefVos.length > 0) {
    tagsListFront.value = data.udpSignDefVos?.map((item: any) => {
      return (
        {
          ...item,
          init: item.signName
        }
      );
    }) || []; //标签初始化

    tagsListFront.value?.forEach((item: any, signIdx: number) => {
      let key = `${item.signName}@${signIdx}`;
      // eslint-disable-next-line no-prototype-builtins
      if (!templatesFront.value.hasOwnProperty(key))
        //模版初始化
        templatesFront.value[key] = { templates: [] };
      // eslint-disable-next-line no-prototype-builtins
      if (!templatesFront.value[key]?.hasOwnProperty('templates')) {
        templatesFront.value[key]['templates'] = [];
      };
      templatesFront.value[key]['templates'] = item.actRptList?.map((tmp: any) => {
        return {
          dictCode: tmp.tmpId,
          dictLabel: TEMPLATE_COFIG[tmp.tmpId].dictLabel,
          displayComp: TEMPLATE_COFIG[tmp.tmpId].displayComp,
          tpBusinessDataRefs: tmp.udpActVos // 文章初始化
        };
      }) || [];
    });
  } else {
    tagsListFront.value = [_.cloneDeep(initTagsFront)];
    templatesFront.value = _.cloneDeep(initTemplatesFront);
  }

  activeName.value = tagsListFront.value?.[0]?.signName;
};

//获取全部配置数据
const getAllConfigData = () => {
  submitInfo.value.id = initData.value.id;
  submitInfo.value.carouselType = swiperSet.value?.form.carouselType;
  submitInfo.value.timeInterval = swiperSet.value?.form.timeInterval;
  submitInfo.value.imgFileRefs = swiperSet.value?.form.attachFiles.map((item: any, index: number) => {
    return {
      redirectUrl: item.redirectPath, //跳转链接
      ord: index + 1, // 轮播图片顺序，传数字
      ossId: item.ossId, // 附件ID
      title: item.title, // 图片标题  -- 产品把标题和备注合并了，暂时用不到，直接给remark就行
      remark: item.remark // 图片备注
    };
  }) || [];
  submitInfo.value.signLabels = [];
  console.log(submitInfo.value.signLabels, 'submitInfo.value.signLabels')
  console.log(templatesFront.value, 'templatesFront.value')
  Object.keys(templatesFront.value).forEach((key) => {
    if (templatesFront.value[key].templates) {
      let { sign } = getSignAndIdx(key);
      console.log(sign, 'sign--------')
      submitInfo.value.signLabels.push({
        signName: sign,
        tpBusinessDataRefs: templatesFront.value[key].templates?.map((item: any, index: number) => {
          return {
            tmpId: item.dictCode,
            busArticleId:
              item.tpBusinessDataRefs?.map((article: any) => {
                return article.actId;
              }) || [],
            ord: index + 1
          };
        }) || []
      });
    }
  });
  console.log('测试获取全部数据：' + JSON.stringify(submitInfo.value));
};

//设置轮播相关配置
const setSwipperSetting = (swipperVal: any) => { // any - 轮播设置数据 (Object<{id: string, carouselType: string, timeInterval: string, attachFiles: Array<any>}>) 
  if (Object.keys(swipperVal).length > 0) {
    submitInfo.value.id = swipperVal.id;
    submitInfo.value.cpStatus = swipperVal.cpStatus;
    submitInfo.value.publishTime = swipperVal.publishTime;
    submitInfo.value.carouselType = swipperVal.carouselType;
    submitInfo.value.timeInterval = swipperVal.timeInterval;
    swipperVal.attachFiles.forEach((item: any) => { // any - 附件对象 (Object<{redirectPath: string, ord: number, ossId: string, fileName: string, fileUrl: string, title: string, remark: string}>) 
      submitInfo.value.imgFileRefs.push({
        redirectUrl: item.redirectPath,
        ord: item.ord,
        ossId: item.ossId,
        fileName: item.fileName,
        fileUrl: item.fileUrl,
        title: item.title,
        remark: item.remark
      });
    });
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

/* 限制小时 */
const disabledHour = () => {
  const arrs = []
  for (let i = 0; i < 24; i++) {
    if (new Date().getHours() <= i) continue;
    arrs.push(i)
  }
  return arrs;
}

/* 限制分 */
const disabledMinute = () => {
  const arrs = []
  for (let i = 0; i < 60; i++) {
    if (new Date().getMinutes() <= i) continue;
    arrs.push(i)
  }
  return arrs;
}

/* 限制秒 */
const disabledSecond = () => {
  const arrs = []
  for (let i = 0; i < 60; i++) {
    if (new Date().getSeconds() <= i) continue;
    arrs.push(i)
  }
  return arrs;
}

/**
 * desc:容器设置操作
 * params(
 * tagsInfo : 标签内容
 * currentSignIdx  : 当前激活标签索引
 * opr : 操作方式（del:删除  modify:修改 ）
 * )
 * ***/
const setTagsSetting = (tagsInfo: any, currentSignIdx: number, opr?: string) => { // any - 标签信息数组 (Array<{id: string, signName: string, actRptList: Array<any>}>) 
  tagsListFront.value = [...tagsInfo] as any[];
  activeName.value = tagsInfo[currentSignIdx]?.signName || tagsInfo[0]?.signName || '';

  if (currentSignIdx !== undefined) {
    if (opr === 'del') {
      let keyIdx = Object.keys(templatesFront.value).findIndex((key) => {
        let { idx } = getSignAndIdx(key);
        return idx == currentSignIdx.toString();
      });
      let _key = Object.keys(templatesFront.value)[keyIdx];
      delete templatesFront.value[_key];
      console.log(templatesFront.value, tagsInfo, '================')
    } else if (opr === 'modify') {
      let keyIdx = Object.keys(templatesFront.value).findIndex((key) => {
        let { idx } = getSignAndIdx(key);
        return idx == currentSignIdx.toString();
      });
      console.log(keyIdx, 'keyIdx======')
      let _key = Object.keys(templatesFront.value)[keyIdx];
      console.log(_key, '_key-==============')
      Object.keys(templatesFront.value)[keyIdx] = `${tagsListFront.value[currentSignIdx].signName}@${currentSignIdx}`
      console.log(templatesFront.value, 'templatesFront.value')
      if (_key === undefined) {
        //新增标签
        let newKey = `${tagsListFront.value[currentSignIdx].signName}@${currentSignIdx}`;
        templatesFront.value[newKey] = { templates: [] };
      } else {
        //修改标签
        templatesFront.value[`${tagsListFront.value[currentSignIdx].signName}@${currentSignIdx}`] = templatesFront.value[_key];
        delete templatesFront.value[_key];
        console.log(templatesFront.value, 'templatesFront.value')
      }
    }
  }
};

/**
 * desc:设置运营位内容
 * params(
 * addList : 选择关联配置
 * posIdx  : 当前激活标签索引
 * tempCode : 模版ID
 * tmpIndex:模版索引
 * )
 * ***/
const setOperateContent = (addList: any, posIdx: number, tempCode: number, tmpIndex: number) => { // any - 新增列表数据 (Array<any>) 
  let _tpBusinessDataRefs = addList.map((item: any, index: number) => { // any - 列表项 (Object<{busActiveDesc: string, busActiveId: string, busActiveSubName: string, busActiveName: string, actImgUrl: string, reportId: string, termUserName: string, linkUrl: string}>) 
    return {
      actAbstract: item.busActiveDesc,
      actId: item.busActiveId,
      actSubTitle: item.busActiveSubName,
      actTitle: item.busActiveName,
      imgFileUrl: item.actImgUrl,
      ord: index + 1,
      reportId: item.reportId,
      termUserName: item.termUserName,
      linkUrl: item.linkUrl
    };
  });
  templatesFront.value[`${activeName.value}@${activeNameIdx.value}`].templates[tmpIndex].tpBusinessDataRefs = _tpBusinessDataRefs;
};

//切换标签 模版关系数据
const toggle = (signIdx: any, dictCode: any, tempIdx: any) => { // any - 标签索引 (number); any - 模板ID (number); any - 模板索引 (number) 
  operatePosIdx.value = signIdx; //标签位
  operatePostTmpId.value = dictCode; //模版ID
  operatePostTmpIndex.value = tempIdx; //模版位索引

  //初始化运营设置
  initRelateConfig.value = templatesFront.value[`${activeName.value}@${activeNameIdx.value}`]['templates'][
    operatePostTmpIndex.value
  ].tpBusinessDataRefs?.map((item: any) => { // any - 业务数据引用项 (Object<{actTitle: string, actId: string, actAbstract: string, actSubTitle: string, imgFileUrl: string, reportId: string, termUserName: string, linkUrl: string}>)
    return {
      busActiveName: item.actTitle,
      busActiveId: item.actId,
      ...item
    };
  }) || [];
};

/**
 * desc:配置项操作
 * params(
 * sign     : swiper(轮播图设置) tags(容器设置) comps(组件设置)
 * signIdx  : 标签索引
 * dictCode : 模版ID
 * tempIdx  : 模版索引
 * )
 * ***/
const ConfigDailogShowOpr = (sign: string, signIdx?: number, dictCode?: number, tempIdx?: number, signName?: string) => {
  switch (sign) {
    case 'swiper':
      tagsSettingVisible.value = false;
      compSettingVisble.value = false;
      swipperSettingVisible.value = !swipperSettingVisible.value;
      break;
    case 'tags':
      compSettingVisble.value = false;
      swipperSettingVisible.value = false;
      tagsSettingVisible.value = !tagsSettingVisible.value;
      break;
    case 'comps':
      console.log('comps---->' + compSettingVisble.value);
      swipperSettingVisible.value = false;
      tagsSettingVisible.value = false;
      // compSettingVisble.value = !compSettingVisble.value;
      compSettingVisble.value = true;
      toggle(signIdx, dictCode, tempIdx);
      break;
  }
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
const deleteComponent = async (sign: string, signIdx?: number, dictCode?: number, tempIdx?: number, signName?: string) => {
  switch (sign) {
    case 'tags':
      await ElMessageBox.confirm('删除后，容器及期内组件将同步删除，相关配置将被清空，请谨慎操作', '确认要删除此容器？', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log('删除容器');
        tagsListFront.value = [_.cloneDeep(initTagsFront)];
        tagsSettingVisible.value = false;
        activeName.value = '';
        initData.value.udpSignDefVos = [];
        templatesFront.value = _.cloneDeep(initTemplatesFront);
        initRelateConfig.value = [];
      });
      break;
    case 'comps':
      await ElMessageBox.confirm('删除后相关配置将被清空，请谨慎操作', '确认要删除此组件？', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log('删除组件' + `${signName}@${signIdx}`);
        delete templatesFront.value[`${signName}@${signIdx}`]?.templates[Number(tempIdx)].tpBusinessDataRefs;
        templatesFront.value[`${signName}@${signIdx}`]?.templates.splice(Number(tempIdx), 1);
        initRelateConfig.value = [];
      });
      break;
    case 'swiper':
      await ElMessageBox.confirm('删除后相关配置将被清空，请谨慎操作', '确认要删除此组件？', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log('删除组件', initData.value);
        initData.value.attachFiles = [];
        initData.value.timeInterval = '';
        initData.value.carouselType = '';
        bannerBtnVisible.value = false;
        swipperSettingVisible.value = false;
      });
      break;
  }
};

const containerBtnVisible = computed(() => {
  // eslint-disable-next-line no-prototype-builtins
  if (templatesFront.value.hasOwnProperty('@0')) {
    //console.log(templatesFront.value['@0'].templates,"templatesFront.value['@0'].templates?.length === 0")
    return templatesFront.value['@0'].templates?.length === 0 ? false : true;
  } else {
    return true;
  }
});

//保存操作
const saveOperate = async () => {
  getAllConfigData();
  if (submitInfo.value.imgFileRefs.findIndex(item => item.ossId == '') !== -1) {
    proxy?.$modal.msgError('图片地址不能为空！请上传图片！');
    return;
  }
  submitInfo.value.optType = '0';
  //修改内容（cpStatus：00）保存为草稿状态；未修改内容保存为初始化的状态
  submitInfo.value.cpStatus = changeFrontDataSign.value ? '00' : initData.value.cpStatus;
  delete submitInfo.value.id;
  loading.value = true;

  console.log('submitInfo.value--', submitInfo)

  await saveProtalData(submitInfo.value)
    .then(() => {
      proxy?.$modal.msgSuccess('保存成功！');
      getInitData();
    })
    .catch(() => {
      loading.value = false;
    });
  loading.value = false;
};

//发布操作
const publishOperate = async () => {
  getAllConfigData();
  if (submitInfo.value.imgFileRefs.findIndex(item => item.ossId == '') !== -1) {
    proxy?.$modal.msgError('图片地址不能为空！请上传图片！');
    return;
  }
  console.log(publishType.value.optType, 'publishType.value.optType')
  let time = timeOptions.value.find((el: any) => el.value == publishType.value.time)?.label || '';
  submitInfo.value.publishTime = publishType.value.optType == '1' ? '' : publishType.value.date.concat(' ' + time);
  submitInfo.value.optType = publishType.value.optType;
  //发布内容（cpStatus：00）保存为草稿状态；未修改内容发布为发布状态
  submitInfo.value.cpStatus = changeFrontDataSign.value ? '00' : '12';
  loading.value = true;
  await publishProtalData(submitInfo.value)
    .then(() => {
      proxy?.$modal.msgSuccess('发布成功');
      getInitData();
    })
    .catch(() => {
      loading.value = false;
    });
  loading.value = false;
};

//发布提交
const submitPublish = async () => {
  if (publishType.value.optType == '2' && (!publishType.value.date || !publishType.value.time)) {
    proxy?.$modal.msgError('请选择定时上架时间！');
    return;
  }
  await publishOperate();
  publishCloseCallBack();
};

//预览操作
const previewOperate = () => {
  openWindowInBrowser('/preview');
};

//退出操作
const exitOperate = () => {
  proxy?.$modal.confirm(`是否已对修改内容进行保存？请保存后再确认退出。`).then(() => {
    router.push('/index');
  });
};

//页面操作
const pageOperate = (item: any) => { // any - 操作项对象 (Object<{alt: string, icon: string, name: string}>) 
  console.log('---',item)
  switch (item.alt) {
    case 'preview':
      //预览到首页
      getAllConfigData();
      previewOperate();
      break;
    case 'save':
      saveOperate();
      break;
    case 'publish':
      publishType.value.visible = true;
      break;
    case 'exit':
      getAllConfigData();
      exitOperate();
      //退出到首页
      break;
  }
};

const appWarpWidth=ref(/macintosh|mac os x/i.test(navigator.userAgent) ? window.innerWidth : window.innerWidth*window.devicePixelRatio)
const ratio=ref(/macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio);

onMounted(() => {
  getTypeByCdnApi(); //模版分类初始化
  getInitData(); //初始化加载页面数据

  nextTick(() => {

    window.addEventListener('resize',()=>{
      appWarpWidth.value=/macintosh|mac os x/i.test(navigator.userAgent) ? window.innerWidth : window.innerWidth*window.devicePixelRatio;
      ratio.value=/macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;
    })
  })

});
</script>

<style lang="scss" scoped>
.opr-btns-cont {
  position: relative;
  z-index: 1000;
}

.default-back-config {
  //width: 100%;
  display: flex;
  justify-content: flex-start;
  align-content: flex-start;
  margin: 0 -260px;

}

.default-back-pos {
  width: 80px;
  margin-right: 20px;
}

.default-back-tooltip {
  //width: 5%;
  position: fixed;
  left: 20px;
  margin-top: 35px;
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
  margin-top: 35px;
}

.default-back-setting-box {
  // width: 20%;
  flex: 1;
}

@media (width: 1366px) {

  // .default-back-config {
  //   margin: 0 -50px;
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
  box-shadow: 1px 1px 3px rgba(91, 90, 90, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  height: auto;
  padding: 0 16px;
  background-color: #fff;
}

.main-container-content {
  width: 100%;
}

.banner {
  width: 100%;
  height: 124px;
  padding: 2px 2px 2px 2px;
  background-color: rgba(255, 255, 255, 0);
  box-sizing: border-box;
  margin-top: 10px;
}

.rectangle {
  width: 100%;
  height: 214px;
  border: 1px dashed #1e62ff;
  background-color: #eaf4fb;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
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

      +.li {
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
  width: 28px;
  height: 28px;
  border-radius: 28px;
  position: absolute;
  right: 10px;
  top: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 1px 1px 4px rgba(91, 90, 90, 0.5);
  cursor: pointer;
}

.setting {
  background-color: #127cf8;
}

.rabbish {
  background-color: #ff647a;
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
    height: 248px;
  }
}
</style>


