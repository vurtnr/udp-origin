<template>
  <!-- 颜色选择器组件 -->
  <div class="color-picker">
    <!-- 饱和度选择器 -->
    <div class="picker-saturation-wrap">
      <Saturation :value="color" :hue="hue" @colorChange="value => changeColor(value)" />
    </div>
    <!-- 控制面板 -->
    <div class="picker-controls">
      <!-- 当前颜色显示 -->
      <div class="picker-color-wrap">
        <div class="picker-current-color" :style="{ background: currentColor }"></div>
        <Checkboard /> <!-- 棋盘格背景 -->
      </div>
      <!-- 颜色滑块 -->
      <div class="picker-sliders">
        <!-- 色相选择器 -->
        <div class="picker-hue-wrap">
          <Hue :value="color" :hue="hue" @colorChange="value => changeColor(value)" />
        </div>
        <!-- 透明度选择器 -->
        <div class="picker-alpha-wrap">
          <Alpha :value="color" @colorChange="value => changeColor(value)" />
        </div>
      </div>
    </div>

    <!-- 颜色输入字段 -->
    <div class="picker-field">
      <EditableInput class="input" :value="color" @colorChange="value => changeColor(value)" />
      <div class="straw" @click="pickColor()"><IconPlatte /></div> <!-- 取色吸管 -->
    </div>

    <!-- 主题颜色预设 -->
    <div class="picker-presets">
      <div
        class="picker-presets-color"
        v-for="c in themeColors"
        :key="c"
        :style="{ background: c }"
        @click="selectPresetColor(c)"
      ></div>
    </div>

    <!-- 渐变颜色预设 -->
    <div class="picker-gradient-presets">
      <div
        class="picker-gradient-col"
        v-for="(col, index) in presetColors"
        :key="index"
      >
        <div class="picker-gradient-color"
          v-for="c in col"
          :key="c"
          :style="{ background: c }"
          @click="selectPresetColor(c)"
        ></div>
      </div>
    </div>

    <!-- 标准颜色预设 -->
    <div class="picker-presets">
      <div
        v-for="c in standardColors"
        :key="c"
        class="picker-presets-color"
        :style="{ background: c }"
        @click="selectPresetColor(c)"
      ></div>
    </div>

    <!-- 最近使用的颜色 -->
    <div class="recent-colors-title" v-if="recentColors.length">最近使用：</div>
    <div class="recent-colors">
      <div
        v-for="c in recentColors"
        :key="c"
        class="picker-presets-color alpha"
        @click="selectPresetColor(c)"
      >
        <div class="picker-presets-color-content" :style="{ background: c }"></div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref, watch } from 'vue'
import tinycolor, { ColorFormats } from 'tinycolor2' // 颜色处理库
import { debounce } from 'lodash' // 防抖函数
import { toCanvas } from 'html-to-image' // HTML转Canvas工具

// 导入子组件
import Alpha from './Alpha.vue' // 透明度选择器
import Checkboard from './Checkboard.vue' // 棋盘格背景
import Hue from './Hue.vue' // 色相选择器
import Saturation from './Saturation.vue' // 饱和度选择器
import EditableInput from './EditableInput.vue' // 可编辑输入框

import { message } from 'ant-design-vue' // 提示组件

// 本地存储键名
const RECENT_COLORS = 'RECENT_COLORS'

// 渐变预设颜色配置
const presetColorConfig = [
  ['#7f7f7f', '#f2f2f2'], // 灰色系
  ['#0d0d0d', '#808080'], // 深灰到浅灰
  ['#1c1a10', '#ddd8c3'], // 深棕到浅黄
  ['#0e243d', '#c6d9f0'], // 深蓝到浅蓝
  ['#233f5e', '#dae5f0'], // 蓝灰色系
  ['#632623', '#f2dbdb'], // 深红到浅红
  ['#4d602c', '#eaf1de'], // 深绿到浅绿
  ['#3f3150', '#e6e0ec'], // 紫色系
  ['#1e5867', '#d9eef3'], // 青绿色系
  ['#99490f', '#fee9da'], // 棕色系
]

/**
 * 生成渐变颜色数组
 * @param {string} startColor - 起始颜色
 * @param {string} endColor - 结束颜色
 * @param {number} step - 渐变步数
 * @returns {string[]} 渐变颜色数组
 */
const gradient = (startColor: string, endColor: string, step: number) => {
  const _startColor = tinycolor(startColor).toRgb() // 起始颜色转RGB
  const _endColor = tinycolor(endColor).toRgb() // 结束颜色转RGB

  // 计算RGB各通道的步长
  const rStep = (_endColor.r - _startColor.r) / step
  const gStep = (_endColor.g - _startColor.g) / step
  const bStep = (_endColor.b - _startColor.b) / step
  const gradientColorArr = []

  // 生成渐变颜色
  for (let i = 0; i < step; i++) {
    const gradientColor = tinycolor({
      r: _startColor.r + rStep * i,
      g: _startColor.g + gStep * i,
      b: _startColor.b + bStep * i,
    }).toRgbString()
    gradientColorArr.push(gradientColor)
  }
  return gradientColorArr
}

