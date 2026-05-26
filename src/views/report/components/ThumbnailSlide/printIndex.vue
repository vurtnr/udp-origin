<template>
  <!-- 打印版缩略图幻灯片容器 - 用于打印预览时的缩略图显示 -->
  <div
    class="thumbnail-slide"
    :style="{
      width: size + 'px',
      height: size * viewportRatio + 'px',
    }"
  >
    <!-- 封面图片容器（当幻灯片有formUrl且不是首页时显示） -->
    <div v-if="!!slide.formUrl && slide.pageType !== '1'" class="cover-wrap">
      <!-- 如果有自定义封面图片，显示封面图片 -->
      <div v-if="!!slide.yongHongImg" class="slide-form-cover">
        <img :src="slide.yongHongImg" />
      </div>
      <!-- 如果没有自定义封面图片，显示默认占位图 -->
      <div v-else class="slide-form-cover no-pageImg 111">
        <span class="report-name">{{ slide.formName }}</span>
      </div>
    </div>
    <!-- 元素内容容器（默认情况下显示） -->
    <div v-else>
      <!-- 缩放后的幻灯片内容区域 -->
      <div
        class="elements"
        :style="{
          width: VIEWPORT_SIZE + 'px',
          height: VIEWPORT_SIZE * viewportRatio + 'px',
          transform: `scale(${scale})`,
        }"
        v-if="visible"
      >
        <!-- 幻灯片背景 -->
        <div class="background" :style="backgroundStyle"></div>
        
        <!-- 渲染幻灯片中的所有元素（打印版本使用简化key） -->
        <ThumbnailElement 
          v-for="(element, index) in slide.elements" 
          :key="element.id" 
          :elementInfo="element" 
          :elementIndex="index + 1" 
        />
      </div>
      
      <!-- 加载占位符（当visible为false时显示） -->
      <div class="placeholder" v-else>加载中 ...</div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, PropType, defineComponent, provide } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { Slide } from '@/types/report/slides'
import { injectKeySlideScale } from '@/types/report/injectKey'
import { VIEWPORT_SIZE } from '@/configs/canvas'
import useSlideBackgroundStyle from '@/hooks/report/useSlideBackgroundStyle'

import ThumbnailElement from './ThumbnailElement.vue'

export default defineComponent({
  name: 'print-thumbnail-slide',
  components: {
    ThumbnailElement,
  },
  props: {
    // 幻灯片数据对象
    slide: {
      type: Object as PropType<Slide>,
      required: true,
    },
    // 缩略图显示尺寸（像素）
    size: {
      type: Number,
      required: true,
    },
    // 是否可见（控制加载状态）
    visible: {
      type: Boolean,
      default: true,
    },
  },
  setup(props) {
    // 从Pinia store获取视口宽高比
    const { viewportRatio } = storeToRefs(useSlidesStore())
    // console.log(viewportRatio, 'viewportRatio============')

    // 计算背景样式
    const background = computed(() => props.slide.background)
    const { backgroundStyle } = useSlideBackgroundStyle(background)

    // 计算缩放比例：缩略图尺寸 / 原始画布尺寸
    const scale = computed(() => props.size / VIEWPORT_SIZE)
    // 提供缩放比例给子组件使用
    provide(injectKeySlideScale, scale)

    // 获取slides store
    const slidesStore = useSlidesStore()
    const { currentSlide } = storeToRefs(slidesStore)

    return {
      scale,                    // 缩放比例
      backgroundStyle,          // 背景样式
      VIEWPORT_SIZE,            // 原始画布尺寸
      viewportRatio,            // 视口宽高比
      currentSlide,             // 当前幻灯片
    }
  },
})
</script>

<!-- 全局样式（打印版本专用） -->
<style lang="scss">
/* 表单封面样式 - 包含iframe支持 */
.slide-form-cover {
  iframe {
    width: 100%;
    height: 100%;
  }
}
</style>

<!-- 局部样式 -->
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* 打印版缩略图幻灯片基础样式 */
.thumbnail-slide {
  background-color: #fff;
  overflow: hidden;
}

/* 元素容器变换原点设置 */
.elements {
  transform-origin: 0 0;
}

/* 背景样式 */
.background {
  width: 100%;
  height: 100%;
  background-position: center;
  position: absolute;
}

/* 占位符样式 */
.placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 缩略图项选中状态样式 */
.thumbnail-item .thumbnail {
  border-radius: 2px;
}

.thumbnail-item.selected .thumbnail {
  .pageDesc {
    background: var(--el-color-primary);
    color: #fff;
  }
}

body .thumbnail-item.selected .thumbnail {
  outline-color: var(--el-color-primary);
  outline: 2px solid var(--el-color-primary);
}

/* 页面描述样式 */
.pageDesc {
  width: 100%;
  height: 100%;
  overflow: auto;
  font-size: 12px;
  padding: 5px;
  line-height: 20px;
}

/* 无页面图片时的默认背景 */
.no-pageImg {
  background: url(@/assets/report/defaultImg.png) left top no-repeat;
}

/* 封面容器样式 */
.cover-wrap {
  height: 100%;
}

/* 打印版幻灯片封面样式 */
.slide-form-cover {
  display: flex;
  align-items: center;
  height: 100%;
  color: #333;
  background-size: 100% 100%;
  position: relative;
  
  .report-name {
    padding: 0 5px;
    position: absolute;
    background: rgba(0, 0, 0, 0.05);
    display: inline-block;
    width: 100%;
    line-height: 32px;
    font-size: 14px;
    text-align: center;
    color: #333333;
    font-weight: bold;
  }
  
  img {
    width: 100%;
    height: 100%;
    object-fit: fill;
  }
  
  > p {
    width: 100%;
    height: 100%;
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    
    span {
      position: absolute;
      bottom: 10px;
      left: 10px;
    }
  }
}
</style>