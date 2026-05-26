<template>
  <!-- ProseMirror富文本编辑器容器 - 用于渲染和编辑富文本内容 -->
  <div
    class="prosemirror-editor"
    ref="editorViewRef" 
  ></div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入各种组合式API
import { computed, defineComponent, onMounted, onUnmounted, ref, watch } from 'vue'
// Lodash工具库导入 - 用于防抖处理
import { debounce } from 'lodash'
// Pinia状态管理导入 - 用于状态管理
import { storeToRefs } from 'pinia'
// 报告存储导入 - 用于管理当前选中的元素
import { useMainStore } from '@/store/report'
// ProseMirror编辑器视图导入 - ProseMirror的核心编辑器组件
import { EditorView } from 'prosemirror-view'
// ProseMirror命令导入 - 用于处理文本格式化命令
import { toggleMark, wrapIn } from 'prosemirror-commands'
// ProseMirror工具函数导入 - 用于初始化编辑器和创建文档
import { initProsemirrorEditor, createDocument } from '@/utils/prosemirror'
// ProseMirror工具函数导入 - 用于处理文本属性和节点操作
import { findNodesWithSameMark, getTextAttrs, autoSelectAll, addMark, markActive, getFontsize } from '@/utils/prosemirror/utils'
// 事件发射器导入 - 用于富文本命令通信
import emitter, { EmitterEvents, RichTextCommand } from '@/utils/report/emitter'
// 对齐命令导入 - 用于设置文本对齐
import { alignmentCommand } from '@/utils/prosemirror/commands/setTextAlign'
// 缩进命令导入 - 用于设置文本缩进
import { indentCommand } from '@/utils/prosemirror/commands/setTextIndent'
// 列表切换命令导入 - 用于切换有序和无序列表
import { toggleList } from '@/utils/prosemirror/commands/toggleList'

