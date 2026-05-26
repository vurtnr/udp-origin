<template>
  <div v-if="$route.params.type !== 'add'" v-loading.fullscreen.lock="loading"
    element-loading-background="rgba(255, 255, 255, 0.5)"
    :element-loading-text="!pdfLoading ? loadingTipText1 : loadingTipText2"></div>
  <div class="editor-header" v-if="!isView" :class="showName">
    <div class="left">
      <h1 class="report-title title-logo">
        <div class="report-title-left">
          <div class="see-title" v-if="isViewReport && getDecryptRouteParam().queryType !== '99'">
            <span class="cancle" @click="watchReportList"
              v-if="getDecryptRouteParam().form !== 'dataMark' && getDecryptRouteParam().form !== 'stateboard'"></span>{{
                !!reportInfo.reportName && (reportInfo.reportName).length > 10 ? reportInfo.reportName.slice(0, 10) + '...'
                  : reportInfo.reportName }}
            <span>({{ currentLangText }})</span>
          </div>
          <span v-if="!$route.path.includes('viewReport')" class="report-title-text"
            :class="$route.path.includes('viewReport') && !pageTitle && 'no-border'">
            <div class="left-top-edit">
              <div v-if="getDecryptRouteParam().form !== 'stateboard'">
                <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="返回">
                  <div class="cancle" @click="comparegoBack"></div>
                </Tooltip>
              </div>
              <el-input v-if="isEditing" v-model="editableTitle" @blur="finishEditing"
                @keyup.enter.native="finishEditing" type="text" ref="inputRef" />
              <div v-else>
                <el-tooltip class="box-item" effect="dark" placement="top"
                  v-if="!!reportInfo.reportName && (reportInfo.reportName).length > 10">
                  <template #content>
                    {{ reportInfo.reportName }}
                  </template>
                  {{ reportInfo.reportName.slice(0, 10) + '...' }}
                </el-tooltip>
                <span v-else class="report-name">{{ (reportInfo.reportName || '-') }}</span>
              </div>
            </div>
            <span class="edit-report-name" @click="startEditing"
              v-if="getDecryptRouteParam().form !== 'stateboard'"></span>
            <span>({{ currentLangText }})</span>
          </span>
        </div>
        <div class="version-input" v-if="reportInfo.reportType === '0'">
          <span class="version-name">{{ setLangLabel("WB-INDEX-RP-0022") }}:</span>
          <el-input v-if="!isViewReport" v-model="reportInfo.cycleValue" placeholder="请输入" show-word-limit type="text"
            @input="handleInputPageTitle" style="width:200px" :disabled="isViewReport" />

          <el-select v-else v-model="reportInfo.cycleValue" placeholder="请选择" style="width: 120px"
            @change="updateReportDetal">
            <el-option v-for="dict in cycleLangList" :key="dict.cycleId" :label="dict.cycleValue"
              :value="dict.cycleId" />
          </el-select>
        </div>
      </h1>
      <div v-if="$route.params.type !== 'edit' && $route.params.type !== 'add'" class="viewReport-opt">
        <div>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-2')">
            <div class="prview" @click="editFullScreen"></div>
          </Tooltip>
        </div>
        <div v-if="getDecryptRouteParam().form !== 'stateboard'">
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-3')">
            <div :class="pdfLoading ? 'pdf disbled-pdf' : 'pdf'" @click="exportToPDF()"></div>
          </Tooltip>
        </div>
        <div v-if="pdfLoading" style="margin-left: 25px;width: 450px;font-size: 14px;color: red">
          （1）文件下载准备 <span style="color: red;font-size: 18px;font-weight: bold;"> {{ waitTime }} </span> s
        </div>
        <div v-if="loadSlideNum" style="margin-left: 25px;width: 450px;font-size: 14px;color: red">
          （2）文件下载中 <span style="color: red;font-size: 18px;font-weight: bold;">{{ loadSlidePage }} / {{ loadSlideTotal
          }}</span>
        </div>
      </div>
    </div>
    <div class="title-center">
      <h1 class="report-title">
        <div class="report-title-left" v-if="$route.path.includes('viewReport')">
          <span class="report-title-text" :class="$route.path.includes('viewReport') && !pageTitle && 'no-border'">
            <span>{{ pageTitle }}</span>
          </span>
        </div>
      </h1>
    </div>
    <div class="right optBtn" v-if="!isView">
      <div class="rightGroup" v-if="$route.params.type === 'edit' || $route.params.type === 'add'">
        <div>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-1')">
            <div class="save" @click="openSaveSlides" v-loading.fullscreen.lock="fullscreenLoading"
              :element-loading-text="setLangLabel('RP0001-39')"></div>
          </Tooltip>
        </div>
        <div>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-2')">
            <div class="prview" @click="editFullScreen"></div>
          </Tooltip>
        </div>
        <div>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-3')">
            <div :class="pdfLoading ? 'pdf disbled-pdf' : 'pdf'" @click="exportToPDF()"></div>
          </Tooltip>
        </div>
        <div v-if="pdfLoading" style="margin-left: 25px;width: 450px;font-size: 14px;color: red">
          （1）文件下载准备 <span style="color: red;font-size: 18px;font-weight: bold;"> {{ waitTime }} </span> s
        </div>
        <div v-if="loadSlideNum" style="margin-left: 25px;width: 450px;font-size: 14px;color: red">
          （2）文件下载中 <span style="color: red;font-size: 18px;font-weight: bold;">{{ loadSlidePage }} / {{ loadSlideTotal
          }}</span>
        </div>
      </div>
      <!-- 新增 -->
      <div>
        <!-- setLangLabel("RP0001-40") -->
        <span class="toggle-hide-slide">{{ `显示隐藏页面` }}<el-switch v-model="isVisibleHideSlide" /></span>
        <span class="select-version-options">
          报告版本：<el-select v-model="reportShowPageUpdateTime" placeholder="请选择" style="width: 220px" size="small"
            @change="updatePageToShow">
            <el-option v-for="page in reportShowPageList" :key="page.updateTime" :label="page.updateTime"
              :value="page.updateTime" />
          </el-select>
        </span>
        <!-- <el-button type="primary" style="margin-left:10px" @click="getNewDataFromIndexedDB">获取IndexedDB的最后一组数组</el-button> -->
      </div>
    </div>
    <Drawer width="320" placement="right" :visible="hotkeyDrawerVisible" @close="hotkeyDrawerVisible = false">
      <HotkeyDoc />
    </Drawer>
  </div>
  <div class="export-img-dialog" style="position: absolute;top: -500px;width: 500px">
    <div class="thumbnails-view" style="display:unset;">
      <div class="thumbnails" ref="imageThumbnailsRef">
        <ThumbnailSlide v-if="!!slides && slides.length > 0" class="thumbnail" :key="slides[0].id" :slide="slides[0]"
          :size="500" />
      </div>
    </div>
  </div>
  <Modal :visible="savedialogVisible" :footer="null" centered :closable="false" :width="680" destroyOnClose
    :maskClosable="false" @cancel="handleClose()" wrapClassName="message-pop">
    <div class="tipMessage">
      <p class="title-text">{{ setLangLabel("RP0001-33") }}</p>
      <div>
        <p v-if="reportInfo.reportType === '0'">{{ setLangLabel("RP0001-54") }}</p>
        <p v-else>{{ setLangLabel("RP0001-35") }}</p>
        <div class="btn-group">
          <el-button @click="handleSaveClose">{{ setLangLabel("RP0001-36") }}</el-button>
          <el-button type="primary" @click="saveSlides('1')">{{ setLangLabel("RP0001-37") }}</el-button>
          <el-button type="primary" @click="saveSlides('0')">{{ setLangLabel("RP0001-38") }}</el-button>
        </div>
      </div>
    </div>
  </Modal>
  <Modal :visible="dialogVisible" :footer="null" centered :closable="false" :width="680" destroyOnClose
    :maskClosable="false" @cancel="handleClose()" class="el-message-box">
    <div class="tipMessage">
      <p>提示</p>
      <div>
        <p>尚未保存，直接返回列表将丢失已编辑内容，是否确认返回列表？</p>
        <el-button type="primary" @click="confirmPage">确定</el-button>
        <el-button @click="handleClose">取消</el-button>
      </div>
    </div>
  </Modal>
  <div class="thumbnails-view">
    <div class="thumbnails" ref="pdfThumbnailsRef">
      <ThumbnailSlide class="thumbnail page-item" v-for="(slide, k) in renderSlides" :key="slide.id" :slide="slide"
        :size="1600" :isNeedLogo="true" />
      <!--        <PrintThumbnailSlide-->
      <!--          class="thumbnail"-->
      <!--          :class="{ 'break-page': (index + 1) % count === 0 }"-->
      <!--          v-for="(slide, index) in slides"-->
      <!--          :key="slide.id"-->
      <!--          :slide="slide"-->
      <!--          :size="1600"-->
      <!--        />-->
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, getCurrentInstance, nextTick, PropType, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useScreenStore, useSnapshotStore } from '@/store/report'
import useScreening from '@/hooks/report/useScreening'
import useSlideHandler from '@/hooks/report/useSlideHandler'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'
import useExport from '@/hooks/report/useExport'
import QuarterPicker from '@/components/report/datePicker/QuarterPicker.vue'
import HalfYearPicker from '@/components/report/datePicker/HalfYearPicker.vue'
import Screen from '@/views/report/Screen/index.vue'
import { sendVisitLog } from "@/api/marketManage/marketManage";
import HotkeyDoc from './HotkeyDoc.vue'
import { ElMessageBox } from 'element-plus'
import eventBus from "@/utils/eventBus";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { encrypt } from '@/utils/jsencrypt';
import { getListReportShowPage, updateReportPageToShow } from "@/api/dataReport/report";
import { useStorage } from "@/store/modules/useStorage";
import { setLangId } from "@/lang"

