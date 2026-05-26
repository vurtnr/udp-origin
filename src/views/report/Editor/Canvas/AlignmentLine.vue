<template>
  <!-- 对齐线主容器 - 用于在画布上显示元素吸附对齐时的视觉辅助线 -->
  <div class="alignment-line" :style="{ left, top }">
    <!-- 对齐线样式 - 根据类型（垂直/水平）显示不同方向的对齐线 -->
    <div :class="['line', type]" :style="sizeStyle"></div>
  </div>
</template>

<script lang="ts">
import { computed, PropType, defineComponent } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'
import { AlignmentLineAxis } from '@/types/report/edit'

export default defineComponent({
  name: 'alignment-line',
  props: {
    // 对齐线类型 - 垂直线或水平线
    type: {
      type: String as PropType<'vertical' | 'horizontal'>,
      required: true,
    },
    // 对齐线轴坐标 - 包含x和y坐标信息
    axis: {
      type: Object as PropType<AlignmentLineAxis>,
      required: true,
    },
    // 对齐线长度 - 垂直线为高度，水平线为宽度
    length: {
      type: Number,
      required: true,
    },
  },
  setup(props) {
    // 获取画布缩放比例，用于计算对齐线的实际显示位置
    const { canvasScale } = storeToRefs(useMainStore())

    // 对齐线左边距计算 - 将轴坐标转换为实际的像素位置并应用缩放
    const left = computed(() => props.axis.x * canvasScale.value + 'px')
    // 对齐线顶边距计算 - 将轴坐标转换为实际的像素位置并应用缩放
    const top = computed(() => props.axis.y * canvasScale.value + 'px')

    // 对齐线尺寸样式计算 - 根据对齐线类型和长度设置对应的尺寸样式
    const sizeStyle = computed(() => {
      // 垂直线：根据长度设置高度
      if (props.type === 'vertical') return { height: props.length * canvasScale.value + 'px' }
      // 水平线：根据长度设置宽度
      return { width: props.length * canvasScale.value + 'px' }
    })

    // 返回模板中使用的计算属性
    return {
      left,          // 对齐线的左边距
      top,           // 对齐线的顶边距
      sizeStyle,     // 对齐线的尺寸样式
    }
  },
})
</script>

<style lang="scss" scoped>
// 对齐线容器样式 - 绝对定位，位于画布最上层
.alignment-line {
  position: absolute;
  z-index: 100;

  // 对齐线基础样式 - 初始宽高为0，使用边框绘制线条
  .line {
    width: 0;
    height: 0;
    border: 0 dashed $themeColor;

    // 垂直对齐线样式 - 使用左边框绘制垂直线，轻微下移0.5px避免模糊
    &.vertical {
      transform: translateY(-0.5px);
      border-left-width: 1px;
    }
    
    // 水平对齐线样式 - 使用上边框绘制水平线，轻微右移0.5px避免模糊
    &.horizontal {
      transform: translateX(-0.5px);
      border-top-width: 1px;
    }
  }
}
</style>