<template>
  <!-- 视口背景容器 - 显示当前幻灯片的背景和网格线，只有在非封面页时才显示 -->
  <div class="viewport-background" :style="backgroundStyle" v-if="currentSlide?.pageType!=='0'">
    <!-- 网格线组件 - 在显示网格线时渲染 -->
    <GridLines v-if="showGridLines" />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { SlideBackground } from '@/types/report/slides'
import GridLines from './GridLines.vue'
import useSlideBackgroundStyle from '@/hooks/report/useSlideBackgroundStyle'

export default defineComponent({
  name: 'viewport-background',
  components: {
    GridLines,  // 网格线组件，用于显示画布上的辅助网格
  },
  setup() {
    // 获取主存储中的网格线显示状态
    const { showGridLines } = storeToRefs(useMainStore())
    // 获取当前幻灯片数据
    const { currentSlide } = storeToRefs(useSlidesStore())
    
    // 计算当前幻灯片的背景对象
    const background = computed<SlideBackground | undefined>(() => currentSlide.value?.background)

    // 使用自定义Hook计算背景样式对象
    const { backgroundStyle } = useSlideBackgroundStyle(background)

    // 返回模板中使用的数据
    return {
      showGridLines,     // 是否显示网格线的状态
      backgroundStyle,   // 计算后的背景样式对象
      currentSlide       // 当前幻灯片数据
    }
  },
})
</script>

<style lang="scss" scoped>
// 视口背景容器样式 - 占满整个视口区域，背景居中显示，绝对定位
.viewport-background {
  width: 100%;          // 宽度占满父容器
  height: 100%;         // 高度占满父容器
  background-position: center;  // 背景图片居中显示
  position: absolute;   // 绝对定位，相对于视口定位
}
</style>