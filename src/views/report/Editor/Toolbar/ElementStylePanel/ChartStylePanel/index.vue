<template>
  <!-- 图表样式面板主容器 -->
  <div class="chart-style-panel">
    <!-- 编辑图表数据按钮：打开数据编辑器 -->
    <Button class="full-width-btn" @click="chartDataEditorVisible = true">
      <!-- 编辑图标 -->
      <IconEdit class="btn-icon" /> 编辑图表数据
    </Button>

    <!-- 分割线：视觉分隔 -->
    <Divider />

    <!-- 折线图特定选项：当图表类型为折线图时显示 -->
    <template v-if="handleElement.chartType === 'line'">
      <!-- 第一行：面积图和散点图切换 -->
      <div class="row">
        <!-- 面积图样式复选框 -->
        <Checkbox
          @change="e => updateOptions({ showArea: e.target.checked })"
          :checked="showArea"
          style="flex: 1;"
        >面积图样式</Checkbox>
        <!-- 散点图样式复选框 -->
        <Checkbox
          @change="e => updateOptions({ showLine: !e.target.checked })"
          :checked="!showLine"
          style="flex: 1;"
        >散点图样式</Checkbox>
      </div>
      <!-- 第二行：平滑曲线选项 -->
      <div class="row">
        <!-- 使用平滑曲线复选框 -->
        <Checkbox
          @change="e => updateOptions({ lineSmooth: e.target.checked })"
          :checked="lineSmooth"
        >使用平滑曲线</Checkbox>
      </div>
    </template>
    
    <!-- 柱状图特定选项：当图表类型为柱状图时显示 -->
    <div class="row" v-if="handleElement.chartType === 'bar'">
      <!-- 堆叠样式复选框 -->
      <Checkbox
        @change="e => updateOptions({ stack: e.target.checked })"
        :checked="stack"
      >堆叠样式</Checkbox>
    </div>
    
    <!-- 饼图特定选项：当图表类型为饼图时显示 -->
    <div class="row" v-if="handleElement.chartType === 'pie'">
      <!-- 环形图样式复选框 -->
      <Checkbox
        @change="e => updateOptions({ donut: e.target.checked })"
        :checked="donut"
      >环形图样式</Checkbox>
    </div>

    <!-- 分割线：视觉分隔 -->
    <Divider />

    <!-- 图例设置行 -->
    <div class="row">
      <!-- 标签：图例 -->
      <div style="flex: 2;">图例：</div>
      <!-- 图例位置选择器 -->
      <Select style="flex: 3;" :value="legend" @change="value => updateLegend(value)">
        <!-- 不显示图例选项 -->
        <SelectOption value="">不显示</SelectOption>
        <!-- 图例显示在上方选项 -->
        <SelectOption value="top">显示在上方</SelectOption>
        <!-- 图例显示在下方选项 -->
        <SelectOption value="bottom">显示在下方</SelectOption>
      </Select>
    </div>

    <!-- 分割线：视觉分隔 -->
    <Divider />

    <!-- 背景填充颜色设置行 -->
    <div class="row">
      <!-- 标签：背景填充 -->
      <div style="flex: 2;">背景填充：</div>
      <!-- 颜色选择弹出层 -->
      <Popover trigger="click">
        <template #content>
          <!-- 颜色选择器组件 -->
          <ColorPicker
            :modelValue="fill"
            @update:modelValue="value => updateFill(value)"
          />
        </template>
        <!-- 颜色按钮组件 -->
        <ColorButton :color="fill" style="flex: 3;" />
      </Popover>
    </div>
    
    <!-- 网格颜色设置行 -->
    <div class="row">
      <!-- 标签：网格颜色 -->
      <div style="flex: 2;">网格颜色：</div>
      <!-- 颜色选择弹出层 -->
      <Popover trigger="click">
        <template #content>
          <!-- 颜色选择器组件 -->
          <ColorPicker
            :modelValue="gridColor"
            @update:modelValue="value => updateGridColor(value)"
          />
        </template>
        <!-- 颜色按钮组件 -->
        <ColorButton :color="gridColor" style="flex: 3;" />
      </Popover>
    </div>

    <!-- 分割线：视觉分隔 -->
    <Divider />

    <!-- 主题配色设置循环行 -->
    <div class="row" v-for="(color, index) in themeColor" :key="index">
      <!-- 标签：仅第一行显示主题配色标签 -->
      <div style="flex: 2;">{{index === 0 ? '主题配色：' : ''}}</div>
      <!-- 颜色选择弹出层 -->
      <Popover trigger="click">
        <template #content>
          <!-- 颜色选择器组件 -->
          <ColorPicker
            :modelValue="color"
            @update:modelValue="value => updateTheme(value, index)"
          />
        </template>
        <!-- 颜色按钮包装器 -->
        <div class="color-btn-wrap" style="flex: 3;">
          <!-- 颜色按钮组件 -->
          <ColorButton :color="color" style="width: 100%;" />
          <!-- 删除主题色工具提示（除第一个颜色外） -->
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="删除">
            <div class="delete-color-btn" @click.stop="deleteThemeColor(index)" v-if="index !== 0"><IconCloseSmall /></div>
          </Tooltip>
        </div>
      </Popover>
    </div>
    
    <!-- 主题操作按钮组 -->
    <ButtonGroup class="row">
      <!-- 预置主题弹出层 -->
      <Popover trigger="click" v-model:visible="presetThemesVisible">
        <template #content>
          <!-- 预置主题面板 -->
          <div class="preset-themes">
            <!-- 预置主题项循环 -->
            <div class="preset-theme" v-for="(item, index) in presetChartThemes" :key="index">
              <!-- 预置主题颜色块循环 -->
              <div
                class="preset-theme-color"
                :class="{ 'select': presetThemeColorHoverIndex[0] === index && itemIndex <= presetThemeColorHoverIndex[1] }"
                v-for="(color, itemIndex) in item"
                :key="color"
                :style="{ backgroundColor: color }"
                @click="applyPresetTheme(item, itemIndex)"
                @mouseenter="presetThemeColorHoverIndex = [index, itemIndex]"
                @mouseleave="presetThemeColorHoverIndex = [-1, -1]"
              ></div>
            </div>
          </div>
        </template>
        <!-- 推荐主题按钮 -->
        <Button class="no-padding" style="flex: 2;">推荐主题</Button>
      </Popover>
