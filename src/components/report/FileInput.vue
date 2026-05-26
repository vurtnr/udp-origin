<!-- 文件输入组件 -->
<template>
  <div class="file-input" @click="handleClick()">
    <slot></slot> <!-- 自定义文件选择区域 -->
    <input 
      class="input"
      type="file" 
      name="upload" 
      ref="inputRef" 
      :accept="accept" 
      @change="$event => handleChange($event)" 
    >
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'

export default defineComponent({
  name: 'file-input',
  emits: ['change'], // 定义组件事件
  props: {
    /** 可接受的文件类型 */
    accept: {
      type: String,
      default: 'image/*',
    },
  },
  setup(props, { emit }) {
    /** 文件输入元素引用 */
    const inputRef = ref<HTMLInputElement>()

    /**
     * 处理点击事件，触发文件选择对话框
     */
    const handleClick = () => {
      if (!inputRef.value) return
      inputRef.value.value = '' // 重置输入值，允许重复选择同一文件
      inputRef.value.click() // 触发文件选择对话框
    }
    
    /**
     * 处理文件选择变化事件
     * @param {Event} e - 事件对象
     */
    const handleChange = (e: Event) => {
      const files = (e.target as HTMLInputElement).files
      if (files) emit('change', files) // 触发change事件，传递选择的文件
    }

    return {
      handleClick,
      handleChange,
      inputRef,
    }
  },
})
</script>

<style lang="scss" scoped>
/* 隐藏原生文件输入元素 */
.input {
  display: none;
}
</style>