<template>
  <!-- 画布工具栏容器 - 包含所有元素创建和编辑工具 -->
  <div class="canvas-tool">
    <!-- 视频上传加载状态提示 -->
    <div class="upload-vedio" v-if="loading" v-loading="loading">正在加载中...</div>
    
    <!-- 中心元素处理器容器 -->
    <div class="center-element-handler">

      <!-- 左侧处理器 - 撤销重做按钮 -->
      <div class="add-element-handler">
        <div class="left-handler">

         

          <!-- 撤销按钮 - 禁用状态时显示灰色 -->
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-5')">
            <!--        <IconBack class="handler-item" :class="{ 'disable': !canUndo }" @click="undo()" />-->
            <span class="handler-item-left" :class="{ 'disable': !canUndo }" @click="undo()" />
          </Tooltip>
          <!-- 重做按钮 - 禁用状态时显示灰色 -->
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-6')">
            <!--        <IconNext class="handler-item" :class="{ 'disable': !canRedo }" @click="redo()" />-->
            <span class="handler-item-right" :class="{ 'disable': !canRedo }" @click="redo()" />
          </Tooltip>
        </div>
        
        <!-- 文本工具 - 激活时高亮显示 -->
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-7')">
          <span class="comText" :class="{ 'active': creatingElement?.type === 'text' }" @click="drawText()"></span>
        </Tooltip>
        
        <!-- 图片工具 - 文件输入组件 -->
        <FileInput @change="(files: File[]) => insertImageElement(files)">
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-8')">
            <span class="comImg"></span>
                     <!-- <IconPicture class="handler-item" /> -->
          </Tooltip>
        </FileInput>
        
        <!-- 形状工具 - 弹出形状池面板 -->
        <Popover trigger="click" v-model:visible="shapePoolVisible">
          <template #content>
            <ShapePool @select="shape => drawShape(shape)" />
          </template>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-9')">
            <span class="comTu" :class="{ 'active': creatingElement?.type === 'shape' }"></span>
            <!--          <IconGraphicDesign class="handler-item"  />-->
          </Tooltip>
        </Popover>
        
        <!-- 表格工具 - 弹出表格生成器面板 -->
        <Popover trigger="click" v-model:visible="tableGeneratorVisible">
          <template #content>
            <TableGenerator
              @close="tableGeneratorVisible = false"
              @insert="({ row, col }) => { createTableElement(row, col); tableGeneratorVisible = false }"
            />
          </template>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-10')">
            <span class="comTable"></span>
          </Tooltip>
        </Popover>
        
        <!-- 线条工具 - 弹出线条池面板 -->
        <Popover trigger="click" v-model:visible="linePoolVisible">
          <template #content>
            <LinePool @select="line => drawLine(line)" />
          </template>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-11')">
            <span class="comLine" :class="{ 'active': creatingElement?.type === 'line' }"></span>
            <!--          <IconConnection class="handler-item" :class="{ 'active': creatingElement?.type === 'line' }" />-->
          </Tooltip>
        </Popover>

        <!-- 图表工具 - 已注释，暂不使用 -->
