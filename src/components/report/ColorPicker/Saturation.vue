<template>
  <!-- 饱和度选择器组件 -->
  <div 
    class="saturation"
    ref="saturationRef"
    :style="{ background: bgColor }"
    @mousedown="$event => handleMouseDown($event)"
  >
    <!-- 白色渐变 -->
    <div class="saturation-white"></div>
    <!-- 黑色渐变 -->
    <div class="saturation-black"></div>
    <!-- 饱和度指针 -->
    <div class="saturation-pointer" 
      :style="{
        top: pointerTop,
        left: pointerLeft,
      }"
    >
      <!-- 饱和度选择器 -->
      <div class="saturation-circle"></div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onUnmounted, PropType, ref } from 'vue'
// 导入颜色处理库
import tinycolor, { ColorFormats } from 'tinycolor2'
// 导入工具函数
import { throttle, clamp } from 'lodash'

export default defineComponent({
  name: 'saturation',
  emits: ['colorChange'],
  props: {
    value: {
      type: Object as PropType<ColorFormats.RGBA>,
      required: true,
    },
    hue: {
      type: Number,
      required: true,
    },
  },
  setup(props, { emit }) {
    // 颜色计算属性
    const color = computed(() => {
      const hsva = tinycolor(props.value).toHsv()
      // 如果传入了色相值，使用传入的色相值
      if (props.hue !== -1) hsva.h = props.hue
      return hsva
    })

    // 背景颜色计算属性
    const bgColor = computed(() => `hsl(${color.value.h}, 100%, 50%)`)
    // 指针顶部位置计算属性
    const pointerTop = computed(() => (-(color.value.v * 100) + 1) + 100 + '%')
    // 指针左侧位置计算属性
    const pointerLeft = computed(() => color.value.s * 100 + '%')

    // 节流的颜色变化事件发射器
    const emitChangeEvent = throttle(function(param) {
      emit('colorChange', param)
    }, 20, { leading: true, trailing: false })

    // 饱和度选择器容器引用
    const saturationRef = ref<HTMLElement>()
    
    /**
     * 处理饱和度变化
     * @param {MouseEvent} e - 鼠标事件
     */
    const handleChange = (e: MouseEvent) => {
      e.preventDefault()
      if (!saturationRef.value) return
      
      // 获取容器宽高
      const containerWidth = saturationRef.value.clientWidth
      const containerHeight = saturationRef.value.clientHeight
      // 计算容器的偏移量
      const xOffset = saturationRef.value.getBoundingClientRect().left + window.pageXOffset
      const yOffset = saturationRef.value.getBoundingClientRect().top + window.pageYOffset
      // 计算鼠标在容器内的位置
      const left = clamp(e.pageX - xOffset, 0, containerWidth)
      const top = clamp(e.pageY - yOffset, 0, containerHeight)
      // 计算饱和度和亮度
      const saturation = left / containerWidth
      const bright = clamp(-(top / containerHeight) + 1, 0, 1)

      // 触发颜色变化事件
      emitChangeEvent({
        h: color.value.h,
        s: saturation,
        v: bright,
        a: color.value.a,
      })
    }

    
    /**
     * 解绑事件监听器
     */
    const unbindEventListeners = () => {
      window.removeEventListener('mousemove', handleChange)
      window.removeEventListener('mouseup', unbindEventListeners)
    }
    
    /**
     * 处理鼠标按下事件
     * @param {MouseEvent} e - 鼠标事件
     */
    const handleMouseDown = (e: MouseEvent) => {
      handleChange(e)
      window.addEventListener('mousemove', handleChange)
      window.addEventListener('mouseup', unbindEventListeners)
    }

    onUnmounted(unbindEventListeners)

    return {
      saturationRef,
      bgColor,
      handleMouseDown,
      pointerTop,
      pointerLeft,
    }
  },
})
</script>

<style lang="scss" scoped>
/* 饱和度选择器和渐变样式 */
.saturation,
.saturation-white,
.saturation-black {
  @include absolute-0(); /* 绝对定位覆盖父容器 */

  cursor: pointer; /* 鼠标指针变为手型 */
}

/* 白色渐变样式 */
.saturation-white {
  background: linear-gradient(to right, #fff, rgba(255, 255, 255, 0)); /* 从左到右的白色渐变 */
}

/* 黑色渐变样式 */
.saturation-black {
  background: linear-gradient(to top, #000, rgba(0, 0, 0, 0)); /* 从下到上的黑色渐变 */
}

/* 饱和度指针样式 */
.saturation-pointer {
  cursor: pointer; /* 鼠标指针变为手型 */
  position: absolute; /* 绝对定位 */
}

/* 饱和度选择器样式 */
.saturation-circle {
  width: 4px; /* 宽度 */
  height: 4px; /* 高度 */
  box-shadow: 0 0 0 1.5px #fff, inset 0 0 1px 1px rgba(0, 0, 0, .3), 0 0 1px 2px rgba(0, 0, 0, .4); /* 阴影效果 */
  border-radius: 50%; /* 圆形边框 */
  transform: translate(-2px, -2px); /* X轴和Y轴偏移 */
}
</style>