<!--      添加主题色按钮（被注释掉）-->
<!--      <Button-->
<!--        class="no-padding"-->
<!--        :disabled="themeColor.length >= 10"-->
<!--        style="flex: 3;"-->
<!--        @click="addThemeColor()"-->
<!--      >-->
<!--        <IconPlus class="btn-icon" /> 添加主题色-->
<!--      </Button>-->
    </ButtonGroup>

    <!-- 分割线：视觉分隔 -->
    <Divider />

    <!-- 边框设置组件 -->
    <ElementOutline />

    <!-- 图表数据编辑器模态框 -->
    <Modal
      v-model:visible="chartDataEditorVisible"
      :footer="null"
      centered
      :closable="false"
      :width="648"
      destroyOnClose
    >
      <!-- 图表数据编辑器组件 -->
      <ChartDataEditor
        :data="handleElement.data"
        @close="chartDataEditorVisible = false"
        @save="value => updateData(value)"
      />
    </Modal>
  </div>
</template>

<script lang="ts">
import { defineComponent, onUnmounted, ref, watch } from 'vue'
// Pinia状态管理
import { storeToRefs } from 'pinia'
// 报告编辑器状态管理
import { useMainStore, useSlidesStore } from '@/store/report'
// 图表数据类型定义
import { ChartData, ChartOptions, PPTChartElement } from '@/types/report/slides'
// 事件发射器
import emitter, { EmitterEvents } from '@/utils/report/emitter'
// 历史快照Hook
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

