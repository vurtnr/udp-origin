<template>
  <!-- 鼠标选择框 - 根据鼠标拖拽位置和方向显示不同的选择框样式 -->
  <div :class="`mouse-selection quadrant-${quadrant}`"
    :style="{
      top: top + 'px',
      left: left + 'px',
      width: width + 'px',
      height: height + 'px',
    }"
  ></div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'mouse-selection',
  props: {
    // 选择框顶部位置（像素）
    top: {
      type: Number,
      required: true,
    },
    // 选择框左侧位置（像素）
    left: {
      type: Number,
      required: true,
    },
    // 选择框宽度（像素）
    width: {
      type: Number,
      required: true,
    },
    // 选择框高度（像素）
    height: {
      type: Number,
      required: true,
    },
    // 选择框象限 - 用于确定旋转方向和变换原点，支持1-4象限
    quadrant: {
      type: Number,
      required: true,
      validator(value: number) {
        return [1, 2, 3, 4].includes(value)
      },
    },
  }
})
</script>

<style lang="scss" scoped>
// 鼠标选择框基础样式 - 绝对定位，半透明背景，主题色边框，位于画布上层
.mouse-selection {
  position: absolute;
  background-color: rgba($themeColor, 0.1);  // 主题色10%透明度的背景
  border: 1px solid $themeColor;             // 主题色实线边框
  z-index: 200;                              // 较高的z-index，确保在元素之上

  // 第一象限选择框 - 从右下角开始的选择，向左上角延伸
  &.quadrant-1 {
    transform-origin: 0 0;    // 变换原点为左上角
    transform: rotate(180deg); // 旋转180度显示
  }
  
  // 第二象限选择框 - 从左下角开始的选择，向右上角延伸
  &.quadrant-2 {
    transform-origin: 50% 0;  // 变换原点为顶部中心
    transform: rotate(180deg); // 旋转180度显示
  }
  
  // 第三象限选择框 - 从右上角开始的选择，向左下角延伸
  &.quadrant-3 {
    transform-origin: 0 50%;  // 变换原点为左侧中心
    transform: rotate(180deg); // 旋转180度显示
  }
  
  // 第四象限选择框 - 从左上角开始的选择，向右下角延伸（正常方向）
  &.quadrant-4 {
    transform-origin: 0 0;    // 变换原点为左上角
    transform: rotate(0deg);  // 不旋转，正常显示
  }
}
</style>