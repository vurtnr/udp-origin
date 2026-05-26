<template>
  <!-- 可编辑颜色输入框组件 -->
  <div class="editable-input">
    <!-- 颜色输入框 -->
    <input
      class="input-content"
      :value="val"
      @input="$event => handleInput($event)"
    >
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
// 导入颜色处理库
import tinycolor, { ColorFormats } from 'tinycolor2'

export default defineComponent({
  name: 'editable-input',
  emits: ['colorChange'],
  props: {
    value: {
      type: Object as PropType<ColorFormats.RGBA>,
      required: true,
    },
  },
  setup(props, { emit }) {
    // 颜色值计算属性，转换为十六进制格式
    const val = computed(() => {
      let _hex = ''
      // 如果透明度小于 1，使用 8 位十六进制格式
      if (props.value.a < 1) _hex = tinycolor(props.value).toHex8String().toUpperCase()
      // 否则使用 6 位十六进制格式
      else _hex = tinycolor(props.value).toHexString().toUpperCase()
      // 移除 # 符号
      return _hex.replace('#', '')
    })

    /**
     * 处理输入事件
     * @param {Event} e - 输入事件
     */
    const handleInput = (e: Event) => {
      // 获取输入值
      const value = (e.target as HTMLInputElement).value
      // 如果输入值长度大于等于 6，转换为 RGB 格式并触发颜色变化事件
      if (value.length >= 6) emit('colorChange', tinycolor(value).toRgb())
    }

    return {
      val,
      handleInput,
    }
  },
})
</script>

<style lang="scss" scoped>
/* 可编辑输入框容器样式 */
.editable-input {
  width: 100%; /* 宽度占满父容器 */
  position: relative; /* 相对定位 */
  overflow: hidden; /* 隐藏溢出内容 */
  text-align: center; /* 文本居中 */
  font-size: 14px; /* 字体大小 */

  /* 添加 # 符号 */
  &::after {
    content: '#'; /* 内容为 # */
    position: absolute; /* 绝对定位 */
    left: 0; /* 左对齐 */
    top: 50%; /* 垂直居中 */
    transform: translateY(-50%); /* 向上偏移 50% 自身高度 */
    color: #999; /* 颜色为灰色 */
  }
}

/* 输入框样式 */
.input-content {
  width: 100%; /* 宽度占满父容器 */
  padding: 3px; /* 内边距 */
  border: 0; /* 无边框 */
  border-bottom: 1px solid #ddd; /* 底部边框 */
  outline: none; /* 无轮廓 */
  text-align: center; /* 文本居中 */
}

/* 输入标签样式 */
.input-label {
  text-transform: capitalize; /* 首字母大写 */
}
</style>
