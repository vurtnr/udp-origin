<template>
  <!-- 主画布容器 - 整个编辑器的核心画布区域，支持鼠标滚轮缩放、右键菜单和点击空白区域处理 -->
  <div
    class="canvas"
    ref="canvasRef"
    @wheel="$event => handleMousewheelCanvas($event)"
    @mousedown="$event => handleClickBlankArea($event)"
    v-contextmenu="contextmenus"
    v-click-outside="removeEditorAreaFocus"
  >
    <!-- 元素创建选择器 - 用于通过鼠标拖拽创建新元素时的选择框显示 -->
    <ElementCreateSelection v-if="creatingElement" @created="data => insertElementFromCreateSelection(data)" />

    <!-- 视口包装器 - 包装整个画布内容，负责画布的尺寸、位置和缩放显示 -->
    <div
      ref="scrollContainer"
      class="viewport-wrapper"
      :style="{
        width: viewportStyles.width * canvasScale + 'px',
        height: viewportStyles.height * canvasScale + 'px',
        left: canvasLeftFlag===0?viewportStyles.left+ 'px':0,
        // top: !isViewReport?viewportStyles.top + 'px':'',
        //overflow:$route.params.type == 'see'?'hidden':''
      }"
    >
      <!-- 报表页面模板 - 当页面类型为0且存在表单URL时显示报表iframe或权限提示 -->
      <template v-if="pageType=='0' && formUrl !== ''">
        <!-- 报表iframe - 当报表状态为12且权限标志为2时显示可编辑的报表iframe -->
        <div v-if="(!isViewReport||isViewReport) &&currentSlide.formStatus == '12' && currentSlide.authFlag == '2'" class="edit-canvas-box">
          <iframe
            :src="currentSlide.formUrl"
            width="100%"
            height="100%">
          </iframe>
        </div>
        <!-- 报表权限提示区域 - 当报表权限不足或已下架时显示相应提示信息 -->
        <div style="height: 100%;width: 100%;display: flex;align-items: center;" v-if="currentSlide.formStatus !== '12' || (currentSlide.formStatus == '12' && currentSlide.authFlag !== '2')">
          <p style="width: 100%;text-align: center;font-size: 18px;">
            <span v-if="flag == '0'">{{ currentSlide.formName }}：报表已下架</span>
            <span v-if="flag == '1'">{{ currentSlide.formName }}：报表权限已被回收，请申请<span style="color: var(--el-color-primary);cursor: pointer;" @click="goToLink">【{{ currentSlide.formName }}】</span>后再进行使用</span>
          </p>
        </div>
      </template>

      <!-- 操作层容器 - 包含对齐线、多选操作器、元素操作器、背景等辅助显示元素 -->
      <div class="operates">
        <!-- 对齐线显示 - 当元素拖拽时显示的对齐参考线 -->
        <AlignmentLine v-for="(line, index) in alignmentLines" :key="index" :type="line.type" :axis="line.axis" :length="line.length" />
        <!-- 多选操作器 - 当选中多个元素时显示的统一操作控制 -->
        <MultiSelectOperate v-if="activeElementIdList.length > 1" :elementList="elementList" :scaleMultiElement="scaleMultiElement" />
        <!-- 元素操作器 - 为每个元素提供拖拽、旋转、缩放、链接等操作功能 -->
        <Operate
          v-for="element in elementList"
          :key="element.id"
          :elementInfo="element"
          :isSelected="activeElementIdList.includes(element.id)"
          :isActive="handleElementId === element.id"
          :isActiveGroupElement="activeGroupElementId === element.id"
          :isMultiSelect="activeElementIdList.length > 1"
          :rotateElement="rotateElement"
          :scaleElement="scaleElement"
          :openLinkDialog="openLinkDialog"
          :dragLineElement="dragLineElement"
        />
        <!-- 视口背景 - 画布的背景渲染组件 -->
        <ViewportBackground />
      </div>

      <!-- 实际内容视口 - 包含可编辑元素和鼠标选择框的核心显示区域 -->
      <div class="viewport" ref="viewportRef" :style="{ transform: `scale(${canvasScale})` }">
        <!-- 鼠标选择框 - 鼠标拖拽时显示的选择区域 -->
        <MouseSelection
          v-if="mouseSelectionVisible"
          :top="mouseSelection.top"
          :left="mouseSelection.left"
          :width="mouseSelection.width"
          :height="mouseSelection.height"
          :quadrant="mouseSelectionQuadrant"
        />
        <!-- 可编辑元素 - 渲染所有画布元素，支持点击选择和双击编辑 -->
        <EditableElement
          v-for="(element, index) in elementList"
          :key="element.id"
          :elementInfo="element"
          :elementIndex="index + 1"
          :isMultiSelect="activeElementIdList.length > 1"
          :selectElement="(e, element, startMove)=>{
            if(!isView) return selectElement(e, element, startMove)
          }"
          :openLinkDialog="openLinkDialog"
        />
      </div>
    </div>

    <!-- 拖拽遮罩层 - 按住空格键时的全屏拖拽遮罩层 -->
    <div class="drag-mask" v-if="spaceKeyState"></div>

    <!-- 标尺组件 - 显示水平和垂直标尺用于精确定位 -->
    <Ruler :viewportStyles="viewportStyles" v-if="showRuler" />

    <!-- 链接设置对话框模态框 - 为元素添加超链接功能 -->
    <Modal v-model:visible="linkDialogVisible" :footer="null" centered :width="540" destroyOnClose :maskClosable="false">
      <LinkDialog @close="linkDialogVisible = false" />
    </Modal>
  </div>
