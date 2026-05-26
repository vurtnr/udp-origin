<template>
  <div class="pptist-editor" :style="{width:zoomRatio>1.5?windowWid>2000&&windowWid<3000?'':windowWid+'px':''}">
    <EditorHeader class="layout-header" :isView="isView" showName="edit" :updateReportInfo="updateReportInfo" v-if="$route.params.type == 'add' || $route.params.type == 'edit'" @openReportInfoConfig="openReportInfoConfig" />
    <div class="layout-content" :class="{'layout-preview':isView}">
      <div v-if="isView" class="preview-wrap">
        <div class="layout-content-center" :class="{'layout-content-center-preivew':isView}">
          <CanvasTool class="center-top" v-if="!isView" />
          <EditorHeader
            class="layout-header"
            :isView="!isView"
            showName="prview-header"
            v-if="$route.params.type == 'see' || $route.params.type == 'preview'"
          />
          <div class="no-auth" v-if="noAuth">
            <img src="../../../assets/images/tianhe/disabled.png" width="128" height="128" alt="">
            <p>{{shelvesStatus==='12'?'权限被回收':'暂未上架'}}</p>
            <div v-if="shelvesStatus==='12'">
            <p><span style="font-weight: 700;">【{{reportName}}】</span>权限已被回收，请申请后再进行使用。</p>
            <el-button type="primary" @click="applyReport">前往申请 >></el-button>
            </div>
          </div>
          <div class="right-parent-wrap" v-else>
            <Thumbnails class="layout-content-left" :isView="isView" :isShowAddBtn="true"/>
            <div class="right-wrap">
              <CanvasIndex class="center-body 11" ref="centerBody1"  :isView="isView" :style="{ height: `calc(100% - ${isView?remarkHeight:remarkHeight + 40}px)`}" :class="{'center-body-viewReport':$route.path.includes('viewReport')}"/>
              <Remark class="center-bottom" v-if="!!pageDesc"/>
              <div class="bottom-group">
                <div class="row" v-if="!isViewReport">
                  <div style="flex: 4;">
                    {{setLangLabel('RP0001-20')}}：
                  </div>
                  <Select v-if="!isViewReport"  :disabled="isView" style="flex: 3;" :value="viewportRatio" @change="(value:any) => updateViewportRatio(value)"> <!-- any: number - 画布宽高比例值 -->
                    <SelectOption :value="0.5625">{{setLangLabel('RP0001-21')}} 16 : 9</SelectOption>
                    <SelectOption :value="0.75">{{setLangLabel('RP0001-22')}} 4 ：3</SelectOption>
                  </Select>
                </div>
                <div class="right-handler">
                  <span class="viewport-size-small" @click="scaleCanvas('-')" />
                  <Popover trigger="click" v-model:visible="canvasScaleVisible">
                    <template #content>
                      <div class="viewport-size-preset">
                        <div class="preset-item" v-for="item in canvasScalePresetList" :key="item" @click="applyCanvasPresetScale(item)">{{item}}%</div>
                      </div>
                    </template>
                    <span class="text">{{canvasScalePercentage}}</span>
                  </Popover>
                  <span class="viewport-size-big" @click="scaleCanvas('+')" />
                  <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-53')">
                    <span class="viewport-full-screen" @click="resetCanvas()" />
                  </Tooltip>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Toolbar class="layout-content-right" v-if="!isView" />
      </div>
      <div v-else class="layout-warp">
        <Thumbnails class="layout-content-left" :isView="isView" :isShowAddBtn="true"/>
        <div class="layout-content-center" :class="{'layout-content-center-preivew':isView}">
          <CanvasTool class="center-top" v-if="!isView" />
          <EditorHeader
            class="layout-header"
            :isView="!isView"
            showName="prview-header"
            v-if="$route.params.type == 'see' || $route.params.type == 'preview'"
          />

          <CanvasIndex class="center-body 22" ref="centerBody2" :isView="isView" :style="{ height: `calc(100% - ${isView?remarkHeight:remarkHeight + 80}px)` }" :class="{'center-body-viewReport':$route.path.includes('viewReport')}"/>
          <Remark class="center-bottom" />
          <div class="bottom-group">
            <div class="row" v-if="!isViewReport">
              <div style="flex: 4;">
                {{setLangLabel('RP0001-20')}}：
              </div>
              <Select v-if="!isViewReport" style="width:150px" :value="viewportRatio" @change="(value:any) => updateViewportRatio(value)"> <!-- any: number - 画布宽高比例值 -->
                <SelectOption :value="0.5625">{{setLangLabel('RP0001-21')}} 16 : 9</SelectOption>
                <SelectOption :value="0.75">{{setLangLabel('RP0001-22')}} 4 ：3</SelectOption>
              </Select>
            </div>
            <div class="right-handler">
              <span class="viewport-size-small" @click="scaleCanvas('-')" />
              <Popover trigger="click" v-model:visible="canvasScaleVisible">
                <template #content>
                  <div class="viewport-size-preset">
                    <div class="preset-item" v-for="item in canvasScalePresetList" :key="item" @click="applyCanvasPresetScale(item)">{{item}}%</div>
                  </div>
                </template>
                <span class="text">{{canvasScalePercentage}}</span>
              </Popover>
              <span class="viewport-size-big" @click="scaleCanvas('+')" />
              <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-53')">
                <span class="viewport-full-screen" @click="resetCanvas()" />
              </Tooltip>
            </div>
          </div>
        </div>
        <Toolbar class="layout-content-right" v-if="!isView" />
      </div>
    </div>
  </div>
  <Modal :visible="!!dialogForExport" :footer="null" centered :closable="false" :width="680" destroyOnClose @cancel="closeExportDialog()" :maskClosable="false">
    <ExportDialog />
  </Modal>
  <el-dialog v-model="applyVisible" @close="cancel" title="订阅申请" :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="500px">
    <el-form>
      <el-form-item label="报告名称" class="mar-r-0">
        <el-input v-model="reportName" disabled ></el-input>
      </el-form-item>
      <el-form-item label="申请说明" class="mar-r-0">
        <el-input
          v-model="applyDesc"
          type="textarea"
          :autosize="{ minRows: 4, maxRows: 8 }"
          maxlength="200"
          show-word-limit
          placeholder="请输入"
          clearable
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitForm">提交申请
        </el-button>
      </div>
    </template>
  </el-dialog>
  <el-dialog v-model="reportInfoConfigVisable" @close="cancel" title="信息配置" :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="560px">
    <el-form ref="basicFormRef" :model="reportInfoDada" :rules="basicFormRules" label-width="100px" class="reportInfo">
      <el-form-item label="报告名称：" prop="reportName" class="mar-r-0">
        <el-input v-model="reportInfoDada.reportName" ></el-input>
      </el-form-item>
      <el-form-item label="报告描述：" class="mar-r-0" prop="reportDesc">
        <el-input
          v-model="reportInfoDada.reportDesc"
          type="textarea"
          :autosize="{ minRows: 4, maxRows: 8 }"
          maxlength="200"
          show-word-limit
          placeholder="请输入"
          clearable
        />
      </el-form-item>
      <el-form-item class="choose-version" :class="{'chooseVersion-show':getDecryptRouteParam().from!=='workspace'}" prop="cycleValue">
        <template #label>
          <span> <!-- 保持原有样式类 -->
            版本：
          </span>
        </template>
        <div v-if="getDecryptRouteParam().from==='workspace'">{{reportTypeName}}
          <el-switch
            v-model="reportInfoDada.reportType"
            active-value="0"
            inactive-value="1"
            active-color="#0070FF"
            inactive-color="#C2C2C2"
          >
          </el-switch>
        </div>
        <el-input required v-model="reportInfoDada.cycleValue" placeholder="请输入" maxlength="20" v-if="reportInfoDada.reportType === '0'" show-word-limit clearable />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancelReportInfo">取消</el-button>
        <el-button type="primary" @click="saveReport">确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts">
