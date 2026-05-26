<template>
  <!-- 可编辑表格元素容器 - 绝对定位，包含表格的所有内容和交互功能 -->
  <div
    class="editable-element-table"
    ref="elementRef"
    :class="{ 'lock': elementInfo.lock }"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
      minHeight: elementInfo.data.length*elementInfo.cellMinHeight + 'px',
    }"
  >
    <!-- 旋转包装器 - 应用元素的旋转变换 -->
    <div class="rotate-wrapper" :style="{ transform: `rotate(${elementInfo.rotate}deg)` }">
      <!-- 元素内容区域 - 包含可编辑表格组件和遮罩层 -->
      <div class="element-content" v-contextmenu="contextmenus">
        <!-- 可编辑表格组件 - 支持单元格编辑、拖拽调整、合并拆分等操作 -->
        <EditableTable
          @mousedown.stop
          :data="elementInfo.data"
          :width="elementInfo.width"
          :height="elementInfo.height"
          :colWidths="elementInfo.colWidths"
          :rowHeights="elementInfo.rowHeights"
          :cellMinHeight="elementInfo.cellMinHeight"
          :outline="elementInfo.outline"
          :theme="elementInfo.theme"
          :editable="editable"
          :elementInfo="elementInfo"
          @change="data => !isViewReport?updateTableCells(data):null"
          @changeColWidths="widths => updateColWidths(widths)"
          @changeRowHights="(heights) => updateRowHeights(heights)"
          @changeSelectedCells="cells => updateSelectedCells(cells)"
          @changeRowSizeList="rowHeis => updateRowCells(rowHeis)"
          @updateAllRowHeights="(heights) => updateAllRowHeights(heights)"

        />
        <!-- 表格遮罩层 - 非编辑状态或锁定状态下显示，阻止编辑操作 -->
        <div
          class="table-mask"
          :class="{ 'lock': elementInfo.lock }"
          v-if="!editable || elementInfo.lock"
          @dblclick="!isViewReport?startEdit():null"
          @mousedown="$event => handleSelectElement($event)"
        >
          <!-- 遮罩提示文字 - 双击开始编辑 -->
          <div v-if="!isViewReport" class="mask-tip" :style="{ transform: `scale(${ 1 / canvasScale })` }">{{setLangLabel('RP0001-32')}}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, nextTick, onMounted, onUnmounted, PropType, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTTableElement, TableCell } from '@/types/report/slides'
import { ContextmenuItem } from '@/components/report/Contextmenu/types'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import EditableTable from './EditableTable.vue'

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

