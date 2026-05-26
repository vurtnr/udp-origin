<template>
  <!-- 边框线组件 - 根据type和isWide属性显示不同方向和宽度的边框线 -->
  <div :class="['border-line', type, { 'wide': isWide }]"></div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { OperateBorderLines } from '@/types/report/edit'

export default defineComponent({
  name: 'border-line',
  props: {
    type: {                         // 边框线方向类型（top/bottom/left/right）
      type: String as PropType<OperateBorderLines>,
      required: true,
    },
    isWide: {                       // 是否为宽模式（增加可拖拽区域）
      type: Boolean,
      default: false,
    },
  },
})
</script>

<style lang="scss" scoped>
// 边框线基础样式 - 用于显示元素的可拖拽边界线
.border-line {
  position: absolute;               // 绝对定位
  width: 0;                        // 基础宽度（通过border设置）
  height: 0;                       // 基础高度（通过border设置）
  left: 0;                         // 左侧位置
  top: 0;                          // 顶部位置
  border: 0 dashed var(--el-color-primary);   // 虚线边框，主色调

  // 顶部边框线样式
  &.top {
    border-top-width: 1px;          // 上边框宽度1px
  }

  // 底部边框线样式
  &.bottom {
    border-bottom-width: 1px;       // 下边框宽度1px
  }

  // 左侧边框线样式
  &.left {
    border-left-width: 1px;         // 左边框宽度1px
  }

  // 右侧边框线样式
  &.right {
    border-right-width: 1px;        // 右边框宽度1px
  }

  // 宽模式样式 - 增加更大的可拖拽区域
  &.wide {
    // 使用伪元素创建更大的拖拽区域
    &::before {
      content: '';                  // 伪元素内容
      position: absolute;           // 绝对定位
      background: transparent;      // 透明背景
      cursor: move;                 // 移动光标
    }

    // 顶部宽模式的拖拽区域
    &.top::before {
      top: -8px;                    // 向上扩展8px
      left: -8px;                   // 向左扩展8px
      width: calc(100% + 16px);     // 宽度增加16px（左右各扩展8px）
      height: 16px;                 // 高度16px
    }

    // 底部宽模式的拖拽区域
    &.bottom::before {
      bottom: -8px;                 // 向下扩展8px
      left: -8px;                   // 向左扩展8px
      width: calc(100% + 16px);     // 宽度增加16px（左右各扩展8px）
      height: 16px;                 // 高度16px
    }

    // 左侧宽模式的拖拽区域
    &.left::before {
      top: -8px;                    // 向上扩展8px
      left: -8px;                   // 向左扩展8px
      width: 16px;                  // 宽度16px
      height: calc(100% + 16px);    // 高度增加16px（上下各扩展8px）
    }

    // 右侧宽模式的拖拽区域
    &.right::before {
      top: -8px;                    // 向上扩展8px
      right: -8px;                  // 向右扩展8px
      width: 16px;                  // 宽度16px
      height: calc(100% + 16px);    // 高度增加16px（上下各扩展8px）
    }
  }
}
</style>