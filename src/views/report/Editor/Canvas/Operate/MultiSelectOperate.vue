<template>
  <!-- 多选操作器主容器 - 为多选元素提供统一的操作控制 -->
  <div
    class="multi-select-operate"
    :style="{
      left: range.minX * canvasScale + 'px',    
      top: range.minY * canvasScale + 'px',   
    }"
  >
    <!-- 边框线 - 显示多选元素的整体边界线 -->
    <BorderLine v-for="line in borderLines" :key="line.type" :type="line.type" :style="line.style" />

    <!-- 缩放手柄容器 - 当不禁用缩放时显示缩放控制点 -->
    <template v-if="!disableResize">
      <!-- 缩放手柄 - 显示8个方向的缩放控制点 -->
      <ResizeHandler
        v-for="point in resizeHandlers"
        :key="point.direction"
        :type="point.direction"
        :style="point.style"
        @mousedown.stop="scaleMultiElement($event, range, point.direction)"
      />
    </template>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref, PropType, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'
import { PPTElement } from '@/types/report/slides'
import { getElementListRange } from '@/utils/report/element'
import { OperateResizeHandlers, MultiSelectRange } from '@/types/report/edit'
import useCommonOperate from '../hooks/useCommonOperate'

import ResizeHandler from './ResizeHandler.vue'
import BorderLine from './BorderLine.vue'

export default defineComponent({
  name: 'multi-select-operate',
  components: {
    ResizeHandler,    // 缩放手柄组件
    BorderLine,       // 边框线组件
  },
  props: {
    elementList: {                    // 元素列表
      type: Array as PropType<PPTElement[]>,
      required: true,
    },
    scaleMultiElement: {              // 多元素缩放功能函数
      type: Function as PropType<(e: MouseEvent, range: MultiSelectRange, command: OperateResizeHandlers) => void>,
      required: true,
    },
  },
  setup(props) {
    // 获取主store中的活跃元素ID列表和画布缩放比例
    const { activeElementIdList, canvasScale } = storeToRefs(useMainStore())

    // 计算当前活跃的元素列表 - 过滤出被选中的元素
    const localActiveElementList = computed(() => props.elementList.filter(el => activeElementIdList.value.includes(el.id)))

    // 多选元素范围 - 存储所有选中元素的边界坐标
    const range = ref({
      minX: 0,    // 最小X坐标（最左边）
      maxX: 0,    // 最大X坐标（最右边）
      minY: 0,    // 最小Y坐标（最上边）
      maxY: 0,    // 最大Y坐标（最下边）
    })

    // 根据多选元素整体在画布中的范围，计算边框线和缩放点的位置信息
    // 计算多选区域的宽度 - 考虑画布缩放比例
    const width = computed(() => (range.value.maxX - range.value.minX) * canvasScale.value)
    
    // 计算多选区域的高度 - 考虑画布缩放比例
    const height = computed(() => (range.value.maxY - range.value.minY) * canvasScale.value)
    
    // 使用通用操作Hook - 获取边框线和缩放手柄配置
    const { resizeHandlers, borderLines } = useCommonOperate(width, height)

    // 计算多选元素整体在画布中的范围 - 根据所有选中元素计算边界
    const setRange = () => {
      const { minX, maxX, minY, maxY } = getElementListRange(localActiveElementList.value)
      range.value = { minX, maxX, minY, maxY }
    }
    // 监听元素列表变化，自动更新范围
    watchEffect(setRange)

    // 禁用多选状态下缩放判断 - 仅未旋转的图片和形状可以在多选状态下缩放
    const disableResize = computed(() => {
      return localActiveElementList.value.some(item => {
        // 如果是图片或形状且未旋转，则可以缩放
        if (
          (item.type === 'image' || item.type === 'shape') &&
          !item.rotate
        ) return false
        // 其他情况（旋转元素、文本、线条等）禁用缩放
        return true
      })
    })

    // 返回模板中使用的数据
    return {
      range,              // 多选区域范围
      canvasScale,        // 画布缩放比例
      borderLines,        // 边框线配置
      disableResize,      // 是否禁用缩放
      resizeHandlers,     // 缩放手柄配置
    }
  },
})
</script>

<style lang="scss" scoped>
// 多选操作器主容器样式 - 绝对定位，高层级显示
.multi-select-operate {
  position: absolute;     // 绝对定位
  top: 0;                // 顶部对齐
  left: 0;               // 左侧对齐
  z-index: 101;          // 高层级显示（比单个元素操作器更高）
}
</style>