<!--      <Popover trigger="click" v-model:visible="chartPoolVisible">-->
<!--        <template #content>-->
<!--          <ChartPool @select="chart => { createChartElement(chart); chartPoolVisible = false }" />-->
<!--        </template>-->
<!--        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="插入图表">-->
<!--          <span class="comChart" :class="{ 'active': creatingElement?.type === 'chart' }"></span>-->
<!--        </Tooltip>-->
<!--      </Popover>-->
        
        <!-- 指标工具 - 弹出指标选择模态框 -->
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-12')">
          <span class="comIndex" @click="chooseIndex()"></span>
        </Tooltip>
        
        <!-- 报表工具 - 弹出报表选择模态框 -->
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-13')">
          <span class="comReport" @click="chooseReport()"></span>
        </Tooltip>
        
        <!-- 视频工具 - 支持视频文件上传 -->
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-14')">
          <FileInput @change="(files: File[]) => insertVedioElement(files)" accept="video/*">
              <span class="comVideo"></span>
          </FileInput>
        </Tooltip>

        <!-- 历史回溯功能  -->
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5">
          <HistoricalRecall />
        </Tooltip>
      </div>
    </div>
    
    <!-- 指标选择模态框 -->
    <Modal v-model:visible="chooseIndexVisible" :title="setLangLabel('RP0001-95')" :footer="null" centered :width="1205" :bodyStyle="{'overflow-y':'auto'}" destroyOnClose :maskClosable="false">
      <dataIndex @chooseCard="(item)=>chooseCardItem(item)" pageType="reportConfig"/>
    </Modal>

    <!-- 报表选择模态框 -->
    <Modal v-model:visible="chooseReportVisible" :title="setLangLabel('RP0001-96')" :footer="null" centered :width="1108" :bodyStyle="{'overflow-y':'auto'}" destroyOnClose :maskClosable="false">
      <report @chooseReport="(item)=>chooseReportItem(item)" pageType="reportConfig"/>
    </Modal>

    <!-- LaTeX编辑器模态框 -->
    <Modal v-model:visible="latexEditorVisible" :footer="null" centered :width="880" destroyOnClose :maskClosable="false">
      <LaTeXEditor @close="latexEditorVisible = false" @update="data => { createLatexElement(data); latexEditorVisible = false }" />
    </Modal>
  </div>
</template>

<script lang="ts">
import {ComponentInternalInstance, computed, defineComponent, ref, watch} from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore, useSnapshotStore } from '@/store/report'
import { getImageDataURL } from '@/utils/report/image'
import {SHAPE_LIST, ShapePoolItem,} from '@/configs/shapes'
import { CardPoolItem,Card_LIST } from '@/configs/cards'
import { LinePoolItem } from '@/configs/lines'
import useScaleCanvas from '@/hooks/report/useScaleCanvas'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'
import useCreateElement from '@/hooks/report/useCreateElement'
import dataIndex from '@/components/dataIndex/chooseIndexModal/dataIndex.vue'
import report from '@/components/dataReport/chooseReportModal/report.vue'

import {useStorage } from "@/store/modules/useStorage";
import {setLangId} from "@/lang"

import ShapePool from './ShapePool.vue'
import LinePool from './LinePool.vue'
import ChartPool from './ChartPool.vue'
import TableGenerator from './TableGenerator.vue'
import MediaInput from './MediaInput.vue'
import HistoricalRecall from './HistoricalRecall.vue'
import LaTeXEditor from '@/components/report/LaTeXEditor/index.vue'
import {insertOperLog, uploadFile} from "@/api/marketManage/marketManage";
import { decrypt } from "@/utils/jsencrypt";