</template>

<script lang="ts">
import {computed, defineComponent, onMounted, provide, ref, watch, watchEffect} from 'vue'
import { throttle } from 'lodash'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore, useKeyboardStore } from '@/store/report'
import { ContextmenuItem } from '@/components/report/Contextmenu/types'
import { PPTElement } from '@/types/report/slides'
import { AlignmentLineProps } from '@/types/report/edit'
import { injectKeySlideScale } from '@/types/report/injectKey'
import { removeAllRanges } from '@/utils/report/selection'
import { KEYS } from '@/configs/hotkey'

import {useStorage } from "@/store/modules/useStorage";
import {setLangId} from "@/lang"

import useViewportSize from './hooks/useViewportSize'
import useMouseSelection from './hooks/useMouseSelection'
import useDropImageOrText from './hooks/useDropImageOrText'
import useRotateElement from './hooks/useRotateElement'
import useScaleElement from './hooks/useScaleElement'
import useSelectElement from './hooks/useSelectElement'
import useDragElement from './hooks/useDragElement'
import useDragLineElement from './hooks/useDragLineElement'
import useInsertFromCreateSelection from './hooks/useInsertFromCreateSelection'

import useDeleteElement from '@/hooks/report/useDeleteElement'
import useCopyAndPasteElement from '@/hooks/report/useCopyAndPasteElement'
import useSelectAllElement from '@/hooks/report/useSelectAllElement'
import useScaleCanvas from '@/hooks/report/useScaleCanvas'
import useScreening from '@/hooks/report/useScreening'
import useSlideHandler from '@/hooks/report/useSlideHandler'

import EditableElement from './EditableElement.vue'
import MouseSelection from './MouseSelection.vue'
import ViewportBackground from './ViewportBackground.vue'
import AlignmentLine from './AlignmentLine.vue'
import Ruler from './Ruler.vue'
import ElementCreateSelection from './ElementCreateSelection.vue'
import MultiSelectOperate from './Operate/MultiSelectOperate.vue'
import Operate from './Operate/index.vue'
import LinkDialog from './LinkDialog.vue'
import router from '@/router'

