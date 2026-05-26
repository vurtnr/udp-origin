<template>
  <!-- 旋转手柄组件 - 用于拖拽旋转元素的控制点 -->
  <div class="rotate-handler"></div>
</template>

<script lang="ts">
export default {
  name: 'rotate-handler',            // 组件名称
}
</script>

<style lang="scss" scoped>
// 旋转手柄基础样式 - 绝对定位的小方块，用于拖拽旋转元素
.rotate-handler {
  position: absolute;               // 绝对定位
  width: 10px;                     // 手柄宽度
  height: 10px;                    // 手柄高度
  top: -25px;                      // 向上偏移25px（显示在元素上方）
  margin-left: -5px;               // 向左偏移5px（使手柄中心对齐）
  border: 1px solid var(--el-color-primary);   // 主色边框
  background-color: #fff;          // 白色背景
  border-radius: 1px;              // 轻微圆角
  cursor: grab;                    // 抓取光标

  // 激活状态样式 - 鼠标按下时的光标
  &:active {
    cursor: grabbing;              // 抓取中光标
  }
}
</style>