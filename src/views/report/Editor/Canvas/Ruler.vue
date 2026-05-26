<template>
  <!-- 标尺主容器 - 包含水平和垂直标尺 -->
  <div class="ruler">
    <!-- 水平标尺 - 显示宽度刻度，根据视口样式动态调整位置和宽度 -->
    <div
      class="h"
      :style="{
        width: viewportStyles.width * canvasScale + 'px',
        left: viewportStyles.left + 'px',
      }"
    >
      <!-- 水平标尺刻度标记 - 循环生成10个主要刻度，根据标记大小决定显示/隐藏 -->
      <div
        class="ruler-marker-100"
        :class="{ 'hide': markerSize < 36, 'omit': markerSize < 72 }"
        v-for="marker in 10"
        :key="`marker-100-${marker}`"
      >
        <!-- 刻度数值显示 -->
        <span>{{marker * 100}}</span>
      </div>
    </div>
    <!-- 垂直标尺 - 显示高度刻度，根据视口样式动态调整位置和高度 -->
    <div
      class="v"
      :style="{
        height: viewportStyles.height * canvasScale + 'px',
        top: viewportStyles.top + 'px',
      }"
    >
      <!-- 垂直标尺刻度标记 - 循环生成10个主要刻度，根据标记大小决定显示/隐藏 -->
      <div
        class="ruler-marker-100"
        :class="{ 'hide': markerSize < 36, 'omit': markerSize < 72 }"
        v-for="marker in 10"
        :key="marker"
        :style="{ height: markerSize + 'px' }"
      >
        <!-- 刻度数值显示 -->
        <span>{{marker * 100}}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'

// 视口样式接口定义
interface ViewportStyles {
  top: number;      // 顶部位置
  left: number;     // 左边位置
  width: number;    // 宽度
  height: number;   // 高度
}

export default defineComponent({
  props: {
    // 视口样式对象，包含位置和尺寸信息
    viewportStyles: {
      type: Object as PropType<ViewportStyles>,
      required: true,
    },
  },
  setup(props) {
    // 获取画布缩放比例
    const { canvasScale } = storeToRefs(useMainStore())

    // 计算标尺标记大小 - 根据视口宽度和缩放比例计算
    const markerSize = computed(() => {
      return props.viewportStyles.width * canvasScale.value / 10
    })

    // 返回模板中使用的数据
    return {
      canvasScale,    // 画布缩放比例
      markerSize,     // 标尺标记大小
    }
  },
})
</script>


<style lang="scss" scoped>
// 标尺主容器样式 - 设置基础字体大小
.ruler {
  font-size: 12px;  // 标尺文字大小
}

// 水平标尺样式 - 绝对定位，白色背景，边框，固定高度，水平居中分布
.h {
  position: absolute;
  background-color: #fff;  // 白色背景
  border: 1px solid $borderColor;  // 边框颜色
  height: 20px;           // 固定高度
  top: 5px;              // 距离顶部5px
  display: flex;         // 使用flexbox布局
  justify-content: space-between;  // 水平分布排列
  align-items: center;   // 垂直居中对齐

  // 水平标尺主要刻度标记样式
  .ruler-marker-100 {
    height: 100%;        // 占满父容器高度
    line-height: 20px;   // 行高与容器高度一致
    text-align: right;   // 文字右对齐
    flex: 1;            // 平分空间
    padding-right: 5px;  // 右侧内边距
    position: relative;  // 相对定位

    // 小尺寸时隐藏数值显示
    &.hide span {
      display: none;
    }
    
    // 中等尺寸时隐藏刻度线
    &.omit::before {
      display: none;
    }

    // 非最后一个刻度显示分隔刻度线
    &:not(:last-child)::after {
      content: '';
      width: .1px;      // 细线宽度
      height: 12px;     // 刻度线高度
      position: absolute;
      right: 0;
      bottom: 0;
      background-color: #999;  // 灰色刻度线
    }
    
    // 刻度标记前面的细线
    &::before {
      content: '';
      width: .1px;      // 细线宽度
      height: 8px;      // 刻度线高度
      position: absolute;
      right: 50%;       // 居中位置
      bottom: 0;
      background-color: #999;  // 灰色刻度线
    }
  }
}

// 垂直标尺样式 - 绝对定位，白色背景，边框，固定宽度，左侧显示，隐藏溢出
.v {
  position: absolute;
  background-color: #fff;  // 白色背景
  border: 1px solid $borderColor;  // 边框颜色
  width: 20px;           // 固定宽度
  left: 5px;            // 距离左侧5px
  overflow: hidden;     // 隐藏溢出的内容

  // 垂直标尺主要刻度标记样式
  .ruler-marker-100 {
    width: 100%;        // 占满父容器宽度
    line-height: 20px;  // 行高
    text-align: right;  // 文字右对齐
    padding-bottom: 5px;  // 底部内边距
    position: relative; // 相对定位
    writing-mode: vertical-rl;  // 垂直文字方向，从右到左

    // 小尺寸时隐藏数值显示
    &.hide span {
      display: none;
    }
    
    // 中等尺寸时隐藏刻度线
    &.omit::before {
      display: none;
    }

    // 非最后一个刻度显示分隔刻度线
    &:not(:last-child)::after {
      content: '';
      height: .1px;     // 细线高度
      width: 12px;      // 刻度线宽度
      position: absolute;
      bottom: 0;
      right: 0;
      background-color: #999;  // 灰色刻度线
    }
    
    // 刻度标记前面的细线
    &::before {
      content: '';
      height: .1px;     // 细线高度
      width: 8px;       // 刻度线宽度
      position: absolute;
      bottom: 50%;      // 居中位置
      right: 0;
      background-color: #999;  // 灰色刻度线
    }
  }
}
</style>