/**
 * 获取预设颜色数组
 * @returns {string[][]} 预设颜色数组
 */
const getPresetColors = () => {
  const presetColors = []
  for (const color of presetColorConfig) {
    presetColors.push(gradient(color[1], color[0], 5)) // 生成5步渐变
  }
  return presetColors
}

export default defineComponent({
  name: 'color-picker',
  // 注册组件
  components: {
    Alpha,
    Checkboard,
    Hue,
    Saturation,
    EditableInput,
  },
  // 定义事件
  emits: ['update:modelValue'],
  // 定义属性
  props: {
    modelValue: {
      type: String,
      default: '#e86b99', // 默认颜色
    },
  },
  setup(props, { emit }) {
    const hue = ref(-1) // 色相值
    const recentColors = ref<string[]>([]) // 最近使用的颜色

    // 颜色计算属性
    const color = computed({
      get() {
        return tinycolor(props.modelValue).toRgb() // 转换为RGB格式
      },
      set(rgba: ColorFormats.RGBA) {
        const rgbaString = `rgba(${[rgba.r, rgba.g, rgba.b, rgba.a].join(',')})` // 转换为RGB字符串
        emit('update:modelValue', rgbaString) // 更新模型值
      },
    })

    // 主题颜色
    const themeColors = ['#000000', '#ffffff', '#eeece1', '#1e497b', '#4e81bb', '#e2534d', '#9aba60', '#8165a0', '#47acc5', '#f9974c']
    // 标准颜色
    const standardColors = ['#c21401', '#ff1e02', '#ffc12a', '#ffff3a', '#90cf5b', '#00af57', '#00afee', '#0071be', '#00215f', '#72349d']
    // 预设颜色
    const presetColors = getPresetColors()

    // 当前颜色字符串
    const currentColor = computed(() => {
      return `rgba(${[color.value.r, color.value.g, color.value.b, color.value.a].join(',')})`
    })

    /**
     * 选择预设颜色
     * @param {string} colorString - 颜色字符串
     */
    const selectPresetColor = (colorString: string) => {
      hue.value = tinycolor(colorString).toHsl().h // 更新色相
      emit('update:modelValue', colorString) // 更新模型值
    }

    // 防抖更新最近使用的颜色
    const updateRecentColorsCache = debounce(function() {
      const _color = tinycolor(color.value).toRgbString()
      if (!recentColors.value.includes(_color)) {
        recentColors.value = [_color, ...recentColors.value] // 添加到开头

        const maxLength = 10 // 最多保存10个颜色
        if (recentColors.value.length > maxLength) {
          recentColors.value = recentColors.value.slice(0, maxLength)
        }
      }
    }, 300, { trailing: true })

    // 组件挂载时，从本地存储加载最近使用的颜色
    onMounted(() => {
      const recentColorsCache = localStorage.getItem(RECENT_COLORS)
      if (recentColorsCache) recentColors.value = JSON.parse(recentColorsCache)
    })

    // 监听最近使用的颜色变化，保存到本地存储
    watch(recentColors, () => {
      const recentColorsCache = JSON.stringify(recentColors.value)
      localStorage.setItem(RECENT_COLORS, recentColorsCache)
    })

    /**
     * 颜色变化处理函数
     * @param {ColorFormats.RGBA | ColorFormats.HSLA | ColorFormats.HSVA} value - 颜色值
     */
    const changeColor = (value: ColorFormats.RGBA | ColorFormats.HSLA | ColorFormats.HSVA) => {
      if ('h' in value) {
        hue.value = value.h
        color.value = tinycolor(value).toRgb()
      }
      else {
        hue.value = tinycolor(value).toHsl().h
        color.value = value
      }

      updateRecentColorsCache() // 更新最近使用的颜色
    }

    /**
     * 取色吸管功能
     */
    const pickColor = () => {
      const targetRef: HTMLElement | null = document.querySelector('.canvas')
      if (!targetRef) return

      // 创建遮罩层
      const maskRef = document.createElement('div')
      maskRef.style.cssText = 'position: fixed; top: 0; left: 0; bottom: 0; right: 0; z-index: 9999; cursor: wait;'
      document.body.appendChild(maskRef)

      // 创建颜色显示块
      const colorBlockRef = document.createElement('div')
      colorBlockRef.style.cssText = 'position: absolute; top: -100px; left: -100px; width: 16px; height: 16px; border: 1px solid #000; z-index: 999'
      maskRef.appendChild(colorBlockRef)

      const { left, top, width, height } = targetRef.getBoundingClientRect()

      // 过滤节点
      const filter = (node: HTMLElement) => {
        if (node.tagName && node.tagName.toUpperCase() === 'FOREIGNOBJECT') return false
        if (node.classList && node.classList.contains('operate')) return false
        return true
      }

      // 将目标元素转换为Canvas
      toCanvas(targetRef, { filter, fontEmbedCSS: '', width, height, canvasWidth: width, canvasHeight: height, pixelRatio: 1 }).then(canvasRef => {
        canvasRef.style.cssText = `position: absolute; top: ${top}px; left: ${left}px; cursor: crosshair;`
        maskRef.style.cursor = 'default'
        maskRef.appendChild(canvasRef)

        const ctx = canvasRef.getContext('2d')
        if (!ctx) return

        let currentColor = ''
        // 鼠标移动事件
        const handleMousemove = (e: MouseEvent) => {
          const x = e.x
          const y = e.y

          const mouseX = x - left
          const mouseY = y - top

          // 获取像素颜色
          const [r, g, b, a] = ctx.getImageData(mouseX, mouseY, 1, 1).data
          currentColor = `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(2)})`

          // 更新颜色显示块位置和颜色
          colorBlockRef.style.left = x + 10 + 'px'
          colorBlockRef.style.top = y + 10 + 'px'
          colorBlockRef.style.backgroundColor = currentColor
        }
        // 鼠标离开事件
        const handleMouseleave = () => {
          currentColor = ''
          colorBlockRef.style.left = '-100px'
          colorBlockRef.style.top = '-100px'
          colorBlockRef.style.backgroundColor = ''
        }
        // 鼠标点击事件
        const handleMousedown = (e: MouseEvent) => {
          if (currentColor && e.button === 0) {
            const tColor = tinycolor(currentColor)
            hue.value = tColor.toHsl().h
            color.value = tColor.toRgb()

            updateRecentColorsCache()
          }
          // 移除遮罩层和事件监听
          document.body.removeChild(maskRef)
          
          canvasRef.removeEventListener('mousemove', handleMousemove)
          canvasRef.removeEventListener('mouseleave', handleMouseleave)
          window.removeEventListener('mousedown', handleMousedown)
        }

        // 添加事件监听
        canvasRef.addEventListener('mousemove', handleMousemove)
        canvasRef.addEventListener('mouseleave', handleMouseleave)
        window.addEventListener('mousedown', handleMousedown)
      }).catch(() => {
        message.error('取色吸管初始化失败')
        document.body.removeChild(maskRef)
      })
    }

    // 返回组件实例
    return {
      themeColors,
      standardColors,
      presetColors,
      color,
      hue,
      currentColor,
      changeColor,
      selectPresetColor,
      recentColors,
      pickColor,
    }
  },
})
</script>
<style lang="scss" scoped>
/* 颜色选择器容器 */
.color-picker {
  position: relative;
  width: 240px;
  background: #fff;
  user-select: none;
  margin-bottom: -10px;
}