export default defineComponent({
  name: 'canvas-tool',
  components: {
    ShapePool,
    LinePool,
    ChartPool,
    TableGenerator,
    MediaInput,
    LaTeXEditor,
    dataIndex,
    report,
    HistoricalRecall,
  },
  emits: ['onRecover'],
  setup(props, { emit }) {

    // 获取当前组件实例
    const { proxy } = getCurrentInstance() as ComponentInternalInstance;
    
    // 状态管理 - 主存储、创建元素、快照存储
    const mainStore = useMainStore()
    const { creatingElement } = storeToRefs(mainStore)
    const { canUndo, canRedo } = storeToRefs(useSnapshotStore())

    // 历史快照管理 - 撤销重做功能
    const { redo, undo } = useHistorySnapshot()

    // 卡片列表配置
    const cardList = Card_LIST
    
    // 路由对象
    const route = useRoute();
    
    // 解密后的路由参数对象，包含langConfigId、reportId等属性
    let decryptRoute:any = null; 
    
    // 获取解密后的路由参数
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
    
    // 解构路由参数
    const {langConfigId,reportId,cycleId,cycleLangId}=getDecryptRouteParam();

    // 画布缩放管理
    const {
      scaleCanvas,
      setCanvasScalePercentage,
      resetCanvas,
      canvasScalePercentage,
    } = useScaleCanvas()

    // 幻灯片存储
    const slidesStore = useSlidesStore()
    const { currentSlide } = storeToRefs(slidesStore)

    // 计算当前页面类型
    const pageType = computed(() => currentSlide.value?.pageType || '')

    // 画布缩放预设列表
    const canvasScalePresetList = [200, 150, 100, 80, 50]
    const canvasScaleVisible = ref(false)

    // 应用预设缩放比例
    const applyCanvasPresetScale = (value: number) => {
      setCanvasScalePercentage(value)
      canvasScaleVisible.value = false
    }

    // 视频文件引用
    const videoFile = ref(null)

    // 视频文件变化处理
    const onVideoChange=(e:any) =>{
      videoFile.value = e.target.files[0];
      console.log('e.target.files[0]',e.target.files[0])
    }

    // 上传视频文件
    const uploadVideo=()=> {
      if (!videoFile.value) {
        alert('请选择一个视频文件');
        return;
      }

      const formData = new FormData();
      formData.append('video', videoFile.value);
    }

    // 创建视频元素 - 视频文件对象数组
    const createVideoElement1=(files:any)=>{ 
      console.log('视频files---',files)
    }

    // 元素创建功能
    const {
      createImageElement,
      createChartElement,
      createTableElement,
      createLatexElement,
      createVideoElement,
      createAudioElement,
      createCardElement,
      createReportElement
    } = useCreateElement()

    // 加载状态
    const loading = ref(false);

    // 插入图片元素
    const insertImageElement = (files: File[]) => {
      const imageFile = files[0]
      if (!imageFile) return
      console.log(imageFile,'imageFile===========')
      
      // 检查文件大小限制 - 最大5MB
      const maxSize = 5;
      if (imageFile.size / 1024 / 1024 > maxSize) {
        proxy?.$modal.msgError("图片大小不能超过" + maxSize + "MB");
        return;
      }
      
      // 创建表单数据并上传
      const formData = new FormData();
      formData.append("file", imageFile);
      loading.value = true;
      uploadFile(formData)
      .then((res) => {
        loading.value = false;
        createImageElement(res.data.fileUrl)
      })
      .catch(() => {
        loading.value = false;
      });
      //getImageDataURL(imageFile).then(dataURL => createImageElement(dataURL))
    }

    // 插入视频元素
    const insertVedioElement = (files: File[]) => {
      const VedioFile = files[0]
      if (!VedioFile) return
      console.log(VedioFile,'imageFile===========')
      
      // 检查视频文件大小限制 - 最大200MB
      const VedioMaxSize = 200;
      if (VedioFile.size / 1024 / 1024 > VedioMaxSize) {
        proxy?.$modal.msgError("视频大小大小不能超过" + VedioMaxSize + "MB");
        return;
      }
      
      // 创建表单数据并上传
      const formData = new FormData();
      formData.append("file", VedioFile);
      loading.value = true;

      uploadFile(formData)
        .then((res) => {
          loading.value = false;
          //console.log('上传成功---')
          createVideoElement(res.data.fileUrl)
        })
        .catch(() => {
          loading.value = false;
        });
      //getImageDataURL(imageFile).then(dataURL => createImageElement(dataURL))
    }

    // 各种面板的显示状态
    const shapePoolVisible = ref(false)
    const linePoolVisible = ref(false)
    const chartPoolVisible = ref(false)
    const tableGeneratorVisible = ref(false)
    const mediaInputVisible = ref(false)
    const latexEditorVisible = ref(false)

    // 绘制文字元素
    const drawText = () => {
      mainStore.setCreatingElement({
        type: 'text',
      })
    }

    // 指标选择模态框显示状态
    const chooseIndexVisible=ref(false)
    // 报表选择模态框显示状态
    const chooseReportVisible=ref(false)

    // 选择指标
    const chooseIndex=()=>{
      chooseIndexVisible.value=true
    }

    // 选择报表
    const chooseReport=()=>{
      chooseReportVisible.value=true
    }

    // 绘制形状元素
    const drawShape = (shape: ShapePoolItem) => {
      mainStore.setCreatingElement({
        type: 'shape',
        data: shape,
      })
      console.log('图形的shap是啥呢--',shape)
      shapePoolVisible.value = false
    }

    // 插入卡片元素 - 卡片信息对象，包含卡片的详细信息
    const insertCard = (cardInfo:any) => { 
      createCardElement(cardInfo)
      console.log('插入对应的内容了吗','类型--',cardInfo)
    }
    
    // 获取当前元素是否含有报表，有替换报表地址 - 元素数组和报表信息对象，用于更新报表元素
    const getReportElements=(el:any,obj:any)=>{ 
       if(el.length>0){
         el.forEach((item:any)=>{
            if(item.type==="report"){
              item.name = obj.serviceTitle;
              item.reportId = obj.id;
              item.description = obj.description;
              item.url = obj.originLink;
              item.formStatus = obj.formStatus;
              item.authFlag = obj.authFlag;
            }
         })
         slidesStore.updateSlide({ elements: el})
       }
    }

    // 插入报表元素 - 报表信息对象，用于插入报表元素
    const insertReport = (reportInfo:any) => { 
      console.log("reportInfo.originLink---",reportInfo.originLink,'报告信息呀reportInfo--',reportInfo)
      if(currentSlide.value?.pageType == '0'){
        slidesStore.updateSlide({ serviceId: reportInfo.serviceId})
        getReportElements(currentSlide.value?.elements,reportInfo)
        return;
      } else {
        // 判断当前页面是否含有报表，有则替换，没有则插入
        if(currentSlide.value?.elements.findIndex((item:any)=>item.type==="report")>-1){
          slidesStore.updateSlide({ serviceId: reportInfo.serviceId})
          getReportElements(currentSlide.value?.elements,reportInfo)
          return;
        } else {
          createReportElement(reportInfo)
          getReportElements(currentSlide.value?.elements,reportInfo)
          slidesStore.updateSlide({ pageType: '1' })
          slidesStore.updateSlide({ serviceId: reportInfo.serviceId})
        }
      }
      console.log('insert reportCom---',reportInfo)
    }

    // 绘制线条元素
    const drawLine = (line: LinePoolItem) => {
      mainStore.setCreatingElement({
        type: 'line',
        data: line,
      })
      linePoolVisible.value = false
    }

    // 检查卡片是否重复
    const isRepeatCard=(list,id)=>{
      let flag=false;
        if(list.length>0){
          list.forEach(item=>{
            if(item.id===id){
              flag=true
            }
          })
        }
        else{
          flag=false
        }
        return flag
    }

    // 选择卡片项处理 - 卡片信息对象，用户选择的卡片数据
    const chooseCardItem=(cardInfo:any)=>{ 
      if(isRepeatCard(currentSlide.value?.elements,cardInfo.langConfigId)){
        proxy?.$modal.msgError("指标卡已存在，请勿重复添加！");
        return
      }
      insertCard(cardInfo)
      // chooseIndexVisible.value=false
      //记录操作日志
      //获取当前路由参数
      proxy?.$modal.msgSuccess("指标卡添加成功");
      console.log('langConfigId,reportId---',langConfigId,reportId,cycleId,cycleLangId)
      insertOperLog({busiId:langConfigId,cycleId:cycleId,refBusiType:'2',refBusiId:cardInfo.langConfigId});
    }

    // 选择报表项处理 - 报表信息对象，用户选择的报表数据
    const chooseReportItem=(reportInfo:any)=>{ 

      insertReport(reportInfo)
      chooseReportVisible.value=false
      //记录操作日志
      //获取当前路由参数
      console.log('langConfigId,reportId---',langConfigId,reportId,cycleId,cycleLangId)
      insertOperLog({busiId:langConfigId,cycleId:cycleId,refBusiType:'1',refBusiId:reportInfo.langConfigId});
    }
    
    // 缓存语言配置
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    // 国际化语言赋值
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    // 监听缓存变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });
    return {
      // 画布缩放相关
      scaleCanvas,
      resetCanvas,
      canvasScalePercentage,
      canvasScaleVisible,
      canvasScalePresetList,
      applyCanvasPresetScale,
      
      // 历史快照相关
      canUndo,
      canRedo,
      redo,
      undo,
      
      // 元素插入相关
      insertImageElement,
      insertVedioElement,
      loading,
      
      // 面板显示状态
      shapePoolVisible,
      linePoolVisible,
      chartPoolVisible,
      tableGeneratorVisible,
      mediaInputVisible,
      latexEditorVisible,
      
      // 当前创建的元素
      creatingElement,
      
      // 绘制方法
      drawText,
      drawShape,
      drawLine,
      
      // 元素创建方法
      createChartElement,
      createTableElement,
      createLatexElement,
      createVideoElement,
      createAudioElement,
      createCardElement,
      createReportElement,
      
      // 页面类型
      pageType,
      
      // 指标和报表选择
      chooseIndex,
      chooseIndexVisible,
      chooseReport,
      chooseReportVisible,
      chooseCardItem,
      chooseReportItem,
      
      // 国际化
      setLangLabel
    }
  },
})
</script>