import {ComponentInternalInstance, computed, defineComponent, ref, watch} from 'vue'
import { storeToRefs } from 'pinia'
import {useMainStore, useSlidesStore} from '@/store/report'
import useGlobalHotkey from '@/hooks/report/useGlobalHotkey'
import usePasteEvent from '@/hooks/report/usePasteEvent'
import useScaleCanvas from '@/hooks/report/useScaleCanvas'
import EditorHeader from './EditorHeader/index.vue'
import CanvasIndex from './Canvas/index.vue'
import CanvasTool from './CanvasTool/index.vue'
import Thumbnails from './Thumbnails/index.vue'
import Toolbar from './Toolbar/index.vue'
import Remark from './Remark/index.vue'
import ExportDialog from './ExportDialog/index.vue'
import useViewportSize from "@/views/report/Editor/Canvas/hooks/useViewportSize";
import { subReport } from '@/api/dataMarket/dataMarket'
import { Select } from "ant-design-vue";
import {ElForm} from "element-plus";
import {saveReportBasicInfo, updateReportBasicInfo } from "@/api/dataReport/report";
import { KEYS } from '@/configs/hotkey';
import useExecPlay from "@/views/report/Screen/hooks/useExecPlay";
import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";
import {decrypt} from "@/utils/jsencrypt";