import {
  Drawer,
  message,
  Select
} from "ant-design-vue";

import { useSlidesStore } from '@/store/report'
import {
  saveReportInfo,
  getReportDetail,
  saveEditReport,
  checkValidCycle,
  compareReport,
  getReportBasicInfoLang,
  saveFullScreen
} from '@/views/report/api';

import ThumbnailSlide from "@/views/report/components/ThumbnailSlide/index.vue";
import PrintThumbnailSlide from "@/views/report/components/ThumbnailSlide/printIndex.vue";
import { toJpeg, toPng } from 'html-to-image'
import { nanoid } from "nanoid";
import { Slide } from '@/types/report/slides'
import { print } from "@/utils/report/print";
import { AlignmentLineAxis } from "@/types/report/edit";
import { checkReportLock, getReportCycleListLang, saveReportBasicInfo, updateReportBasicInfoLang, releaseReportLock } from "@/api/dataReport/report";
import useHomeStore from '@/store/modules/home';
import { getDefaultHomePage } from "@/api/system/home";
import { decrypt } from "@/utils/jsencrypt";
import useLanguage from "@/configs/language";
import { addReportStatistics } from "@/api/marketManage/marketManage";
import _ from 'lodash'

const { getLangLabel } = useLanguage();

export default defineComponent({
  name: 'editor-header',
  // emits: ['openReportInfoConfig', 'onUpdateShow'],
  emits: ['openReportInfoConfig'],
  props: {
    isView: {
      type: Boolean,
      default: false
    },
    isFllScreen: {
      type: Boolean,
      default: false
    },
    showName: {
      type: String,
      default: ""
    },
    updateReportInfo: {
      type: Object,
      required: true,
    }
  },
  components: {
    ThumbnailSlide,
    PrintThumbnailSlide,
    HotkeyDoc,
    //Screen,
    QuarterPicker,
    HalfYearPicker,
    'Select': Select,
    'Drawer': Drawer,
  },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const { proxy }: any = getCurrentInstance() // any - Vue组件实例代理 (ComponentInternalInstance)
    const mainStore = useMainStore()
    const { slides, allSlides, slidePageNo } = storeToRefs(useSlidesStore())
    const slidesStore = useSlidesStore()
    const { currentSlide } = storeToRefs(useSlidesStore())
    const { viewportRatio, theme, slideIndex } = storeToRefs(slidesStore)
    const { isVisibleHideSlide } = storeToRefs(mainStore)
    const reportShowPageUpdateTime = ref(undefined)
    const reportShowPageList = ref([])
    const cachePageList = ref([]) // 缓存页面列表
    const homeStore = useHomeStore();
    let iframeParam: any = null; // any - iframe参数对象，用于存储URL查询参数
    let decryptRoute: any = null; // any - 解密后F的路由参数对象，包含reportId、cycleId等属性
    const getDecryptRouteParam = () => {
      try {
        if (decryptRoute == null) {
          if (route.query.reportId) {
            return route.query
          }
          const { p } = route.query;
          decryptRoute = JSON.parse(decrypt(p));
        }
        return decryptRoute;
      } catch (e) {
        return route.query;
      }
    }
    if (window.location.search) {
      iframeParam = new URLSearchParams(window.location.search);
      console.log('params============', iframeParam.get('reportId'));
    }
    //  事件配置
    const intervalSeconds = ref(90); // 1分半
    let timer = null;
    let countdownTimer = null;

    // 状态：lastCallTime上一次事件  countdown：计时器
    const lastCallTime = ref(null);
    const countdown = ref(intervalSeconds.value);

    const { tempCycleId, tempCycleValue } = storeToRefs(useMainStore())

    const snapshotStore = useSnapshotStore()

    const loading = ref(true)
    const fullscreenLoading = ref(false)

    const backUrl = ref<any>(''); // any - 返回URL或路由配置对象，可以是字符串或包含path和query的对象

    const { noAuth } = storeToRefs(useSlidesStore())

    const pdfLoading = ref(false)

    //版本參數
    const versionListParams = ref<any>({
      reportId: '',
      cycleStatus: '1',
      pageNum: 1,
      pageSize: 100,
    }); // any - 版本列表查询参数对象，包含reportId、cycleStatus、pageNum和pageSize属性

    const versionList = ref([]);
    const cycleLangList = ref([]);

    const isViewReport = ref(route.path.includes('viewReport'))

    const savedialogVisible = ref(false)

    //标题编辑
    const editableTitle = ref('');

    // 是否处于编辑状态
    const isEditing = ref(false);

    const inputRef = ref(null);
    //获取el-inut焦点
    const handleFocus = () => {

      nextTick(() => {
        nextTick(() => { // 使用 nextTick 确保组件已渲染完成
          setTimeout(() => {
            if (inputRef.value) {
              inputRef?.value.focus()
            }
          }, 100)
        });
      })
    };

    const startEditing = () => {
      editableTitle.value = reportInfo.value.reportName; // 设置可编辑标题的初始值为原始标题
      isEditing.value = true; // 切换到编辑状态
      handleFocus()
    }

    //保存报告标题
    const saveBaseInfo = async () => {
      reportInfo.value.reportName = editableTitle.value;
      const res = await updateReportBasicInfoLang(reportInfo.value)
      if (res.code == 200) {
        proxy?.$modal.msgSuccess(setLangLabel("RP0001-87"));
      } else {
        console.log('res---', res)
        proxy?.$modal.msgSuccess(setLangLabel("RP0001-88"));
      }
    }

    const finishEditing = () => {
      reportInfo.value['reportLangList'].forEach((item: any) => {
        if (item.langType === langType) {
          item.reportName = editableTitle.value;
        }
      });
      //reportInfo.value['reportLangList'][0].reportName = editableTitle.value; // 更新原始标题为可编辑标题的值
      isEditing.value = false; // 切换回显示状态
      saveBaseInfo()
    }

    const openSaveSlides = () => {
      savedialogVisible.value = true
    }

    const openInfoSet = () => {
      emit('openReportInfoConfig', true, reportInfo.value)
    }

    const handleSaveClose = () => {
      savedialogVisible.value = false
    }
    const dialogVisible = ref(false)

    const handleClose = () => {
      dialogVisible.value = false
    }

    const confirmPage = () => {
      dialogVisible.value = false;
      //proxy?.$router.go(-1);
      localStorage.removeItem('version');
      localStorage.removeItem('newSlides');
      router.push(backUrl.value);
    }

    //首頁快照
    const getIndexPageBase64 = async () => {
      const domRef = imageThumbnailsRef.value;
      const foreignObjectSpans = domRef?.querySelectorAll('foreignObject [xmlns]')
      foreignObjectSpans?.forEach(spanRef => spanRef.removeAttribute('xmlns'))
      const config = {
        quality: 1,
        width: 500,
        fontEmbedCSS: ""
      };
      return await toJpeg(domRef, config).then((dataUrl: any) => {
        return dataUrl;
      }).catch((err) => {
        // message.error(setLangLabel("RP0001-90"))
      })
    }

    const reportInfo = ref<any>({}); // any - 报告信息对象，包含报告名称、ID、周期类型等属性
    const { type } = route.params || iframeParam.get('saveType');//路由类型 type：add  新建报告 edit：编辑报告
    const { reportId, cycleId, queryType } = getDecryptRouteParam() || reportInfo.value;
    console.log('解密后的参数是什么呢----', getDecryptRouteParam())
    console.log(" window.location.href ", window.location.href)


    let isViewScreen = ref(false);
    const quarterPickerHRef = ref();
    const quarterPickerQRef = ref();
    let monthValue = ref<any>(''); // any - 月份值，字符串格式，如'2023-01'
    let yearValue = ref<any>(''); // any - 年份值，字符串格式，如'2023'
    let quarterValue = ref<any>(''); // any - 季度值，字符串格式，如'2023-Q1'
    let halfYearValue = ref<any>(''); // any - 半年值，字符串格式，如'2023-H1'
    const saveCycleId = ref('');

    const { showGridLines, showRuler } = storeToRefs(mainStore)

    const disabledQuarter = (val: Date) => {
      if (val <= new Date()) return false;
      return true;
    };

    const disabledHalfYear = (val: Date) => {
      if (val <= new Date()) return false;
      return true;
    };

    const { enterScreening, enterScreeningFromStart } = useScreening()
    const { createSlide, deleteSlide, resetSlides } = useSlideHandler()
    const { redo, undo } = useHistorySnapshot()
    const { importSpecificFile } = useExport()
    const { screening } = storeToRefs(useScreenStore())

    const setDialogForExport = mainStore.setDialogForExport

    const toggleGridLines = () => {
      mainStore.setGridLinesState(!showGridLines.value)
    }

    //返回判断时候有更新，如有更新提示是否不保存退出
    const comparegoBack = async () => {
      console.log('setLangLabel("RP0001-92")---', setLangLabel("RP0001-92"), setLangLabel("RP0001-91"))
      let indexPageBase64 = await getIndexPageBase64();

      const _slides = [...JSON.parse(JSON.stringify(slides.value)), ...JSON.parse(JSON.stringify(allSlides.value.slice(slidePageNo.value * localStorage.getItem('REPORT_PER_PAGE'))))];

      _slides.forEach((item: any, key: number) => { // any - 幻灯片对象，包含id、elements、background等属性
        item.pageSort = key
        item.elements = JSON.stringify(item.elements)
        item.background = JSON.stringify(item.background)
        item.serviceId = item.serviceId ? item.serviceId : '';
        // if(item.serviceId==null){
        //   item.serviceId=''
        // }
      })

      const cycleValue = reportInfo.value.cycleValue;

      const paramsAdd = {
        "cycleValue": cycleValue || iframeParam.get('cycleValue'),
        "homePage": await indexPageBase64,
        "pageList": _slides,
        'reportId': reportId || iframeParam.get('reportId'),
        'viewportRatio': viewportRatio.value,
        'cycleId': type === 'add' ? saveCycleId.value : getDecryptRouteParam().cycleId || iframeParam.get('cycleId')
      }

      await compareReport(paramsAdd).then(res => {
        if (res.code == 200) {
          if (res.data === '1') {
            //dialogVisible.value=true

            ElMessageBox.confirm(
              setLangLabel("RP0001-91"),
              setLangLabel("RP0001-33"),
              {
                confirmButtonText: setLangLabel("RP0001-92"), // 修改确定按钮的文字
                cancelButtonText: setLangLabel("RP0001-36"), // 修改取消按钮的文字
                closeOnClickModal: false,
              }
            )
              .then(() => {
                confirmPage()
              })
              .catch(() => {
                // catch error
              })

          }
          else {
            //proxy?.$router.go(-1);
            console.log(backUrl.value, 'backUrl.value==================')
            localStorage.removeItem('newSlides');
            localStorage.removeItem('version');
            router.push(backUrl.value);
          }

        }
      })

      if (type === 'edit' || type === 'add') {
        let id = '';
        let cycleIdVal = '';
        if (type === 'edit') {
          id = reportInfo.value.reportId;
          cycleIdVal = reportInfo.value.cycleId;
        }
        else {
          id = getDecryptRouteParam().from !== 'workspace' ? reportId : reportInfo.value.reportId;
          cycleIdVal = !!tempCycleId ? tempCycleId.value : saveCycleId.value;
        }
        let params = { reportId: id, cycleId: cycleIdVal };
        await releaseReportLock(params);
      }

    }

    //取消
    const goBack = () => {
      localStorage.removeItem('version');
      localStorage.removeItem('newSlides');
      proxy?.$router.go(-1);
      //router.push(backUrl.value);
    }

    //获取当前选择的日期
    const dateValue = (type: string) => {

      switch (type) {
        case '0':
          return yearValue.value;
        case '1':
          if (!!quarterPickerHRef.value.displayValue) {
            halfYearValue.value = quarterPickerHRef.value.displayValue ? quarterPickerHRef.value.year + '-H' + quarterPickerHRef.value.quarter : null;
          }
          else {
            halfYearValue.value = reportInfo.value.cycleValue
          }

          return halfYearValue.value;
        case '2':
          if (!!quarterPickerQRef.value.displayValue) {
            quarterValue.value = quarterPickerQRef.value.displayValue ? quarterPickerQRef.value.year + '-Q' + quarterPickerQRef.value.quarter : null;
          }
          else {
            quarterValue.value = reportInfo.value.cycleValue
          }

          return quarterValue.value;
        case '3':
          return monthValue.value;
        default:
          return '';
      }
    }

    // 周期值改变添加校验
    const changeCycle = async (type: any) => {
      if (route.params.type == 'see') {
        let cycleValue = dateValue(type);

        let params = { 'reportId': getDecryptRouteParam().reportId, 'cycleValue': cycleValue, 'queryType': getDecryptRouteParam().queryType };
        let res = await checkValidCycle(params);
        if (res.code == 200 && res.data == '1') {
          let param = getDecryptRouteParam().queryType == '0' ? { 'reportId': reportId, 'cycleValue': cycleValue, 'editOrNot': 1, 'cycleId': getDecryptRouteParam().cycleId } : { 'reportId': reportId, 'cycleValue': cycleValue };
          await getReportDetail(param).then(response => {
            if (response.code == 200) {
              const pageList = response.data;
              if (pageList.length > 0) {
                pageList.forEach((item: any) => {
                  item.elements = JSON.parse(item.elements)
                })

                if (type == 'add') {
                  reportInfo.value.cycleType = pageList[0].cycleType
                }

                if (reportInfo.value.reportName == undefined) {
                  reportInfo.value.reportName = pageList[0].reportName
                }
                if (reportInfo.value.cycleType == undefined) {
                  reportInfo.value.cycleType = pageList[0].cycleType
                }
              }
              updateViewportRatio(Number(pageList[0].viewportRatio))
              slidesStore.setSlides(pageList)
              snapshotStore.initSnapshotDatabase(slidesStore)
            }

          })
        } else {
          message.error('尚无该版本！')
        }
      }
    }

    const getVersionList = async () => {
      versionListParams.value.reportId = reportInfo.value.reportId || getDecryptRouteParam().reportId || iframeParam.get('reportId');
      const res = await getReportCycleListLang(versionListParams.value);
      versionList.value = res.rows.filter(item => item.cycleStatus === '1');

      versionList.value.forEach(item => {
        let cycleLang = item.cycleLangInfoList.filter(lang => lang.langType === langType)[0];
        cycleLangList.value.push(cycleLang);
      });
      console.log("获取的历史版本--", cycleLangList);

    };

    //首页快照
    const imageThumbnailsRef = ref<HTMLElement>()
    const saveType = getDecryptRouteParam().saveType || iframeParam.get('saveType') || 'see'
    const langType = getDecryptRouteParam().langType || iframeParam.get('langType') || '0'
    const reportType = getDecryptRouteParam().reportType;

    // 获取IndexedDB中此PPT最后的快照
    const getNewDataFromIndexedDB = async () => {
      const lastSnapshot = await snapshotStore.getLastSnapshot();
      return lastSnapshot ? lastSnapshot.slides : [];
    }
    const getOldDataFromApi = async () => toRaw(cachePageList.value)

    // 深度对比newData和oldData，返回不同的对象
    const deepDifferent = (newData: any, oldData: any) => {
      const toObj = (data: any) => {
        if (typeof data === 'string') {
          try {
            return JSON.parse(data);
          } catch (e) {
            return data;
          }
        }
        return data;
      };
      const differentObjects: any = []
      if (!newData || newData.length === 0) {
        return differentObjects
      }
      for (const newItem of newData) {
        // 检查newItem是否存在且包含elements属性
        if (!newItem || !newItem.elements) {
          console.log('deepDifferent: newItem或newItem.elements不存在，跳过', newItem)
          continue
        }

        const oldItem = oldData.find((oldItem: any) => oldItem.id === newItem.id)

        // 只有在oldItem存在且有elements属性时才进行比较
        if (oldItem && oldItem.elements) {
          const newElements = toObj(newItem.elements)
          const oldElements = toObj(oldItem.elements)

          if (JSON.stringify(newElements) !== JSON.stringify(oldElements)) {
            console.log('deepDifferent: 发现不同，添加到结果中', newItem.id)
            differentObjects.push(newItem)
          }
        } else {
          console.log('deepDifferent: oldItem不存在或无elements，跳过', newItem.id)
        }
      }
      return differentObjects.map((item: any) => ({
        ...item,
        background: JSON.stringify(item.background),
        elements: JSON.stringify(item.elements)
      }))
    }

    //保存
    const saveSlides = async (cycleStatus: any, autoSave = '') => {
      console.log('reportId--', reportId, reportInfo.value.reportId)
      //自动保存不校验版本名称、保存效果
      if (autoSave !== 'autoSave') {
        if (reportInfo.value.reportType === '0' && !reportInfo.value.cycleValue) {
          proxy?.$modal.msgError("请填写版本名称");
          return
        }
        fullscreenLoading.value = true;
        savedialogVisible.value = false;
      }
      //首页快照
      let indexPageBase64 = await getIndexPageBase64();
      const _slides = [...JSON.parse(JSON.stringify(slides.value)), ...JSON.parse(JSON.stringify(allSlides.value.slice(slidePageNo.value * localStorage.getItem('REPORT_PER_PAGE'))))]
      // console.log(slides.value, '1111')
      // console.log(_slides, '222')
      const cycleValue = reportInfo.value.cycleValue;

      _slides.forEach((item: any, key: number) => {
        item.pageSort = key
        item.elements = JSON.stringify(item.elements)
        item.background = JSON.stringify(item.background)
        item.serviceId = item.serviceId ? item.serviceId : '';
      })

      const paramsAdd = {
        "cycleValue": reportInfo.value.reportType === '1' ? '0' : cycleValue,
        "homePage": await indexPageBase64,
        "pageList": _slides,
        'reportId': getDecryptRouteParam().from !== 'workspace' ? reportId : reportInfo.value.reportId,
        'viewportRatio': viewportRatio.value,
        'cycleId': !!tempCycleId ? tempCycleId.value : saveCycleId.value,
        'cycleStatus': cycleStatus,
        langType,
        reportType: reportInfo.value.reportType
      }

      const newData = await getNewDataFromIndexedDB()
      const oldData = await getOldDataFromApi()
      const paramEdit = {
        "cycleValue": cycleValue,
        "homePage": await indexPageBase64,
        "cycleId": getDecryptRouteParam().cycleId,
        "pageList": _slides,
        "reportId": reportId,
        'viewportRatio': viewportRatio.value,
        'cycleStatus': cycleStatus,
        langType,
        'cycleLangId': getDecryptRouteParam().cycleLangId,
        reportType: reportInfo.value.reportType,
        saveType: autoSave === 'autoSave' ? '1' : '0', //  0手动保存，1自动更新
        updPageList: deepDifferent(newData, oldData)
      }
      if (saveType == 'add') {
        saveReportInfo(paramsAdd).then(res => {
          console.log('paramsAdd---', paramsAdd)
          if (res.code == 200) {
            saveCycleId.value = res.data;
            mainStore.setTempCycleId(res.data)
            if (autoSave !== 'autoSave') {
              fullscreenLoading.value = false
              proxy?.$modal.msgSuccess(setLangLabel("RP0001-87"));
              if (cycleStatus === '0') {
                getAddLock()
                startInterval2()
              }

              getDetailInfo();
              if ('1' === cycleStatus) {
                localStorage.removeItem('version');
                localStorage.removeItem('newSlides');
                // router.push(backUrl.value);
              } else {
                clearInterval(timer);
                clearInterval(countdownTimer);
                clearInterval(autoSaveFileTag.value)
                const urlObj = new URL(location.href);
                let obj = getDecryptRouteParam()
                obj.cycleId = res.data;
                obj.saveType = 'edit'
                urlObj.searchParams.set('p', JSON.stringify(obj));
                location.href = urlObj.href.replace('/add', '/edit')
                // location.reload()
              }
            }
          }
        }).catch(() => {
          if (autoSave !== 'autoSave') {
            fullscreenLoading.value = false
          }
        })



      }
      else {
        console.log(autoSave === 'autoSave' ? '自动保存' : '手动保存', '参数为--', paramEdit)
        saveEditReport(paramEdit).then(res => {
          if (res.code == 200) {
            //  自动保存什么都没做, 下面是手动保存的代码
            if (autoSave !== 'autoSave') {
              fullscreenLoading.value = false
              proxy?.$modal.msgSuccess(setLangLabel("RP0001-87"));
              //获取详情
              getDetailInfo();
              if ('1' === cycleStatus) {
                localStorage.removeItem('version');
                localStorage.removeItem('newSlides');
                router.push(backUrl.value);
              }
              clearInterval(timer);
              clearInterval(countdownTimer);
              clearInterval(autoSaveFileTag.value)
              location.reload() // 调试需关闭
            }
          }
        }).catch(() => {
          if (autoSave !== 'autoSave') {
            fullscreenLoading.value = false
          }
        })
      }


    }

    const toggleRuler = () => {
      mainStore.setRulerState(!showRuler.value)
    }

    const hotkeyDrawerVisible = ref(false)

    const goIssues = () => {
      window.open('https://github.com/pipipi-pikachu/PPTist/issues')
    }

    //预览
    const reportPreview = () => {
      isViewScreen.value = true;
      const href = router.resolve({
        path: `/viewFullReport/preview`,
        query: { reportId: reportId, cycleId: cycleId }
      }).href;
      window.open(href, "_blank");
    }

    const { screenFlag } = storeToRefs(mainStore)


    //快捷键ctrl+s保存
    const saveSlidesCon = (event: any) => {
      if (event.keyCode === 83) {
        if (event.ctrlKey && event.code === 'KeyS') {
          event.preventDefault();
          event.returnValue = false;
          openSaveSlides();

        }
      }
    }

    //获取详情信息!!!
    const getDetailInfo = (getDetailInfo = false) => {
      let params = {};
      console.log(localStorage.getItem('version'));
      if (localStorage.getItem('version')) {
        reportInfo.value.cycleValue = localStorage.getItem('version');
      }
      if (type == 'edit' || type == 'see' || type == 'preview') {
        console.log('||getDecryptRouteParam().cycleValue---', getDecryptRouteParam().cycleValue || iframeParam.get('cycleValue'))
        params = { 'reportId': reportId || iframeParam.get('reportId'), 'cycleValue': !!tempCycleValue.value ? tempCycleValue.value : reportInfo.value.cycleValue || (getDecryptRouteParam().cycleValue || iframeParam.get('cycleValue')), 'cycleId': reportInfo.value.cycleId || (getDecryptRouteParam().cycleId || iframeParam.get('cycleId')), 'langConfigId': getDecryptRouteParam().langConfigId || iframeParam.get('langConfigId') };
      } else {
        params = { 'reportId': reportId, 'cycleValue': reportInfo.value.cycleValue, cycleId: reportInfo.value.cycleId || saveCycleId.value };
      }
      if (getDetailInfo) {
        params.refresh = '1';
      }
      //console.log('tempCycleValue.value-----------&&&&&&',tempCycleValue.value)
      getReportDetail(params).then(res => {
        loading.value = true;
        if (res.code == 200) {
          if (res.data.auth === '0') {
            //noAuth.value=true
            slidesStore.setNoAuth(true)
            slidesStore.setShelvesStatus(res.data.status)
          }
          else {
            let pageList = JSON.parse(JSON.stringify(res.data));
            cachePageList.value = JSON.parse(JSON.stringify(res.data))
            if (pageList.length > 0) {
              pageList.forEach((item: any) => {
                item.elements = JSON.parse(item.elements)
                item.background = JSON.parse(item.background)
              }) // any - 幻灯片对象，包含id、elements、background等属性

              if (reportInfo.value.reportName == undefined) {
                reportInfo.value.reportName = pageList[0].reportName
              }
              if (reportInfo.value.cycleType == undefined) {
                reportInfo.value.cycleType = pageList[0].cycleType
              }
              //if(type=='edit' || type == 'see' || type == 'preview' || type == 'add'){
              updateViewportRatio(Number(pageList[0].viewportRatio))

              const newSlides = JSON.parse(localStorage.getItem('newSlides') || '{}')
              if (newSlides.length > 0) {
                slidesStore.setSlides(newSlides)
              }

              else {
                slidesStore.setAllSlides(pageList)
                slidesStore.setSlides(pageList.slice(0, localStorage.getItem('REPORT_PER_PAGE')))
              }

              //snapshotStore.initSnapshotDatabase(slidesStore)
              //}

            } else {
              if (type == 'see') {
                proxy?.$modal.msgError(getLangLabel('REPORT_DETAIL_NO_DATA'));
              }
            }
          }
          loading.value = false
        }

      })


    }

    // 使用路由的beforeEach导航守卫来监听路由变化
    // router.beforeEach((to, from, next) => {
    //   if (from.path == '/subscription/cycle-list') {
    //     // 如果路由发生变化，则刷新页面
    //     window.location.reload();
    //   }
    //   next();
    // });

    onBeforeMount(() => {
      if (window.location.href.indexOf("#reloaded") == -1 && route.path !== '/viewReport/see') {// 查看报告页面不再刷新
        window.location.href = window.location.href + "#reloaded";
        window.location.reload();
      }
      // const emptySlide: Slide = {
      //   id: nanoid(10),
      //   elements: [],
      //   background: {
      //     type: 'solid',
      //     color: theme.value.backgroundColor,
      //   },
      //   pageType: '1',
      //   formStatus: '',
      //   authFlag: ''
      // }

      // slidesStore.updateSlideIndex(0)
      // mainStore.setActiveElementIdList([])
      // slidesStore.setSlides([emptySlide])
    })

    watch(isEditing, (newVal) => {
      if (newVal && inputRef.value) {
        inputRef.value.focus();
      }
    })

    const handleBeforeUnload = () => {
      localStorage.removeItem('version');
      localStorage.removeItem('newSlides');
    }

    // 发送日志请求的函数
    const sendLog = async () => {
      if (getDecryptRouteParam().reportId || iframeParam.get('reportId')) {
        sendVisitLog({ type: '0', busiId: getDecryptRouteParam().reportId || iframeParam.get('reportId') });
      }
    };
    //编辑页面标题
    const pageTitle = computed(() => currentSlide.value?.pageTitle || '')

    const handleInputPageTitle = (value: any) => {

      reportInfo.value.cycleValue = value
    }

    // 设置画布尺寸（宽高比例）
    const updateViewportRatio = (value: number) => {
      slidesStore.setViewportRatio(value)
    }

    const isFullscreen = ref(false)

    const editFullScreen = async () => {
      const api = getFullscreenApi()
      isFullscreen.value = !!api.element
      if (isFullscreen.value) {
        api.exit?.call(document)
        console.log('全屏退出了')
      } else {
        console.log('全屏了呗')
        api.request?.call(document.documentElement)
        //const _slides = JSON.parse(JSON.stringify(slides.value));
        const _slides = [...JSON.parse(JSON.stringify(slides.value)), ...JSON.parse(JSON.stringify(allSlides.value.slice(slidePageNo.value * localStorage.getItem('REPORT_PER_PAGE'))))]
        localStorage.setItem("newSlides", JSON.stringify(_slides as any));
        /**全屏日志 */
        addReportStatistics({ opType: '4', busiId: reportInfo.value.reportId });
      }

      //首页快照
      let indexPageBase64 = await getIndexPageBase64();
      const _slides = JSON.parse(JSON.stringify(slides.value));
      const cycleValue = reportInfo.value.cycleValue;
      console.log('临时的版本号是多少--', cycleValue)

      _slides.forEach((item: any, key: number) => {
        item.pageSort = key
        item.elements = JSON.stringify(item.elements)
        item.background = JSON.stringify(item.background)
        item.serviceId = item.serviceId ? item.serviceId : '';
      })

      mainStore.setTempCycleId(saveCycleId.value)

      if (route.path.includes('edit')) {
        enterScreening()
      }
      else {
        enterScreening()
      }

    }

    //根据版本获取详情
    const updateReportDetal = (id: any) => {
      let selectedOption = cycleLangList.value.find(option => option.cycleId === id);
      console.log('获取的版本是什么---', reportInfo.value.cycleValue)
      reportInfo.value.cycleValue = selectedOption.cycleValue;
      reportInfo.value.cycleId = selectedOption.cycleId;
      loading.value = true;

      localStorage.setItem("version", reportInfo.value.cycleValue);
      getDetailInfo();
    }
    const watchReportList = () => {
      const encryptParams: any = encrypt(JSON.stringify({
        type: 'report',
        name: 'second',
        source: 'market',
        reportName: reportInfo.value.reportName
      }));
      if ('myCreateReport' == getDecryptRouteParam().from) {
        localStorage.removeItem('newSlides');
        localStorage.removeItem('version');
        router.push({ path: '/subscription/my-report', query: { p: encryptParams } });
      } else if ('workspace' == getDecryptRouteParam().from) {
        localStorage.removeItem('newSlides');
        localStorage.removeItem('version');
        router.push({ path: '/index' });
      } else {
        goBack();
      }
      //router.push({ path: '/subscription/my-report', query: { name: 'second' } });

    }


    const pdfThumbnailsRef = ref<HTMLElement>()
    const rangeType = ref<'all' | 'current'>('all')
    const count = ref(1)
    const range = ref<[number, number]>([1, slides.value.length])

    const format = ref<'jpeg' | 'png'>('jpeg')
    const quality = ref(1)
    const ignoreWebfont = ref(true)
    //const padding = ref(true)
    const { exportImage } = useExport()

    const renderSlides = computed(() => {
      if (rangeType.value === 'all') return allSlides.value
      if (rangeType.value === 'current') return [currentSlide.value]
      return slides.value.filter((item, index) => {
        const [min, max] = range.value
        return index >= min - 1 && index <= max - 1
      })
    })


    const expPDF = () => {
      console.log('导出pdf', pdfThumbnailsRef.value)
      if (!pdfThumbnailsRef.value) return
      const pageSize = {
        width: 1600,
        height: rangeType.value === 'all' ? 1600 * viewportRatio.value * count.value : 1600 * viewportRatio.value,
        margin: 1
      }

      print(pdfThumbnailsRef.value, pageSize)
    }


    const expImage = () => {
      //eventBus.emit('exportPdf','');
      if (!pdfThumbnailsRef.value) return
      exportImage(pdfThumbnailsRef.value, format.value, quality.value, ignoreWebfont.value, reportInfo.value.reportName)
    }

    watch(() => props.updateReportInfo, (newVal) => {

      reportInfo.value.reportName = newVal.reportName;
      reportInfo.value.reportId = newVal.id;
      reportInfo.value.cycleValue = newVal.cycleValue;
      reportInfo.value.reportType = newVal.reportType;
      tempCycleId.value = newVal.cycleId;
    })


    // 全屏状态变化处理函数
    const handleFullscreenChange = () => {
      isFullscreen.value = document.fullscreenElement !== null
      if (!isFullscreen.value) {
        //console.log('检测到全屏退出操作！')
        // 这里可以添加退出全屏后的业务逻辑
      }
    }


    // 获取全屏 API 前缀（兼容不同浏览器）
    const getFullscreenApi = () => {
      const doc = document.documentElement
      return {
        request: doc.requestFullscreen
          || doc.webkitRequestFullscreen
          || doc.mozRequestFullScreen
          || doc.msRequestFullscreen,
        exit: document.exitFullscreen
          || document.webkitExitFullscreen
          || document.mozCancelFullScreen
          || document.msExitFullscreen,
        element: document.fullscreenElement
          || document.webkitFullscreenElement
          || document.mozFullScreenElement
          || document.msFullscreenElement,
        event: 'fullscreenchange' in document ? 'fullscreenchange' :
          'webkitfullscreenchange' in document ? 'webkitfullscreenchange' :
            'mozfullscreenchange' in document ? 'mozfullscreenchange' :
              'MSFullscreenChange'
      }
    }

    const channelB = new BroadcastChannel('my-channel1');

    channelB.onmessage = async (msg) => {
      //console.log('接收到消息=======9999',msg.data);
      if (msg.data == 'repeat') {
        ElMessageBox.alert('该组件已存在，请勿重复添加！', '提示', {
          confirmButtonText: '确定',
          type: 'warning'
        });
      } else if (msg.data == 'saveComp' || msg.data == 'deleteComp') {
        // await getDefaultHomePage().then(res => {
        //   if (!!res.data) {
        //     homeStore.setLayout(JSON.parse(res.data.content).layout)
        //     if(msg.data == 'saveComp') {
        //       proxy?.$modal.msgSuccess("添加成功");
        //     }
        //   }
        // });
        homeStore.setLayout(JSON.parse(msg.data))
        //proxy?.$modal.msgSuccess(setLangLabel("WB-INDEX-STATE-0013"));
      } else {
        homeStore.setLayout(JSON.parse(msg.data))
        //proxy?.$modal.msgSuccess(setLangLabel("WB-INDEX-STATE-0013"));
      }
    };

    //判断有多少个iframe和card
    const getTime = () => {

      const slidesList = slides.value;
      if (slidesList.length > 0) {
        const cardCount = slidesList.reduce((total, item) => {
          return total + item.elements.filter(child => child.type === 'card').length;
        }, 0);
        const iframeCount = slidesList.reduce((total, item) => {
          return total + item.elements.filter(child => child.type === 'report').length;
        }, 0);

        return (cardCount + iframeCount) * 3000;
      }
    }

    //将iframe内容转变成图片在插入到pdf中
    const imgInfo = async (base64Data: any, pdf: any, width: any, height: any) => {
      // 解析 base64 中的 MIME 类型和数据部分
      const [mimePart, base64] = base64Data.split(';base64,');
      const mimeType = mimePart.split(':')[1];

      // 将 base64 转换为 Blob
      const byteString = atob(base64);
      const arrayBuffer = new ArrayBuffer(byteString.length);
      const uintArray = new Uint8Array(arrayBuffer);
      for (let i = 0; i < byteString.length; i++) {
        uintArray[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([arrayBuffer], { type: mimeType });

      // 创建图片对象用于获取尺寸
      const img = new Image();
      img.src = URL.createObjectURL(blob);

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      console.log('img.src---', img.src)
      // 添加图片到 PDF
      pdf.addImage(img.src, mimeType.split('/')[1].toUpperCase(), 0, 0, width, height);
    }
    const waitTime = ref(0);
    /**
     * pdf导出|等待十秒|每张幻灯片2秒|预计算出等待时间
     */
    let clearInterTag: any = null;
    const loadSlideNum = ref(false)
    const loadSlidePage = ref(0);
    const loadSlideTotal = ref(0)
    const exportToPDF = () => {
      pdfLoading.value = true;
      const pageContainers = document.querySelectorAll('.page-item');
      waitTime.value = Number(localStorage.getItem('FILE_WAIT_TIME')) / 1000;
      getDetailInfo(true);
      addReportStatistics({ opType: '5', busiId: reportInfo.value.reportId });

      const downFileStart = async () => {
        // ==============================================
        // 【关键】强制修复所有图片跨域 + 清除304缓存
        // ==============================================
        document.querySelectorAll('img').forEach(img => {
          if (img.src.includes('tos.trinasolar.com')) {
            img.crossOrigin = 'anonymous';
            if (!img.src.includes('t=')) {
              img.src += (img.src.includes('?') ? '&' : '?') + 't=' + Date.now();
            }
          }
        });

        // 等待图片重新加载完成
        await new Promise(resolve => setTimeout(resolve, 300));

        const pdf = new jsPDF('l', 'mm', [210, 160]);
        const pageWidth = 210;

        for (let i = 0; i < pageContainers.length; i++) {
          const container = pageContainers[i];
          if (i > 0) pdf.addPage();

          const canvas = await html2canvas(container, {
            scale: 2,
            useCORS: true,
            allowTaint: false,
            removeContainer: true,
            logging: false
          });

          const imgHeight = (canvas.height * pageWidth) / canvas.width;
          const imgData = canvas.toDataURL('image/jpeg', 0.8);
          pdf.setPage(i + 1);
          pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, imgHeight);
          loadSlidePage.value = i + 1;
        }

        await pdf.save(`${reportInfo.value.reportName}.pdf`, { returnPromise: true });
        loadSlideNum.value = false;
      };

      clearInterTag = setInterval(() => {
        if (waitTime.value > 1) {
          waitTime.value--;
        } else {
          pdfLoading.value = false;
          loadSlideNum.value = true;
          loadSlidePage.value = 0;
          loadSlideTotal.value = pageContainers.length;
          clearInterval(clearInterTag);
          downFileStart();
        }
      }, 1000);
    };


    // 格式化日期时间
    const formatDateTime = (date) => {
      return date.toLocaleTimeString() + '.' + date.getMilliseconds().toString().padStart(3, '0');
    };

    // 调用接口函数判断是否锁定编辑
    const getLock = async () => {

      const { reportId, cycleId } = reportInfo.value;

      let params = { reportId, cycleId };

      await checkReportLock(params);

    }

    //新建判断锁
    const getAddLock = async () => {

      const id = getDecryptRouteParam().from !== 'workspace' ? reportId : reportInfo.value.reportId;
      const cycleId = !!tempCycleId ? tempCycleId.value : saveCycleId.value;

      let params = { reportId: id, cycleId };

      await checkReportLock(params);

    }

    // 更新间隔
    const updateInterval = () => {
      if (intervalSeconds.value < 10) {
        intervalSeconds.value = 10;
      }
      clearInterval(timer);
      clearInterval(countdownTimer);
      if (type === 'add') {
        startInterval2()
      }
      else {
        startInterval();
      }

    };

    // 倒计时逻辑
    const startCountdown = () => {
      countdown.value = intervalSeconds.value;
      countdownTimer = setInterval(() => {
        if (countdown.value > 0) {
          countdown.value--;
        } else {
          countdown.value = intervalSeconds.value;
        }
      }, 1000);
    };

    // 启动定时器
    const startInterval = () => {
      startCountdown();
      // 设置定时调用
      timer = setInterval(getLock, intervalSeconds.value * 1000);
    };

    // 启动定时器
    const startInterval2 = () => {
      startCountdown();
      // 设置定时调用
      timer = setInterval(getAddLock, intervalSeconds.value * 1000);
    };

    const queryTypes = ref('0');

    const getReporInfo = (list: any) => {
      let obj = { reportName: '', cycleId: '' }
      list && list.reportLangList?.forEach((item: any) => {
        if (item.langType === langType) {
          obj.reportName = item.reportName;
        }
      })
      return obj
    }
    const currentLangText = ref('');
    onMounted(async () => {
      if (saveType === 'edit') {
        queryTypes.value = '1'
      }
      if (saveType === 'edit' || saveType === 'add') {
        startAutoSaveFile()
      }
      if (!!reportId || iframeParam.get('reportId')) {
        console.log('saveType==\'add\'---', saveType, saveType === 'edit' ? getDecryptRouteParam().cycleId : null)
        const cycleIdValue = (saveType === 'edit' || saveType === 'see') ? getDecryptRouteParam().cycleId || iframeParam.get('cycleId') : '0';

        await getReportBasicInfoLang({ reportId: reportId || iframeParam.get('reportId'), cycleId: cycleIdValue || iframeParam.get('cycleId'), cycleValue: tempCycleValue.value || getDecryptRouteParam().cycleValue || iframeParam.get('cycleValue'), queryType: queryTypes.value || iframeParam.get('queryType'), langConfigId: getDecryptRouteParam().langConfigId || iframeParam.get('langConfigId') }).then(res => {
          if (res.code == 200) {
            const reportBaseInfo = getReporInfo(res.data);
            document.title = type === 'see' || type === 'preview' ? reportBaseInfo.reportName + getLangLabel('DATA-COMMON-0096') : type === 'edit' ? reportBaseInfo.reportName + '' : getLangLabel('DATA-COMMON-0097');
            reportInfo.value = res.data;

            reportInfo.value.reportName = reportBaseInfo.reportName;
            reportInfo.value.reportId = reportId;
            if (reportInfo.value.reportLangList.length > 0) {
              const currentLangList = reportInfo.value.reportLangList.filter(item => item.langType === langType);
              currentLangText.value = currentLangList[0].langText;
              console.log('获取页面的预览呀---', currentLangList[0].langText)
            }
            mainStore.setTempCycleId(reportInfo.value.cycleId);
            saveCycleId.value = reportInfo.value.cycleId;
            slidesStore.setReportName(reportBaseInfo.reportName)
          }
        });
      }
      else {
        if (!!reportInfo.value.reportId) {
          await getReportBasicInfoLang({ reportId: reportInfo.value.reportId, cycleId: reportInfo.value.cycleId, cycleValue: tempCycleValue.value || getDecryptRouteParam().cycleValue, queryType: queryTypes.value, langConfigId: getDecryptRouteParam().langConfigId }).then(res => {
            if (res.code == 200) {

              const reportBaseInfo = getReporInfo(res.data);
              reportInfo.value.reportName = reportBaseInfo.reportName;
              reportInfo.value.cycleId = reportBaseInfo.cycleId;
              document.title = type === 'see' || type === 'preview' ? reportBaseInfo.reportName + getLangLabel('DATA-COMMON-0096') : type === 'edit' ? reportBaseInfo.reportName + '' : getLangLabel('DATA-COMMON-0097');
              reportInfo.value = res.data;
              mainStore.setTempCycleId(reportInfo.value.cycleId);
              saveCycleId.value = reportInfo.value.cycleId;
              slidesStore.setReportName(reportBaseInfo.reportName)
            }
          });
        }
      }

      // 新增、编辑、预览页面周期回显
      switch (reportInfo.value.cycleType) {

        case '0':
          yearValue.value = reportInfo.value.cycleValue !== "" ? reportInfo.value.cycleValue : !!tempCycleValue.value ? tempCycleValue.value : null;
          break;
        case '1':
          halfYearValue.value = reportInfo.value.cycleValue !== "" ? reportInfo.value.cycleValue : !!tempCycleValue.value ? tempCycleValue.value : null;
          break;
        case '2':
          quarterValue.value = reportInfo.value.cycleValue !== "" ? reportInfo.value.cycleValue : !!tempCycleValue.value ? tempCycleValue.value : null;
          break;
        case '3':
          monthValue.value = reportInfo.value.cycleValue !== "" ? reportInfo.value.cycleValue : !!tempCycleValue.value ? tempCycleValue.value : null;
          break;
      }

      const encryptParams1: any = encrypt(JSON.stringify({
        type: 'report',
        name: 'second',
        source: 'market',
        reportName: reportInfo.value.reportName
      }));

      const encryptParams2: any = encrypt(JSON.stringify({
        reportId: getDecryptRouteParam().reportId,
        reportName: reportInfo.value.reportName,
        type: reportInfo.value.cycleType,
        langConfigId: getDecryptRouteParam().langConfigId
      }));

      console.log('getDecryptRouteParam().from==', getDecryptRouteParam().from)
      switch (getDecryptRouteParam().from) {
        case 'list':
          backUrl.value = { path: '/subscription/my-report' };
          break;
        case 'myCreateReport':
          backUrl.value = { path: '/subscription/my-report', query: { p: encryptParams1 } };
          break;
        case 'cycle':
          backUrl.value = { path: '/subscription/cycle-list', query: { p: encryptParams2 } };
          break;
        case 'workspace':
          backUrl.value = { path: '/index' };
          break;
        default:
          backUrl.value = '';
          break;
      }

      if (!!tempCycleValue.value) {
        yearValue.value = tempCycleValue.value;
        halfYearValue.value = tempCycleValue.value;
        quarterValue.value = tempCycleValue.value;
        monthValue.value = tempCycleValue.value;
      }

      //获取详情信息
      if (type == 'edit' || type == 'see' || type == 'preview') {
        getDetailInfo()
      }

      mainStore.setAvailableFonts()

      //快捷键ctrl+s保存
      window.addEventListener('keydown', saveSlidesCon)

      //如果是详情页面记录访问日志
      if (type == 'see') {
        nextTick(() => {
          sendLog();
          getVersionList()
        });
      }

      window.addEventListener('beforeunload', handleBeforeUnload);

      const api = getFullscreenApi()
      document.addEventListener(api.event, handleFullscreenChange)
      handleFullscreenChange()

      if (type === 'edit') {
        startInterval();
      }
      console.log('缓存的数据最新是什么---', JSON.parse(localStorage.getItem('newSlides') || '{}'))

      if (getDecryptRouteParam().isScreen == '1') {
        nextTick(() => {
          editFullScreen();
        });
      }

      // 获取报告不可见页面列表
      listReportShowPage()

      // 页面历史版本恢复
      // eventBus.on('handleRecover', () => {
      //   // 检查是否有未保存的内容 - 通过比较当前slides与缓存的原始数据
      //   const hasUnsavedContent = () => {
      //     // 如果没有缓存数据，认为没有未保存的内容
      //     if (!cachePageList.value || cachePageList.value.length === 0) {
      //       return false
      //     }

      //     // 如果当前slides数量与缓存数量不一致，认为有未保存的内容
      //     if (slidesStore.slides.length !== cachePageList.value.length) {
      //       return true
      //     }

      //     // 比较每个slide的内容是否相同
      //     return slidesStore.slides.some((currentSlide, index) => {
      //       const cachedSlide = cachePageList.value[index]
      //       if (!cachedSlide) return true

      //       // 比较关键属性
      //       return JSON.stringify(currentSlide.elements) !== JSON.stringify(cachedSlide.elements) ||
      //         JSON.stringify(currentSlide.background) !== JSON.stringify(cachedSlide.background) ||
      //         currentSlide.pageShow !== cachedSlide.pageShow
      //     })
      //   }

      //   if (hasUnsavedContent()) {
      //     // 提示用户保存已修改的内容
      //     proxy?.$modal?.confirm('检测到您有未保存的修改，是否先保存当前内容？', '提示', {
      //       confirmButtonText: '保存',
      //       cancelButtonText: '不保存',
      //       type: 'warning'
      //     }).then(() => {
      //       // 用户选择保存，先执行保存操作
      //       saveSlides('0').then(() => {
      //         // 保存成功后再恢复
      //         getDetailInfo()
      //         proxy?.$modal?.msgSuccess('保存并恢复成功')
      //       }).catch(() => {
      //         proxy?.$modal?.msgError('保存失败，恢复已取消')
      //       })
      //     }).catch(() => {
      //       // 用户选择不保存，直接恢复
      //       getDetailInfo()
      //       proxy?.$modal?.msgSuccess('恢复成功')
      //     })
      //   } else {
      //     // 没有未保存的内容，直接恢复
      //     getDetailInfo()
      //     proxy?.$modal?.msgSuccess('恢复成功')
      //   }
      // })
      eventBus.on('handleRecover', () => {
        // 检查是否有未保存的内容 - 通过比较当前slides与缓存的原始数据
        const hasUnsavedContent = () => {
          // 如果没有缓存数据，认为没有未保存的内容
          if (!cachePageList.value || cachePageList.value.length === 0) {
            return false
          }

          // 如果当前slides数量与缓存数量不一致，认为有未保存的内容
          if (slidesStore.slides.length !== cachePageList.value.length) {
            return true
          }

          // 比较每个slide的内容是否相同
          return slidesStore.slides.some((currentSlide, index) => {
            const cachedSlide = cachePageList.value[index]
            if (!cachedSlide) return true

            // 比较关键属性
            return JSON.stringify(currentSlide.elements) !== JSON.stringify(cachedSlide.elements) ||
              JSON.stringify(currentSlide.background) !== JSON.stringify(cachedSlide.background) ||
              currentSlide.pageShow !== cachedSlide.pageShow
          })
        }

        if (hasUnsavedContent()) {
          // 提示用户保存已修改的内容
          proxy?.$modal?.msgError('检测到您有未保存的修改内容，请先保存当前内容再进行恢复操作。')
        } else {
          // 没有未保存的内容，直接恢复
          getDetailInfo()
          proxy?.$modal?.msgSuccess('恢复成功')
        }
      })
    });
    const autoSaveFileTag = ref();
    const startAutoSaveFile = () => {
      let waitTime = localStorage.getItem('FILE_AUTO_SAVE_TIME') * 60 * 1000;
      console.log(waitTime, '等待时间')
      autoSaveFileTag.value = setInterval(() => {
        saveSlides('0', 'autoSave')
      }, waitTime)
    }

    onUnmounted(() => {
      eventBus.off('handleRecover')

      window.removeEventListener('beforeunload', handleBeforeUnload);
      const api = getFullscreenApi()
      document.removeEventListener(api.event, handleFullscreenChange);
      channelB.close();

      if (type === 'edit' || type === 'add') {
        clearInterval(timer);
        clearInterval(countdownTimer);
        clearInterval(autoSaveFileTag.value)
      }
    });

    const cacheLangCon = ref(localStorage.getItem('userLangCon'))

    //国际化语言赋值
    const setLangLabel = (id: string) => {
      let langCon = cacheLangCon.value;
      return setLangId(langCon, id)
    }

    //监听缓存变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value = newValue;
    });
    //正在加载报告，请稍后...
    const loadingTipText1 = ref(setLangLabel("RP0001-86"))
    //正在导出报告，请稍后...
    const loadingTipText2 = ref(setLangLabel("RP0001-34"))

    // 获取报告不可见页面列表
    const listReportShowPage = async () => {
      const pStr = route.query.p as string
      const p = JSON.parse(pStr);
      const { reportId, cycleId } = p;
      const params = { reportId, cycleId }
      reportShowPageList.value = []
      try {
        const { data, code } = await getListReportShowPage(params as any)
        if (code === 200) {
          reportShowPageList.value = data || [];
        } else {
          proxy?.$modal?.msgError('获取报告不可见页面列表失败')
        }
      } catch (error) {
        console.error('获取报告不可见页面列表异常：', error)
        reportShowPageList.value = [];
      }
    }

    const updatePageToShow = async (updateTime: string) => {
      try {
        const pStr = route.query.p as string
        const p = JSON.parse(pStr);
        const { reportId, cycleId } = p;
        const payload = { reportId, cycleId, updateTime }
        const { code } = await updateReportPageToShow(payload)
        if (code === 200) {
          proxy?.$modal?.msgSuccess('更新成功')
          getDetailInfo()
        } else {
          proxy?.$modal?.msgError('更新失败')
        }
      } catch (error) {
        console.error('更新失败：', error)
      } finally {
        listReportShowPage()
        reportShowPageUpdateTime.value = ''
      }
    }

    return {
      reportShowPageUpdateTime,
      reportShowPageList,
      listReportShowPage,
      updatePageToShow,

      isVisibleHideSlide,
      redo,
      undo,
      showGridLines,
      showRuler,
      hotkeyDrawerVisible,
      importSpecificFile,
      setDialogForExport,
      enterScreening,
      enterScreeningFromStart,
      createSlide,
      deleteSlide,
      toggleGridLines,
      toggleRuler,
      resetSlides,
      goIssues,
      goBack,
      slides,
      saveSlides,
      monthValue,
      yearValue,
      quarterValue,
      disabledQuarter,
      halfYearValue,
      disabledHalfYear,
      dateValue,
      reportId,
      cycleId,
      imageThumbnailsRef,
      reportPreview,
      isViewScreen,
      changeCycle,
      quarterPickerHRef,
      quarterPickerQRef,
      currentSlide,
      reportInfo,
      pageTitle,
      handleInputPageTitle,
      updateViewportRatio,
      viewportRatio,
      comparegoBack,
      dialogVisible,
      handleClose,
      confirmPage,
      isViewReport,
      screenFlag,
      editFullScreen,
      loading,
      tempCycleValue,
      tempCycleId,
      fullscreenLoading,
      backUrl,
      watchReportList,
      noAuth,
      expPDF,
      count,
      pdfThumbnailsRef,
      savedialogVisible,
      openSaveSlides,
      handleSaveClose,
      openInfoSet,
      isEditing,
      editableTitle,
      startEditing,
      finishEditing,
      versionList,
      cycleLangList,
      updateReportDetal,
      inputRef,
      expImage,
      renderSlides,
      exportToPDF,
      pdfLoading,
      setLangLabel,
      loadingTipText1,
      loadingTipText2,
      getDecryptRouteParam,
      currentLangText,
      waitTime,
      loadSlideNum,
      loadSlidePage,
      loadSlideTotal,
      getNewDataFromIndexedDB
    }
  },
})
</script>
<style lang="scss">
.toggle-hide-slide {
  padding-left: 10px;
  color: #171A1D;
  display: inline-flex;
  align-items: center;
  font-family: "PingFangSC-Medium", "PingFang SC Medium", "PingFang SC";
}

