<template>
  <!-- 色相选择器组件 -->
  <div class="hue">
    <!-- 色相选择器容器 -->
    <div 
      class="hue-container"
      ref="hueRef"
      @mousedown="$event => handleMouseDown($event)"
    >
      <!-- 色相指针 -->
      <div 
        class="hue-pointer"
        :style="{ left: pointerLeft }"
      >
        <!-- 色相选择器 -->
        <div class="hue-picker"></div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onUnmounted, PropType, ref, watch } from 'vue'
// 导入颜色处理库
import tinycolor, { ColorFormats } from 'tinycolor2'

export default defineComponent({
  name: 'hue',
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
    // 旧的色相值
    const oldHue = ref(0)
    // 拖动方向
    const pullDirection = ref('')
    
    // 颜色计算属性
    const color = computed(() => {
      const hsla = tinycolor(props.value).toHsl()
      // 如果传入了色相值，使用传入的色相值
      if (props.hue !== -1) hsla.h = props.hue
      return hsla
    })

    // 指针左侧位置计算属性
    const pointerLeft = computed(() => {
      // 如果色相值为 0 且拖动方向为右，设置为 100%
      if (color.value.h === 0 && pullDirection.value === 'right') return '100%'
      // 否则计算百分比位置
      return color.value.h * 100 / 360 + '%'
    })

    // 监听颜色值变化
    watch(() => props.value, () => {
      const hsla = tinycolor(props.value).toHsl()
      // 如果饱和度为 0，使用传入的色相值，否则使用颜色的色相值
      const h = hsla.s === 0 ? props.hue : hsla.h
      // 判断拖动方向
      if (h !== 0 && h - oldHue.value > 0) pullDirection.value = 'right'
      if (h !== 0 && h - oldHue.value < 0) pullDirection.value = 'left'
      // 更新旧的色相值
      oldHue.value = h
    })

    // 色相选择器容器引用
    const hueRef = ref<HTMLElement>()
    
    /**
     * 处理色相变化
     * @param {MouseEvent} e - 鼠标事件
     */
    const handleChange = (e: MouseEvent) => {
      e.preventDefault()
      if (!hueRef.value) return

      // 获取容器宽度
      const containerWidth = hueRef.value.clientWidth
      // 计算容器的左偏移量
      const xOffset = hueRef.value.getBoundingClientRect().left + window.pageXOffset
      // 计算鼠标在容器内的位置
      const left = e.pageX - xOffset
      let h, percent
      
      // 计算色相值
      if (left < 0) h = 0
      else if (left > containerWidth) h = 360
      else {
        percent = left * 100 / containerWidth
        h = 360 * percent / 100
      }
      // 如果色相值发生变化，触发颜色变化事件
      if (props.hue === -1 || color.value.h !== h) {
        emit('colorChange', {
          h,
          l: color.value.l,
          s: color.value.s,
          a: color.value.a,
        })
      }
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
      hueRef,
      handleMouseDown,
      pointerLeft,
    }
  },
})
</script>

<style lang="scss" scoped>
/* 色相选择器样式 */
.hue {
  /* 色相渐变背景 */
  background: linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%);

  @include absolute-0(); /* 绝对定位覆盖父容器 */
}

/* 色相选择器容器样式 */
.hue-container {
  cursor: pointer; /* 鼠标指针变为手型 */
  margin: 0 2px; /* 左右边距 */
  position: relative; /* 相对定位 */
  height: 100%; /* 高度占满父容器 */
}

/* 色相指针样式 */
.hue-pointer {
  z-index: 2; /* 层级高于容器 */
  position: absolute; /* 绝对定位 */
  top: 0; /* 顶部对齐 */
}

/* 色相选择器样式 */
.hue-picker {
  cursor: pointer; /* 鼠标指针变为手型 */
  margin-top: 1px; /* 上边距 */
  width: 4px; /* 宽度 */
  height: 8px; /* 高度 */
  box-shadow: 0 0 2px rgba(0, 0, 0, .6); /* 阴影效果 */
  background: #fff; /* 白色背景 */
  transform: translateX(-2px); /* X轴偏移 */
}
</style>