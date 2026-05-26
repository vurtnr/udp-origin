<template>
  <!-- PPTX 导出对话框主容器 -->
  <div class="export-pptx-dialog">
    <!-- 配置选项区域 -->
    <div class="configs">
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
      
      <!-- 自定义范围选择（仅在选择自定义模式时显示） -->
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
      
      <!-- 覆盖默认母版选项 -->
      <div class="row">
        <div class="title">覆盖默认母版：</div>
        <div class="config-item">
          <Switch v-model:checked="masterOverwrite" />
        </div>
      </div>
    </div>
    
    <!-- 操作按钮区域 -->
    <div class="btns">
      <Button class="btn export" type="primary" @click="exportPPTX(selectedSlides, masterOverwrite)">导出 PPTX</Button>
      <Button class="btn close" @click="close()">关闭</Button>
    </div>

    <!-- 全屏加载提示 -->
    <FullscreenSpin :loading="exporting" tip="正在导出..." />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import useExport from '@/hooks/report/useExport'
import { Button,RadioGroup,Switch,Slider } from 'ant-design-vue'

export default defineComponent({
  name: 'export-pptx-dialog',
  components: {
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Switch': Switch,
    'Slider': Slider,
  },
  setup(props, { emit }) {
    // 从 Pinia store 获取幻灯片数据
    const { slides, currentSlide } = storeToRefs(useSlidesStore())

    // 响应式数据：导出配置选项
    const rangeType = ref<'all' | 'current' | 'custom'>('all')     // 导出范围类型
    const range = ref<[number, number]>([1, slides.value.length])  // 自定义范围
    const masterOverwrite = ref(true)                              // 是否覆盖默认母版

    // 计算属性：根据范围类型筛选要导出的幻灯片
    const selectedSlides = computed(() => {
      if (rangeType.value === 'all') return slides.value                              // 全部幻灯片
      if (rangeType.value === 'current') return [currentSlide.value]                 // 当前幻灯片
      return slides.value.filter((item, index) => {                                   // 自定义范围
        const [min, max] = range.value
        return index >= min - 1 && index <= max - 1
      })
    })

    // 关闭对话框
    const close = () => emit('close')

    // 导出功能钩子
    const { exportPPTX, exporting } = useExport()

    return {
      slides,              // 所有幻灯片数据
      rangeType,           // 导出范围类型
      range,               // 自定义范围
      masterOverwrite,     // 覆盖母版选项
      exporting,           // 导出状态
      selectedSlides,      // 选中的幻灯片
      exportPPTX,          // 导出函数
      close,               // 关闭函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* PPTX 导出对话框主容器样式 */
.export-pptx-dialog {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

/* 配置选项区域样式 */
.configs {
  width: 350px;
  height: calc(100% - 100px);
  display: flex;
  flex-direction: column;
  justify-content: center;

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

    /* 自定义范围显示 */
    &::after {
      content: attr(data-range);  /* 显示当前选择的范围值 */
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