<template>
  <!-- 颜色按钮主容器：Ant Design按钮组件，用于触发颜色选择功能 -->
  <Button class="ant-btn color-btn">
    <!-- 颜色块容器：显示当前选中的颜色 -->
    <div class="color-block">
      <!-- 颜色内容块：使用props传入的颜色值设置背景色 -->
      <div class="content" :style="{ backgroundColor: color }"></div>
    </div>
    <!-- 调色板图标：表示颜色选择功能的视觉指示器 -->
    <IconPlatte class="color-btn-icon" />
  </Button>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'color-button',
  props: {
    // 颜色属性：接收父组件传入的颜色值（十六进制或rgba格式）
    color: {
      type: String,
      required: true,
    },
  },
})
</script>

<style lang="scss" scoped>
/* 颜色按钮主容器样式：Flexbox布局，内容居中对齐 */
.color-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 !important; /* 移除内边距，由内部元素控制尺寸 */

}
/* 颜色块容器样式：包含颜色预览和边框指示 */
.color-block {
  height: 20px;
  margin-left: 8px;
  flex: 1;
  outline: 1px dashed rgba($color: #666, $alpha: .12); /* 虚线边框表示可编辑区域 */
  background-image: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAAAAXNSR0IArs4c6QAAAEBJREFUOE9jfPbs2X8GIoCkpCQRqhgYGEcNxBlOo2GIM2iGQLL5//8/UTnl+fPnxOWUUQNxhtNoGOLOKYM+2QAAh2Nq10DwkukAAAAASUVORK5CYII=);
}
/* 颜色内容块样式：占据整个容器宽度和高度 */
.content {
  width: 100%;
  height: 100%;
}
/* 调色板图标样式：固定宽度，小字体，灰色调 */
.color-btn-icon {
  width: 30px;
  font-size: 12px;
  margin-top: 2px;
  color: #bfbfbf;
}
</style>