/* 饱和度选择器容器 */
.picker-saturation-wrap {
  width: 100%;
  padding-bottom: 50%;
  position: relative;
  overflow: hidden;
}

/* 控制面板 */
.picker-controls {
  display: flex;
}

/* 颜色滑块容器 */
.picker-sliders {
  padding: 4px 0;
  flex: 1;
}

/* 色相选择器容器 */
.picker-hue-wrap {
  position: relative;
  height: 10px;
}

/* 透明度选择器容器 */
.picker-alpha-wrap {
  position: relative;
  height: 10px;
  margin-top: 4px;
  overflow: hidden;
}

/* 当前颜色显示容器 */
.picker-color-wrap {
  width: 24px;
  height: 24px;
  position: relative;
  margin-top: 4px;
  margin-right: 4px;
  outline: 1px dashed rgba($color: #666, $alpha: .12);

  .checkerboard {
    background-size: auto;
  }
}

/* 当前颜色 */
.picker-current-color {
  @include absolute-0();

  z-index: 2;
}

/* 颜色输入字段 */
.picker-field {
  display: flex;
  margin-bottom: 8px;

  /* 取色吸管 */
  .straw {
    width: 24px;
    height: 24px;
    margin-top: 4px;
    margin-left: 4px;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    font-size: 20px;
    cursor: pointer;
  }
  /* 输入框 */
  .input {
    flex: 1;
  }
}

/* 颜色预设容器 */
.picker-presets {
  @include flex-grid-layout();
}

/* 预设颜色 */
.picker-presets-color {
  @include flex-grid-layout-children(10, 7%);

  height: 0;
  padding-bottom: 7%;
  flex-shrink: 0;
  position: relative;
  cursor: pointer;

  /* 透明色背景 */
  &.alpha {
    background-image: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAADBJREFUOE9jfPbs2X8GPEBSUhKfNAPjqAHDIgz+//+PNx08f/4cfzoYNYCBceiHAQC5flV5JzgrxQAAAABJRU5ErkJggg==);
  }
}

/* 预设颜色内容 */
.picker-presets-color-content {
  @include absolute-0();
}

/* 渐变预设容器 */
.picker-gradient-presets {
  @include flex-grid-layout();
}

/* 渐变列 */
.picker-gradient-col {
  @include flex-grid-layout-children(10, 7%);

  display: flex;
  flex-direction: column;
}

/* 渐变颜色 */
.picker-gradient-color {
  width: 100%;
  height: 0;
  padding-bottom: 100%;
  position: relative;
  cursor: pointer;
}

/* 最近使用的颜色标题 */
.recent-colors-title {
  font-size: 12px;
  margin-bottom: 4px;
}

/* 最近使用的颜色容器 */
.recent-colors {
  @include flex-grid-layout();
}
</style>