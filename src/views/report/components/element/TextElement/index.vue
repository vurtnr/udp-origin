<template>
  <!-- 可编辑文本元素容器 - 支持用户交互的文本元素 -->
  <div
    class="editable-element-text"
    ref="elementRef" 
    :class="{ 'lock': elementInfo.lock }" 
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
    }"
  >
    <!-- 旋转包装器 - 应用文本元素的旋转变换 -->
    <div class="rotate-wrapper" :style="{ transform: `rotate(${elementInfo.rotate}deg)` }">
      <!-- 元素内容区域 - 文本内容的主要容器，支持样式和交互 -->
      <div
        class="element-content"
        :style="{
          backgroundColor: elementInfo.fill,           // 背景颜色
          opacity: elementInfo.opacity,                // 透明度
          textShadow: shadowStyle,                     // 文字阴影
          lineHeight: elementInfo.lineHeight,          // 行高
          letterSpacing: (elementInfo.wordSpace || 0) + 'px', // 字符间距
          color: elementInfo.defaultColor,             // 默认文字颜色
          fontFamily: elementInfo.defaultFontName,     // 默认字体
        }"
        v-contextmenu="contextmenus" 
        @mousedown="$event => handleSelectElement($event)"  
      >
        <!-- 元素轮廓组件 - 渲染文本元素的边框轮廓 -->
        <ElementOutline :width="elementInfo.width" :height="elementInfo.height" :outline="elementInfo.outline" />
        
        <!-- ProseMirror富文本编辑器 - 用于编辑文本内容 -->
        <ProsemirrorEditor
          class="text"
          :elementId="elementInfo.id"             
          :defaultColor="elementInfo.defaultColor"
          :defaultFontName="elementInfo.defaultFontName"
          :editable="!elementInfo.lock&&!isViewReport"  
          :value="elementInfo.content"            
          :style="{
            '--textIndent': `${elementInfo.textIndent || 0}px`,                      
            '--paragraphSpace': `${elementInfo.paragraphSpace === undefined ? 5 : elementInfo.paragraphSpace}px`, 
          }"
          @update="({ value, ignore }) => updateContent(value, ignore)"  
          @mousedown="$event => handleSelectElement($event, false)"      
        />

        <!-- 拖拽处理器 - 当字号过大且行高较小时，避免文字高度溢出导致的拖拽区域无法选中问题 -->
        <div class="drag-handler top"></div>   <!-- 顶部拖拽处理器 -->
        <div class="drag-handler bottom"></div> <!-- 底部拖拽处理器 -->
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入各种组合式API
import { computed, defineComponent, onMounted, onUnmounted, PropType, ref, watch } from 'vue'
// Pinia状态管理导入 - 用于状态管理
import { storeToRefs } from 'pinia'
// 报告存储导入 - 用于管理幻灯片和元素状态
import { useMainStore, useSlidesStore } from '@/store/report'
// PPT 文本元素类型导入 - 定义文本元素的数据结构
import { PPTTextElement } from '@/types/report/slides'
// 右键菜单项类型导入 - 定义右键菜单的数据结构
import { ContextmenuItem } from '@/components/report/Contextmenu/types'
// 元素阴影Hook导入 - 用于处理元素阴影效果
import useElementShadow from '@/views/report/components/element/hooks/useElementShadow'
// 历史快照Hook导入 - 用于管理操作历史
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

// 元素轮廓组件导入 - 用于渲染文本元素的边框轮廓
import ElementOutline from '@/views/report/components/element/ElementOutline.vue'
// ProseMirror富文本编辑器组件导入 - 用于编辑文本内容
import ProsemirrorEditor from '@/views/report/components/element/ProsemirrorEditor.vue'

// 路由导入 - 用于检测当前是否为报告查看模式
import { useRoute } from 'vue-router'

