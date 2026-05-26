<template>
  <!-- 静态表格组件 - 用于展示表格数据，不支持编辑功能 -->
  <div
    class="static-table"
    :style="{ width: totalWidth + 'px' }"
  >
    <!-- 表格主体 - 根据主题配置显示不同样式 -->
    <table
      :class="{
        'theme': theme,
        'row-header': theme?.rowHeader,
        'row-footer': theme?.rowFooter,
        'col-header': theme?.colHeader,
        'col-footer': theme?.colFooter,
      }"
      :style="`--themeColor: ${theme?.color}; --subThemeColor1: ${subThemeColor[0]}; --subThemeColor2: ${subThemeColor[1]}`"
    >
      <!-- 列宽定义 -->
      <colgroup>
        <col span="1" v-for="(width, index) in colSizeList" :key="index" :width="width">
      </colgroup>
      <!-- 表格主体 -->
      <tbody>
        <!-- 行循环渲染 -->
        <tr v-for="(rowCells, rowIndex) in tableCells" :key="rowIndex" :style="{ height: rowSizeList[rowIndex] + 'px' }">
          <!-- 单元格循环渲染 -->
          <td
            class="cell"
            :style="{
              borderStyle: outline.style,
              borderColor: outline.color,
              borderWidth: outline.width + 'px',
              ...getTextStyle(cell.style),
            }"
            v-for="(cell, colIndex) in rowCells"
            :key="cell.id"
            :rowspan="cell.rowspan"
            :colspan="cell.colspan"
            v-show="!hideCells.includes(`${rowIndex}_${colIndex}`)"
          >
            <!-- 单元格文本内容 - 显示格式化后的HTML文本 -->
            <div class="cell-text" :style="{ minHeight: (cellMinHeight - 4) + 'px' }" v-html="formatText(cell.text)" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue'
import { PPTElementOutline, TableCell, TableTheme } from '@/types/report/slides'
import { getTextStyle, formatText } from './utils'
import useHideCells from './useHideCells'
import useSubThemeColor from './useSubThemeColor'

export default defineComponent({
  name: 'static-table',
  emits: ['change'],
  props: {
    // 表格数据 - 二维数组，每个单元格包含文本、样式等信息
    data: {
      type: Array as PropType<TableCell[][]>,
      required: true,
    },
    // 表格宽度
    width: {
      type: Number,
      required: true,
    },
    // 列宽比例数组
    colWidths: {
      type: Array as PropType<number[]>,
      required: true,
    },
    // 单元格最小高度数组
    cellMinHeight: {
      type: Array as PropType<number[]>,
      required: true,
    },
    // 边框样式配置
    outline: {
      type: Object as PropType<PPTElementOutline>,
      required: true,
    },
    // 表格主题配置
    theme: {
      type: Object as PropType<TableTheme>,
    },
    // 是否可编辑
    editable: {
      type: Boolean,
      default: true,
    },
    // 行高比例数组
    rowHeights: {
      type: Array as PropType<number[]>,
      required: true,
    },
    // 表格高度
    height: {
      type: Number,
      required: true,
    },
  },
  setup(props, { emit }) {
    // 列宽列表和总宽度计算
    const colSizeList = ref<number[]>([])
    const totalWidth = computed(() => colSizeList.value.reduce((a, b) => a + b))

    // 表格数据计算属性，支持双向绑定
    const tableCells = computed<TableCell[][]>({
      get() {
        return props.data
      },
      set(newData) {
        emit('change', newData)
      },
    })

    // 监听列宽和宽度变化，计算实际列宽
    watch([
      () => props.colWidths,
      () => props.width,
    ], () => {
      colSizeList.value = props.colWidths.map(item => item * props.width)
    }, { immediate: true })

    // 无效的单元格位置（被合并的单元格位置）集合
    const cells = computed(() => props.data)
    const { hideCells } = useHideCells(cells)

    // 主题辅助色计算
    const theme = computed(() => props.theme)
    const { subThemeColor } = useSubThemeColor(theme)

    // 计算表格每一行的的高度和总高度
    const  rowSizeList = ref<number[]>([])
    const totalHeight = computed(() => rowSizeList.value.reduce((a, b) => a + b))
    watch([
      () => props.rowHeights,
      () => props.height,
    ], () => {
      rowSizeList.value = props.rowHeights.map(item => item * props.height)
      //emit('changeRowSizeList', rowSizeList.value)

    }, { immediate: true })

    return {
      colSizeList,
      totalWidth,
      hideCells,
      getTextStyle,
      formatText,
      subThemeColor,
      rowSizeList,
      tableCells
    }
  },
})
</script>

<style lang="scss" scoped>
.static-table {
  position: relative;
  user-select: none;
  height: 100%;
}
table {
  width: 100%;
  height: 100%;
  position: relative;
  table-layout: fixed;
  border-collapse: collapse;
  border-spacing: 0;
  border: 0;
  word-wrap: break-word;
  user-select: none;

  --themeColor: $themeColor;
  --subThemeColor1: $themeColor;
  --subThemeColor2: $themeColor;

  // 主题样式配置
  &.theme {
    background-color: #fff;

    // 奇数行和偶数行使用不同背景色
    tr:nth-child(2n) .cell {
      background-color: var(--subThemeColor1);
    }
    tr:nth-child(2n + 1) .cell {
      background-color: var(--subThemeColor2);
    }

    // 表头样式配置
    &.row-header {
      tr:first-child .cell {
        background-color: var(--themeColor);
      }
    }
    &.row-footer {
      tr:last-child .cell {
        background-color: var(--themeColor);
      }
    }
    &.col-header {
      tr .cell:first-child {
        background-color: var(--themeColor);
      }
    }
    &.col-footer {
      tr .cell:last-child {
        background-color: var(--themeColor);
      }
    }
  }

  // 表格行默认高度
  tr {
    height: 36px;
  }

  // 单元格样式
  .cell {
    position: relative;
    white-space: normal;
    word-wrap: break-word;
    vertical-align: middle;
  }

  // 单元格文本样式
  .cell-text {
    min-height: 32px;
    padding: 5px;
    line-height: 1.5;
  }
}
</style>