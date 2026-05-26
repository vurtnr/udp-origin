<template>
  <!-- PDF 导出对话框主容器 -->
  <div class="export-pdf-dialog">
    <!-- 缩略图预览区域 -->
    <div class="thumbnails-view">
      <div class="thumbnails" ref="pdfThumbnailsRef">
        <!-- 当前幻灯片模式（当选择当前幻灯片时显示） -->
        <ThumbnailSlide
          class="thumbnail"
          :slide="currentSlide"
          :size="1600"
          v-if="rangeType === 'current'"
        />
        <!-- 全部幻灯片模式（当选择全部幻灯片时显示） -->
        <template v-else>
          <ThumbnailSlide
            class="thumbnail"
            :class="{ 'break-page': (index + 1) % count === 0 }"
            v-for="(slide, index) in slides"
            :key="slide.id"
            :slide="slide"
            :size="1600"
          />
        </template>
      </div>
    </div>
    
    <!-- 配置选项区域 -->
    <div class="configs">
      <!-- 导出范围选择 -->
      <div class="row">
        <div class="title">导出范围：</div>
        <RadioGroup
          class="config-item"
          v-model:value="rangeType"
        >
          <RadioButton style="width: 50%;" value="all">全部幻灯片</RadioButton>
          <RadioButton style="width: 50%;" value="current">当前幻灯片</RadioButton>
        </RadioGroup>
      </div>
      
      <!-- 每页数量选择 -->
      <div class="row">
        <div class="title">每页数量：</div>
        <Select
          class="config-item"
          v-model:value="count"
        >
          <SelectOption :value="1">1</SelectOption>
          <SelectOption :value="2">2</SelectOption>
          <SelectOption :value="3">3</SelectOption>
        </Select>
      </div>
      
      <!-- 边缘留白开关 -->
      <div class="row">
        <div class="title">边缘留白：</div>
        <div class="config-item">
          <Switch v-model:checked="padding" />
        </div>
      </div>
      
      <!-- 使用提示 -->
      <div class="tip">
        注意：若打印预览与实际样式不一致，请在弹出的打印窗口中勾选【背景图形】选项。
      </div>
    </div>

    <!-- 操作按钮区域 -->
    <div class="btns">
      <Button class="btn export" type="primary" @click="expPDF()">打印 / 导出 PDF</Button>
      <Button class="btn close" @click="close()">关闭</Button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { print } from '@/utils/report/print'

import ThumbnailSlide from '@/views/report/components/ThumbnailSlide/printIndex.vue'
import { Button,RadioGroup,Switch,Slider,Tooltip,Select } from 'ant-design-vue'

export default defineComponent({
  name: 'export-pdf-dialog',
  components: {
    ThumbnailSlide,
    'Select': Select,
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Slider': Slider,
    'Switch':Switch
  },
  setup(props, { emit }) {
    // 从 Pinia store 获取幻灯片数据
    const { slides, currentSlide, viewportRatio } = storeToRefs(useSlidesStore())

    // DOM 引用：PDF 缩略图容器
    const pdfThumbnailsRef = ref<HTMLElement>()
    
    // 响应式数据：导出配置选项
    const rangeType = ref<'all' | 'current'>('all')   // 导出范围类型
    const count = ref(1)                              // 每页幻灯片数量
    const padding = ref(false)                        // 是否添加边缘留白

    // 关闭对话框
    const close = () => emit('close')

    // 导出 PDF 函数
    const expPDF = () => {
      if (!pdfThumbnailsRef.value) return
      
      // 计算页面尺寸
      const pageSize = {
        width: 1600,
        height: rangeType.value === 'all' ? 1600 * viewportRatio.value * count.value : 1600 * viewportRatio.value,
        margin: padding.value ? 50 : 0,
      }

      console.log('打印的pageSize---',pageSize)
      print(pdfThumbnailsRef.value, pageSize)
    }

    // 组件挂载后自动打开打印预览
    onMounted(()=>{
      expPDF()
    })

    return {
      pdfThumbnailsRef,  // PDF 缩略图容器引用
      slides,           // 所有幻灯片数据
      currentSlide,     // 当前幻灯片
      rangeType,        // 导出范围类型
      count,            // 每页数量
      padding,          // 边缘留白选项
      expPDF,           // 导出 PDF 函数
      close,            // 关闭函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* PDF 导出对话框主容器样式 */
.export-pdf-dialog {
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

/* 缩略图样式 */
.thumbnail {
  /* 在指定数量的幻灯片后分页 */
  &.break-page {
    break-after: page;
  }
}

/* 配置选项区域样式 */
.configs {
  width: 300px;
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
  }
  
  /* 配置项样式 */
  .config-item {
    flex: 1;
  }

  /* 提示文字样式 */
  .tip {
    font-size: 12px;
    color: #aaa;           /* 灰色文字 */
    line-height: 1.8;      /* 行高 */
    margin-top: 25px;
  }
}

/* 操作按钮区域样式 */
.btns {
  width: 300px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1;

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