export default defineComponent({
  name: 'editable-element-table',
  components: {
    EditableTable,
  },
  props: {
    // 表格元素信息，包含位置、尺寸、数据等属性
    elementInfo: {
      type: Object as PropType<PPTTableElement>,
      required: true,
    },
    // 选中元素的处理函数
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTTableElement, canMove?: boolean) => void>,
      required: true,
    },
    // 上下文菜单配置函数
    contextmenus: {
      type: Function as PropType<() => ContextmenuItem[]>,
    },
  },
  setup(props) {
    const mainStore = useMainStore()
    const slidesStore = useSlidesStore()
    const { canvasScale, handleElementId, isScaling } = storeToRefs(mainStore)

    // 组件模板引用
    const elementRef = ref<HTMLElement>()

    // 历史快照功能
    const { addHistorySnapshot } = useHistorySnapshot()

    // 处理元素选择事件
    const handleSelectElement = (e: MouseEvent) => {
      if (props.elementInfo.lock) return
      e.stopPropagation()

      props.selectElement(e, props.elementInfo)
    }

    // 更新表格的可编辑状态，表格处于编辑状态时需要禁用全局快捷键
    const editable = ref(false)

    // 监听当前操作元素ID变化，当切换元素时关闭编辑状态
    watch(handleElementId, () => {
      if (handleElementId.value !== props.elementInfo.id) editable.value = false
    })

    // 监听编辑状态变化，更新全局快捷键禁用状态
    watch(editable, () => {
      mainStore.setDisableHotkeysState(editable.value)
    })

    // 开始编辑模式
    const startEdit = () => {
      if (!props.elementInfo.lock) editable.value = true
    }

    // 监听表格元素的尺寸变化，当高度变化时，更新高度到vuex
    // 如果高度变化时正处在缩放操作中，则等待缩放操作结束后再更新
    const realHeightCache = ref(-1)

    // 监听缩放状态变化，处理缩放期间的表格高度更新
    watch(isScaling, () => {
      if (handleElementId.value !== props.elementInfo.id) return

      // 进入缩放状态时关闭编辑模式
      if (isScaling.value) editable.value = false

      // 缩放结束后更新缓存的高度值
      if (!isScaling.value && realHeightCache.value !== -1) {
        slidesStore.updateElement({
          id: props.elementInfo.id,
          props: { height: realHeightCache.value },
        })
        realHeightCache.value = -1
      }
    })

    // 监听元素尺寸变化回调函数
    const updateTableElementHeight = (entries: ResizeObserverEntry[]) => {

      const contentRect = entries[0].contentRect
      if (!elementRef.value) return

      const realHeight = contentRect.height

      // 如果实际高度与当前高度不一致，则更新到vuex
      if (props.elementInfo.height !== realHeight) {
        if (!isScaling.value) {
          // 非缩放状态下直接更新
          slidesStore.updateElement({
            id: props.elementInfo.id,
            props: { height: realHeight },
          })
        }
        else {
          // 缩放状态下缓存高度值，等待缩放结束后更新
          realHeightCache.value = realHeight
        }
      }
    }

    // 创建ResizeObserver监听元素尺寸变化
    const resizeObserver = new ResizeObserver(updateTableElementHeight)

    // 组件挂载时开始监听
    onMounted(() => {
      if (elementRef.value) resizeObserver.observe(elementRef.value)
    })
    // 组件卸载时停止监听
    onUnmounted(() => {
      if (elementRef.value) resizeObserver.unobserve(elementRef.value)
    })

    // 更新表格内容数据
    const updateTableCells = (data: TableCell[][]) => {
      slidesStore.updateElement({
        id: props.elementInfo.id,
        props: { data },
      })
      console.log('表格数据是什么呢--',data)
      // 添加历史快照记录
      addHistorySnapshot()
    }

    // 更新表格的列宽数据
    const updateColWidths = (widths: number[]) => {
      const width = widths.reduce((a, b) => a + b)
      const colWidths = widths.map(item => item / width)

      slidesStore.updateElement({
        id: props.elementInfo.id,
        props: { width, colWidths },
      })
      addHistorySnapshot()
    }

    // 更新表格的整体高度数据
    const updateAllRowHeights = (heights: number[]) => {
      const height = heights.reduce((a, b) => a + b)
      const rowHeights = heights.map(item => item / height)

      slidesStore.updateElement({
        id: props.elementInfo.id,
        props: { height, rowHeights },
      })
      addHistorySnapshot()
    }

    // 行高列表响应式引用
    const rowSizeList = ref()

    // 更新行高列表数据
    const updateChangeRowSizeList = (data: any) => {
      slidesStore.updateElement({
        id: props.elementInfo.id,
        props: { data },
      })

      addHistorySnapshot()
    }

    // 更新表格的行高度数据
    const updateRowHeights = (tableInfo: any) => {
      const height = (tableInfo.heights).reduce((a, b) => a + b)
      const rowHeights = tableInfo.heights.map(item => item / height)

      console.log('tableInfo.rowSizeList', tableInfo.rowSizeList)

      // 更新表格数据的行高样式
      props.elementInfo.data.forEach((item, key) => {
        if (key === tableInfo.rowIndex) {
          item.forEach(childItem => {
            childItem.style.height = tableInfo.currentHei
          })
        }
      })

      const rowSizeList = tableInfo.rowSizeList
      const data = props.elementInfo.data

      slidesStore.updateElement({
        id: props.elementInfo.id,
        props: { height, rowHeights },
      })

      addHistorySnapshot()
    }

    // 更新表格当前选中的单元格
    const updateSelectedCells = (cells: string[]) => {
      nextTick(() => mainStore.setSelectedTableCells(cells))
    }

    // 更新表格高度
    const updateRowCells = (rowList: number[]) => {
      console.log('更新表格高度rowHeight--', rowList, props.elementInfo.rowSizeList)
      const rowSizeList = rowList
    }

    // 路由信息，获取是否在查看报告页面
    const route = useRoute();
    const isViewReport = ref(route.path.includes('viewReport'))

    // 监听是否外层有拖拽改变行高度
    watch(() => props.elementInfo.cellMinHeight, (val) => {

      const rowSizeList = Object.values(props.elementInfo.rowSizeList)

      console.log('监听外层拖动的---rowSizeList--', rowSizeList)
      if (rowSizeList.length > 0) {
        props.elementInfo.data.forEach((item, k) => {
          item.forEach((childItem, j) => {
            childItem.style.height = val
          })
        })
      }
    })

    // 国际化语言缓存
    const cacheLangCon = ref(localStorage.getItem('userLangCon'))

    // 国际化语言标签设置函数
    const setLangLabel = (id: string) => {
      let langCon = cacheLangCon.value;
      return setLangId(langCon, id)
    }

    // 监听缓存变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value = newValue;
    });

    return {
      elementRef,
      canvasScale,
      handleSelectElement,
      updateTableCells,
      updateColWidths,
      updateRowHeights,
      editable,
      startEdit,
      updateSelectedCells,
      isViewReport,
      updateRowCells,
      updateAllRowHeights,
      setLangLabel
    }
  },
})
</script>

<style lang="scss" scoped>
// 可编辑表格元素容器样式 - 绝对定位布局
.editable-element-table {
  position: absolute;

  // 锁定状态下的光标样式
  &.lock .element-content {
    cursor: default;
  }
}

// 旋转包装器样式 - 支持元素旋转
.rotate-wrapper {
  width: 100%;
  height: 100%;
}

// 元素内容区域样式 - 可拖拽移动
.element-content {
  width: 100%;
  height: 100%;
  position: relative;
  cursor: move;
}

// 表格遮罩层样式 - 覆盖整个表格区域
.table-mask {
  @include absolute-0();

  opacity: 0;
  transition: opacity $transitionDelay;

  // 遮罩提示文字样式
  .mask-tip {
    position: absolute;
    top: 5px;
    left: 5px;
    background-color: rgba($color: #000, $alpha: .5);
    color: #fff;
    padding: 6px 12px;
    font-size: 12px;
    transform-origin: 0 0;
  }

  // 非锁定状态下悬停显示遮罩
  &:hover:not(.lock) {
    opacity: .9;
  }
}
</style>