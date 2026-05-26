<template>
  <!-- 元素滤镜主容器：包含滤镜控制面板和开关 -->
  <div class="element-filter">
    <!-- 滤镜开关行：显示标题和启用/禁用开关 -->
    <div class="row">
      <!-- 标题：显示滤镜标签文本 -->
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-34')}}：</div>
      <!-- 开关容器：右对齐的开关组件 -->
      <div class="switch-wrapper" style="flex: 3;">
        <!-- 开关组件：控制滤镜功能是否启用 -->
        <Switch
          :checked="hasFilters"
          @change="checked => toggleFilters(checked)"
        />
      </div>
    </div>
    <!-- 滤镜配置区域：仅在启用滤镜时显示 -->
    <div class="filter" v-if="hasFilters">
      <!-- 滤镜项列表：遍历所有滤镜选项 -->
      <div class="filter-item" v-for="filter in filterOptions" :key="filter.key">
        <!-- 滤镜名称：显示滤镜类型标签 -->
        <div class="name">{{filter.label}}</div>
        <!-- 滑块组件：调节滤镜强度 -->
        <Slider
          class="filter-slider"
          :max="filter.max"
          :min="0"
          :step="filter.step"
          :value="filter.value"
          @change="value => updateFilter(filter, value)"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTImageElement } from '@/types/report/slides'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'
import {Button, Divider, Popover, RadioGroup, Select, Slider, Switch} from "ant-design-vue";
import ColorButton from "@/views/report/Editor/Toolbar/common/ColorButton.vue";

import {useStorage } from "@/store/modules/useStorage";
import {setLangId} from "@/lang"

/**
 * 滤镜选项接口定义：包含滤镜的名称、键值、默认值、当前值、单位、最大值和步长
 */
interface FilterOption {
  label: string;    // 滤镜显示名称
  key: string;      // 滤镜对应的CSS属性键
  default: number;  // 滤镜默认值
  value: number;    // 滤镜当前值
  unit: string;     // 滤镜值的单位（px、%、deg等）
  max: number;      // 滤镜最大值
  step: number;     // 滑块步长
}

//国际化语言：从本地存储获取当前语言设置
const cacheLangCon=ref(localStorage.getItem('userLangCon'))

//国际化语言赋值函数：根据语言ID获取对应的本地化文本
const setLangLabel=(id:string)=>{
  let langCon=cacheLangCon.value;
  return setLangId(langCon,id)
}

// 默认滤镜配置：定义所有可用的滤镜选项及其参数
const defaultFilters: FilterOption[] = [
  { label: setLangLabel('RP0001-YS-74'), key: 'blur', default: 0, value: 0, unit: 'px', max: 10, step: 1 },        // 模糊滤镜
  { label: setLangLabel('RP0001-YS-75'), key: 'brightness', default: 100, value: 100, unit: '%', max: 200, step: 5 }, // 亮度滤镜
  { label: setLangLabel('RP0001-YS-76'), key: 'contrast', default: 100, value: 100, unit: '%', max: 200, step: 5 },     // 对比度滤镜
  { label: setLangLabel('RP0001-YS-77'), key: 'grayscale', default: 0, value: 0, unit: '%', max: 100, step: 5 },         // 灰度滤镜
  { label: setLangLabel('RP0001-YS-78'), key: 'saturate', default: 100, value: 100, unit: '%', max: 200, step: 5 },      // 饱和度滤镜
  { label: setLangLabel('RP0001-YS-79'), key: 'hue-rotate', default: 0, value: 0, unit: 'deg', max: 360, step: 10 },    // 色相旋转滤镜
  { label: setLangLabel('RP0001-YS-73'), key: 'opacity', default: 100, value: 100, unit: '%', max: 100, step: 5 },       // 透明度滤镜
]

export default defineComponent({
  name: 'element-filter',
  components: {
    'Select': Select,
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Slider': Slider,
    'Switch':Switch,
    'Popover':Popover,
    'Divider':Divider
  },
  setup() {
    // Pinia状态管理：获取幻灯片和主存储
    const slidesStore = useSlidesStore()
    const { handleElement, handleElementId } = storeToRefs(useMainStore())

    // 滤镜选项数据：响应式引用，存储所有滤镜的当前配置
    const filterOptions = ref<FilterOption[]>(JSON.parse(JSON.stringify(defaultFilters)))
    // 滤镜启用状态：响应式引用，控制是否显示滤镜配置面板
    const hasFilters = ref(false)

    // 历史快照Hook：用于记录操作历史，支持撤销/重做功能
    const { addHistorySnapshot } = useHistorySnapshot()

    // 监听当前处理元素的变化：当切换元素或元素属性变化时更新滤镜配置
    watch(handleElement, () => {
      // 仅对图片类型的元素应用滤镜
      if (!handleElement.value || handleElement.value.type !== 'image') return

      const filters = handleElement.value.filters
      if (filters) {
        // 如果元素已有滤镜配置，更新滤镜选项的当前值
        filterOptions.value = defaultFilters.map(item => {
          if (filters[item.key] !== undefined) return { ...item, value: parseInt(filters[item.key]) }
          return item
        })
        hasFilters.value = true
      }
      else {
        // 如果元素没有滤镜配置，重置为默认值
        filterOptions.value = JSON.parse(JSON.stringify(defaultFilters))
        hasFilters.value = false
      }
    }, { deep: true, immediate: true })

    /**
     * 更新单个滤镜值：滑块变化时调用
     * @param filter 滤镜选项对象
     * @param value 新的滤镜值
     */
    const updateFilter = (filter: FilterOption, value: number) => {
      const _handleElement = handleElement.value as PPTImageElement

      // 合并现有滤镜配置和新滤镜值
      const originFilters = _handleElement.filters || {}
      const filters = { ...originFilters, [filter.key]: `${value}${filter.unit}` }
      
      // 更新幻灯片中的元素滤镜属性
      slidesStore.updateElement({ id: handleElementId.value, props: { filters } })
      addHistorySnapshot()
    }

    /**
     * 切换滤镜启用状态：开关变化时调用
     * @param checked 开关状态（true=启用，false=禁用）
     */
    const toggleFilters = (checked: boolean) => {
      if (!handleElement.value) return
      
      if (checked) {
        // 启用滤镜：创建空滤镜对象
        slidesStore.updateElement({ id: handleElement.value.id, props: { filters: {} } })
      }
      else {
        // 禁用滤镜：移除滤镜属性
        slidesStore.removeElementProps({ id: handleElement.value.id, propName: 'filters' })
      }
      addHistorySnapshot()
    }

    // 监听缓存变化：语言设置改变时更新本地化文本
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    return {
      filterOptions,    // 滤镜选项数据
      hasFilters,       // 滤镜启用状态
      toggleFilters,    // 切换滤镜函数
      updateFilter,     // 更新滤镜函数
      setLangLabel      // 国际化文本函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 行容器样式：水平布局，用于标题和开关的排列 */
.row {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
/* 开关容器样式：右对齐布局 */
.switch-wrapper {
  text-align: right;
}
/* 滤镜区域样式：小字体设置 */
.filter {
  font-size: 12px;
}
/* 滤镜项样式：垂直内边距，Flexbox布局，垂直居中对齐 */
.filter-item {
  padding: 8px 0;
  display: flex;
  justify-content: center;
  align-items: center;

  /* 滤镜名称样式：固定宽度 */
  .name {
    width: 60px;
  }
  /* 滑块样式：占据剩余空间，左右边距 */
  .filter-slider {
    flex: 1;
    margin: 0 6px;
  }
}
</style>