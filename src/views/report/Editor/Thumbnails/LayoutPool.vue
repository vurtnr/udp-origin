<template>
  <!-- 布局池主容器：显示可用的幻灯片模板布局选项 -->
  <div class="layout-pool">
    <!-- 布局项容器：遍历所有可用布局模板 -->
    <div
      class="layout-item"
      v-for="slide in layouts"
      :key="slide.id"
      @click="selectSlideTemplate(slide)"
    >
      <!-- 缩略图组件：显示布局模板的预览效果 -->
      <ThumbnailSlide class="thumbnail" :slide="slide" :size="180" />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { Slide } from '@/types/report/slides'

import ThumbnailSlide from '@/views/report/components/ThumbnailSlide/index.vue'

export default defineComponent({
  name: 'layout-pool',
  // 组件事件：定义父组件可以监听的事件
  emits: ['select'],
  // 组件注册：注册依赖的子组件
  components: {
    ThumbnailSlide, // 缩略图组件，用于显示布局模板预览
  },
  setup(props, { emit }) {
    // Pinia状态管理：从幻灯片store获取布局模板数据
    const { layouts } = storeToRefs(useSlidesStore())

    /**
     * 选择布局模板：当用户点击某个布局项时触发
     * @param slide 选中的布局模板对象
     */
    const selectSlideTemplate = (slide: Slide) => {
      emit('select', slide) // 向父组件发送选中的布局模板
    }

    return {
      layouts,               // 可用的布局模板列表
      selectSlideTemplate,   // 选择布局模板函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 布局池主容器样式：固定尺寸的滚动容器 */
.layout-pool {
  width: 394px;          /* 容器宽度394像素 */
  height: 500px;         /* 容器高度500像素 */
  padding: 2px;          /* 内边距2像素 */
  margin-right: -12px;   /* 右外边距-12像素，调整滚动条位置 */
  padding-right: 12px;   /* 右内边距12像素，为滚动条留出空间 */
  overflow: auto;        /* 当内容超出时显示滚动条 */
  
  /* 使用flex网格布局混入：实现响应式网格布局 */
  @include flex-grid-layout();
}

/* 布局项样式：单个模板项的容器 */
.layout-item {
  /* 使用flex网格布局混入：2列布局，每列48%宽度 */
  @include flex-grid-layout-children(2, 48%);

  /* 缩略图样式：模板预览图 */
  .thumbnail {
    outline: 1px solid $borderColor; /* 边框颜色：使用主题边框色 */
    cursor: pointer;                 /* 鼠标样式：显示可点击的手势 */

    /* 悬停状态样式：鼠标悬停时的视觉反馈 */
    &:hover {
      outline-color: $themeColor;    /* 边框颜色：使用主题色 */
    }
  }
}
</style>