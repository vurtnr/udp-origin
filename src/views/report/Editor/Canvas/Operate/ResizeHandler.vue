<template>
  <!-- 缩放手柄组件 - 根据type和rotate属性显示不同方向的缩放控制点 -->
  <div :class="['resize-handler', rotateClassName, type]"></div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
import { OperateResizeHandlers } from '@/types/report/edit'

export default defineComponent({
  name: 'resize-handler',
  props: {
    type: {                         // 缩放控制点的方向类型
      type: String as PropType<OperateResizeHandlers>,
      default: '',
    },
    rotate: {                       // 元素的旋转角度（度）
      type: Number,
      default: 0,
    },
  },
  setup(props) {
    // 根据元素旋转角度计算对应的CSS旋转类名
    // 用于动态改变缩放手柄的光标样式，以匹配元素当前旋转状态
    const rotateClassName = computed(() => {
      const prefix = 'rotate-'       // CSS类名前缀
      const rotate = props.rotate    // 当前旋转角度

      // 根据旋转角度范围返回对应的CSS类名
      // 角度范围被分为8个45度区间，每个区间对应一个旋转类
      if (rotate > -22.5 && rotate <= 22.5) return prefix + 0
      else if (rotate > 22.5 && rotate <= 67.5) return prefix + 45
      else if (rotate > 67.5 && rotate <= 112.5) return prefix + 90
      else if (rotate > 112.5 && rotate <= 157.5) return prefix + 135
      else if (rotate > 157.5 || rotate <= -157.5) return prefix + 0
      else if (rotate > -157.5 && rotate <= -112.5) return prefix + 45
      else if (rotate > -112.5 && rotate <= -67.5) return prefix + 90
      else if (rotate > -67.5 && rotate <= -22.5) return prefix + 135
      return prefix + 0              // 默认返回0度旋转类
    })

    return {
      rotateClassName,              // 返回计算出的旋转CSS类名
    }
  },
})
</script>

<style lang="scss" scoped>
// 缩放手柄基础样式 - 绝对定位的小方块，用于拖拽调整元素大小
.resize-handler {
  position: absolute;               // 绝对定位
  width: 10px;                     // 手柄宽度
  height: 10px;                    // 手柄高度
  left: 0;                         // 左侧位置
  top: 0;                          // 顶部位置
  margin: -5px 0 0 -5px;           // 偏移自身一半尺寸，使手柄中心对齐控制点
  border: 1px solid var(--el-color-primary);   // 主色边框
  background-color: #fff;          // 白色背景
  border-radius: 1px;              // 轻微圆角
  cursor: pointer;                 // 指针光标

  // 0度旋转或等效角度的光标样式 - 斜对角线光标（nwse-resize）
  &.left-top.rotate-0,
  &.right-bottom.rotate-0,
  &.left.rotate-45,
  &.right.rotate-45,
  &.left-bottom.rotate-90,
  &.right-top.rotate-90,
  &.top.rotate-135,
  &.bottom.rotate-135 {
    cursor: nwse-resize;           // 西北-东南方向缩放光标
  }

  // 45度旋转或等效角度的光标样式 - 垂直光标（ns-resize）
  &.top.rotate-0,
  &.bottom.rotate-0,
  &.left-top.rotate-45,
  &.right-bottom.rotate-45,
  &.left.rotate-90,
  &.right.rotate-90,
  &.left-bottom.rotate-135,
  &.right-top.rotate-135 {
    cursor: ns-resize;             // 垂直方向缩放光标
  }

  // 90度旋转或等效角度的光标样式 - 反对角线光标（nesw-resize）
  &.left-bottom.rotate-0,
  &.right-top.rotate-0,
  &.top.rotate-45,
  &.bottom.rotate-45,
  &.left-top.rotate-90,
  &.right-bottom.rotate-90,
  &.left.rotate-135,
  &.right.rotate-135 {
    cursor: nesw-resize;           // 东北-西南方向缩放光标
  }

  // 135度旋转或等效角度的光标样式 - 水平光标（ew-resize）
  &.left.rotate-0,
  &.right.rotate-0,
  &.left-bottom.rotate-45,
  &.right-top.rotate-45,
  &.top.rotate-90,
  &.bottom.rotate-90,
  &.left-top.rotate-135,
  &.right-bottom.rotate-135 {
    cursor: ew-resize;             // 水平方向缩放光标
  }
}
</style>