<style lang="scss" scoped>
.canvas-tool {
  position: relative;
  //border-bottom: 1px solid $borderColor;
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  padding: 0 10px;
  font-size: 13px;
  user-select: none;
}
.center-element-handler{
  display: flex;
  align-items: center;
}
.left-handler {
  display: flex;
  align-items: center;
  margin-right: 20px;
}
.add-element-handler {
  position: absolute;
  top: 56%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
}
.handler-item {
  margin: 0 10px;
  font-size: 14px;
  cursor: pointer;

  &.disable {
    opacity: .5;
  }
  &.active {
    color: $themeColor;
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
.preset-item {
  padding: 8px 20px;
  text-align: center;
  cursor: pointer;

  &:hover {
    color: $themeColor;
  }
}

.comText,.comImg,.comTable,.comLine,.comTu,.comChart,.comVideo,.comIndex,.comReport{ margin-right: 35px;}

.comText{
  width: 22px;
  height: 22px;
  background: url("@/assets/report/comText.svg") left top no-repeat;
  background-size: 100% 100%;
  display: inline-block;
  cursor:pointer;
}
.comImg{
  width: 22px;
  height: 22px;
  background: url("@/assets/report/comImg.svg") left top no-repeat;
  background-size: 100% 100%;
  display: inline-block;
  cursor:pointer;
  display: inline-block;
}
.comTu{
  width: 24px;
  height: 24px;
  background: url("@/assets/report/comTu.svg") left top no-repeat;
  background-size: 100% 100%;
  display: inline-block;
  cursor:pointer;
  display: inline-block;
}

.comTable{
  width: 24px;
  height: 24px;
  background: url("@/assets/report/comTable.svg") left top no-repeat;
  background-size: 100% 100%;
  display: inline-block;
  cursor:pointer;
  display: inline-block;
}

.comLine{
  width: 24px;
  height: 24px;
  background: url("@/assets/report/comLine.svg") left top no-repeat;
  background-size: 100% 100%;
  display: inline-block;
  cursor:pointer;
  display: inline-block;
}
.comChart{
  width: 24px;
  height: 24px;
  background: url("@/assets/report/cardIcon.png") left top no-repeat;
  background-size: 100% 100%;
  display: inline-block;
  cursor:pointer;
  display: inline-block;
}

.comVideo{
  width: 24px;
  height: 24px;
  background: url("@/assets/report/comVideo.svg") left top no-repeat;
  background-size: 100% 100%;
  display: inline-block;
  cursor:pointer;
  display: inline-block;
}
.comIndex{
  width: 22px;
  height: 22px;
  background: url("@/assets/report/comIndex.svg") left top no-repeat;
  background-size: 100% 100%;
  display: inline-block;
  cursor:pointer;
  display: inline-block;
}
.comReport{
  width: 25px;
  height: 16px;
  background: url("@/assets/report/comReport.png") left top no-repeat;
  background-size: 100% 100%;
  display: inline-block;
  cursor:pointer;
  display: inline-block;
  margin-top:4px;
}

.handler-item-left{
  background: url("@/assets/report/arrow-left.svg") left -3px no-repeat;
  background-size: 100% 100%;
  width: 25px;
  height: 25px;
  cursor: pointer;
  margin: 0 25px 0 10px;
  &.disable{
    background: url("@/assets/report/arrow-left-dis.svg") left -3px no-repeat;
    background-size: 100% 100%;
  }
}

.handler-item-right{
  background: url("@/assets/report/arrow-right.svg") left -3px no-repeat;
  background-size: 100% 100%;
  width: 25px;
  height: 25px;
  cursor: pointer;
  &.disable{
    background: url("@/assets/report/arrow-right-dis.svg") left -3px no-repeat;
    background-size: 100% 100%;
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
   font-size: 14px;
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
.upload-vedio{
  position: fixed;
  top:55%;
  left:50%;
  z-index: 11111;
}

</style>