export default defineComponent({
  name: 'editor22',
  props: {
    isView: {
      type: Boolean,
      default: false
    }
  },
  components: {
    EditorHeader,
    CanvasIndex,
    CanvasTool,
    Thumbnails,
    Toolbar,
    Remark,
    ExportDialog,
    'Select':Select
  },
  setup(props, { emit }) {
    const { proxy } = getCurrentInstance() as ComponentInternalInstance;
    const mainStore = useMainStore()
    const { dialogForExport } = storeToRefs(mainStore)
    const closeExportDialog = () => mainStore.setDialogForExport('')
    const zoomRatio = ref(1);
    const remarkHeight = ref(90)
    const route = useRoute();
    const router = useRouter();
    let decryptRoute:any = null; // any - 解密后的路由参数对象，包含reportId、cycleId等属性
    const getDecryptRouteParam = () => {
      try{
        if(decryptRoute==null){
          if (route.query.reportId) {
            return route.query
          }
          const {p} = route.query;
          decryptRoute = JSON.parse(decrypt(p));
        }
        return decryptRoute;
      }catch (e){
        return route.query;
      }
    }
    const { reportId } = getDecryptRouteParam();

    const updateReportInfo=ref(null)

    console.log('reportId--',reportId,getDecryptRouteParam())
    //报告信息配置
    const basicFormRef = ref(ElForm);
    const reportInfoDada=ref<any>(
      {
        reportId:'',
        reportName:'',
        reportDesc:'',
        cycleType:'',
        reportType:'0',
        cycleId:'',
        cycleValue:''
      }
    ) // any - 报告信息配置对象，包含报告ID、名称、描述等属性
    const reportTypeName = ref('有版本');
    // 监听 reportInfoDada.reportType 的变化
    watch(
      () => reportInfoDada.value.reportType,
      (newVal) => {
        reportTypeName.value = newVal === '0' ? '有版本' : '无版本';
        if(newVal !== '0') {
          basicFormRef.value.clearValidate(['cycleValue']);
          basicFormRules.value.cycleValue = [{ required: false, message: '版本名称不能为空', trigger: 'blur' }];
        }
      },
      { immediate: true } // 立即执行一次，初始化 reportTypeName
    );
    const basicFormRules = ref({
      reportName: [{ required: true, message: '报告名称不能为空', trigger: 'blur' }],
      reportDesc: [{ required: true, message: '报告描述不能为空', trigger: 'blur' }],
      reportType: [{ required: true, message: '报告版本不能为空', trigger: 'blur' }],
      cycleValue: [{ required: true, message: '版本名称不能为空', trigger: 'blur' }],
      reportVersion2: [{ required: false, message: '报告版本不能为空', trigger: 'blur' }],
    });
    const isRules=(type:any,key:any)=>{ // any - 类型和键名参数，用于动态生成验证规则
      if(type){
        return [{required: false}]
      }else{
        return [{required: true}]
      }
    }

    const cancelReportInfo=()=>{
      reportInfoConfigVisable.value=false
    }


    //保存报告
    const saveReport=()=>{
      if (reportInfoDada.value.reportType !== '0') {
        basicFormRef.value.clearValidate(['cycleValue']);
        basicFormRules.value.cycleValue = [{ required: false, message: '版本名称不能为空', trigger: 'blur' }];
      }
      basicFormRef.value.validate(async (valid: boolean) => {
        console.log('valid---', valid)
        if (valid) {
          const res =  await saveReportBasicInfo(reportInfoDada.value);

          if (res.code == 200) {
            proxy?.$modal.msgSuccess("保存成功");
            updateReportInfo.value=res.data
            reportInfoConfigVisable.value=false
          }
        }
      })
    }
    const isViewReport=ref(route.path.includes('viewReport'))

    const slidesStore = useSlidesStore()
    const { currentSlide } = storeToRefs(slidesStore)
    const pageDesc = computed(() => currentSlide.value?.pageDesc || '')

    const { noAuth,reportName,shelvesStatus } = storeToRefs(useSlidesStore())

    useGlobalHotkey()
    usePasteEvent()

    //信息配置有无版本
    const reportVer = ref(false)

    const reportInfoConfigVisable=ref(false)

    //周期切换
    const changeVersion=(val:boolean)=>{
      reportVer.value=val
    }

    //画布放大缩小
    const {
      scaleCanvas,
      setCanvasScalePercentage,
      resetCanvas,
      canvasScalePercentage,
    } = useScaleCanvas()

    const canvasScalePresetList = [200, 150, 100, 80, 50]
    const canvasScaleVisible = ref(false)

    const applyCanvasPresetScale = (value: number) => {
      setCanvasScalePercentage(value)
      canvasScaleVisible.value = false
    }

    const canvasRef = ref<HTMLElement>()
    const {  viewportStyles } = useViewportSize(canvasRef)

    const applyVisible = ref(false);
    const reportInfo = ref<any>({}); // any - 报告信息对象，包含报告的详细信息
    const applyDesc = ref('');
    const applyReportId = ref('');
    const { viewportRatio } = storeToRefs(slidesStore)

    // 设置画布尺寸（宽高比例）
    const updateViewportRatio = (value: number) => {
      slidesStore.setViewportRatio(value)
    }

    // 申请
    const applyReport = (info:any) => { // any - 报告信息对象，用于申请报告权限
      reportInfo.value = info;

      //applyReportId.value = reportId;
      applyVisible.value = true;
    }

    //取消操作
    const cancel = () => {
      reportInfo.value = {};
      //applyReportId.value = '';
      applyVisible.value = false;
      applyDesc.value = ''
    }

    //提交申请为空提示
    const submitForm = async () => {
      if(applyDesc.value == '') {
        proxy?.$modal.msgError("请输入申请说明");
        return;
      }

    // 调用提交订阅申请接口
    let params = {
        reportId: reportId,
        applyDesc: applyDesc.value
      };
      const result = await subReport(params);
      if (result.code == 200) {
        proxy?.$modal.msgSuccess('提交申请成功！');
        cancel();
        router.push({ path: '/subscription/my-report', query: { name: 'first' } });
      }
    }

    const centerBody1 = ref(null);

    //获取串口宽度
    const windowWid=computed(()=>window.innerWidth*zoomRatio.value)

     const {
      execPrev,
      execNext
    } = useExecPlay()

    // 快捷键翻页
    const keydownListenerUpDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase()
      if (key === KEYS.PAGEUP) execPrev()
      else if (key === KEYS.PAGEDOWN) execNext()
    }

   

    onMounted(()=>{
      // 设置初始缩放比例
      zoomRatio.value = /macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;

      // 监听缩放变化
      window.addEventListener('resize', () => {
        zoomRatio.value = /macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;
      });

      if(props.isView) {
        // document.addEventListener('keydown', keydownListenerUpDown)
      }
    })

    onUnmounted(() =>{
      document.removeEventListener('keydown', keydownListenerUpDown)
    })

     //打开报表配置-配置内容赋值
    const openReportInfoConfig=(flag:boolean,info:any)=>{ // any - 报告信息对象，用于初始化配置表单
      reportInfoConfigVisable.value=flag;
      const {reportId,reportName,reportTitle,reportType,cycleId,cycleValue}={...info};
      reportInfoDada.value.reportId=reportId;
      reportInfoDada.value.reportName=reportName;
      reportInfoDada.value.reportDesc=reportTitle;
      reportInfoDada.value.reportType=reportType;
      reportInfoDada.value.cycleId=cycleId;
      reportInfoDada.value.cycleValue=cycleValue;

    }

     //获取国际化缓存
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    //国际化语言赋值
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    //监听缓存变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });
      return {
      remarkHeight,
      dialogForExport,
      closeExportDialog,
      viewportStyles,
      applyVisible,
      reportInfo,
      applyDesc,
      applyReportId,
      applyReport,
      cancel,
      submitForm,
      windowWid,
      zoomRatio,
      noAuth,
      reportName,
      shelvesStatus,
      updateViewportRatio,
      viewportRatio,
      scaleCanvas,
      resetCanvas,
      canvasScalePercentage,
      canvasScaleVisible,
      canvasScalePresetList,
      applyCanvasPresetScale,
      pageDesc,
      reportVer,
      changeVersion,
      reportInfoConfigVisable,
      reportInfoDada,
      basicFormRules,
      cancelReportInfo,
      saveReport,
      basicFormRef,
      isRules,
      openReportInfoConfig,
      updateReportInfo,
      reportTypeName,
      setLangLabel,
      getDecryptRouteParam,
    }
  },
})
</script>

