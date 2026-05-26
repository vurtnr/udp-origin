<template>
  <!-- 可编辑元素主容器 - 包含所有元素的公共容器，支持点击事件和z-index排序 -->
  <div
    class="editable-element"
    ref="elementRef"
    :id="`editable-element-${elementInfo.id}`"
    :class="{ 'link': elementInfo.link }"
    @click="openLink"
    :style="{
      zIndex: elementIndex,
    }"
  >
    <!-- 动态组件渲染 - 根据元素类型渲染对应的元素组件，支持图片、文本、形状、线条、表格、LaTeX、视频、音频、卡片、图表和报表元素 -->
    <component
      :is="currentElementComponent"
      :elementInfo="elementInfo"
      :selectElement="selectElement"
      :contextmenus="!isViewReport?contextmenus:null"
    ></component>
  </div>
</template>

<script lang="ts">
import {computed, defineComponent, PropType, ref, watch} from 'vue'
import { ElementTypes, PPTElement } from '@/types/report/slides'
import { ContextmenuItem } from '@/components/report/Contextmenu/types'

import useLockElement from '@/hooks/report/useLockElement'
import useDeleteElement from '@/hooks/report/useDeleteElement'
import useCombineElement from '@/hooks/report/useCombineElement'
import useOrderElement from '@/hooks/report/useOrderElement'
import useAlignElementToCanvas from '@/hooks/report/useAlignElementToCanvas'
import useCopyAndPasteElement from '@/hooks/report/useCopyAndPasteElement'
import useSelectAllElement from '@/hooks/report/useSelectAllElement'
import useExecPlay from "@/views/report/Screen/hooks/useExecPlay";
import { ElementOrderCommands, ElementAlignCommands } from '@/types/report/edit'

import ImageElement from '@/views/report/components/element/ImageElement/index.vue'
import TextElement from '@/views/report/components/element/TextElement/index.vue'
import ShapeElement from '@/views/report/components/element/ShapeElement/index.vue'
import LineElement from '@/views/report/components/element/LineElement/index.vue'
import TableElement from '@/views/report/components/element/TableElement/index.vue'
import LatexElement from '@/views/report/components/element/LatexElement/index.vue'
import VideoElement from '@/views/report/components/element/VideoElement/index.vue'
import AudioElement from '@/views/report/components/element/AudioElement/index.vue'
import CardElement from '@/views/report/components/element/CardElement/index.vue'
import ChartElement from '@/components/IndicatorElement/ChartElement/index.vue'
import ReportElement from '@/views/report/components/element/ReportElement/index.vue'

import {useStorage } from "@/store/modules/useStorage";
import {setLangId} from "@/lang"

import router from '@/router'
import {useRoute} from 'vue-router'

