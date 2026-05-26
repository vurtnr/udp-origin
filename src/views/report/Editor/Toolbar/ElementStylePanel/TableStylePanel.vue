<template>
  <div class="table-style-panel">
    <InputGroup compact class="row">
      <Select
        style="flex: 3;"
        :value="textAttrs.fontname"
        @change="value => updateTextAttrs({ fontname: value })"
      >
        <template #suffixIcon><IconFontSize /></template>
        <SelectOptGroup label="系统字体">
          <SelectOption v-for="font in availableFonts" :key="font.value" :value="font.value">
            <span :style="{ fontFamily: font.value }">{{font.label}}</span>
          </SelectOption>
        </SelectOptGroup>
<!--        <SelectOptGroup label="在线字体">
          <SelectOption v-for="font in webFonts" :key="font.value" :value="font.value">
            <span>{{font.label}}</span>
          </SelectOption>
        </SelectOptGroup>-->
      </Select>
      <Select
        style="flex: 2;"
        :value="textAttrs.fontsize"
        @change="value => updateTextAttrs({ fontsize: value })"
      >
        <template #suffixIcon><IconAddText /></template>
        <SelectOption v-for="fontsize in fontSizeOptions" :key="fontsize" :value="fontsize">
          {{fontsize}}
        </SelectOption>
      </Select>
    </InputGroup>

    <ButtonGroup class="row">
      <Popover trigger="click">
        <template #content>
          <ColorPicker
            :modelValue="textAttrs.color"
            @update:modelValue="value => updateTextAttrs({ color: value })"
          />
        </template>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-2')">
          <Button class="text-color-btn btn-con-lr">
            <span>{{setLangLabel('RP0001-YS-38')}}</span>
            <div>
              <img src="@/assets/report/iconA.svg" class="iconSvg" />
              <div class="text-color-block" :style="{ backgroundColor: textAttrs.color }"></div>
            </div>
          </Button>
        </Tooltip>
      </Popover>
      <Popover trigger="click">
        <template #content>
          <ColorPicker
            :modelValue="textAttrs.backcolor"
            @update:modelValue="value => updateTextAttrs({ backcolor: value })"
          />
        </template>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-39')">
          <Button class="text-color-btn  btn-con-lr">
            <span>{{setLangLabel('RP0001-YS-39')}}</span>
            <div>
              <IconFill />
              <div class="text-color-block" :style="{ backgroundColor: textAttrs.backcolor }"></div>
            </div>
          </Button>
        </Tooltip>
      </Popover>
    </ButtonGroup>

    <CheckboxButtonGroup class="row">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-6')">
        <CheckboxButton
          style="flex: 1;"
          :checked="textAttrs.bold"
          @click="updateTextAttrs({ bold: !textAttrs.bold })"
        ><IconTextBold /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-7')">
        <CheckboxButton
          style="flex: 1;"
          :checked="textAttrs.em"
          @click="updateTextAttrs({ em: !textAttrs.em })"
        ><IconTextItalic /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-8')">
        <CheckboxButton
          style="flex: 1;"
          :checked="textAttrs.underline"
          @click="updateTextAttrs({ underline: !textAttrs.underline })"
        ><IconTextUnderline /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-9')">
        <CheckboxButton
          style="flex: 1;"
          :checked="textAttrs.strikethrough"
          @click="updateTextAttrs({ strikethrough: !textAttrs.strikethrough })"
        ><IconStrikethrough /></CheckboxButton>
      </Tooltip>
    </CheckboxButtonGroup>

    <RadioGroup
      class="row"
      button-style="solid"
      :value="textAttrs.align"
      @change="e => updateTextAttrs({ align: e.target.value })"
    >
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="左对齐">
        <RadioButton value="left" style="flex: 1;"><IconAlignTextLeft /></RadioButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="居中">
        <RadioButton value="center" style="flex: 1;"><IconAlignTextCenter /></RadioButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="右对齐">
        <RadioButton value="right" style="flex: 1;"><IconAlignTextRight /></RadioButton>
      </Tooltip>
    </RadioGroup>

    <Divider />

    <ElementOutline :fixed="true" />

    <Divider />

    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-50')}}：</div>
      <div class="set-count" style="flex: 3;">
        <Button class="btn" :disabled="rowCount <= 1" @click="setTableRow(rowCount - 1)"><IconMinus /></Button>
        <div class="count-text">{{rowCount}}</div>
        <Button class="btn" :disabled="rowCount >= 30" @click="setTableRow(rowCount + 1)"><IconPlus /></Button>
      </div>
    </div>
    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-51')}}：</div>
      <div class="set-count" style="flex: 3;">
        <Button class="btn" :disabled="colCount <= 1" @click="setTableCol(colCount - 1)"><IconMinus /></Button>
        <div class="count-text">{{colCount}}</div>
        <Button class="btn" :disabled="colCount >= 30" @click="setTableCol(colCount + 1)"><IconPlus /></Button>
      </div>
    </div>

    <Divider />

    <div class="row theme-switch">
      <div style="flex: 1;">{{setLangLabel('RP0001-YS-52')}}：</div>
      <div class="switch-wrapper" style="flex: 1; text-align: left">
        <Switch
          :checked="hasTheme"
          @change="checked => toggleTheme(checked)"
        />
      </div>
    </div>

    <template v-if="hasTheme">
      <div class="row">
        <Checkbox
          @change="e => updateTheme({ rowHeader: e.target.checked })"
          :checked="theme.rowHeader"
          style="flex: 1;"
        >{{setLangLabel('RP0001-YS-53')}}</Checkbox>
        <Checkbox
          @change="e => updateTheme({ rowFooter: e.target.checked })"
          :checked="theme.rowFooter"
          style="flex: 1;"
        >{{setLangLabel('RP0001-YS-54')}}</Checkbox>
      </div>
      <div class="row">
        <Checkbox
          @change="e => updateTheme({ colHeader: e.target.checked })"
          :checked="theme.colHeader"
          style="flex: 1;"
        >{{setLangLabel('RP0001-YS-55')}}</Checkbox>
        <Checkbox
          @change="e => updateTheme({ colFooter: e.target.checked })"
          :checked="theme.colFooter"
          style="flex: 1;"
        >{{setLangLabel('RP0001-YS-56')}}</Checkbox>
      </div>
      <div class="row">
        <div style="flex: 1;">{{setLangLabel('RP0001-YS-57')}}：</div>
        <Popover trigger="click">
          <template #content>
            <ColorPicker
              :modelValue="theme.color"
              @update:modelValue="value => updateTheme({ color: value })"
            />
          </template>
          <ColorButton :color="theme.color" style="flex: 3;" />
        </Popover>
      </div>
    </template>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { nanoid } from 'nanoid'
