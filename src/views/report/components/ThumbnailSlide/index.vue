<template>
  <!-- 缩略图幻灯片容器 - 用于显示单个幻灯片的缩略图预览 -->
  <div
    class="thumbnail-slide"
    :style="{
      width: size + 'px',
      height: size * viewportRatio + 'px',
    }"
  >
    <!-- 显示头部标题栏（当需要显示logo时显示） -->
    <div class="show-title-head" v-if="isNeedLogo">
      <div class="logo"></div>
    </div>

    <!-- 封面图片容器（当幻灯片有formUrl且不是首页时显示） -->
    <div v-if="!!slide.formUrl && slide.pageType !== '1'" class="cover-wrap">
      <!-- 如果有自定义封面图片，显示封面图片 -->
      <div v-if="!!slide.yongHongImg" class="slide-form-cover">
        <!-- 不需要显示logo时显示表单名称 -->
        <span class="report-name" v-if="!isNeedLogo">{{ slide.formName }}</span>
        <img :src="slide.yongHongImg" />
      </div>
      <!-- 如果没有自定义封面图片，显示默认占位图 -->
      <div v-else class="slide-form-cover no-pageImg">
        <span class="report-name" v-if="!isNeedLogo">{{ slide.formName }}</span>
      </div>
    </div>

    <!-- 元素内容容器（默认情况下显示） -->
    <div v-else class="elements-con">
      <!-- 报表元素覆盖层，显示报表名称 -->
      <div class="slide-form-cover no-pageImg">
        <span class="report-name" v-if="!isNeedLogo">{{ getReportElements(slide.elements) }}</span>
      </div>
      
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
        
        <!-- 渲染幻灯片中的所有元素 -->
        <ThumbnailElement 
          v-for="(element, index) in slide.elements" 
          :key="Number(element.id) + new Date().getTime()" 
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
import { computed, PropType, defineComponent, provide, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { Slide } from '@/types/report/slides'
import { injectKeySlideScale } from '@/types/report/injectKey'
import { VIEWPORT_SIZE } from '@/configs/canvas'
import useSlideBackgroundStyle from '@/hooks/report/useSlideBackgroundStyle'

import ThumbnailElement from './ThumbnailElement.vue'

export default defineComponent({
  name: 'thumbnail-slide',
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
    // 是否需要显示logo
    isNeedLogo: {
      type: Boolean,
      default: false,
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

    // 报表名称响应式引用
    const reportName = ref('')

    /**
     * 获取报表元素信息
     * 检查元素列表中是否包含报表元素，如果有则返回报表名称
     * @param el 元素数组
     * @returns 报表名称字符串
     */
    const getReportElements = (el: any) => {
      if (el.length > 0) {
        el.forEach((item: any) => {
          if (item.type === 'report') {
            reportName.value = item.name
          }
        })
      }
      return reportName.value
    }

    return {
      scale,                    // 缩放比例
      backgroundStyle,          // 背景样式
      VIEWPORT_SIZE,            // 原始画布尺寸
      viewportRatio,            // 视口宽高比
      currentSlide,             // 当前幻灯片
      getReportElements,        // 获取报表元素的方法
    }
  },
})
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* 元素容器样式 */
.elements-con {
  position: relative;
  height: 100%;
  
  .slide-form-cover {
    position: absolute;
    width: 100%;
    background: none;
    z-index: 2;
  }
}

/* 缩略图幻灯片基础样式 */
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

/* 幻灯片封面样式 */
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
    object-fit: cover;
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

/* 显示标题头部样式 */
.show-title-head {
  height: 60px;
  position: relative;
  width: 100%;
  z-index: 11;
  background: #fff;
  box-shadow: 0 1px 4px 0 rgb(56 56 56 / 20%);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  
  .icon-delCom {
    font-size: 24px;
    color: #868889;
    margin: 0 8px 0 0;
  }
  
  .logo {
    display: flex;
    align-items: center;
    
    &:before {
      display: inline-block;
      content: "";
      margin: 0 10px;
      width: 101px;
      height: 26px;
      background: url("@/assets/logo/Logo.png") left top no-repeat;
      background-size: 100% 100%;
    }
  }
}
</style>