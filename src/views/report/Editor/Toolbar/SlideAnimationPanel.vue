<template>
  <!-- 幻灯片动画面板主容器 -->
  <div class="slide-animation-panel">
    <!-- 动画选择池，包含所有可用的切换动画选项 -->
    <div class="animation-pool">
      <!-- 动画项组件，循环渲染所有动画选项 -->
      <div
        class="animation-item"
        :class="{ 'active': currentTurningMode === item.value }"
        v-for="item in animations"
        :key="item.label"
        @click="updateTurningMode(item.value)"
      >
        <!-- 动画预览块，显示动画效果 -->
        <div :class="['animation-block', item.value]"></div>
        <!-- 动画名称文本 -->
        <div class="animation-text">{{item.label}}</div>
      </div>
    </div>
    <!-- 应用到全部按钮，将当前动画设置应用到所有幻灯片 -->
    <Button style="width: 100%;" @click="applyAllSlide()">应用到全部</Button>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { TurningMode } from '@/types/report/slides'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

// 动画选项接口定义
interface Animations {
  label: string;     // 动画显示名称
  value: TurningMode; // 动画类型值
}

// 幻灯片动画面板组件
export default defineComponent({
  name: 'slide-animation-panel',
  setup() {
    // 使用Pinia状态管理：幻灯片数据
    const slidesStore = useSlidesStore()
    const { slides, currentSlide } = storeToRefs(slidesStore)

    // 计算属性：当前幻灯片的切换动画模式
    const currentTurningMode = computed(() => currentSlide.value.turningMode || 'slideY')

    // 动画选项配置数组，定义所有可用的切换动画
    const animations: Animations[] = [
      { label: '无', value: 'no' },          // 无动画效果
      { label: '淡入淡出', value: 'fade' },   // 淡入淡出切换
      { label: '左右推移', value: 'slideX' }, // 左右推移切换
      { label: '上下推移', value: 'slideY' }, // 上下推移切换
    ]

    // 使用历史快照Hook，用于记录操作历史
    const { addHistorySnapshot } = useHistorySnapshot()

    /**
     * 更新幻灯片切换模式
     * @param {TurningMode} mode - 选中的切换动画模式
     */
    // 修改播放时的切换页面方式
    const updateTurningMode = (mode: TurningMode) => {
      // 如果选择的动画与当前相同，则直接返回不处理
      if (mode === currentTurningMode.value) return
      // 更新当前幻灯片的切换模式
      slidesStore.updateSlide({ turningMode: mode })
      // 添加历史快照，记录操作
      addHistorySnapshot()
    }

    /**
     * 将当前页的切换动画应用到全部页面
     */
    // 将当前页的切换页面方式应用到全部页面
    const applyAllSlide = () => {
      // 创建新的幻灯片数组，所有幻灯片都使用当前幻灯片的切换模式
      const newSlides = slides.value.map(slide => {
        return {
          ...slide,
          turningMode: currentSlide.value.turningMode,
        }
      })
      // 更新整个幻灯片数组
      slidesStore.setSlides(newSlides)
      // 添加历史快照，记录操作
      addHistorySnapshot()
    }

    return {
      currentTurningMode,    // 当前切换模式
      animations,            // 动画选项数组
      updateTurningMode,     // 更新切换模式函数
      applyAllSlide,         // 应用到全部函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 动画池容器样式 */
.animation-pool {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

/* 动画项样式 */
.animation-item {
  width: 50%;
  height: 115px;
  border: solid 1px #d6d6d6;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 25px 0 15px 0;
  position: relative;
  cursor: pointer;

  /* 激活状态样式（当前选中的动画） */
  &.active {
    border-color: $themeColor;
    z-index: 1;
  }

  /* 偶数项左边框修正（消除双倍边框） */
  &:nth-child(2n) {
    margin-left: -1px;
  }
  
  /* 从第三项开始上边框修正（消除双倍边框） */
  &:nth-child(n+3) {
    margin-top: -1px;
  }
}

/* 动画预览块样式 */
.animation-block {
  width: 64px;
  height: 36px;
  background: #666;
  position: relative;
  overflow: hidden;

  /* SCSS混入：创建动画元素 */
  @mixin elAnimation($animationType) {
    content: '';
    width: 100%;
    height: 100%;
    position: absolute;
    left: 0;
    top: 0;
    background-color: #d9dadb;
    animation: $animationType $transitionDelaySlow linear;
  }

  /* 淡入淡出动画效果 */
  &.fade:hover {
    &::after {
      @include elAnimation(fade);
    }
  }
  
  /* 左右推移动画效果 */
  &.slideX:hover {
    &::after {
      @include elAnimation(slideX);
    }
  }
  
  /* 上下推移动画效果 */
  &.slideY:hover {
    &::after {
      @include elAnimation(slideY);
    }
  }
}

/* 动画文本样式 */
.animation-text {
  font-size: 12px;
  color: #333;
  text-align: center;
}

/* 淡入淡出关键帧动画 */
@keyframes fade {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

/* 左右推移关键帧动画 */
@keyframes slideX {
  0% {
    transform: translateX(100%);
  }
  100% {
    transform: translateX(0);
  }
}

/* 上下推移关键帧动画 */
@keyframes slideY {
  0% {
    transform: translateY(100%);
  }
  100% {
    transform: translateY(0);
  }
}
</style>