<style lang="scss" scoped>
.choose-version{
  &.chooseVersion-show{
    :deep(.el-form-item__content){
      .el-input{ width:100%;}
    }
  }
  :deep(.el-form-item__content){
    display: flex;
    .el-input{ width: calc(100% - 96px); margin-left: 10px}
    .el-switch {
      height: 30px;
      vertical-align: sub;

    }
  }
}
.reportInfo{
  :deep(.el-form-item__label){width: 78px;}
}
.noVersion{
  margin-left: 10px;
  :deep(.el-switch){margin-left:10px}
}
.preview-wrap,.layout-warp{
  display: flex;
  width:100%;
}
.right-parent-wrap{
  display: flex;
  width:100%;
  height: calc(100% - 65px);

  .remark{
    border-top:0
  }
}
.no-auth {
  width: 100%;
  height: calc(100% - 65px);
  padding-top: 15%;
  text-align: center;
  >img {
    margin-bottom: 40px;
  }
  >p {
    margin-bottom: 20px;
    &:first-of-type {
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 650;
      font-size: 20px;
      color: rgba(23, 26, 29, 0.6);
    }
    &:nth-of-type(2) {
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      font-size: 16px;
      color: rgba(23, 26, 29, 0.6);
      line-height: 28px;
    }
  }
  >.el-button {
    width: 128px;
  }
}
.right-wrap{
  width:100%;
  position: relative;
  .center-bottom{bottom:32px}
  :deep(.remark-con.view-report-remark span.remarks){
    width: 100%;
    border: 0;
    background: #F7F7F7;
    border-radius:0;
    font-size: 12px;
    color: #333;

  }
}
.pptist-editor {
  height: 100%;
  //margin: 0 calc((-100vw + 1400px)/2) !important
}
.layout-header {
  height: 64px;
}
.layout-content {
  height: calc(100% - 64px);
  display: flex;
}
.layout-content.layout-preview{
  height: 100%;

}