export default defineComponent({
  name: 'editable-element-text',
  components: {
    ElementOutline,       // 元素轮廓组件
    ProsemirrorEditor,    // ProseMirror富文本编辑器组件
  },
  props: {
    // 元素信息属性 - 包含文本元素的所有属性信息
    elementInfo: {
      type: Object as PropType<PPTTextElement>,
      required: true,
    },
    // 选择元素函数 - 用于处理元素选择事件
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTTextElement, canMove?: boolean) => void>,
      required: true,
    },
    // 右键菜单函数 - 返回右键菜单项列表
    contextmenus: {
      type: Function as PropType<() => ContextmenuItem[]>,
    },
  },
  setup(props) {
    // 主存储 - 用于管理当前选中的元素和缩放状态
    const mainStore = useMainStore()
    // 幻灯片存储 - 用于管理幻灯片和元素
    const slidesStore = useSlidesStore()
    // 从存储中解构出需要的状态
    const { handleElementId, isScaling } = storeToRefs(mainStore)

    // 历史快照管理 - 用于添加操作历史
    const { addHistorySnapshot } = useHistorySnapshot()

    // 元素引用 - 用于ResizeObserver监听元素尺寸变化
    const elementRef = ref<HTMLElement>()

    // 路由实例 - 用于检测当前页面
    const route = useRoute();
    // 是否为报告查看模式 - 根据路由路径判断
    const isViewReport = ref(route.path.includes('viewReport'))

    // 计算阴影效果 - 监听元素的阴影属性变化
    const shadow = computed(() => props.elementInfo.shadow)
    // 使用元素阴影Hook获取阴影样式
    const { shadowStyle } = useElementShadow(shadow)

    // 处理元素选择事件 - 当用户点击元素时触发
    const handleSelectElement = (e: MouseEvent, canMove = true) => {
      // 如果元素被锁定，则不处理选择事件
      if (props.elementInfo.lock) return
      // 阻止事件冒泡
      e.stopPropagation()

      // 调用父组件的选择元素函数
      props.selectElement(e, props.elementInfo, canMove)
    }

    // 监听文本元素的尺寸变化，当高度变化时，更新高度到vuex
    // 如果高度变化时正处在缩放操作中，则等待缩放操作结束后再更新
    const realHeightCache = ref(-1) 

    // 监听缩放状态变化 - 当缩放操作结束时，更新缓存的高度值
    watch(isScaling, () => {
      // 如果当前不是操作此元素，则不处理
      if (handleElementId.value !== props.elementInfo.id) return

      // 当缩放操作结束且有缓存的高度值时，更新元素高度
      if (!isScaling.value && realHeightCache.value !== -1) {
        slidesStore.updateElement({
          id: props.elementInfo.id,
          props: { height: realHeightCache.value },
        })
        realHeightCache.value = -1 
      }
    })

    // 更新文本元素高度 - 使用ResizeObserver监听元素尺寸变化
    const updateTextElementHeight = (entries: ResizeObserverEntry[]) => {
      const contentRect = entries[0].contentRect
      if (!elementRef.value) return

      const realHeight = contentRect.height  

      // 如果高度发生变化，则更新到存储中
      if (props.elementInfo.height !== realHeight) {
        if (!isScaling.value) {
          // 如果不在缩放状态，直接更新
          slidesStore.updateElement({
            id: props.elementInfo.id,
            props: { height: realHeight },
          })
        }
        else {
          // 如果正在缩放，缓存高度值
          realHeightCache.value = realHeight
        }
      }
    }
    // 创建ResizeObserver实例 - 监听元素尺寸变化
    const resizeObserver = new ResizeObserver(updateTextElementHeight)

    // 组件挂载时 - 开始监听元素尺寸变化
    onMounted(() => {
      if (elementRef.value) resizeObserver.observe(elementRef.value)
    })
    // 组件卸载时 - 停止监听元素尺寸变化
    onUnmounted(() => {
      if (elementRef.value) resizeObserver.unobserve(elementRef.value)
    })

    // 更新文本内容 - 当编辑器内容发生变化时调用
    const updateContent = (content: string, ignore = false) => {
      console.log('文本编辑的内容content----',content)  
      // 更新元素内容到存储
      slidesStore.updateElement({
        id: props.elementInfo.id,
        props: { content },
      })

      // 如果不忽略历史记录，则添加历史快照
      if (!ignore) addHistorySnapshot()
    }

    // 检查空文本 - 当文本内容为空时删除元素
    const checkEmptyText = () => {
      // 移除HTML标签，获取纯文本内容
      const pureText = props.elementInfo.content.replaceAll(/<[^>]+>/g, '')

      console.log("pureText---",pureText) 

      // 如果纯文本为空，则删除元素
      if (!pureText) slidesStore.deleteElement(props.elementInfo.id)
    }

    return {
      elementRef,         
      shadowStyle,       
      updateContent,      
      handleSelectElement, 
      checkEmptyText,    
      isViewReport       
    }
  },
})
</script>

<style lang="scss" scoped>
// 可编辑文本元素容器样式 - 绝对定位的元素容器
.editable-element-text {
  position: absolute;

  // 锁定状态下的元素内容样式
  &.lock .element-content {
    cursor: default;  
  }
}

// 旋转包装器样式 - 用于应用旋转变换的容器
.rotate-wrapper {
  width: 100%;
  height: 100%;
}

// 元素内容区域样式 - 文本内容的主要容器
.element-content {
  position: relative;
  padding: 10px;         
  line-height: 1.5;      
  word-break: break-word; 
  cursor: move;          

  // 文本内容样式
  .text {
    position: relative; 
  }

  // 深色选择器 - 修改链接样式
  ::v-deep(a) {
    //cursor: text;
    color: #1890ff !important;      
    text-decoration: underline;     
  }
}

// 拖拽处理器样式 - 用于改善拖拽体验的透明区域
.drag-handler {
  height: 10px;         
  position: absolute;    
  left: 0;              
  right: 0;             

  // 顶部处理器
  &.top {
    top: 0;             
  }
  // 底部处理器
  &.bottom {
    bottom: 0;         
  }
}
</style>