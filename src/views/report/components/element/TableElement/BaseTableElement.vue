<template>
  <!-- 基础表格元素容器 - 绝对定位的div，包含表格的所有内容和样式 -->
  <div
    class="base-element-table"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.data.length*elementInfo.cellMinHeight + 'px',
    }"
  >
    <!-- 旋转包装器 - 应用元素的旋转变换 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容区域 - 包含静态表格组件 -->
      <div class="element-content">
        <!-- 静态表格组件 - 展示表格数据，不支持编辑 -->
        <StaticTable
          :data="elementInfo.data"
          :width="elementInfo.width"
          :colWidths="elementInfo.colWidths"
          :height="elementInfo.height"
          :rowHeights="elementInfo.rowHeights"
          :outline="elementInfo.outline"
          :theme="elementInfo.theme"
          @change="data => !isViewReport?updateTableCells(data):null"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import {PPTTableElement, TableCell} from '@/types/report/slides'
import { useMainStore, useSlidesStore } from '@/store/report'

import StaticTable from './StaticTable.vue'

export default defineComponent({
  name: 'base-element-table',
  components: {
    StaticTable,
  },
  props: {
    // 表格元素信息，包含位置、尺寸、数据等属性
    elementInfo: {
      type: Object as PropType<PPTTableElement>,
      required: true,
    },
  },
  setup(props) {
    const mainStore = useMainStore()
    const slidesStore = useSlidesStore()

    // 更新表格内容数据 - 当静态表格组件数据发生变化时调用
    const updateTableCells = (data: TableCell[][]) => {
      // 更新vuex中的元素数据
      slidesStore.updateElement({
        id: props.elementInfo.id,
        props: { data },
      })
      console.log('表格数据是什么呢--',data)
    }
    return {
      updateTableCells
    }
  }
})
</script>

<style lang="scss" scoped>
// 基础表格元素容器样式 - 绝对定位布局
.base-element-table {
  position: absolute;
}

// 旋转包装器样式 - 支持元素旋转
.rotate-wrapper {
  width: 100%;
  height: 100%;
}

// 元素内容区域样式 - 包含表格内容
.element-content {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>