// 样式设置子组件
import ElementOutline from '../../common/ElementOutline.vue'      // 边框设置
import ColorButton from '../../common/ColorButton.vue'            // 颜色按钮
import ChartDataEditor from './ChartDataEditor.vue'               // 图表数据编辑器

// Ant Design Vue UI组件
import {Input,Button, Divider, Popover, RadioGroup, Select, Slider, Switch,InputNumber,Drawer,Dropdown,Menu} from "ant-design-vue";

// 预置图表主题配色配置
const presetChartThemes = [
  ['#d87c7c', '#919e8b', '#d7ab82', '#6e7074', '#61a0a8', '#efa18d'],
  ['#dd6b66', '#759aa0', '#e69d87', '#8dc1a9', '#ea7e53', '#eedd78'],
  ['#516b91', '#59c4e6', '#edafda', '#93b7e3', '#a5e7f0', '#cbb0e3'],
  ['#893448', '#d95850', '#eb8146', '#ffb248', '#f2d643', '#ebdba4'],
  ['#4ea397', '#22c3aa', '#7bd9a5', '#d0648a', '#f58db2', '#f2b3c9'],
  ['#3fb1e3', '#6be6c1', '#626c91', '#a0a7e6', '#c4ebad', '#96dee8'],
  ['#fc97af', '#87f7cf', '#f7f494', '#72ccff', '#f7c5a0', '#d4a4eb'],
  ['#c1232b', '#27727b', '#fcce10', '#e87c25', '#b5c334', '#fe8463'],
  ['#2ec7c9', '#b6a2de', '#5ab1ef', '#ffb980', '#d87a80', '#8d98b3'],
  ['#e01f54', '#001852', '#f5e8c8', '#b8d2c7', '#c6b38e', '#a4d8c2'],
  ['#c12e34', '#e6b600', '#0098d9', '#2b821d', '#005eaa', '#339ca8'],
  ['#8a7ca8', '#e098c7', '#8fd3e8', '#71669e', '#cc70af', '#7cb4cc'],
]