.layout-content-left {
  width: 280px;
  height: 100%;
  flex-shrink: 0;
}
.layout-content-center {
  position: relative;
  width: calc(100% - 160px - 260px);
  height:100%;

  //overflow: hidden;
  background: #F9F9F9;

  .center-top {
    height: 48px;
    border-bottom:1px solid #d9d9d9;
  }
}
.layout-content-center.layout-content-center-preivew{
  width: 100%;
}
.layout-content-right {
  width: 260px;
  height: 100%;

}
.center-bottom{
  position: absolute;
  bottom: 45px;
  width: 100%;
  :deep(.remark-con.view-report-remark span.remarks){
    .el-textarea__inner{color:#333!important}
  }
  .textarea{
    height: 90px;
  }
}
.center-body{
  margin-top:10px;
  background: #F9F9F9;
  overflow: auto;
  display: block;
  //text-align: center;
  //vertical-align: middle;
}
.center-body-viewReport{
  margin-top: 30px!important;
}
.layout-content-left{
  .thumbnail-item{
    display: inherit;

  }
}
.bottom-group{
  display: flex;
  justify-content: space-between;
  background: #fff;
  border-top:1px solid #ddd;
  padding: 5px 0.5% 2px 0.5%;
  position: absolute;
  bottom: 0;
  width: 100%;
  .row{
    width: auto;
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #333;
    margin-bottom: 0;
    .ant-select{
      font-size: 12px;
      color: #333;
    }
  }
  .right-handler {
    display: flex;
    align-items: center;

    .text {
      width: 40px;
      text-align: center;
      cursor: pointer;
    }

    svg{
      fill: #000!important;
    }

    .viewport-size {
      font-size: 13px;
    }
  }
  .viewport-size-small,.viewport-size-big{
    width: 22px;
    height: 22px;
    cursor: pointer;
  }
  .viewport-size-small{
    background: url("@/assets/report/addSmall.svg") left top no-repeat;
    background-size: 100% 100%;
  }

  .viewport-size-big{
    background: url("@/assets/report/addBig.svg") left top no-repeat;
    background-size: 100% 100%;
  }

  .right-handler .text{
    margin: 0 10px;
    font-size: 12px;
    color: #171A1D;
  }
  .viewport-full-screen{
    width: 24px;
    height: 24px;
    cursor: pointer;
    background: url("@/assets/report/fullScreen.svg") left top no-repeat;
    background-size: 100% 100%;
    margin-left: 32px;
  }
}

</style>
