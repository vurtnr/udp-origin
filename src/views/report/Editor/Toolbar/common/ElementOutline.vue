<template>
  <!-- 元素轮廓主容器：包含边框控制面板和开关 -->
  <div class="element-outline">
    <!-- 轮廓开关行：仅在非固定模式下显示 -->
    <div class="row" v-if="!fixed">
      <!-- 标题：显示轮廓标签文本 -->
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-28')}}：</div>
      <!-- 开关容器：右对齐的开关组件 -->
      <div class="switch-wrapper" style="flex: 3;">
        <!-- 开关组件：控制轮廓功能是否启用 -->
        <Switch
          :checked="hasOutline"
          @change="(checked: boolean) => toggleOutline(checked)"
        />
      </div>
    </div>
    <!-- 轮廓配置区域：仅在启用轮廓时显示 -->
    <template v-if="hasOutline">
      <!-- 轮廓样式选择行：实线/虚线 -->
      <div class="row">
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-40')}}：</div>
        <!-- 样式选择器：下拉选择框 -->
        <Select
          style="flex: 3;"
          :value="outline?.style"
          @change="(value: any) => updateOutline({ style: value })"
        >
          <!-- 实线选项 -->
          <SelectOption value="solid">{{setLangLabel('RP0001-YS-41')}}</SelectOption>
          <!-- 虚线选项 -->
          <SelectOption value="dashed">{{setLangLabel('RP0001-YS-42')}}</SelectOption>
        </Select>
      </div>
      <!-- 轮廓颜色选择行：点击弹出颜色选择器 -->
      <div class="row">
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-43')}}：</div>
        <!-- 颜色选择弹出层：点击触发颜色选择器 -->
        <Popover trigger="click">
          <template #content>
            <!-- 颜色选择器组件：用于选择边框颜色 -->
            <ColorPicker
              :modelValue="outline?.color"
              @update:modelValue="(value: any) => updateOutline({ color: value })"
            />
          </template>
          <!-- 颜色按钮：显示当前选中的颜色 -->
          <ColorButton :color="outline?.color || ''" style="flex: 3;" />
        </Popover>
      </div>
      <!-- 轮廓宽度输入行：数字输入框 -->
      <div class="row">
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-44')}}：</div>
        <!-- 数字输入组件：设置边框宽度（最小值0） -->
        <InputNumber
          :value="outline?.width"
          :min="0"
          @change="(value: any) => updateOutline({ width: value })"
          style="flex: 3;"
        />
      </div>
      <!-- 轮廓线条位置选择行：内/外/全部/无边框 -->
      <div class="row">
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-45')}}：</div>
        <!-- 线条位置选择器：下拉选择框 -->
        <Select
          style="flex: 3;"
          :value="outline?.line"
          @change="(value: any) => updateOutline({ line: value })"
        >
          <!-- 全部线条选项 -->
          <SelectOption value="allLine">{{setLangLabel('RP0001-YS-46')}}</SelectOption>
          <!-- 无线条选项 -->
          <SelectOption value="noLine">{{setLangLabel('RP0001-YS-47')}}</SelectOption>
          <!-- 内线条选项 -->
          <SelectOption value="inLine">{{setLangLabel('RP0001-YS-48')}}</SelectOption>
          <!-- 外线条选项 -->
          <SelectOption value="outLine">{{setLangLabel('RP0001-YS-49')}}</SelectOption>
        </Select>
      </div>
    </template>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTElementOutline } from '@/types/report/slides'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import ColorButton from './ColorButton.vue'
import {Button, Divider, Popover, RadioGroup, Select, Slider, Switch} from "ant-design-vue";

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

export default defineComponent({
  name: 'element-outline',
  components: {
    ColorButton,
    'Select': Select,
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Slider': Slider,
    'Switch':Switch,
    'Popover':Popover,
    'Divider':Divider
  },
  emits: ['getElementId'],
  props: {
    // 固定模式属性：控制是否显示开关（某些场景下可能不需要开关）
    fixed: {
      type: Boolean,
      default: false,
    },
  },
  setup() {
    // Pinia状态管理：获取幻灯片存储和当前处理元素
    const slidesStore = useSlidesStore()
    const { handleElement } = storeToRefs(useMainStore())

    // 轮廓配置数据：响应式引用，存储当前轮廓的所有属性
    const outline = ref<PPTElementOutline>()
    // 轮廓启用状态：响应式引用，控制是否显示轮廓配置面板
    const hasOutline = ref(false)

    //国际化语言：从本地存储获取当前语言设置
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    //国际化语言赋值函数：根据语言ID获取对应的本地化文本
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    // 监听缓存变化：语言设置改变时更新本地化文本
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    // 监听当前处理元素的变化：同步元素的轮廓状态到组件
    watch(handleElement, () => {
      // 检查当前是否有处理中的元素
      if (!handleElement.value) return
      
      // 同步轮廓配置：如果元素有outline属性则使用该值，否则为undefined
      outline.value = 'outline' in handleElement.value ? handleElement.value.outline : undefined
      // 根据是否有轮廓配置设置启用状态
      hasOutline.value = !!outline.value
    }, { deep: true, immediate: true })

    // 历史快照Hook：用于记录操作历史，支持撤销/重做功能
    const { addHistorySnapshot } = useHistorySnapshot()

    /**
     * 更新轮廓属性：配置项变化时调用
     * @param outlineProps 轮廓属性对象，包含style、color、width、line等属性
     */
    const updateOutline = (outlineProps: Partial<PPTElementOutline>) => {
      // 检查是否有当前处理的元素
      if (!handleElement.value) return
      
      // 合并现有轮廓配置和新属性
      const props = { outline: { ...outline.value, ...outlineProps } }
      console.log('outlineProps---',outlineProps)
      
      // 更新幻灯片中的元素轮廓属性
      slidesStore.updateElement({ id: handleElement.value.id, props })
      addHistorySnapshot()
    }

    /**
     * 切换轮廓启用状态：开关变化时调用
     * @param checked 开关状态（true=启用，false=禁用）
     */
    const toggleOutline = (checked: boolean) => {
      // 检查是否有当前处理的元素
      if (!handleElement.value) return
      
      if (checked) {
        // 启用轮廓：创建默认轮廓配置（2px宽度、黑色实线、全边框）
        const _outline: PPTElementOutline = { width: 2, color: '#000', style: 'solid',line:'allLine' }
        slidesStore.updateElement({ id: handleElement.value.id, props: { outline: _outline } })
      }
      else {
        // 禁用轮廓：移除轮廓属性
        slidesStore.removeElementProps({ id: handleElement.value.id, propName: 'outline' })
      }
      addHistorySnapshot()
    }

    return {
      outline,           // 轮廓配置数据
      hasOutline,        // 轮廓启用状态
      toggleOutline,     // 切换轮廓函数
      updateOutline,     // 更新轮廓函数
      handleElement,     // 当前处理元素
      setLangLabel       // 国际化文本函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 行容器样式：水平布局，用于标题和控件的排列 */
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
</style>