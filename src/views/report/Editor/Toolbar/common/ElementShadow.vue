<template>
  <!-- 元素阴影主容器：包含阴影控制面板和开关 -->
  <div class="element-shadow">
    <!-- 阴影开关行：控制阴影功能是否启用 -->
    <div class="row">
      <!-- 标题：显示阴影标签文本 -->
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-29')}}：</div>
      <!-- 开关容器：右对齐的开关组件 -->
      <div class="switch-wrapper" style="flex: 3;">
        <!-- 开关组件：控制阴影功能是否启用 -->
        <Switch :checked="hasShadow" @change="checked => toggleShadow(checked)" />
      </div>
    </div>
    <!-- 阴影配置区域：仅在启用阴影且有阴影配置时显示 -->
    <template v-if="hasShadow && shadow">
      <!-- 水平偏移量控制行：滑块控制阴影的左右偏移 -->
      <div class="row">
        <!-- 标题：显示水平偏移标签 -->
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-69')}}：</div>
        <!-- 水平偏移滑块：范围-10到10，步长1 -->
        <Slider
          class="slider"
          :min="-10"
          :max="10"
          :step="1"
          :value="shadow.h"
          @change="value => updateShadow({ h: value })"
        />
      </div>
      <!-- 垂直偏移量控制行：滑块控制阴影的上下偏移 -->
      <div class="row">
        <!-- 标题：显示垂直偏移标签 -->
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-70')}}：</div>
        <!-- 垂直偏移滑块：范围-10到10，步长1 -->
        <Slider
          class="slider"
          :min="-10"
          :max="10"
          :step="1"
          :value="shadow.v"
          @change="value => updateShadow({ v: value })"
        />
      </div>
      <!-- 模糊度控制行：滑块控制阴影的模糊程度 -->
      <div class="row">
        <!-- 标题：显示模糊度标签 -->
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-71')}}：</div>
        <!-- 模糊度滑块：范围1到20，步长1 -->
        <Slider
          class="slider"
          :min="1"
          :max="20"
          :step="1"
          :value="shadow.blur"
          @change="value => updateShadow({ blur: value })"
        />
      </div>
      <!-- 阴影颜色选择行：点击弹出颜色选择器 -->
      <div class="row">
        <!-- 标题：显示颜色标签 -->
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-72')}}：</div>
        <!-- 颜色选择弹出层：点击触发颜色选择器 -->
        <Popover trigger="click">
          <template #content>
            <!-- 颜色选择器组件：用于选择阴影颜色 -->
            <ColorPicker
              :modelValue="shadow.color"
              @update:modelValue="value => updateShadow({ color: value })"
            />
          </template>
          <!-- 颜色按钮：显示当前选中的阴影颜色 -->
          <ColorButton :color="shadow.color" style="flex: 3;" />
        </Popover>
      </div>
    </template>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTElementShadow } from '@/types/report/slides'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import {Button, Divider, Popover, RadioGroup, Select, Slider, Switch} from "ant-design-vue";

import ColorButton from './ColorButton.vue'

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

export default defineComponent({
  name: 'element-shadow',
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
  setup() {
    // Pinia状态管理：获取幻灯片存储和当前处理元素
    const slidesStore = useSlidesStore()
    const { handleElement } = storeToRefs(useMainStore())

    // 阴影配置数据：响应式引用，存储当前阴影的所有属性
    const shadow = ref<PPTElementShadow>()
    // 阴影启用状态：响应式引用，控制是否显示阴影配置面板
    const hasShadow = ref(false)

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

    // 监听当前处理元素的变化：同步元素的阴影状态到组件
    watch(handleElement, () => {
      // 检查当前是否有处理中的元素
      if (!handleElement.value) return
      
      // 同步阴影配置：如果元素有shadow属性则使用该值，否则为undefined
      shadow.value = 'shadow' in handleElement.value ? handleElement.value.shadow : undefined
      // 根据是否有阴影配置设置启用状态
      hasShadow.value = !!shadow.value
    }, { deep: true, immediate: true })

    // 历史快照Hook：用于记录操作历史，支持撤销/重做功能
    const { addHistorySnapshot } = useHistorySnapshot()

    /**
     * 更新阴影属性：配置项变化时调用
     * @param shadowProps 阴影属性对象，包含h、v、blur、color等属性
     */
    const updateShadow = (shadowProps: Partial<PPTElementShadow>) => {
      // 检查是否有当前处理的元素和阴影配置
      if (!handleElement.value || !shadow.value) return
      
      // 合并现有阴影配置和新属性
      const _shadow = { ...shadow.value, ...shadowProps }
      
      // 更新幻灯片中的元素阴影属性
      slidesStore.updateElement({ id: handleElement.value.id, props: { shadow: _shadow } })
      addHistorySnapshot()
    }

    /**
     * 切换阴影启用状态：开关变化时调用
     * @param checked 开关状态（true=启用，false=禁用）
     */
    const toggleShadow = (checked: boolean) => {
      // 检查是否有当前处理的元素
      if (!handleElement.value) return
      
      if (checked) {
        // 启用阴影：创建默认阴影配置（水平偏移1、垂直偏移1、模糊度2、黑色）
        const _shadow: PPTElementShadow = { h: 1, v: 1, blur: 2, color: '#000' }
        slidesStore.updateElement({ id: handleElement.value.id, props: { shadow: _shadow } })
      }
      else {
        // 禁用阴影：移除阴影属性
        slidesStore.removeElementProps({ id: handleElement.value.id, propName: 'shadow' })
      }
      addHistorySnapshot()
    }

    return {
      shadow,           // 阴影配置数据
      hasShadow,        // 阴影启用状态
      toggleShadow,     // 切换阴影函数
      updateShadow,     // 更新阴影函数
      setLangLabel      // 国际化文本函数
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
/* 滑块样式：自适应容器宽度 */
.slider {
  flex: 3;
}
</style>