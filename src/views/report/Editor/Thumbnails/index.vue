<template>
  <!-- 缩略图主容器：包含缩略图列表和添加按钮，支持右键菜单和点击外部聚焦控制 -->
  <div class="thumbnails" :class="!isShowAddBtn ? 'screen-thumbnails' : ''"
    @mousedown="() => !isViewReport ? setThumbnailsFocus(true) : null"
    v-click-outside="() => !isViewReport ? setThumbnailsFocus(false) : null"
    v-contextmenu="!isViewReport ? contextmenusThumbnails : null" ref="imageThumbnailsRef">
    <!-- 添加幻灯片区域：仅在非预览模式下显示 -->
    <div class="add-slide" v-if="!isView && isShowAddBtn">
      <!-- 添加按钮：点击创建新的幻灯片 -->
      <div class="btn" @click="createSlide()">
        <IconPlus class="icon" /><!-- 添加图标 -->{{ setLangLabel("RP0001-4") }}
      </div>
      <!--      <Popover trigger="click" placement="bottomLeft" v-model:visible="presetLayoutPopoverVisible">-->
      <!--        <template #content>-->
      <!--          <LayoutPool @select="slide => { createSlideByTemplate(slide); presetLayoutPopoverVisible = false }" />-->
      <!--        </template>-->
      <!--        <div class="select-btn"><IconDown /></div>-->
      <!--      </Popover>-->
    </div>
    <!-- 缩略图拖拽容器：支持幻灯片顺序调整和虚拟滚动 -->
    <Draggable class="thumbnail-list" :modelValue="filteredSlides" :animation="300" :scroll="false"
      :scrollSensitivity="50" :setData="null" ref="scrollRef" @scroll="draggableOptions" @end="handleDragEnd"
      itemKey="id" :filter="isViewReport" :disabled="isDragDisabled">
      <!-- 缩略图项模板：渲染每个幻灯片的缩略图和标签 -->
      <template #item="{ element, index }">
        <div class="thumbnail-item" :class="{
          'active': slideIndex === index,        /* 当前激活的幻灯片 */
          'selected': selectedSlidesIndex.includes(index), /* 选中的幻灯片 */
          'hidden': element.pageShow == '0'
        }" @mousedown="$event => handleClickSlideThumbnail($event, index)"
          @dblclick="$event => handleDblclick($event, index)"
          v-contextmenu="!isViewReport ? contextmenusThumbnailItem : null">
          <!-- 缩略图文本和图片容器：包含页码标签和缩略图预览 -->
          <div class="thumbanil-text-img">
            <!-- 页码标签：显示幻灯片序号，支持2位数格式（01、02、...） -->
            <div class="label" :class="{ 'offset-left': index >= 99 }">{{ fillDigit(index + 1, 2) }}</div>
            <!-- 幻灯片缩略图组件：显示幻灯片预览，尺寸215px，虚拟加载优化 -->
            <ThumbnailSlide class="thumbnail" :slide="element" :size="215" :visible="index < slidesLoadLimit" />
             <!-- {{ element }} -->
          </div>

          <!-- 幻灯片标题：仅在非显示添加按钮时显示（预览模式下） -->
          <div v-if="!isShowAddBtn" class="slideTitle">{{ element.pageTitle }}</div>
        </div>
      </template>
    </Draggable>
    <!-- 幻灯片索引显示：显示当前页码和总页数，仅在非全屏模式下显示 -->
    <div class="slides-index" v-if="!screening">{{ setLangLabel('RP0001-19') }}{{ slideIndex + 1 }}/{{ allSlides.length
    }}
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore, useKeyboardStore, useScreenStore } from '@/store/report'
import { fillDigit } from '@/utils/report/common'
import { ContextmenuItem } from '@/components/report/Contextmenu/types'
import useSlideHandler from '@/hooks/report/useSlideHandler'
import useScreening from '@/hooks/report/useScreening'
import useLoadSlides from '@/hooks/report/useLoadSlides'

