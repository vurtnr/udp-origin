<template>
  <!-- 透明度选择器组件 -->
  <div class="alpha">
    <!-- 棋盘格背景容器 -->
    <div class="alpha-checkboard-wrap">
      <Checkboard />
    </div>
    <!-- 透明度渐变 -->
  <div class="alpha-gradient" :style="{ background: gradientColor }"></div>
    <!-- 透明度选择器容器 -->
    <div 
      class="alpha-container" 
      ref="alphaRef"
      @mousedown="$event => handleMouseDown($event)"
    >
      <!-- 透明度指针 -->
      <div class="alpha-pointer" :style="{ left: color.a * 100 + '%' }">
        <!-- 透明度选择器 -->
        <div class="alpha-picker"></div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onUnmounted, PropType, ref } from 'vue'

// 导入棋盘格背景组件
import Checkboard from './Checkboard.vue'
// 导入颜色格式类型
import { ColorFormats } from 'tinycolor2'

export default defineComponent({
  name: 'alpha',
  components: {
    Checkboard,
  },
  emits: ['colorChange'],
  props: {
    value: {
      type: Object as PropType<ColorFormats.RGBA>,
      required: true,
    },
  },
  setup(props, { emit }) {
    // 颜色计算属性
    const color = computed(() => props.value)
    
    // 透明度渐变颜色计算属性
    const gradientColor = computed(() => {
      const rgbaStr = [color.value.r, color.value.g, color.value.b].join(',')
      return `linear-gradient(to right, rgba(${rgbaStr}, 0) 0%, rgba(${rgbaStr}, 1) 100%)`
    })

    // 透明度容器引用
    const alphaRef = ref<HTMLElement>()
    
    /**
     * 处理透明度变化
     * @param {MouseEvent} e - 鼠标事件
     */
    const handleChange = (e: MouseEvent) => {
      e.preventDefault()
      if (!alphaRef.value) return
      
      // 获取容器宽度
      const containerWidth = alphaRef.value.clientWidth
      // 计算容器的左偏移量
      const xOffset = alphaRef.value.getBoundingClientRect().left + window.pageXOffset
      // 计算鼠标在容器内的位置
      const left = e.pageX - xOffset
      let a

      // 计算透明度值
      if (left < 0) a = 0
      else if (left > containerWidth) a = 1
      else a = Math.round(left * 100 / containerWidth) / 100

      // 如果透明度发生变化，触发颜色变化事件
      if (color.value.a !== a) {
        emit('colorChange', {
          r: color.value.r,
          g: color.value.g,
          b: color.value.b,
          a: a,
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
      alphaRef,
      gradientColor,
      handleMouseDown,
      color,
    }
  },
})
</script>

<style lang="scss" scoped>
/* 透明度选择器样式 */
.alpha {
  @include absolute-0(); /* 绝对定位覆盖父容器 */
}

/* 棋盘格背景容器样式 */
.alpha-checkboard-wrap {
  overflow: hidden; /* 隐藏溢出内容 */

  @include absolute-0(); /* 绝对定位覆盖父容器 */
}

/* 透明度渐变样式 */
.alpha-gradient {
  @include absolute-0(); /* 绝对定位覆盖父容器 */
}

/* 透明度选择器容器样式 */
.alpha-container {
  cursor: pointer; /* 鼠标指针变为手型 */
  position: relative; /* 相对定位 */
  z-index: 2; /* 层级高于渐变 */
  height: 100%; /* 高度占满父容器 */
  margin: 0 3px; /* 左右边距 */
}

/* 透明度指针样式 */
.alpha-pointer {
  z-index: 2; /* 层级高于容器 */
  position: absolute; /* 绝对定位 */
}

/* 透明度选择器样式 */
.alpha-picker {
  cursor: pointer; /* 鼠标指针变为手型 */
  width: 4px; /* 宽度 */
  height: 8px; /* 高度 */
  box-shadow: 0 0 2px rgba(0, 0, 0, .6); /* 阴影效果 */
  background: #fff; /* 白色背景 */
  margin-top: 1px; /* 上边距 */
  transform: translateX(-2px); /* X轴偏移 */
}
</style>