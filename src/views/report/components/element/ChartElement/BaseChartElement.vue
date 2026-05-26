<template>
  <!-- 基础卡片元素容器 - 绝对定位的图表元素容器 -->
  <div class="base-element-chart"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转包装器 - 处理图表元素的旋转 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容区域 - 图表的渲染区域 -->
      <div
        class="element-content"
        :style="{
          backgroundColor: elementInfo.fill,
        }"
      >
        <!-- 元素轮廓组件 - 显示图表的边框和选择状态 -->
        <ElementOutline
          :width="elementInfo.width"
          :height="elementInfo.height"
          :outline="elementInfo.outline"
        />
        <!-- 图表组件 - 暂时注释掉的图表渲染逻辑
        <Chart
          :width="elementInfo.width * zoom"
          :height="elementInfo.height * zoom"
          :type="elementInfo.chartType"
          :data="elementInfo.data"
          :options="elementInfo.options"
          :themeColor="elementInfo.themeColor"
          :gridColor="elementInfo.gridColor"
          :legends="elementInfo.data.legends"
          :legend="elementInfo.legend || ''"
          :style="{ zoom: 1 / zoom }"
        />
        -->
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入计算属性、组件定义、依赖注入、属性类型和响应式引用
import { computed, defineComponent, inject, PropType, ref } from 'vue'
// PPT图表元素类型导入 - 定义图表元素的数据结构
import { PPTChartElement } from '@/types/report/slides'
// 幻灯片缩放依赖注入键导入 - 用于获取当前幻灯片的缩放比例
import { injectKeySlideScale } from '@/types/report/injectKey'

// 元素轮廓组件导入 - 用于显示图表的边框和选择状态
import ElementOutline from '@/views/report/components/element/ElementOutline.vue'

export default defineComponent({
  name: 'base-element-chart',
  components: {
    ElementOutline,
  },
  props: {
    // 图表元素信息属性 - 包含图表的位置、大小、类型、数据等配置信息
    elementInfo: {
      type: Object as PropType<PPTChartElement>,
      required: true,
    },
  },
  setup() {
    // 注入幻灯片缩放比例 - 从父组件获取当前幻灯片的缩放比例，默认为1
    const slideScale = inject(injectKeySlideScale) || ref(1)

    // 是否需要缩放尺寸的判断 - 当幻灯片缩放比例小于1时需要缩放
    const needScaleSize = computed(() => slideScale.value < 1)
    // 缩放比例计算 - 根据是否需要缩放计算实际的缩放比例
    const zoom = computed(() => needScaleSize.value ? 1 / slideScale.value : 1)

    return {
      needScaleSize,
      zoom,
    }
  },
})
</script>

<style lang="scss" scoped>
.base-element-chart {
  position: absolute;
}
.rotate-wrapper {
  width: 100%;
  height: 100%;
}
.element-content {
  width: 100%;
  height: 100%;
}
</style>