.select-version-options {
  display: inline-block;
  font-size: 14px;
  padding-left: 30px;
  color: #171A1D;
  font-family: "PingFangSC-Medium", "PingFang SC Medium", "PingFang SC";

  .el-select__selected-item {
    font-size: 14px;
  }
}

.ant-modal-wrap.message-pop .ant-modal {
  border-radius: 2px;

  .ant-modal-content {
    background: transparent;
  }

  .ant-modal-body {
    padding: 10px;
    background: linear-gradient(#e8ded4 0%, #e6e6e6 20%, #fff 100%);
    border-radius: 2px;
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

.edit-report-name {
  width: 40px;
  height: 20px;
  background: url('@/assets/report/eidtTitle.svg') left top no-repeat;
  background-size: 100% 100%;
  cursor: pointer;
}

.version-input {
  margin-left: 20px;

  .version-name {
    font-size: 14px;
    margin-right: 5px;
  }
}

.thumbnails {
  border-right: solid 1px $borderColor;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  user-select: none;
}

.thumbnails-view {
  //text-indent: 10000px;
  //width:1600px;
  //border:1px solid #f00;
  position: fixed;
  left: -10000px;
  top: -10000px;
  //z-index: 10000;
  overflow: scroll;
  height: 100%;

  .page-item {
    min-height: 297mm;
    /* A4 高度 */
    width: 210mm;
    /* A4 宽度 */
    //padding: 20mm;
    //margin: 0 10mm;
    //border: 1px solid #ccc;
    break-inside: avoid;
    /* 防止分页 */
  }
}

.editor-header {
  position: relative;
  background-color: #fff;
  user-select: none;
  border-bottom: 1px solid $borderColor;
  display: flex;
  padding: 0 10px;
  align-items: center;
  height: 64px;

  .left {

    //width: calc(100% - 870px);
    h1 {
      width: 100%;
    }

    justify-content: start;
  }
}

.left,
.right {
  display: flex;
  justify-content: center;
  align-items: center;
}

.menu-item {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 14px;
  padding: 0 10px;
  transition: background-color $transitionDelay;
  cursor: pointer;

  .text {
    margin-left: 4px;
  }
}

.left .menu-item:hover {
  background-color: $lightGray;
}

.center {
  font-size: 14px;
  line-height: 40px;
}

.optBtn {
  display: flex;
  margin-right: 10px;

  div {
    margin-left: 12px;
    cursor: pointer;
    color: var(--el-color-primary);

    &:hover {
      color: var(--el-color-primary);
    }
  }
}

.report-cycle {
  display: flex;
  align-items: center;
  font-size: 14px;

  .tit {
    color: #333;
    width: 50px;
    margin-left: 10px;
  }

  :deep(.el-date-editor.el-input, .el-date-editor.el-input__wrapper) {
    width: 130px;
    line-height: 30px;

    .el-input__inner {
      font-size: 12px !important;
    }
  }
}

.title-center {
  position: absolute;
  left: 50%;
  transform: translate(-50%, 0);
  max-width: 700px;
}

.report-title {
  font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
  font-size: 18px;
  color: #171A1D;
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: start;

  &.title-logo {
    &:before {
      display: inline-block;
      content: "";
      margin: 0 10px;
      width: 101px;
      height: 26px;
      background: url("@/assets/logo/Logo.png") left top no-repeat;
      background-size: 100% 100%;
    }
  }

  .report-title-text {
    padding-left: 7px;
    display: flex;
    align-items: center;
  }

  //.report-title-text:before{
  //  margin-right: 2px;
  //  content: "";
  //  display: inline-block;
  // //background: url('@/assets/report/titleLogo.png') left top no-repeat;
  //  width: 28px;
  //  height: 28px;
  //
  //}
  .no-border::before {
    display: none;
  }

  .el-textarea {
    margin-left: 10px;
  }
}

.save,
.prview,
.pdf,
.info {
  width: 24px;
  height: 24px;
  text-indent: -5000px;
  cursor: pointer;
}

.cancle {
  width: 20px;
  height: 20px;
  text-indent: -5000px;
  margin-right: 8px;
  display: inline-block;
  cursor: pointer;
}

.cancle {
  background: url('@/assets/report/iconBack.svg') left top no-repeat;
  background-size: 100% 100%;
}

.save {
  background: url('@/assets/report/save.svg') left top no-repeat;
  background-size: 100% 100%;
}

.prview {
  background: url('@/assets/report/prview.svg') left top no-repeat;
  background-size: 100% 100%;
}

.pdf {
  background: url('@/assets/report/export.svg') left top no-repeat;
  background-size: 100% 100%;
}

.info {
  background: url('@/assets/report/infoSet.svg') left top no-repeat;
  background-size: 100% 100%;
}

.rightGroup {
  display: flex;
}

.disbled-pdf {
  opacity: 0.5;
  cursor: none;
  pointer-events: none;
}

.fullScreen {
  background: url('@/assets/report/fullScreenWhite.svg') -8px center no-repeat;
  background-color: var(--el-color-primary);
  color: #fff;
  padding: 6px 10px 6px 30px;
  background-size: 45% 45%;
  border-radius: 5px;
  width: 100px;
  margin-left: 20px;

  &:hover {
    color: #E0E9FD;
    cursor: pointer;
  }
}

.prview-header {
  border-bottom: 1px solid #d9d9d9 !important;

  .optBtn div {
    cursor: default;
  }
}

.optBtn div.row {
  width: 200px;
  display: flex;
  align-items: center;
  margin-bottom: 0;

  div {
    color: #333;
  }

  .ant-select {
    margin-left: 0;
  }
}

.tipMessage {
  div {
    text-align: center;
  }

  .btn-group {
    padding: 10px 0 5px 0;
    border-top: 1px solid #dde5ed;
    text-align: right;

  }

  p.title-text {
    display: flex;
    align-items: center;

    &::before {
      margin-right: 5px;
      content: "";
      display: inline-block;
      width: 24px;
      height: 24px;
      background: url(../../../../assets/icons/svg/warning.svg) left top no-repeat;
      background-size: 100% 100%;
    }
  }
}

.viewReport-opt {
  display: flex;
  align-items: center;

  .prview,
  .pdf {
    cursor: pointer;
    margin-left: 25px;
  }
}

.report-title-left {
  display: flex;
  align-items: center;

  .left-top-edit {
    display: flex;
    align-items: center;
  }

  .el-button {
    margin-right: 20px;
  }

  :deep(.el-input__inner) {
    font-size: 18px !important;
    color: #171A1D;
  }
}

.see-title {
  display: flex;
  align-items: center;
}

:deep(.ant-modal .el-message-box) {
  border-width: 2px;
  box-shadow: none;

  .ant-modal-content {
    background: linear-gradient(#e8ded4 0%, #e6e6e6 20%, #fff 100%);
  }
}
</style>