export default defineComponent({
  name: 'editable-element',
  props: {
    // 元素信息对象，包含元素的类型、位置、大小、样式等所有属性
    elementInfo: {
      type: Object as PropType<PPTElement>,
      required: true,
    },
    // 元素在画布中的索引，用于z-index排序
    elementIndex: {
      type: Number,
      required: true,
    },
    // 是否为多选状态，用于控制右键菜单的显示
    isMultiSelect: {
      type: Boolean,
      required: true,
    },
    // 元素选择回调函数，用于处理元素的点击选择事件
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTElement, canMove?: boolean) => void>,
      required: true,
    },
    // 打开链接对话框的回调函数
    openLinkDialog: {
      type: Function as PropType<() => void>,
      required: true,
    },
  },
  setup(props) {
    // 动态组件计算属性 - 根据元素类型映射到对应的组件类型
    const currentElementComponent = computed(() => {
      const elementTypeMap = {
        [ElementTypes.IMAGE]: ImageElement,    // 图片元素组件
        [ElementTypes.TEXT]:  TextElement,     // 文本元素组件
        [ElementTypes.SHAPE]: ShapeElement,    // 形状元素组件
        [ElementTypes.LINE]:  LineElement,     // 线条元素组件
        [ElementTypes.TABLE]: TableElement,    // 表格元素组件
        [ElementTypes.LATEX]: LatexElement,    // LaTeX数学公式元素组件
        [ElementTypes.VIDEO]: VideoElement,    // 视频元素组件
        [ElementTypes.AUDIO]: AudioElement,    // 音频元素组件
        [ElementTypes.CHART]: ChartElement,    // 图表元素组件
        [ElementTypes.CARD]:  CardElement,     // 卡片元素组件
        [ElementTypes.REPORT]: ReportElement   // 报表元素组件
      }
      // 根据当前元素类型返回对应的组件，如果找不到则返回null
      return elementTypeMap[props.elementInfo.type] || null
    })

    // 元素层级操作 - 向前、向后、置顶、置底
    const { orderElement } = useOrderElement()
    // 元素对齐操作 - 相对于画布的对齐方式
    const { alignElementToCanvas } = useAlignElementToCanvas()
    // 元素组合和取消组合操作
    const { combineElements, uncombineElements } = useCombineElement()
    // 元素删除操作
    const { deleteElement } = useDeleteElement()
    // 元素锁定和解锁操作
    const { lockElement, unlockElement } = useLockElement()
    // 元素复制、粘贴和剪切操作
    const { copyElement, pasteElement, cutElement } = useCopyAndPasteElement()
    // 元素全选操作
    const { selectAllElement } = useSelectAllElement()
    // 演示播放相关的幻灯片切换功能
    const {
      turnSlideToId
    } = useExecPlay()

    // 获取当前路由信息，判断是否为查看报表模式
    const route = useRoute();
    const isViewReport = ref(route.path.includes('viewReport'))

    // 打开元素绑定的超链接 - 在查看报表模式下支持链接跳转
    const openLink = () => {
      console.log(route.path,'router.path')
      // 只在查看报表模式下处理链接点击
      if(route.path.includes('/viewReport/see')) {
        const link = props.elementInfo.link
        if (!link) return

        if (link.type === 'web') {
          // 网页链接，在新窗口打开
          window.open(link.target)
        }
        else if (link.type === 'slide') {
          // 幻灯片链接，切换到指定的幻灯片
          turnSlideToId(link.target)
        }
      }
    }

    // 右键菜单配置 - 根据元素状态返回不同的菜单项
    const contextmenus = (): ContextmenuItem[] => {
      // 如果元素被锁定，只显示解锁菜单
      if (props.elementInfo.lock) {
        return [{
          text: '解锁',
          handler: () => unlockElement(props.elementInfo),
        }]
      }

      return [
        // 剪切功能
        {
          text: setLangLabel('RP0001-40'),
          subText: 'Ctrl + X',
          handler: cutElement,
        },
        // 复制功能
        {
          text: setLangLabel('RP0001-41'),
          subText: 'Ctrl + C',
          handler: copyElement,
        },
        // 粘贴功能
        {
          text: setLangLabel('RP0001-42'),
          subText: 'Ctrl + V',
          handler: pasteElement,
        },
        // 分割线
        { divider: true },
        // 水平对齐菜单
        {
          text: setLangLabel('RP0001-WZ-15'),
          handler: () => alignElementToCanvas(ElementAlignCommands.HORIZONTAL),
          children: [
            { text: setLangLabel('RP0001-WZ-15'), handler: () => alignElementToCanvas(ElementAlignCommands.CENTER), },    // 水平居中
            { text: setLangLabel('RP0001-WZ-16'), handler: () => alignElementToCanvas(ElementAlignCommands.HORIZONTAL) }, // 水平居中
            { text: setLangLabel('RP0001-YS-16'), handler: () => alignElementToCanvas(ElementAlignCommands.LEFT) },        // 左对齐
            { text: setLangLabel('RP0001-YS-18'), handler: () => alignElementToCanvas(ElementAlignCommands.RIGHT) },       // 右对齐
          ],
        },
        // 垂直对齐菜单
        {
          text: setLangLabel('RP0001-WZ-9'),
          handler: () => alignElementToCanvas(ElementAlignCommands.VERTICAL),
          children: [
            { text: setLangLabel('RP0001-WZ-16'), handler: () => alignElementToCanvas(ElementAlignCommands.CENTER) },      // 垂直居中
            { text: setLangLabel('RP0001-WZ-9'), handler: () => alignElementToCanvas(ElementAlignCommands.VERTICAL) },     // 垂直居中
            { text: setLangLabel('RP0001-WZ-16'), handler: () => alignElementToCanvas(ElementAlignCommands.TOP) },         // 顶部对齐
            { text:setLangLabel('RP0001-WZ-17'), handler: () => alignElementToCanvas(ElementAlignCommands.BOTTOM) },        // 底部对齐
          ],
        },
        // 分割线
        { divider: true },
        // 元素层级操作菜单（置顶）
        {
          text: setLangLabel('RP0001-WZ-3'),
          disable: props.isMultiSelect && !props.elementInfo.groupId,
          handler: () => orderElement(props.elementInfo, ElementOrderCommands.TOP),
          children: [
            { text: setLangLabel('RP0001-WZ-3'), handler: () => orderElement(props.elementInfo, ElementOrderCommands.TOP) },    // 置于顶层
            { text: setLangLabel('RP0001-WZ-5'), handler: () => orderElement(props.elementInfo, ElementOrderCommands.UP) },      // 上移一层
          ],
        },
        // 元素层级操作菜单（置底）
        {
          text: setLangLabel('RP0001-WZ-4'),
          disable: props.isMultiSelect && !props.elementInfo.groupId,
          handler: () => orderElement(props.elementInfo, ElementOrderCommands.BOTTOM),
          children: [
            { text: setLangLabel('RP0001-WZ-4'), handler: () => orderElement(props.elementInfo, ElementOrderCommands.BOTTOM) },  // 置于底层
            { text: setLangLabel('RP0001-WZ-6'), handler: () => orderElement(props.elementInfo, ElementOrderCommands.DOWN) },     // 下移一层
          ],
        },
        // 分割线
        { divider: true },
        // 设置链接
        {
          text: setLangLabel('RP0001-52'),
          handler: props.openLinkDialog,
        },
        // 组合/取消组合功能
        {
          text: props.elementInfo.groupId ? '取消组合' : '组合',
          subText: 'Ctrl + G',
          handler: props.elementInfo.groupId ? uncombineElements : combineElements,
          hide: !props.isMultiSelect,
        },
        // 全选功能
        {
          text: setLangLabel('RP0001-43'),
          subText: 'Ctrl + A',
          handler: selectAllElement,
        },
        // 锁定元素
        {
          text: setLangLabel('RP0001-48'),
          subText: 'Ctrl + L',
          handler: lockElement,
        },
        // 删除元素
        {
          text: setLangLabel('RP0001-47'),
          subText: 'Delete',
          handler: deleteElement,
        },
      ]
    }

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
      currentElementComponent,   // 当前元素对应的组件类型
      contextmenus,             // 右键菜单配置
      isViewReport,             // 是否为查看报表模式
      openLink,                 // 打开链接方法
      setLangLabel              // 设置国际化标签方法
    }
  },
})
</script>

<style lang="scss" scoped>
// 链接样式 - 当元素有链接时显示为可点击的指针样式
.link {
  cursor: pointer;
}
</style>