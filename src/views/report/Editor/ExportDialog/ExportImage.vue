<template>
  <!-- 图片导出对话框主容器 -->
  <div class="export-img-dialog">
    <!-- 缩略图预览区域 -->
    <div class="thumbnails-view">
      <div class="thumbnails" ref="imageThumbnailsRef">
        <!-- 渲染选中的幻灯片缩略图 -->
        <ThumbnailSlide
          class="thumbnail"
          v-for="slide in renderSlides"
          :key="slide.id"
          :slide="slide"
          :size="1600"
        />
      </div>
    </div>
    
    <!-- 配置选项区域 -->
    <div class="configs">
      <!-- 导出格式选择 -->
      <div class="row">
        <div class="title">导出格式：</div>
        <RadioGroup
          class="config-item"
          v-model:value="format"
        >
          <RadioButton style="width: 50%;" value="jpeg">JPEG</RadioButton>
          <RadioButton style="width: 50%;" value="png">PNG</RadioButton>
        </RadioGroup>
      </div>
      
      <!-- 导出范围选择 -->
      <div class="row">
        <div class="title">导出范围：</div>
        <RadioGroup
          class="config-item"
          v-model:value="rangeType"
        >
          <RadioButton style="width: 33.33%;" value="all">全部</RadioButton>
          <RadioButton style="width: 33.33%;" value="current">当前页</RadioButton>
          <RadioButton style="width: 33.33%;" value="custom">自定义</RadioButton>
        </RadioGroup>
      </div>
      
      <!-- 自定义范围滑块（当选择自定义时显示） -->
      <div class="row" v-if="rangeType === 'custom'">
        <div class="title" :data-range="`（${range[0]} ~ ${range[1]}）`">自定义范围：</div>
        <Slider
          class="config-item"
          range
          :min="1"
          :max="slides.length"
          :step="1"
          v-model:value="range"
        />
      </div>

      <!-- 图片质量设置 -->
      <div class="row">
        <div class="title">图片质量：</div>
        <Slider
          class="config-item"
          :min="0"
          :max="1"
          :step="0.1"
          v-model:value="quality"
        />
      </div>

      <!-- 忽略在线字体开关 -->
      <div class="row">
        <div class="title">忽略在线字体：</div>
        <div class="config-item">
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="导出时默认忽略在线字体，若您在幻灯片中使用了在线字体，且希望导出后保留相关样式，可选择关闭【忽略在线字体】选项，但要注意这将会增加导出用时。">
            <Switch v-model:checked="ignoreWebfont" />
          </Tooltip>
        </div>
      </div>
    </div>

    <!-- 操作按钮区域 -->
    <div class="btns">
      <Button class="btn export" type="primary" @click="expImage()">导出图片</Button>
      <Button class="btn close" @click="close()">关闭</Button>
    </div>

    <!-- 导出加载遮罩 -->
    <FullscreenSpin :loading="exporting" tip="正在导出..." />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import useExport from '@/hooks/report/useExport'

import ThumbnailSlide from '@/views/report/components/ThumbnailSlide/index.vue'

import { Button,RadioGroup,Switch,Slider,Tooltip } from 'ant-design-vue'

export default defineComponent({
  name: 'export-img-dialog',
  components: {
    ThumbnailSlide,
    'Tooltip': Tooltip,
    'Button': Button,
    'Switch': Switch,
    'Slider': Slider,

  },
  setup(props, { emit }) {
    // 从 Pinia store 获取幻灯片数据
    const { slides, currentSlide } = storeToRefs(useSlidesStore())

    // DOM 引用：缩略图容器
    const imageThumbnailsRef = ref<HTMLElement>()
    
    // 响应式数据：导出配置选项
    const rangeType = ref<'all' | 'current' | 'custom'>('all')        // 导出范围类型
    const range = ref<[number, number]>([1, slides.value.length])     // 自定义范围
    const format = ref<'jpeg' | 'png'>('jpeg')                        // 导出格式
    const quality = ref(1)                                            // 图片质量
    const ignoreWebfont = ref(true)                                   // 是否忽略在线字体

    // 计算属性：根据范围类型计算要渲染的幻灯片
    const renderSlides = computed(() => {
      if (rangeType.value === 'all') return slides.value
      if (rangeType.value === 'current') return [currentSlide.value]
      return slides.value.filter((item, index) => {
        const [min, max] = range.value
        return index >= min - 1 && index <= max - 1
      })
    })

    // 关闭对话框
    const close = () => emit('close')

    // 获取导出功能钩子
    const { exportImage, exporting } = useExport()

    // 导出图片函数
    const expImage = () => {
      if (!imageThumbnailsRef.value) return
      exportImage(imageThumbnailsRef.value, format.value, quality.value, ignoreWebfont.value)
    }

    return {
      imageThumbnailsRef,  // 缩略图容器引用
      slides,             // 所有幻灯片数据
      rangeType,          // 导出范围类型
      range,              // 自定义范围
      format,             // 导出格式
      quality,            // 图片质量
      ignoreWebfont,      // 忽略在线字体选项
      renderSlides,       // 渲染的幻灯片列表
      exporting,          // 导出状态
      expImage,           // 导出函数
      close,              // 关闭函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 图片导出对话框主容器样式 */
.export-img-dialog {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

/* 缩略图预览区域样式 */
.thumbnails-view {
  @include absolute-0();  // 全屏定位样式

  &::after {
    content: '';
    background-color: #fff;
    @include absolute-0();
  }
}

/* 配置选项区域样式 */
.configs {
  width: 350px;
  height: calc(100% - 100px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  z-index: 1;

  /* 配置行样式 */
  .row {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 25px;
  }

  /* 标题样式 */
  .title {
    width: 100px;
    position: relative;

    &::after {
      content: attr(data-range);
      position: absolute;
      top: 20px;
      left: 0;
    }
  }
  
  /* 配置项样式 */
  .config-item {
    flex: 1;
  }
}

/* 操作按钮区域样式 */
.btns {
  width: 300px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;

  /* 导出按钮样式 */
  .export {
    flex: 1;
  }
  
  /* 关闭按钮样式 */
  .close {
    width: 100px;
    margin-left: 10px;
  }
}
</style>