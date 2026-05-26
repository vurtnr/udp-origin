<template>
  <!-- 图表数据编辑器主容器 -->
  <div class="chart-data-editor">
    <!-- 编辑器内容区域 -->
    <div class="editor-content">
      <!-- 选区操作区域：包含临时选区框、边框线条和缩放点 -->
      <div class="range-box">
        <!-- 临时选区框：显示拖拽过程中的临时选区 -->
        <div
          class="temp-range"
          :style="{
            width: tempRangeSize.width + 'px',
            height: tempRangeSize.height + 'px',
          }"
        ></div>
        <!-- 选区边框线条：显示当前选区的四个边框 -->
        <div
          :class="['range-line', line.type]"
          v-for="line in rangeLines"
          :key="line.type"
          :style="line.style"
        ></div>
        <!-- 可缩放点：用于拖拽修改选区大小 -->
        <div
          class="resizable"
          :style="resizablePointStyle"
          @mousedown.stop="changeSelectRange($event)"
        ></div>
      </div>
      
      <!-- 数据输入表格：31行7列的网格输入区域 -->
      <table>
        <tbody>
          <!-- 行循环：生成31行数据 -->
          <tr v-for="rowIndex in 31" :key="rowIndex">
            <!-- 列循环：生成7列数据 -->
            <td
              v-for="colIndex in 7"
              :key="colIndex"
              :class="{ 'head': (colIndex === 1 && rowIndex <= selectedRange[1]) || (rowIndex === 1 && colIndex <= selectedRange[0]) }"
            >
              <!-- 数据输入框：支持焦点、粘贴等操作 -->
              <input
                :class="['item', { 'selected': rowIndex <= selectedRange[1] && colIndex <= selectedRange[0] }]"
                :id="`cell-${rowIndex - 1}-${colIndex - 1}`"
                autocomplete="off"
                @focus="focusCell = [rowIndex - 1, colIndex - 1]"
                @paste="$event => handlePaste($event, rowIndex - 1, colIndex - 1)"
              >
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 操作按钮区域 -->
    <div class="btns">
      <!-- 左侧按钮组 -->
      <div class="left">
        <!-- 清空按钮：清除所有表格数据 -->
        <Button class="btn" @click="clear()">清空</Button>
      </div>
      <!-- 右侧按钮组 -->
      <div class="right">
        <!-- 取消按钮：关闭编辑器不保存 -->
        <Button class="btn" @click="closeEditor()">取消</Button>
        <!-- 确认按钮：保存数据并关闭编辑器 -->
        <Button type="primary" class="btn" @click="getTableData()" style="margin-left: 10px;">确认</Button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, onUnmounted, PropType, ref } from 'vue'
// 图表数据类型定义
import { ChartData } from '@/types/report/slides'
// 快捷键配置
import { KEYS } from '@/configs/hotkey'
// 剪贴板处理工具函数
import { pasteCustomClipboardString, pasteExcelClipboardString } from '@/utils/report/clipboard'

// 单元格尺寸常量
const CELL_WIDTH = 100  // 单元格宽度：100px
const CELL_HEIGHT = 30  // 单元格高度：30px