export default defineComponent({
  name: 'editor-canvas',
  props: {
    // 是否为预览模式，预览模式下禁用编辑功能
    isView: {
      type: Boolean,
      default: false
    }
  },
  components: {
    EditableElement,
    MouseSelection,
    ViewportBackground,
    AlignmentLine,
    Ruler,
    ElementCreateSelection,
    MultiSelectOperate,
    Operate,
    LinkDialog,
  },
  setup() {
    // 主要状态管理store - 包含编辑器的主要状态信息
    const mainStore = useMainStore()
    const route = useRoute();
    // 从主store解构出需要的状态
    const {
      activeElementIdList,            // 当前激活的元素ID列表
      activeGroupElementId,           // 当前激活的组合元素ID
      handleElementId,                // 当前正在处理的元素ID
      editorAreaFocus,                // 编辑器区域是否获得焦点
      showGridLines,                  // 是否显示网格线
      showRuler,                      // 是否显示标尺
      creatingElement,                // 是否正在创建元素
      canvasScale,                    // 画布缩放比例
      canvasPercentage                // 画布缩放百分比

    } = storeToRefs(mainStore)
    // 当前幻灯片状态
    const { currentSlide } = storeToRefs(useSlidesStore())

    // 报表权限标志 - 用于标识报表访问状态
    const flag = ref('');

    // 幻灯片store
    const slidesStore = useSlidesStore()

    // 键盘状态store
    const { ctrlKeyState, spaceKeyState } = storeToRefs(useKeyboardStore())

    // 页面类型计算属性 - 从当前幻灯片获取
    const pageType = computed(() => currentSlide.value?.pageType || '')

    // 设备像素比
    const devicePixelRatio=ref(window.devicePixelRatio)

    // 画布缩放相关
    const {
      canvasScalePercentage,          // 画布缩放百分比
    } = useScaleCanvas()

    // 缩放比率
    const zoomRatio = ref(1);

    // 画布左边距标志 - 控制画布水平对齐方式
    const canvasLeftFlag=ref(0)

    // 监听画布缩放百分比变化，当画布宽度超过视口时调整左边距
    watch(canvasScalePercentage,(val)=>{
      if(viewportStyles.value.width * canvasScale.value>document.body.clientWidth-450){
        canvasLeftFlag.value=1
      }
      else{
        canvasLeftFlag.value=0
      }
    })

    // 表单URL计算属性 - 从当前幻灯片获取
    let formUrl=  computed(()=>currentSlide.value.formUrl || '')

    const { slides } = storeToRefs(useSlidesStore())

    console.log('slides---',slides)

    // 是否为查看报表模式
    const isViewReport=ref(route.path.includes('viewReport'))

    // 视口引用
    const viewportRef = ref<HTMLElement>()
    // 对齐线数据
    const alignmentLines = ref<AlignmentLineProps[]>([])

    // 链接对话框可见性状态
    const linkDialogVisible = ref(false)
    // 打开链接对话框
    const openLinkDialog = () => linkDialogVisible.value = true

    // 监听处理元素ID变化，清空组合元素ID
    watch(handleElementId, () => {
      mainStore.setActiveGroupElementId('')
    })

    // 本地元素列表 - 存储当前页面的所有元素
    const elementList = ref<PPTElement[]>([])
    // 设置本地元素列表 - 监听当前幻灯片变化并同步元素数据
    const setLocalElementList = () => {
      elementList.value = currentSlide.value ? JSON.parse(JSON.stringify(currentSlide.value.elements)) : []
    }
    // 使用watchEffect自动监听并同步元素列表
    watchEffect(setLocalElementList)

    // 画布引用
    const canvasRef = ref<HTMLElement>()
    // 视口大小和拖拽功能
    const { dragViewport, viewportStyles } = useViewportSize(canvasRef)

    // 图片和文本拖拽功能
    useDropImageOrText(canvasRef)

    // 鼠标选择功能
    const { mouseSelection, mouseSelectionVisible, mouseSelectionQuadrant, updateMouseSelection } = useMouseSelection(elementList, viewportRef)

    // 元素拖拽功能
    const { dragElement } = useDragElement(elementList, alignmentLines)
    // 线条元素拖拽功能
    const { dragLineElement } = useDragLineElement(elementList)
    // 元素选择功能
    const { selectElement } = useSelectElement(elementList, dragElement)
    // 元素缩放功能
    const { scaleElement, scaleMultiElement } = useScaleElement(elementList, alignmentLines)
    // 元素旋转功能
    const { rotateElement } = useRotateElement(elementList, viewportRef)

    // 元素全选功能
    const { selectAllElement } = useSelectAllElement()
    // 删除所有元素功能
    const { deleteAllElements } = useDeleteElement()
    // 粘贴元素功能
    const { pasteElement } = useCopyAndPasteElement()
    // 开始放映功能
    const { enterScreeningFromStart } = useScreening()
    // 幻灯片处理功能
    const { updateSlideIndex } = useSlideHandler()

    // 组件挂载时的初始化操作
    onMounted(() => {
      // 如果存在激活元素，清空激活列表
      if (activeElementIdList.value.length) mainStore.setActiveElementIdList([])

      // 监听窗口大小变化，调整画布位置
      window.addEventListener('resize', () => {
        if(viewportStyles.value.width * canvasScale.value>document.body.clientWidth-450){
          canvasLeftFlag.value=1
        }
        else{
          canvasLeftFlag.value=0
        }
      });
    })

    // 处理画布空白区域点击 - 清空选中状态、设置焦点、开始鼠标选择或拖拽视口
    const handleClickBlankArea = (e: MouseEvent) => {
      // 清空激活元素列表
      mainStore.setActiveElementIdList([])

      // 根据空格键状态决定是鼠标选择还是拖拽视口
      if (!spaceKeyState.value) updateMouseSelection(e)
      else dragViewport(e)

      // 如果编辑器区域未获得焦点，设置焦点
      if (!editorAreaFocus.value) mainStore.setEditorareaFocus(true)
      // 清除文字选区
      removeAllRanges()
    }

    // 移除画布编辑区域焦点
    const removeEditorAreaFocus = () => {
      if (editorAreaFocus.value) mainStore.setEditorareaFocus(false)
    }

    // 画布缩放功能
    const { scaleCanvas } = useScaleCanvas()
    // 节流处理画布缩放，避免频繁缩放
    const throttleScaleCanvas = throttle(scaleCanvas, 100, { leading: true, trailing: false })
    // 节流处理幻灯片切换，避免快速切换
    const throttleUpdateSlideIndex = throttle(updateSlideIndex, 300, { leading: true, trailing: false })

    // 处理鼠标滚轮事件 - 缩放画布或切换幻灯片
    const handleMousewheelCanvas = (e: WheelEvent) => {
      e.preventDefault()

      // 按住Ctrl键时：缩放画布
      if (ctrlKeyState.value) {
        if (e.deltaY > 0) throttleScaleCanvas('-')  // 向下滚动缩小
        else if (e.deltaY < 0) throttleScaleCanvas('+')  // 向上滚动放大
      }
      // 上下翻页
      else {
        if (e.deltaY > 0) throttleUpdateSlideIndex(KEYS.DOWN)  // 向下滚动切换到下一页
        else if (e.deltaY < 0) throttleUpdateSlideIndex(KEYS.UP)  // 向上滚动切换到上一页
      }
    }

    // 切换网格线显示状态
    const toggleGridLines = () => {
      mainStore.setGridLinesState(!showGridLines.value)
    }

    // 切换标尺显示状态
    const toggleRuler = () => {
      mainStore.setRulerState(!showRuler.value)
    }

    // 从创建选择中插入元素
    const { insertElementFromCreateSelection } = useInsertFromCreateSelection(viewportRef)

    // 右键菜单配置
    const contextmenus = (): ContextmenuItem[] => {
      return [
        {
          text:setLangLabel('RP0001-42'),     // 粘贴功能
          subText: 'Ctrl + V',
          handler: pasteElement,
        },
        {
          text: setLangLabel('RP0001-43'),     // 全选功能
          subText: 'Ctrl + A',
          handler: selectAllElement,
        },
        {
          text: setLangLabel('RP0001-49'),     // 网格线开关
          subText: showGridLines.value ? '√' : '',
          handler: toggleGridLines,
        },
        {
          text: setLangLabel('RP0001-50'),     // 标尺开关
          subText: showRuler.value ? '√' : '',
          handler: toggleRuler,
        },
        {
          text: setLangLabel('RP0001-51'),     // 删除所有元素
          handler: deleteAllElements,
        },
      ]
    }

    // 提供画布缩放比例给子组件使用
    provide(injectKeySlideScale, canvasScale)

    // 跳转到报表详情页面
    const goToLink = () => {
      const href = router.resolve({
        path: '/subscription/detail',
        query: { id: currentSlide.value.serviceId, pageType: 'market' },
      }).href;
      window.open(href, "_blank");
    }

    // 监听当前幻灯片变化，检查报表权限状态
    watch(currentSlide, () => {
      if(currentSlide.value.pageType == '0' && currentSlide.value.formStatus !== '12') {
        // 报表已下架
        flag.value = '0';
      } else if(currentSlide.value.pageType == '0' && currentSlide.value.authFlag !== '2') {
        // 报表权限不足
        flag.value = '1';
      } else {
        // 报表权限正常
        flag.value = '';
      }
    })

    // 滚动容器引用
    const scrollContainer = ref<HTMLElement | null>(null);

    // 组件挂载时的初始化操作
    onMounted(() => {
      // 设置初始缩放比例
      zoomRatio.value = window.devicePixelRatio;

      // 监听设备像素比变化
      window.addEventListener('resize', () => {
        zoomRatio.value = window.devicePixelRatio;
      });
      
      // 初始化报表权限状态
      if(currentSlide.value.pageType == '0' && currentSlide.value.formStatus !== '12') {
        flag.value = '0';
      } else if(currentSlide.value.pageType == '0' && currentSlide.value.authFlag !== '2') {
        flag.value = '1';
      } else {
        flag.value = '';
      }
    })

    // 缓存语言配置
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    // 国际化标签设置函数
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    // 监听缓存变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    // 返回模板中使用的数据和方法
    return {
      elementList,                        // 元素列表
      activeElementIdList,                // 激活元素ID列表
      handleElementId,                    // 处理元素ID
      activeGroupElementId,               // 激活组合元素ID
      canvasRef,                          // 画布引用
      viewportRef,                        // 视口引用
      viewportStyles,                     // 视口样式
      canvasScale,                        // 画布缩放比例
      mouseSelection,                     // 鼠标选择状态
      mouseSelectionVisible,              // 鼠标选择可见性
      mouseSelectionQuadrant,             // 鼠标选择象限
      creatingElement,                    // 创建元素状态
      alignmentLines,                     // 对齐线列表
      linkDialogVisible,                  // 链接对话框可见性
      spaceKeyState,                      // 空格键状态
      showRuler,                          // 显示标尺状态
      openLinkDialog,                     // 打开链接对话框方法
      handleClickBlankArea,               // 处理空白区域点击
      removeEditorAreaFocus,              // 移除编辑器区域焦点
      insertElementFromCreateSelection,   // 从创建选择插入元素
      selectElement,                      // 选择元素方法
      rotateElement,                      // 旋转元素方法
      scaleElement,                       // 缩放元素方法
      dragLineElement,                    // 拖拽线条元素方法
      scaleMultiElement,                  // 缩放多个元素方法
      handleMousewheelCanvas,             // 处理鼠标滚轮
      contextmenus,                       // 右键菜单
      pageType,                           // 页面类型
      formUrl,                            // 表单URL
      isViewReport,                       // 是否为查看报表模式
      currentSlide,                       // 当前幻灯片
      flag,                               // 权限标志
      goToLink,                           // 跳转链接方法
      zoomRatio,                          // 缩放比率
      canvasLeftFlag,                     // 画布左边距标志
      setLangLabel                        // 设置国际化标签
    }
  },
})
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.adaptive{
  width: 100%;
  position: absolute;
  z-index: 2;
  height:100% ;
  background: #fff;
  &.current-iframe{
    background: #fff;
    z-index: 3!important;
  }
}
// 主画布容器样式 - 高度100%，禁用用户选择，隐藏溢出，浅灰色背景，相对定位
.canvas {
  height: 100%;
  user-select: none;
  overflow: hidden;
  background-color: $lightGray;
  position: relative;
}
// 拖拽遮罩层样式 - 按住空格键时显示，设置为抓手光标，覆盖整个画布
.drag-mask {
  cursor: grab;
  @include absolute-0();
}
// 视口包装器样式 - 绝对定位，带阴影效果，包含整个画布内容
.viewport-wrapper {
  position: absolute;
  box-shadow: 0 0 15px 0 rgba(0, 0, 0, 0.1);
}
// 视口样式 - 绝对定位在左上角，变换原点为左上角
.viewport {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
}
// 编辑画布框样式 - 100%宽高，用于报表iframe显示
.edit-canvas-box{
  width: 100%;
  height:100%;
}
</style>