// 图表样式面板组件
export default defineComponent({
  name: 'chart-style-panel',
  // 组件注册
  components: {
    ElementOutline,        // 边框设置组件
    ChartDataEditor,       // 图表数据编辑器组件
    ColorButton,           // 颜色按钮组件
    'Select': Select,      // 选择器组件
    'Button': Button,      // 按钮组件
    'RadioGroup': RadioGroup, // 单选组组件
    'Slider': Slider,      // 滑块组件
    'Switch':Switch,       // 开关组件
    'Popover':Popover,     // 弹出层组件
    'Divider':Divider,     // 分割线组件
    'InputNumber':InputNumber, // 数字输入框组件
    'Drawer':Drawer,       // 抽屉组件
    'Dropdown':Dropdown,   // 下拉菜单组件
    'Menu':Menu,           // 菜单组件
    'Input':Input          // 输入框组件
  },
  setup() {
    // 使用Pinia状态管理
    const mainStore = useMainStore()           // 主状态管理
    const slidesStore = useSlidesStore()       // 幻灯片状态管理
    const { handleElement, handleElementId } = storeToRefs(mainStore) // 当前操作元素和ID
    const { theme } = storeToRefs(slidesStore) // 主题配置

    // 响应式数据：数据编辑器显示状态
    const chartDataEditorVisible = ref(false)
    // 响应式数据：预置主题显示状态
    const presetThemesVisible = ref(false)
    // 响应式数据：预置主题悬停索引
    const presetThemeColorHoverIndex = ref<[number, number]>([-1, -1])

    // 使用历史快照Hook，用于记录操作历史
    const { addHistorySnapshot } = useHistorySnapshot()

    // 响应式数据：背景填充颜色
    const fill = ref<string>()

    // 响应式数据：主题配色数组
    const themeColor = ref<string[]>([])
    // 响应式数据：网格颜色
    const gridColor = ref('')
    // 响应式数据：图例位置
    const legend = ref('')

    // 响应式数据：折线图选项
    const lineSmooth = ref(true)     // 使用平滑曲线
    const showLine = ref(true)       // 显示折线
    const showArea = ref(false)      // 显示面积
    const horizontalBars = ref(false) // 水平条形图
    const donut = ref(false)         // 环形图
    const stack = ref(false)         // 堆叠样式

    // 监听当前操作元素变化，实时更新UI状态
    watch(handleElement, () => {
      // 如果不是图表元素，直接返回
      if (!handleElement.value || handleElement.value.type !== 'chart') return
      
      // 设置背景填充颜色
      fill.value = handleElement.value.fill || '#fff'

      // 如果有图表选项配置，更新相关状态
      if (handleElement.value.options) {
        const {
          lineSmooth: _lineSmooth,     // 平滑曲线选项
          showLine: _showLine,         // 显示折线选项
          showArea: _showArea,         // 显示面积选项
          horizontalBars: _horizontalBars, // 水平条形图选项
          donut: _donut,               // 环形图选项
          stack: _stack,               // 堆叠样式选项
        } = handleElement.value.options

        // 更新各个选项状态
        if (_lineSmooth !== undefined) lineSmooth.value = _lineSmooth as boolean
        if (_showLine !== undefined) showLine.value = _showLine
        if (_showArea !== undefined) showArea.value = _showArea
        if (_horizontalBars !== undefined) horizontalBars.value = _horizontalBars
        if (_donut !== undefined) donut.value = _donut
        if (_stack !== undefined) stack.value = _stack
      }

      // 设置主题配色、网格颜色、图例位置
      themeColor.value = handleElement.value.themeColor
      gridColor.value = handleElement.value.gridColor || '#333'
      legend.value = handleElement.value.legend || ''
    }, { deep: true, immediate: true })

    /**
     * 更新图表元素属性
     * @param {Object} props - 要更新的属性对象
     */
    const updateElement = (props: Partial<PPTChartElement>) => {
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()
    }

    /**
     * 设置图表数据
     * @param {ChartData} data - 图表数据对象
     */
    const updateData = (data: ChartData) => {
      chartDataEditorVisible.value = false
      updateElement({ data })
    }

    /**
     * 设置填充色
     * @param {string} value - 颜色值
     */
    const updateFill = (value: string) => {
      updateElement({ fill: value })
    }

    /**
     * 设置其他图表选项
     * 包括柱状图转条形图、折线图转面积图、折线图转散点图、饼图转环形图、折线图开关平滑曲线
     * @param {ChartOptions} optionProps - 图表选项属性
     */
    const updateOptions = (optionProps: ChartOptions) => {
      const _handleElement = handleElement.value as PPTChartElement

      // 合并新选项到现有选项中
      const newOptions = { ..._handleElement.options, ...optionProps }
      updateElement({ options: newOptions })
    }

    /**
     * 设置主题色
     * @param {string} color - 颜色值
     * @param {number} index - 主题色索引
     */
    const updateTheme = (color: string, index: number) => {
      const props = {
        themeColor: themeColor.value.map((c, i) => i === index ? color : c),
      }
      updateElement(props)
    }

    /**
     * 添加主题色
     */
    const addThemeColor = () => {
      const props = {
        themeColor: [...themeColor.value, theme.value.themeColor],
      }
      updateElement(props)
    }

    /**
     * 使用预置主题配色
     * @param {string[]} colors - 预置主题颜色数组
     * @param {number} index - 选择的颜色索引
     */
    const applyPresetTheme = (colors: string[], index: number) => {
      const themeColor = colors.slice(0, index + 1)
      updateElement({ themeColor })
      presetThemesVisible.value = false
    }

    /**
     * 删除主题色
     * @param {number} index - 要删除的主题色索引
     */
    const deleteThemeColor = (index: number) => {
      const props = {
        themeColor: themeColor.value.filter((c, i) => i !== index),
      }
      updateElement(props)
    }

    /**
     * 设置网格颜色
     * @param {string} gridColor - 网格颜色值
     */
    const updateGridColor = (gridColor: string) => {
      updateElement({ gridColor })
    }

    /**
     * 设置图例位置/不显示
     * @param {string} legend - 图例位置：'' | 'top' | 'bottom'
     */
    const updateLegend = (legend: '' | 'top' | 'bottom') => {
      updateElement({ legend })
    }

    // 打开数据编辑器的函数
    const openDataEditor = () => chartDataEditorVisible.value = true

    // 监听打开图表数据编辑器事件
    emitter.on(EmitterEvents.OPEN_CHART_DATA_EDITOR, openDataEditor)
    
    // 组件卸载时移除事件监听
    onUnmounted(() => {
      emitter.off(EmitterEvents.OPEN_CHART_DATA_EDITOR, openDataEditor)
    })

    return {
      chartDataEditorVisible,     // 数据编辑器显示状态
      presetThemesVisible,        // 预置主题显示状态
      presetThemeColorHoverIndex, // 预置主题悬停索引
      handleElement,              // 当前操作的图表元素
      updateData,                 // 更新图表数据函数
      fill,                       // 背景填充颜色
      updateFill,                 // 更新填充色函数
      lineSmooth,                 // 平滑曲线状态
      showLine,                   // 显示折线状态
      showArea,                   // 显示面积状态
      horizontalBars,             // 水平条形图状态
      donut,                      // 环形图状态
      stack,                      // 堆叠样式状态
      updateOptions,              // 更新图表选项函数
      themeColor,                 // 主题配色数组
      gridColor,                  // 网格颜色
      legend,                     // 图例位置
      updateTheme,                // 更新主题色函数
      addThemeColor,              // 添加主题色函数
      deleteThemeColor,           // 删除主题色函数
      updateGridColor,            // 更新网格颜色函数
      updateLegend,               // 更新图例位置函数
      presetChartThemes,          // 预置图表主题数组
      applyPresetTheme,           // 应用预置主题函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 图表样式面板主容器样式 */
.chart-style-panel {
  user-select: none; /* 禁止用户选择文本 */
}

/* 行布局容器样式 */
.row {
  width: 100%;
  display: flex;
  align-items: center; /* 垂直居中对齐 */
  margin-bottom: 10px; /* 底部间距 */
}

/* 全宽按钮样式 */
.full-width-btn {
  width: 100%; /* 全宽显示 */
}

/* 按钮图标样式 */
.btn-icon {
  margin-right: 3px; /* 图标右侧间距 */
}

/* 颜色按钮包装器样式 */
.color-btn-wrap {
  position: relative; /* 相对定位 */
}

/* 删除颜色按钮样式 */
.delete-color-btn {
  position: absolute; /* 绝对定位 */
  width: 30px; /* 按钮宽度 */
  right: 2px; /* 右侧偏移 */
  top: 2px; /* 顶部偏移 */
  bottom: 2px; /* 底部偏移 */
  display: flex; /* 弹性布局 */
  justify-content: center; /* 水平居中对齐 */
  align-items: center; /* 垂直居中对齐 */
  background-color: #fff; /* 背景颜色：白色 */
  cursor: pointer; /* 鼠标指针：手型 */
}

/* 预置主题面板样式 */
.preset-themes {
  width: 250px; /* 固定宽度 */
  display: flex; /* 弹性布局 */
  margin-bottom: -10px; /* 底部负间距 */

  @include flex-grid-layout(); /* 网格布局混入 */
}

/* 预置主题项样式 */
.preset-theme {
  display: flex; /* 弹性布局 */
  cursor: pointer; /* 鼠标指针：手型 */

  @include flex-grid-layout-children(2, 48%); /* 网格布局子项混入 */
}

/* 预置主题颜色块样式 */
.preset-theme-color {
  width: 20px; /* 颜色块宽度 */
  height: 20px; /* 颜色块高度 */

  /* 选中状态样式 */
  &.select {
    transform: scale(1.2); /* 缩放效果 */
    transition: transform $transitionDelayFast; /* 过渡动画 */
  }
}
</style>