import { useMainStore, useSlidesStore } from '@/store/report'
import {PPTElementOutline, PPTTableElement, TableCell, TableCellStyle, TableTheme} from '@/types/report/slides'
/*import { WEB_FONTS } from '@/configs/font'*/
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import ElementOutline from '../common/ElementOutline.vue'
import ColorButton from '../common/ColorButton.vue'

import {Button, Divider, Popover, RadioGroup, Select, Slider, Switch,InputNumber,Drawer,Dropdown,Menu} from "ant-design-vue";

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

/*const webFonts = WEB_FONTS*/

export default defineComponent({
  name: 'table-style-panel',
  components: {
    ElementOutline,
    ColorButton,
    'Select': Select,
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Slider': Slider,
    'Switch':Switch,
    'Popover':Popover,
    'Divider':Divider,
    'InputNumber':InputNumber,
    'Drawer':Drawer,
    'Dropdown':Dropdown,
    'Menu':Menu
  },
  setup() {
    const slidesStore = useSlidesStore()
    const { handleElement, handleElementId, selectedTableCells: selectedCells, availableFonts } = storeToRefs(useMainStore())
    const themeColor = computed(() => slidesStore.theme.themeColor)

    const fontSizeOptions = [
      '6px','8px','10px',
      '12px', '14px', '16px', '18px', '20px', '22px', '24px', '28px', '32px',
    ]

    const textAttrs = ref({
      bold: false,
      em: false,
      underline: false,
      strikethrough: false,
      color: '#000',
      backcolor: '#000',
      fontsize: '12px',
      fontname: '微软雅黑',
      align: 'left',
    })

    const theme = ref<TableTheme>()
    const hasTheme = ref(false)
    const rowCount = ref(0)
    const colCount = ref(0)
    const minRowCount = ref(0)
    const minColCount = ref(0)

    watch(handleElement, () => {
      if (!handleElement.value || handleElement.value.type !== 'table') return

      theme.value = handleElement.value.theme
      hasTheme.value = !!theme.value

      rowCount.value = handleElement.value.data.length
      colCount.value = handleElement.value.data[0].length

      minRowCount.value = handleElement.value.data.length
      minColCount.value = handleElement.value.data[0].length
    }, { deep: true, immediate: true })

    const { addHistorySnapshot } = useHistorySnapshot()

    // 更新当前选中单元格的文本样式状态
    const updateTextAttrState = () => {
      if (!handleElement.value || handleElement.value.type !== 'table') return

      let rowIndex = 0
      let colIndex = 0
      if (selectedCells.value.length) {
        const selectedCell = selectedCells.value[0]
        rowIndex = +selectedCell.split('_')[0]
        colIndex = +selectedCell.split('_')[1]
      }
      const style = handleElement.value.data[rowIndex][colIndex].style

      if (!style) {
        textAttrs.value = {
          bold: false,
          em: false,
          underline: false,
          strikethrough: false,
          color: '#000',
          backcolor: '#000',
          fontsize: '12px',
          fontname: '微软雅黑',
          align: 'left',
        }
      }
      else {
        textAttrs.value = {
          bold: !!style.bold,
          em: !!style.em,
          underline: !!style.underline,
          strikethrough: !!style.strikethrough,
          color: style.color || '#000',
          backcolor: style.backcolor || '#000',
          fontsize: style.fontsize || '12px',
          fontname: style.fontname || '微软雅黑',
          align: style.align || 'left',
        }
      }
    }

    onMounted(() => {
      if (selectedCells.value.length) updateTextAttrState()
    })

    watch(selectedCells, updateTextAttrState)

    const updateElement = (props: Partial<PPTTableElement>) => {
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()
    }

    // 设置单元格内容文本样式
    const updateTextAttrs = (textAttrProp: Partial<TableCellStyle>) => {
      const _handleElement = handleElement.value as PPTTableElement

      const data: TableCell[][] = JSON.parse(JSON.stringify(_handleElement.data))

      for (let i = 0; i < data.length; i++) {
        for (let j = 0; j < data[i].length; j++) {
          if (!selectedCells.value.length || selectedCells.value.includes(`${i}_${j}`)) {
            const style = data[i][j].style || {}
            data[i][j].style = { ...style, ...textAttrProp }
          }
        }
      }
      updateElement({ data })
      updateTextAttrState()
    }

    const outline = ref<PPTElementOutline>()

    //获取表格边框信息
    watch(handleElement, () => {
      if (!handleElement.value) return
      outline.value = 'outline' in handleElement.value ? handleElement.value.outline : undefined
    }, { deep: true, immediate: true })

    // 更新表格主题：主题色、标题行、汇总行、第一列、最后一列
    const updateTheme = (themeProp: Partial<TableTheme>) => {
      //选择主题清空个性化单元格颜色、边框颜色
      updateTextAttrs({ backcolor: '' })
      updateElement({outline: { ...outline.value,...themeProp }})

      if (!theme.value) return
      const _theme = { ...theme.value, ...themeProp }
      updateElement({ theme: _theme })
    }

    // 开启/关闭表格主题
    const toggleTheme = (checked: boolean) => {
      if (checked) {
        const props = {
          theme: {
            color: themeColor.value,
            rowHeader: true,
            rowFooter: false,
            colHeader: false,
            colFooter: false,
          }
        }
        updateElement(props)
      }
      else {
        slidesStore.removeElementProps({ id: handleElementId.value, propName: 'theme' })
        addHistorySnapshot()
      }
    }

    // 设置表格行数
    const setTableRow = (value: number) => {
      const _handleElement = handleElement.value as PPTTableElement
      const rowCount = _handleElement.data.length

      let tableCells: TableCell[][] = JSON.parse(JSON.stringify(_handleElement.data))

      let rowSizeList = _handleElement.rowHeights.map(item => item * _handleElement.height)

      if (value > rowCount) {
        const rowCells: TableCell[] = new Array(colCount.value).fill({ id: nanoid(10), colspan: 1, rowspan: 1, text: '' })
        const newTableCells: TableCell[][] = new Array(value - rowCount).fill(rowCells)

        tableCells.push(...newTableCells)

        const newRowSizeList: number[] = new Array(value - rowCount).fill(32)
        rowSizeList.push(...newRowSizeList)

      }
      else {
        tableCells = _handleElement.data.slice(0, value)
        rowSizeList = rowSizeList.slice(0, value)
      }

      const height = rowSizeList.reduce((a, b) => a + b)
      const rowHeights = rowSizeList.map(item => item / height)


      const props = {
        height,
        data: tableCells,
        rowHeights,
      }

      updateElement(props)

    }

    // 设置表格列数
    const setTableCol = (value: number) => {
      const _handleElement = handleElement.value as PPTTableElement
      const colCount = _handleElement.data[0].length

      let tableCells = _handleElement.data
      let colSizeList = _handleElement.colWidths.map(item => item * _handleElement.width)

      if (value > colCount) {
        tableCells = tableCells.map(item => {
          const cells: TableCell[] = new Array(value - colCount).fill({ id: nanoid(10), colspan: 1, rowspan: 1, text: '' })
          item.push(...cells)
          return item
        })

        const newColSizeList: number[] = new Array(value - colCount).fill(100)
        colSizeList.push(...newColSizeList)
      }
      else {
        tableCells = tableCells.map(item => item.slice(0, value))
        colSizeList = colSizeList.slice(0, value)
      }

      const width = colSizeList.reduce((a, b) => a + b)
      const colWidths = colSizeList.map(item => item / width)

      const props = {
        width,
        data: tableCells,
        colWidths,
      }
      updateElement(props)
    }

    //国际化语言
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    //国际化语言赋值
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    //监听缓存变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });


    return {
      handleElement,
      availableFonts,
      fontSizeOptions,
      textAttrs,
      updateTextAttrs,
      theme,
      rowCount,
      colCount,
      minRowCount,
      minColCount,
      hasTheme,
      toggleTheme,
      updateTheme,
      setTableRow,
      setTableCol,
      setLangLabel
    }
  },
})
</script>

<style lang="scss" scoped>
.row {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.theme-switch {
  margin-bottom: 18px;
}
.switch-wrapper {
  text-align: right;
}
.text-color-btn {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.text-color-block {
  width: 16px;
  height: 3px;
  margin-top: 1px;
}
.set-count {
  display: flex;
  justify-content: center;
  align-items: center;

  .btn {
    padding: 4px 8px;
  }

  .count-text {
    flex: 1;
    text-align: center;
    margin: 0 8px;
  }
}
.btn-con-lr{
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  justify-content: space-between;
}
.iconSvg{
  width: 16px;
  height: 16px;
}
</style>