import { useStorage } from "@/store/modules/useStorage";
import { setLangId } from "@/lang"

import Draggable from 'vuedraggable'
import ThumbnailSlide from '@/views/report/components/ThumbnailSlide/index.vue'
import LayoutPool from './LayoutPool.vue'

import useExport from '@/hooks/report/useExport'
import { addReportStatistics } from "@/api/marketManage/marketManage";
import { decrypt } from "@/utils/jsencrypt";

export default defineComponent({
  name: 'thumbnails',
  // 组件属性：控制缩略图组件的行为模式
  props: {
    // 是否为预览模式：预览模式下禁用交互功能
    isView: {
      type: Boolean,
      default: false
    },
    // 是否显示添加按钮：控制是否显示"新建幻灯片"按钮
    isShowAddBtn: {
      type: Boolean,
      default: false
    },
    // 是否需要预加载：控制是否启用幻灯片预加载功能
    isNeedPreLoad: {
      type: Boolean,
      default: false
    }
  },
  // 组件注册：注册依赖的子组件
  components: {
    Draggable,          // 拖拽排序组件
    ThumbnailSlide,     // 幻灯片缩略图组件
    LayoutPool,         // 布局池组件
  },
  setup(props) {
    // 路由对象：用于获取当前路由信息判断是否为预览模式
    const route = useRoute();

    // Pinia状态管理：获取各个store的实例和响应式数据
    const mainStore = useMainStore()           // 主状态store
    const slidesStore = useSlidesStore()       // 幻灯片store
    const keyboardStore = useKeyboardStore()   // 键盘状态store
    const { selectedSlidesIndex: _selectedSlidesIndex, thumbnailsFocus, isVisibleHideSlide } = storeToRefs(mainStore) // 选中的幻灯片索引和缩略图聚焦状态
    const { slides, slideIndex, allSlides } = storeToRefs(slidesStore) // 幻灯片列表、当前索引和所有幻灯片
    const { ctrlKeyState, shiftKeyState } = storeToRefs(keyboardStore) // Ctrl和Shift按键状态
    const { screening } = storeToRefs(useScreenStore()) // 全屏状态
    const { slidesLoadLimit } = useLoadSlides() // 缩略图加载限制

    // 计算属性：合并当前激活幻灯片和选中的幻灯片索引
    const selectedSlidesIndex = computed(() => [..._selectedSlidesIndex.value, slideIndex.value])

    // 计算属性：根据"显示隐藏页面"开关状态过滤幻灯片
    const filteredSlides = computed(() => {
      // 在全屏模式下，始终过滤隐藏页面，只显示非隐藏页面
      if (screening.value) {
        return slides.value.filter(slide => slide.pageShow !== "0")
      }
      // 如果显示隐藏页面开关打开，显示所有幻灯片（包括隐藏的）
      if (isVisibleHideSlide.value) {
        return slides.value
      }
      // 如果显示隐藏页面开关关闭，只显示未隐藏的幻灯片
      return slides.value.filter(slide => slide.pageShow !== "0")
    })

    // 计算属性：判断是否应该禁用拖拽功能
    const isDragDisabled = computed(() => {
      // 如果是预览模式，禁用拖拽
      if (isViewReport.value) return true

      // 如果当前有过滤的隐藏幻灯片，禁用拖拽以避免排序混乱
      if (!isVisibleHideSlide.value && filteredSlides.value.length < slides.value.length) {
        return true
      }

      return false
    })

    // 预设布局弹出层可见状态：用于控制布局模板选择器（当前被注释）
    const presetLayoutPopoverVisible = ref(false)

    // 是否为预览报告模式：通过路由路径判断
    const isViewReport = ref(route.path.includes('viewReport'))

    // 导出Hook：用于导出幻灯片为图片等功能
    const { exportImage } = useExport()
    // 缩略图容器引用：用于滚动控制和DOM操作
    const imageThumbnailsRef = ref<HTMLElement>()

    // 导出格式配置：图片导出格式和质量设置
    const format = ref<'jpeg' | 'png'>('jpeg')
    const quality = ref(1)
    const ignoreWebfont = ref(true)

    // 幻灯片操作Hook：包含复制、粘贴、创建、删除等操作
    const {
      createSlide,
      createSlideByTemplate,
      copySlide,
      pasteSlide,
      copyAndPasteSlide,
      deleteSlide,
      toggleSlide,
      showSlide,
      cutSlide,
      selectAllSlide,
    } = useSlideHandler()

    // 全屏Hook：进入全屏和从头开始全屏功能
    const { enterScreening, enterScreeningFromStart } = useScreening()

    /**
     * 切换幻灯片索引：更新当前激活的幻灯片
     * @param index 目标幻灯片索引
     */
    const changSlideIndex = (index: number) => {
      // 清除当前激活的元素列表
      mainStore.setActiveElementIdList([])

      // 如果目标索引与当前索引相同，则不执行切换
      if (slideIndex.value === index) return
      slidesStore.updateSlideIndex(index)
    }

    /**
     * 处理双击缩略图事件：进入全屏模式并切换到对应幻灯片
     * @param e 鼠标事件对象
     * @param index 幻灯片索引
     */
    const handleDblclick = (e: MouseEvent, index: number) => {
      console.log('双击了吗')
      enterScreening()
      changSlideIndex(index)
      /**全屏日志：记录用户进入全屏模式的行为 */
      const { p } = route.query;
      let decryptRoute = JSON.parse(decrypt(p));
      addReportStatistics({ opType: '4', busiId: decryptRoute.reportId || '' });
    }

    /**
     * 处理单击缩略图事件：支持单选、多选、范围选择等操作
     * @param e 鼠标事件对象
     * @param index 幻灯片索引
     */
    const handleClickSlideThumbnail = (e: MouseEvent, index: number) => {

      console.log('点击缩略图了吗')
      const slidesStore = useSlidesStore()
      const { currentSlide } = storeToRefs(slidesStore)
      //console.log(currentSlide,'currentSlide================0000000')

      // 计算当前幻灯片的页面类型
      const pageType = computed(() => currentSlide.value?.pageType || '')

      // 同步当前幻灯片的属性到幻灯片Store
      slidesStore.updateSlide({ pageType: pageType.value })
      slidesStore.updateSlide({ formName: currentSlide.value?.formName })
      slidesStore.updateSlide({ formUrl: currentSlide.value?.formUrl })
      slidesStore.updateSlide({ formCaliber: currentSlide.value?.formCaliber })
      slidesStore.updateSlide({ formDesc: currentSlide.value?.formDesc })
      slidesStore.updateSlide({ serviceId: currentSlide.value?.serviceId })

      // 检查是否为多选模式
      const isMultiSelected = selectedSlidesIndex.value.length > 1

      // 如果是多选且点击的是已选中的非左键按钮，则不处理
      if (isMultiSelected && selectedSlidesIndex.value.includes(index) && e.button !== 0) return

      // Ctrl键处理：点选模式，再次点击已选中的页面则取消选中
      if (ctrlKeyState.value) {
        if (slideIndex.value === index) {
          // 如果当前只有当前页被选中，则不处理
          if (!isMultiSelected) return

          // 移除当前索引的选中状态，切换到剩余选中的第一页
          const newSelectedSlidesIndex = selectedSlidesIndex.value.filter(item => item !== index)
          mainStore.updateSelectedSlidesIndex(newSelectedSlidesIndex)
          changSlideIndex(selectedSlidesIndex.value[0])
        }
        else {
          // 如果已选中，则取消选中
          if (selectedSlidesIndex.value.includes(index)) {
            const newSelectedSlidesIndex = selectedSlidesIndex.value.filter(item => item !== index)
            mainStore.updateSelectedSlidesIndex(newSelectedSlidesIndex)
          }
          else {
            // 如果未选中，则添加到选中列表并切换到该页
            const newSelectedSlidesIndex = [...selectedSlidesIndex.value, index]
            mainStore.updateSelectedSlidesIndex(newSelectedSlidesIndex)
            changSlideIndex(index)
          }
        }
      }
      // Shift键处理：范围选择模式
      else if (shiftKeyState.value) {
        // 如果当前页和目标页相同且不是多选模式，则不处理
        if (slideIndex.value === index && !isMultiSelected) return

        // 计算选择范围的最小和最大索引
        let minIndex = Math.min(...selectedSlidesIndex.value)
        let maxIndex = index

        if (index < minIndex) {
          maxIndex = Math.max(...selectedSlidesIndex.value)
          minIndex = index
        }

        // 创建范围选择索引列表
        const newSelectedSlidesIndex = []
        for (let i = minIndex; i <= maxIndex; i++) newSelectedSlidesIndex.push(i)
        mainStore.updateSelectedSlidesIndex(newSelectedSlidesIndex)
        changSlideIndex(index)
      }
      // 正常切换：单选模式，清空其他选中状态
      else {
        mainStore.updateSelectedSlidesIndex([])
        changSlideIndex(index)
      }

      // 预加载逻辑：如果滚动到最后一页，则加载下一页数据
      if (props.isNeedPreLoad) {
        if (slides.value.length === index + 1) {
          slidesStore.loadNextPageSlides()
        }
      }
    }

    /**
     * 设置缩略图工具栏聚焦状态：控制快捷键的生效范围
     * @param focus 是否聚焦状态
     */
    const setThumbnailsFocus = (focus: boolean) => {
      // 如果状态未变化，则不执行操作
      if (thumbnailsFocus.value === focus) return
      mainStore.setThumbnailsFocus(focus)

      // 失去聚焦时清除所有选中状态
      if (!focus) mainStore.updateSelectedSlidesIndex([])
    }

    /**
     * 处理拖拽排序结束事件：同步拖拽后的幻灯片顺序
     * @param eventData 拖拽事件数据，包含新索引和旧索引
     */
    const handleDragEnd = (eventData: { newIndex: number; oldIndex: number }) => {
      const { newIndex, oldIndex } = eventData
      if (oldIndex === newIndex) return

      // 检查被拖拽的幻灯片是否为隐藏状态，如果是则不允许拖拽排序
      const draggedSlide = filteredSlides.value[oldIndex]
      if (draggedSlide && draggedSlide.pageShow === "0") {
        console.log('隐藏状态的幻灯片不允许拖拽排序')
        return
      }

      // 深拷贝当前幻灯片数组
      const _slides = JSON.parse(JSON.stringify(slides.value))
      const _slide = _slides[oldIndex]
      _slides.splice(oldIndex, 1)
      _slides.splice(newIndex, 0, _slide)

      // 更新每张幻灯片的排序字段
      _slides.forEach((item: any, key: number) => { // any - 幻灯片对象，包含id、elements等属性
        item.pageSort = key
      })

      // 更新Store中的幻灯片数据和新索引
      slidesStore.setSlides(_slides)
      slidesStore.updateSlideIndex(newIndex)

      console.log('newIndex', newIndex, slides.value, _slides)
    }

    /**
     * 缩略图区域右键菜单配置：空区域的上下文菜单
     * @returns 菜单项数组
     */
    const contextmenusThumbnails = (): ContextmenuItem[] => {
      return [
        {
          text: setLangLabel("RP0001-42"), // 粘贴
          subText: 'Ctrl + V',
          handler: pasteSlide,
        },
        {
          text: setLangLabel("RP0001-43"), // 全选
          subText: 'Ctrl + A',
          handler: selectAllSlide,
        },
        {
          text: setLangLabel("RP0001-44"), // 新建幻灯片
          subText: 'Enter',
          handler: createSlide,
        },
        // {
        //   text: '幻灯片放映',
        //   subText: 'F5',
        //   handler: enterScreeningFromStart,
        // },
      ]
    }

    /**
     * 缩略图项右键菜单配置：单个缩略图的上下文菜单
     * @returns 菜单项数组
     */
    const contextmenusThumbnailItem = (): ContextmenuItem[] => {
      return [
        {
          text: setLangLabel('RP0001-40'), // 剪切
          subText: 'Ctrl + X',
          handler: cutSlide,
        },
        {
          text: setLangLabel('RP0001-41'), // 复制
          subText: 'Ctrl + C',
          handler: copySlide,
        },
        {
          text: setLangLabel('RP0001-42'), // 粘贴
          subText: 'Ctrl + V',
          handler: pasteSlide,
        },
        {
          text: setLangLabel('RP0001-43'), // 全选
          subText: 'Ctrl + A',
          handler: selectAllSlide,
        },
        { divider: true },
        {
          text: setLangLabel('RP0001-44'), // 新建幻灯片
          subText: 'Enter',
          handler: createSlide,
        },
        {
          text: setLangLabel('RP0001-45'), // 复制并粘贴
          subText: 'Ctrl + D',
          handler: copyAndPasteSlide,
        },
        // {
        //   text: setLangLabel('RP0001-46'), // 删除
        //   subText: 'Delete',
        //   handler: () => deleteSlide(),
        // },
        {
          text: '显示/隐藏页面',
          subText: 'Delete',
          handler: () => toggleSlide(),
        },
        // {
        //   text: '显示页面',
        //   subText: '',
        //   handler: () => showSlide(),
        // },
        // { divider: true },
        // {
        //   text: '从当前放映',
        //   subText: 'Shift + F5',
        //   handler: enterScreening,
        // },
      ]
    }

    // 国际化语言：从本地存储获取当前语言设置
    const cacheLangCon = ref(localStorage.getItem('userLangCon'))

    //国际化语言赋值函数：根据语言ID获取对应的本地化文本
    const setLangLabel = (id: string) => {
      let langCon = cacheLangCon.value;
      return setLangId(langCon, id)
    }

    // 监听缓存变化：语言设置改变时更新本地化文本
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value = newValue;
    });

    // 监听显示隐藏页面开关变化：重新加载数据以确保包含所有幻灯片
    watch(isVisibleHideSlide, (newValue, oldValue) => {
      if (newValue && !oldValue) {
        // 当从关闭状态切换到打开状态时，重新加载所有数据
        slidesStore.setSlides(slidesStore.allSlides)
      }
    });

    /**
     * 拖拽缩略图逻辑处理：监听滚动事件，实现虚拟滚动和数据预加载
     */
    const draggableOptions = () => {
      let indexTag = setTimeout(() => {
        if (scrollRef.value.$el.scrollHeight - scrollRef.value.$el.scrollTop < scrollRef.value.$el.clientHeight + 50) {
          console.log('加载下一页数据')
          slidesStore.loadNextPageSlides()
          clearTimeout(indexTag)
        }
      }, 500)
    }

    // 滚动引用：any - 滚动引用，用于监测滚动事件
    const scrollRef = ref('')

    return {
      slides,                    // 幻灯片列表
      filteredSlides,
      slideIndex,                // 当前幻灯片索引
      selectedSlidesIndex,       // 选中的幻灯片索引列表
      presetLayoutPopoverVisible, // 预设布局弹出层状态
      slidesLoadLimit,           // 幻灯片加载限制数量
      createSlide,               // 创建幻灯片函数
      createSlideByTemplate,     // 通过模板创建幻灯片函数
      setThumbnailsFocus,        // 设置缩略图聚焦函数
      handleClickSlideThumbnail, // 处理点击缩略图函数
      contextmenusThumbnails,    // 缩略图区域右键菜单配置
      contextmenusThumbnailItem, // 缩略图项右键菜单配置
      fillDigit,                 // 数字格式化函数
      handleDragEnd,             // 处理拖拽结束函数
      isViewReport,              // 是否为预览报告模式
      screening,                 // 全屏状态
      imageThumbnailsRef,        // 缩略图容器引用
      setLangLabel,              // 国际化文本函数
      handleDblclick,            // 处理双击函数
      draggableOptions,          // 拖拽选项函数
      scrollRef,                 // 滚动引用
      allSlides,                 // 所有幻灯片
      isDragDisabled            // 拖拽禁用状态
    }
  },
})
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* 缩略图主容器样式：左侧边栏布局，包含边框和背景 */
.thumbnails {
  border-right: solid 1px $borderColor;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  user-select: none;
  border-radius: 2px;

  /* 幻灯片索引显示样式：底部居中显示页码信息 */
  .slides-index {
    display: flex;
    justify-content: center;
    border-top: 1px solid #ddd;
    height: 40px;
    line-height: 40px;
    font-size: 12px;
  }
}