// 图表数据编辑器组件
export default defineComponent({
  name: 'chart-data-editor',
  // 事件发射器定义
  emits: ['save', 'close'],
  // 组件属性定义
  props: {
    data: {
      type: Object as PropType<ChartData>,
      required: true,
    }
  },
  setup(props, { emit }) {
    // 响应式数据：当前选区大小 [列数, 行数]
    const selectedRange = ref([0, 0])
    // 响应式数据：临时选区尺寸（拖拽时使用）
    const tempRangeSize = ref({ width: 0, height: 0 })
    // 响应式数据：当前焦点单元格坐标
    const focusCell = ref<[number, number] | null>(null)

    // 计算属性：当前选区的边框线条位置
    const rangeLines = computed(() => {
      const width = selectedRange.value[0] * CELL_WIDTH
      const height = selectedRange.value[1] * CELL_HEIGHT
      return [
        { type: 't', style: {width: width + 'px'} }, // 顶部线条
        { type: 'b', style: {top: height + 'px', width: width + 'px'} }, // 底部线条
        { type: 'l', style: {height: height + 'px'} }, // 左侧线条
        { type: 'r', style: {left: width + 'px', height: height + 'px'} }, // 右侧线条
      ]
    })

    // 计算属性：当前选区的缩放点位置
    const resizablePointStyle = computed(() => {
      const width = selectedRange.value[0] * CELL_WIDTH
      const height = selectedRange.value[1] * CELL_HEIGHT
      return { left: width + 'px', top: height + 'px' }
    })

    /**
     * 初始化图表数据：将数据格式化并填充到DOM
     * 将ChartData格式转换为表格格式并填入输入框
     */
    const initData = () => {
      const _data: string[][] = []

      const { labels, legends, series } = props.data
      const rowCount = labels.length
      const colCount = series.length

      // 第一行：空值 + 图例名称
      _data.push(['', ...legends])
      
      // 数据行：标签 + 对应数值
      for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
        const row = [labels[rowIndex]]
        for (let colIndex = 0; colIndex < colCount; colIndex++) {
          row.push(series[colIndex][rowIndex] + '')
        }
        _data.push(row)
      }

      // 将数据填入对应的输入框
      for (let rowIndex = 0; rowIndex < rowCount + 1; rowIndex++) {
        for (let colIndex = 0; colIndex < colCount + 1; colIndex++) {
          const inputRef = document.querySelector(`#cell-${rowIndex}-${colIndex}`) as HTMLInputElement
          if (!inputRef) continue
          inputRef.value = _data[rowIndex][colIndex] + ''
        }
      }

      // 设置选区大小
      selectedRange.value = [colCount + 1, rowCount + 1]
    }

    // 组件挂载时初始化数据
    onMounted(initData)

    /**
     * 快捷键监听：回车移动焦点到下一行
     * 便于用户快速输入数据
     */
    const moveNextRow = () => {
      if (!focusCell.value) return

      const [rowIndex, colIndex] = focusCell.value
      const inputRef = document.querySelector(`#cell-${rowIndex + 1}-${colIndex}`) as HTMLInputElement
      inputRef && inputRef.focus()
    }

    /**
     * 键盘事件监听器
     * @param {KeyboardEvent} e - 键盘事件对象
     */
    const keyboardListener = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase()
      if (key === KEYS.ENTER) moveNextRow()
    }

    // 组件挂载时添加键盘监听
    onMounted(() => {
      document.addEventListener('keydown', keyboardListener)
    })
    // 组件卸载时移除键盘监听
    onUnmounted(() => {
      document.removeEventListener('keydown', keyboardListener)
    })

    /**
     * 获取当前图表DOM中的数据，整理格式化后传递出去
     * 将表格数据转换回ChartData格式
     */
    const getTableData = () => {
      const [col, row] = selectedRange.value

      const labels: string[] = []
      const legends: string[] = []
      const series: number[][] = []

      // 第一行为系列名，第一列为项目名，实际数据从第二行第二列开始
      // 提取标签数据（第0列，第1到row-1行）
      for (let rowIndex = 1; rowIndex < row; rowIndex++) {
        let labelsItem = `类别${rowIndex}`
        const labelInputRef = document.querySelector(`#cell-${rowIndex}-0`) as HTMLInputElement
        if (labelInputRef && labelInputRef.value) labelsItem = labelInputRef.value
        labels.push(labelsItem)
      }
      
      // 提取图例数据（第0行，第1到col-1列）
      for (let colIndex = 1; colIndex < col; colIndex++) {
        let legendsItem = `系列${colIndex}`
        const labelInputRef = document.querySelector(`#cell-0-${colIndex}`) as HTMLInputElement
        if (labelInputRef && labelInputRef.value) legendsItem = labelInputRef.value
        legends.push(legendsItem)
      }

      // 提取数值数据（第1到col-1列，第1到row-1行）
      for (let colIndex = 1; colIndex < col; colIndex++) {
        const seriesItem = []
        for (let rowIndex = 1; rowIndex < row; rowIndex++) {
          const valueInputRef = document.querySelector(`#cell-${rowIndex}-${colIndex}`) as HTMLInputElement
          let value = 0
          if (valueInputRef && valueInputRef.value && !!(+valueInputRef.value)) {
            value = +valueInputRef.value
          }
          seriesItem.push(value)
        }
        series.push(seriesItem)
      }

      // 发射保存事件
      emit('save', { labels, legends, series })
    }

    /**
     * 清空表格数据
     * 清除所有输入框的内容
     */
    const clear = () => {
      for (let rowIndex = 1; rowIndex < 31; rowIndex++) {
        for (let colIndex = 1; colIndex < 7; colIndex++) {
          const inputRef = document.querySelector(`#cell-${rowIndex}-${colIndex}`) as HTMLInputElement
          if (!inputRef) continue
          inputRef.value = ''
        }
      }
    }

    /**
     * 自定义粘贴事件（尝试读取剪贴板中的表格数据）
     * 支持从Excel等电子表格软件粘贴数据
     * @param {ClipboardEvent} e - 粘贴事件对象
     * @param {number} rowIndex - 粘贴起始行索引
     * @param {number} colIndex - 粘贴起始列索引
     */
    const handlePaste = (e: ClipboardEvent, rowIndex: number, colIndex: number) => {
      e.preventDefault()

      if (!e.clipboardData) return

      const clipboardDataFirstItem = e.clipboardData.items[0]

      // 处理文本类型的剪贴板数据
      if (clipboardDataFirstItem && clipboardDataFirstItem.kind === 'string' && clipboardDataFirstItem.type === 'text/plain') {
        clipboardDataFirstItem.getAsString(text => {
          const clipboardData = pasteCustomClipboardString(text)
          if (typeof clipboardData === 'object') return

          const excelData = pasteExcelClipboardString(text)
          if (excelData) {
            const maxRow = rowIndex + excelData.length
            const maxCol = colIndex + excelData[0].length
            // 将Excel数据填入对应的输入框
            for (let i = rowIndex; i < maxRow; i++) {
              for (let j = colIndex; j < maxCol; j++) {
                const inputRef = document.querySelector(`#cell-${i}-${j}`) as HTMLInputElement
                if (!inputRef) continue
                inputRef.value = excelData[i - rowIndex][j - colIndex]
              }
            }
          }
        })
      }
    }

    /**
     * 关闭图表数据编辑器
     * 发射关闭事件，不保存任何更改
     */
    const closeEditor = () => emit('close')

    /**
     * 鼠标拖拽修改选中的数据范围
     * 支持拖拽右下角缩放点来调整选区大小
     * @param {MouseEvent} e - 鼠标事件对象
     */
    const changeSelectRange = (e: MouseEvent) => {
      let isMouseDown = true

      const startPageX = e.pageX
      const startPageY = e.pageY

      const originWidth = selectedRange.value[0] * CELL_WIDTH
      const originHeight = selectedRange.value[1] * CELL_HEIGHT

      // 鼠标移动事件监听
      document.onmousemove = e => {
        if (!isMouseDown) return

        const currentPageX = e.pageX
        const currentPageY = e.pageY

        const x = currentPageX - startPageX
        const y = currentPageY - startPageY

        const width = originWidth + x
        const height = originHeight + y

        // 更新临时选区尺寸
        tempRangeSize.value = { width, height }
      }

      // 鼠标释放事件监听
      document.onmouseup = e => {
        isMouseDown = false
        document.onmousemove = null
        document.onmouseup = null

        const endPageX = e.pageX
        const endPageY = e.pageY

        // 如果没有移动，则不处理
        if (startPageX === endPageX && startPageY === endPageY) return

        // 拖拽结束时，范围超过格子一半自动扩大到下一格
        // 如拖动到一格半多的位置，会自动扩展到两格，横竖都同理
        let width = tempRangeSize.value.width
        let height = tempRangeSize.value.height
        if (width % CELL_WIDTH > CELL_WIDTH * 0.5) width = width + (CELL_WIDTH - width % CELL_WIDTH)
        if (height % CELL_HEIGHT > CELL_HEIGHT * 0.5) height = height + (CELL_HEIGHT - height % CELL_HEIGHT)

        let row = Math.round(height / CELL_HEIGHT)
        let col = Math.round(width / CELL_WIDTH)

        // 设置最小选区大小：最少3行2列
        if (row < 3) row = 3
        if (col < 2) col = 2

        // 更新最终选区大小
        selectedRange.value = [col, row]
        tempRangeSize.value = { width: 0, height: 0 }
      }
    }

    return {
      tempRangeSize,           // 临时选区尺寸
      rangeLines,              // 选区边框线条
      resizablePointStyle,     // 缩放点样式
      selectedRange,           // 当前选区大小
      focusCell,               // 焦点单元格
      changeSelectRange,       // 修改选区大小函数
      getTableData,            // 获取表格数据函数
      closeEditor,             // 关闭编辑器函数
      clear,                   // 清空数据函数
      handlePaste,             // 处理粘贴事件函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 图表数据编辑器主容器样式 */
.chart-data-editor {
  width: 600px; /* 固定宽度 */
  position: relative; /* 相对定位 */
}

/* 编辑器内容区域样式 */
.editor-content {
  width: 100%; /* 全宽显示 */
  height: 360px; /* 固定高度 */
  position: relative; /* 相对定位 */
  border-right: 1px solid #ccc; /* 右边框 */
  border-bottom: 1px solid #ccc; /* 下边框 */

  @include overflow-overlay(); /* 滚动条样式混入 */
}

/* 选区操作区域样式 */
.range-box {
  position: absolute; /* 绝对定位 */
  top: 0; /* 顶部对齐 */
  left: 0; /* 左侧对齐 */
  z-index: 100; /* 层级：最高 */
  user-select: none; /* 禁止用户选择 */
}

/* 临时选区框样式 */
.temp-range {
  width: 0; /* 初始宽度 */
  height: 0; /* 初始高度 */
  position: absolute; /* 绝对定位 */
  top: 0; /* 顶部对齐 */
  left: 0; /* 左侧对齐 */
  background-color: rgba($color: #888, $alpha: .3); /* 半透明灰色背景 */
}

/* 选区边框线条样式 */
.range-line {
  width: 0; /* 初始宽度 */
  height: 0; /* 初始高度 */
  position: absolute; /* 绝对定位 */
  left: 0; /* 左侧对齐 */
  top: 0; /* 顶部对齐 */
  border: 0 solid $themeColor; /* 主题色边框 */

  /* 顶部线条 */
  &.t {
    border-top-width: 1px; /* 上边框宽度 */
  }
  /* 底部线条 */
  &.b {
    border-bottom-width: 1px; /* 下边框宽度 */
  }
  /* 左侧线条 */
  &.l {
    border-left-width: 1px; /* 左边框宽度 */
  }
  /* 右侧线条 */
  &.r {
    border-right-width: 1px; /* 右边框宽度 */
  }
}

/* 可缩放点样式 */
.resizable {
  position: absolute; /* 绝对定位 */
  width: 12px; /* 缩放点宽度 */
  height: 12px; /* 缩放点高度 */
  left: 0; /* 左侧对齐 */
  top: 0; /* 顶部对齐 */
  margin: -9px 0 0 -9px; /* 负边距：使缩放点居中 */
  cursor: nwse-resize; /* 鼠标样式：西北东南调整大小 */

  /* 缩放点右侧线条 */
  &::after {
    content: ''; /* 伪元素内容 */
    position: absolute; /* 绝对定位 */
    width: 4px; /* 线条宽度 */
    height: 12px; /* 线条高度 */
    right: 0; /* 右侧对齐 */
    top: 0; /* 顶部对齐 */
    background-color: $themeColor; /* 主题色背景 */
  }
  /* 缩放点底部线条 */
  &::before {
    content: ''; /* 伪元素内容 */
    position: absolute; /* 绝对定位 */
    width: 12px; /* 线条宽度 */
    height: 4px; /* 线条高度 */
    right: 0; /* 右侧对齐 */
    bottom: 0; /* 底部对齐 */
    background-color: $themeColor; /* 主题色背景 */
  }
}

/* 数据输入表格样式 */
table {
  width: 100%; /* 全宽显示 */
  height: 100%; /* 全高显示 */
  user-select: none; /* 禁止用户选择 */
  table-layout: fixed; /* 固定表格布局 */

  /* 表格单元格样式 */
  td {
    text-align: center; /* 文本居中对齐 */
    border: 1px solid #ccc; /* 单元格边框 */
    vertical-align: middle; /* 垂直居中对齐 */
    width: 100px; /* 单元格宽度 */
    height: 30px; /* 单元格高度 */

    /* 表头样式（选区内的第一行和第一列） */
    &.head {
      background-color: rgba($color: $themeColor, $alpha: .1); /* 主题色半透明背景 */
    }
  }
  
  /* 表格输入框样式 */
  .item {
    width: 100%; /* 全宽显示 */
    height: 100%; /* 全高显示 */
    border: 0; /* 无边框 */
    outline: 0; /* 无轮廓 */
    font-size: 13px; /* 字体大小 */
    text-align: center; /* 文本居中对齐 */
    background-color: transparent; /* 透明背景 */

    /* 选中状态样式 */
    &.selected {
      background-color: rgba($color: $themeColor, $alpha: .02); /* 主题色超淡背景 */
    }
  }
}

/* 操作按钮区域样式 */
.btns {
  margin-top: 10px; /* 顶部间距 */
  display: flex; /* 弹性布局 */
  justify-content: space-between; /* 两端对齐 */
}
</style>