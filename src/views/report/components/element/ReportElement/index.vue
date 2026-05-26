<template>
  <!-- 可编辑报表元素容器 -->
  <div class="editable-element-report"
    :class="{ 'lock': elementInfo.lock }"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转容器 -->
    <div
      class="rotate-wrapper"
      :class="{boderWidth:outlineWidth!==0}"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容区域 -->
      <div
        class="element-content"
        v-contextmenu="contextmenus"
        @mousedown="$event => handleSelectElement($event, false)"
      >

        <!-- 报表包装组件 -->
        <ReportWrap
          ref="ReportWrap"
          :width="elementInfo.width"
          :height="elementInfo.height"
          :url="elementInfo.url"
          :scale="canvasScale"
          :reportInfo="elementInfo"
        />
        <!-- 拖拽手柄 -->
        <div
          :class="['handler-border', item]"
          v-for="item in ['t', 'b', 'l', 'r']"
          :key="item"
          @mousedown="$event => handleSelectElement($event)"
          @mouseup="handlerMouseup"
        ></div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
/**
 * 可编辑报表元素组件
 * @description 用于在PPT编辑器中显示和编辑报表元素
 */
import { defineComponent, PropType, ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'
import { PPTReportElement} from '@/types/report/slides'
import { ContextmenuItem } from '@/components/report/Contextmenu/types'
import useElementOutline from "@/views/report/components/element/hooks/useElementOutline";
import ReportWrap from './ReportWrap/index.vue'

export default defineComponent({
  name: 'editable-element-report',
  components: {
    ReportWrap,
  },
  props: {
    /**
     * 报表元素信息
     * @description 包含报表元素的位置、大小、旋转角度等信息
     */
    elementInfo: {
      type: Object as PropType<PPTReportElement>,
      required: true,
    },
    /**
     * 选择元素函数
     * @description 用于选择元素的回调函数
     */
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTReportElement, canMove?: boolean) => void>,
      required: true,
    },
    /**
     * 上下文菜单函数
     * @description 用于生成上下文菜单的函数
     */
    contextmenus: {
      type: Function as PropType<() => ContextmenuItem[]>,
    },
  },
  setup(props) {
    // 画布缩放比例
    const { canvasScale } = storeToRefs(useMainStore())

    // 报表包装组件引用
    const ReportWrap: any = ref(null);
    
    /**
     * 处理选择元素
     * @param e 鼠标事件
     * @param canMove 是否可以移动元素
     * @description 处理元素的选择和移动操作
     */
    const handleSelectElement = (e: MouseEvent, canMove = true) => {
      if (props.elementInfo.lock) return
      e.stopPropagation()

      props.selectElement(e, props.elementInfo, canMove)
      !!ReportWrap.value && ReportWrap.value.resizeHandlerListener();
      !!ReportWrap.value && ReportWrap.value.showCoverDiv();
    }

    /**
     * 处理鼠标释放事件
     * @param e 鼠标事件
     * @description 处理鼠标释放事件，隐藏覆盖层
     */
    const handlerMouseup = (e: MouseEvent) => {
      !!ReportWrap.value && ReportWrap.value.hideCoverDiv();
    }

    // 元素轮廓
    const outline = computed(() => props.elementInfo.outline)
    // 元素轮廓样式
    const { outlineWidth, outlineStyle, outlineColor } = useElementOutline(outline)


    return {
      canvasScale, // 画布缩放比例
      handleSelectElement, // 处理选择元素
      outlineWidth, // 轮廓宽度
      outlineStyle, // 轮廓样式
      outlineColor, // 轮廓颜色
      ReportWrap, // 报表包装组件引用
      handlerMouseup, // 处理鼠标释放事件
    }
  },
})
</script>

<style lang="scss">
/* 可编辑报表元素样式 */
.editable-element-report {
  position: absolute;

  /* 锁定状态下的手柄样式 */
  &.lock .handler-border {
    cursor: default;
  }
  
  /* 旋转容器样式 */
  .rotate-wrapper {
    width: 100%;
    height: 100%;
    
    /* 有边框时的样式 */
    &.boderWidth{
      iframe{
        border:1px solid #c6c6c6;
        width: calc(100% - 2px);
        height: calc(100% - 2px);
      }

    }
  }
  
  /* 元素内容区域样式 */
  .element-content {
    width: 100%;
    height: 100%;
    position: relative;
  }
  
  /* 拖拽手柄样式 */
  .handler-border {
    position: absolute;
    cursor: move;

    /* 顶部手柄 */
    &.t {
      width: 100%;
      height: 15px;
      top: 0;
      left: 0;
    }
    
    /* 底部手柄 */
    &.b {
      width: 100%;
      height: 5px;
      bottom: 0;
      left: 0;
    }
    
    /* 左侧手柄 */
    &.l {
      width: 10px;
      height: 100%;
      left: 0;
      top: 0;
    }
    
    /* 右侧手柄 */
    &.r {
      width: 10px;
      height: 100%;
      right: 0;
      top: 0;
    }
  }
}

</style>