export default defineComponent({
  name: 'prosemirror-editor',
  // 组件自定义事件定义 - 定义编辑器触发的事件
  emits: ['update', 'focus', 'blur'],
  props: {
    // 元素ID属性 - 用于标识当前编辑器对应的元素
    elementId: {
      type: String,
      required: true,
    },
    // 默认文字颜色属性 - 编辑器中文字的默认颜色
    defaultColor: {
      type: String,
      required: true,
    },
    // 默认字体名称属性 - 编辑器中文字的默认字体
    defaultFontName: {
      type: String,
      required: true,
    },
    // 可编辑状态属性 - 控制编辑器是否处于可编辑状态
    editable: {
      type: Boolean,
      default: false,
    },
    // 文本内容属性 - 编辑器的文本内容
    value: {
      type: String,
      required: true,
    },
    // 自动聚焦属性 - 是否在组件挂载时自动聚焦编辑器
    autoFocus: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { emit }) {
    // 主存储 - 用于管理当前选中的元素和快捷键状态
    const mainStore = useMainStore()
    // 从存储中解构出当前处理的元素ID
    const { handleElementId } = storeToRefs(mainStore)

    // 编辑器视图引用 - 用于访问ProseMirror编辑器实例
    const editorViewRef = ref<HTMLElement>()
    // ProseMirror编辑器实例 - 存储编辑器的主要对象
    let editorView: EditorView

    // 处理输入事件的防抖函数 - 监听富文本内容变化并同步到父组件
    const handleInput = debounce(function(isHanldeHistory = false) {
     // console.log('props.value---',props.value)
      // 如果内容没有变化，则不处理
      if (props.value.replace(/ style=\"\"/g, '') === editorView.dom.innerHTML.replace(/ style=\"\"/g, '')) return
      // 发射更新事件，将编辑器内容同步到父组件
      emit('update', {
        value: editorView.dom.innerHTML,
        ignore: isHanldeHistory,
      })
    }, 300, { trailing: true })

    // 处理编辑器聚焦事件 - 当编辑器获得焦点时触发
    const handleFocus = () => {
      // 禁用全局快捷键事件
      mainStore.setDisableHotkeysState(true)
      // 发射聚焦事件
      emit('focus')
    }

    // 处理编辑器失焦事件 - 当编辑器失去焦点时触发
    const handleBlur = () => {
      // 恢复全局快捷键事件
      mainStore.setDisableHotkeysState(false)
      // 发射失焦事件
      emit('blur')
    }

    // 处理点击事件的防抖函数 - 获取当前文本属性并同步到工具栏
    const handleClick = debounce(function() {
      // 获取当前选中文本的属性
      const attrs = getTextAttrs(editorView, {
        color: props.defaultColor,
        fontname: props.defaultFontName,
      })
      // 将文本属性同步到主存储
      mainStore.setRichtextAttrs(attrs)
    }, 30, { trailing: true })

    // 处理键盘按下事件 - 同步输入内容和文本属性
    const handleKeydown = () => {
      handleInput()  // 处理输入事件
      handleClick()  // 处理点击事件
    }

    // 监听外部内容变化 - 将props.value同步到ProseMirror编辑器
    const textContent = computed(() => props.value)
    watch(textContent, () => {
      if (!editorView) return
      // 如果编辑器当前处于聚焦状态，则不处理
      if (editorView.hasFocus()) return

      const { doc, tr } = editorView.state
      // 用新内容替换整个文档
      editorView.dispatch(tr.replaceRangeWith(0, doc.content.size, createDocument(textContent.value)))
    })

    // 监听编辑模式变化 - 打开/关闭编辑器的编辑模式
    watch(() => props.editable, () => {
      editorView.setProps({ editable: () => props.editable })
    })

    // 组件挂载时 - 初始化ProseMirror编辑器
    onMounted(() => {
      // 初始化编辑器实例
      editorView = initProsemirrorEditor((editorViewRef.value as Element), textContent.value, {
        // DOM事件处理器配置
        handleDOMEvents: {
          focus: handleFocus,      // 聚焦事件
          blur: handleBlur,        // 失焦事件
          keydown: handleKeydown,  // 键盘按下事件
          click: handleClick,      // 点击事件
        },
        // 可编辑性配置
        editable: () => props.editable,
      })
      // 如果配置了自动聚焦，则聚焦编辑器
      if (props.autoFocus) editorView.focus()
    })
    // 组件卸载时 - 销毁编辑器实例
    onUnmounted(() => {
      editorView && editorView.destroy()
    })

    // 执行富文本命令 - 处理各种文本格式化命令
    // 部分命令在执行前先判断当前选区是否为空，如果选区为空先进行全选操作
    const execCommand = ({ target, action }: RichTextCommand) => {
      // 检查目标元素是否匹配当前编辑器的元素ID
      if (!target && handleElementId.value !== props.elementId) return
      if (target && target !== props.elementId) return

      // 将action转换为命令数组
      const actions = ('command' in action) ? [action] : action

      // 遍历执行每个命令
      for (const item of actions) {
        // 设置字体名称命令
        if (item.command === 'fontname' && item.value) {
          const mark = editorView.state.schema.marks.fontname.create({ fontname: item.value })
          autoSelectAll(editorView)
          addMark(editorView, mark)
        }
        // 设置字体大小命令
        else if (item.command === 'fontsize' && item.value) {
          const mark = editorView.state.schema.marks.fontsize.create({ fontsize: item.value })
          autoSelectAll(editorView)
          addMark(editorView, mark)
        }
        // 增加字体大小命令
        else if (item.command === 'fontsize-add') {
          const step = item.value ? +item.value : 2
          autoSelectAll(editorView)
          const fontsize = getFontsize(editorView) + step + 'px'
          const mark = editorView.state.schema.marks.fontsize.create({ fontsize })
          addMark(editorView, mark)
        }
        // 减小字体大小命令
        else if (item.command === 'fontsize-reduce') {
          const step = item.value ? +item.value : 2
          autoSelectAll(editorView)
          let fontsize = getFontsize(editorView) - step
          if (fontsize < 12) fontsize = 12
          const mark = editorView.state.schema.marks.fontsize.create({ fontsize: fontsize + 'px' })
          addMark(editorView, mark)
        }
        // 设置文字颜色命令
        else if (item.command === 'color' && item.value) {
          const mark = editorView.state.schema.marks.forecolor.create({ color: item.value })
          autoSelectAll(editorView)
          addMark(editorView, mark)
        }
        // 设置背景颜色命令
        else if (item.command === 'backcolor' && item.value) {
          const mark = editorView.state.schema.marks.backcolor.create({ backcolor: item.value })
          autoSelectAll(editorView)
          addMark(editorView, mark)
        }
        // 粗体命令
        else if (item.command === 'bold') {
          autoSelectAll(editorView)
          toggleMark(editorView.state.schema.marks.strong)(editorView.state, editorView.dispatch)
        }
        // 斜体命令
        else if (item.command === 'em') {
          autoSelectAll(editorView)
          toggleMark(editorView.state.schema.marks.em)(editorView.state, editorView.dispatch)
        }
        // 下划线命令
        else if (item.command === 'underline') {
          autoSelectAll(editorView)
          toggleMark(editorView.state.schema.marks.underline)(editorView.state, editorView.dispatch)
        }
        // 删除线命令
        else if (item.command === 'strikethrough') {
          autoSelectAll(editorView)
          toggleMark(editorView.state.schema.marks.strikethrough)(editorView.state, editorView.dispatch)
        }
        // 下标命令
        else if (item.command === 'subscript') {
          toggleMark(editorView.state.schema.marks.subscript)(editorView.state, editorView.dispatch)
        }
        // 上标命令
        else if (item.command === 'superscript') {
          toggleMark(editorView.state.schema.marks.superscript)(editorView.state, editorView.dispatch)
        }
        // 引用块命令
        else if (item.command === 'blockquote') {
          wrapIn(editorView.state.schema.nodes.blockquote)(editorView.state, editorView.dispatch)
        }
        // 代码命令
        else if (item.command === 'code') {
          toggleMark(editorView.state.schema.marks.code)(editorView.state, editorView.dispatch)
        }
        // 文本对齐命令
        else if (item.command === 'align' && item.value) {
          console.log('命令是啥---',item.value)
          alignmentCommand(editorView, item.value)
        }
        // 文本缩进命令
        else if (item.command === 'indent' && item.value) {
          indentCommand(editorView, +item.value)
        }
        // 项目符号列表命令
        else if (item.command === 'bulletList') {
          const { bullet_list: bulletList, list_item: listItem } = editorView.state.schema.nodes
          toggleList(bulletList, listItem)(editorView.state, editorView.dispatch)
        }
        // 有序列表命令
        else if (item.command === 'orderedList') {
          const { ordered_list: orderedList, list_item: listItem } = editorView.state.schema.nodes
          toggleList(orderedList, listItem)(editorView.state, editorView.dispatch)
        }
        // 清除格式命令
        else if (item.command === 'clear') {
          autoSelectAll(editorView)
          const { $from, $to } = editorView.state.selection
          editorView.dispatch(editorView.state.tr.removeMark($from.pos, $to.pos))
        }
        // 链接命令
        else if (item.command === 'link') {
          const markType = editorView.state.schema.marks.link
          const { from, to } = editorView.state.selection
          const result = findNodesWithSameMark(editorView.state.doc, from, to, markType)
          if (result) {
            if (item.value) {
              const mark = editorView.state.schema.marks.link.create({ href: item.value == 'slide'? 'javascript:;':item.value, title: item.value == 'slide'? '':item.value, target:item.value == 'slide'? '': '_blank' })
              addMark(editorView, mark, { from: result.from.pos, to: result.to.pos + 1 })
            }
            else editorView.dispatch(editorView.state.tr.removeMark(result.from.pos, result.to.pos + 1, markType))
          }
          else if (markActive(editorView.state, markType)) {
            if (item.value) {
              const mark = editorView.state.schema.marks.link.create({ href: item.value == 'slide'? 'javascript:;':item.value, title: item.value == 'slide'? '':item.value,target:item.value == 'slide'? '': '_blank' })
              addMark(editorView, mark)
            }
            else toggleMark(markType)(editorView.state, editorView.dispatch)
          }
          else if (item.value) {
            autoSelectAll(editorView)
            toggleMark(markType, { href: item.value == 'slide'? 'javascript:;':item.value, title: item.value == 'slide'? '':item.value, target:item.value == 'slide'? '': '_blank'})(editorView.state, editorView.dispatch)
          }
        }
        // 插入文本命令
        else if (item.command === 'insert' && item.value) {
          editorView.dispatch(editorView.state.tr.insertText(item.value))
        }
      }

      // 命令执行完成后聚焦编辑器
      editorView.focus()
      handleInput()  // 同步输入内容
      handleClick()  // 同步文本属性
    }

    // 监听富文本命令事件 - 注册命令执行处理器
    emitter.on(EmitterEvents.RICH_TEXT_COMMAND, execCommand)
    // 组件卸载时 - 移除事件监听器
    onUnmounted(() => {
      emitter.off(EmitterEvents.RICH_TEXT_COMMAND, execCommand)
    })

    return {
      editorViewRef,  
    }
  },
})
</script>

<style lang="scss" scoped>
// ProseMirror编辑器容器样式 - 设置编辑器的鼠标样式
.prosemirror-editor {
  cursor: text; 
}
</style>