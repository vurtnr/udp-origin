<template>
  <!-- 自定义文本域组件 - 支持富文本编辑和Excel数据粘贴功能 -->
  <div
    class="custom-textarea"
    ref="textareaRef"
    :contenteditable="contenteditable"
    @focus="handleFocus"
    @blur="handleBlur"
    @input="$event => handleInput($event)"
    v-html="text"
  ></div>
</template>

<script lang="ts">
import { defineComponent, onUnmounted, ref, watch } from 'vue'
import { pasteCustomClipboardString, pasteExcelClipboardString } from '@/utils/report/clipboard'

export default defineComponent({
  name: 'custom-textarea',
  emits: ['updateValue', 'insertExcelData'],
  props: {
    // 文本内容值
    value: {
      type: String,
      default: '',
    },
    // 是否可编辑
    contenteditable: {
      type: [Boolean, String],
      default: false,
    },
  },
  setup(props, { emit }) {
    // 组件模板引用
    const textareaRef = ref<HTMLElement>()
    // 内部文本内容状态
    const text = ref('')
    // 焦点状态标记
    const isFocus = ref(false)

    // 自定义v-modal，同步数据
    // 当文本框聚焦时，不执行数据同步
    watch(() => props.value, () => {
      if (isFocus.value) return
      text.value = props.value
      if (textareaRef.value) textareaRef.value.innerHTML = props.value
    }, { immediate: true })

    // 处理输入事件 - 当用户输入文本时触发
    const handleInput = () => {
      if (!textareaRef.value) return
      const text = textareaRef.value.innerHTML
      emit('updateValue', text)
    }

    // 聚焦时更新焦点标记，并监听粘贴事件
    const handleFocus = () => {
      isFocus.value = true

      if (!textareaRef.value) return
      // 监听粘贴事件，支持Excel数据粘贴和自定义剪贴板数据处理
      textareaRef.value.onpaste = (e: ClipboardEvent) => {
        e.preventDefault()
        if (!e.clipboardData) return

        const clipboardDataFirstItem = e.clipboardData.items[0]

        if (clipboardDataFirstItem && clipboardDataFirstItem.kind === 'string' && clipboardDataFirstItem.type === 'text/plain') {
          clipboardDataFirstItem.getAsString(text => {
            const clipboardData = pasteCustomClipboardString(text)
            if (typeof clipboardData === 'object') return

            const excelData = pasteExcelClipboardString(text)
            if (excelData) {
              emit('insertExcelData', excelData)
              if (textareaRef.value) textareaRef.value.innerHTML = excelData[0][0]
              return
            }

            emit('updateValue', text)
            document.execCommand('insertText', false, text)
          })
        }
      }
    }

    // 失焦时更新焦点标记，清除粘贴事件监听
    const handleBlur = () => {
      isFocus.value = false
      if (textareaRef.value) textareaRef.value.onpaste = null
    }

    // 清除粘贴事件监听 - 组件卸载时清理
    onUnmounted(() => {
      if (textareaRef.value) textareaRef.value.onpaste = null
    })

    return {
      textareaRef,
      handleFocus,
      handleInput,
      handleBlur,
      text,
    }
  },
})
</script>

<style lang="scss" scoped>
.custom-textarea {
  border: 0;
  outline: 0;
}
</style>