/* 添加幻灯片区域样式：顶部固定高度，包含添加按钮 */
.add-slide {
  height: 48px;
  font-size: 14px;
  display: flex;
  flex-shrink: 0;
  border-bottom: 1px solid $borderColor;
  cursor: pointer;

  /* 添加按钮样式：左侧对齐，包含图标和文本 */
  .btn {
    flex: 1;
    display: flex;
    margin-left: 20px;
    align-items: center;
    color: #171A1D;

    svg {
      font-size: 1.3em;
    }

    &:hover {
      background-color: $lightGray;
      /* 悬停时显示浅灰色背景 */
    }
  }

  /* 选择按钮样式：右侧下拉按钮，已注释 */
  .select-btn {
    width: 30px;
    display: flex;
    justify-content: center;
    align-items: center;
    border-left: 1px solid $borderColor;

    &:hover {
      background-color: $lightGray;
    }
  }

  /* 图标样式：与文本的间距 */
  .icon {
    margin-right: 3px;
    font-size: 14px;
  }
}

/* 缩略图列表容器样式：可滚动区域，填充剩余空间 */
.thumbnail-list {
  padding: 5px 0;
  flex: 1;
  overflow: auto;
}

/* 缩略图项样式：居中对齐的内边距 */
.thumbnail-item {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px 0;

  /* 缩略图轮廓样式 */
  .thumbnail {
    outline: 1px solid rgba(0, 0, 255, .15)
  }

  /* 激活状态样式：当前页的视觉反馈 */
  &.active {
    .label {
      color: var(--el-color-primary);
      font-size: 14px;
      font-weight: bold;
    }

    .thumbnail {
      outline-color: var(--el-color-primary);
    }
  }

  /* 选中状态样式：多选时的视觉反馈 */
  &.selected {
    .thumbnail {
      outline-color: var(--el-color-primary);
    }
  }

  &.hidden {
    // pointer-events: none;
    // user-select: none;
    // cursor: not-allowed;

    :deep(.elements-con .slide-form-cover) {
      background: url('@/assets/report/hidden.svg') no-repeat calc(100% - 6px) calc(100% - 6px) rgba($color: #ffffff, $alpha: 0.7);
      background-size: 18px 18px;
    }
  }
}

/* 页码标签样式：固定宽度，拖拽手柄 */
.label {
  font-size: 14px;
  color: rgba(23, 26, 29, 0.6);
  width: 25px;
  margin-right: 10px;
  cursor: grab;
  font-weight: bold;

  /* 双位数偏移样式：页码超过99时向左偏移 */
  &.offset-left {
    position: relative;
    left: -4px;
  }

  &:active {
    cursor: grabbing;
    /* 拖拽时显示抓手 */
  }
}

/* 缩略图文本和图片容器：居中对齐 */
.thumbanil-text-img {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 幻灯片标题样式：预览模式下显示，白色文字 */
.slideTitle {
  width: 200px;
  margin-left: 80px;
  padding: 10px 0;
  text-align: left;
  color: rgba(255, 255, 255, 0.6470588235);
  font-weight: bold;
  font-size: 14px;
}

/* 全屏缩略图样式：预览模式下使用深色背景 */
.screen-thumbnails {
  border-right: 0;
  background: transparent;
  padding-right: 6px;
  background-color: rgba(34, 34, 34, 0.8980392157);
}
</style>