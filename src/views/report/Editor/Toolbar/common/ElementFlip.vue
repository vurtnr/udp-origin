<template>
  <!-- 元素翻转主容器：包含水平/垂直翻转控制按钮 -->
  <div class="element-flip">
    <!-- 复选框按钮组容器：水平排列的翻转控制按钮 -->
    <CheckboxButtonGroup class="row">
      <!-- 垂直翻转按钮：控制元素上下翻转 -->
      <CheckboxButton
        style="flex: 1;"
        :checked="flipV"
        @click="updateFlip({ flipV: !flipV })"
      >
        <!-- 垂直翻转图标：表示上下翻转功能 -->
        <IconFlipVertically /> 
        <!-- 垂直翻转文本标签 -->
        {{setLangLabel('RP0001-YS-31')}}
      </CheckboxButton>
      <!-- 水平翻转按钮：控制元素左右翻转 -->
      <CheckboxButton
        style="flex: 1;"
        :checked="flipH"
        @click="updateFlip({ flipH: !flipH })"
      >
        <!-- 水平翻转图标：表示左右翻转功能 -->
        <IconFlipHorizontally /> 
        <!-- 水平翻转文本标签 -->
        {{setLangLabel('RP0001-YS-32')}}
      </CheckboxButton>
    </CheckboxButtonGroup>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { ImageOrShapeFlip } from '@/types/report/slides'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

export default defineComponent({
  name: 'element-flip',
  setup() {
    // Pinia状态管理：获取幻灯片存储和当前处理元素
    const slidesStore = useSlidesStore()
    const { handleElement } = storeToRefs(useMainStore())

    // 水平翻转状态：响应式引用，控制水平翻转按钮的选中状态
    const flipH = ref(false)
    // 垂直翻转状态：响应式引用，控制垂直翻转按钮的选中状态
    const flipV = ref(false)

    // 监听当前处理元素的变化：同步元素的翻转状态到组件
    watch(handleElement, () => {
      // 仅对图片和形状类型的元素应用翻转功能
      if (handleElement.value && (handleElement.value.type === 'image' || handleElement.value.type === 'shape')) {
        // 同步水平翻转状态（默认为false）
        flipH.value = !!handleElement.value.flipH
        // 同步垂直翻转状态（默认为false）
        flipV.value = !!handleElement.value.flipV
      }
    }, { deep: true, immediate: true })

    // 历史快照Hook：用于记录操作历史，支持撤销/重做功能
    const { addHistorySnapshot } = useHistorySnapshot()

    /**
     * 更新元素翻转状态：按钮点击时调用
     * @param flipProps 翻转属性对象，包含flipH（水平翻转）和flipV（垂直翻转）
     */
    const updateFlip = (flipProps: ImageOrShapeFlip) => {
      // 检查是否有当前处理的元素
      if (!handleElement.value) return
      
      // 更新幻灯片中的元素翻转属性
      slidesStore.updateElement({ id: handleElement.value.id, props: flipProps })
      addHistorySnapshot()
    }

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

    return {
      flipH,          // 水平翻转状态
      flipV,          // 垂直翻转状态
      updateFlip,     // 更新翻转函数
      setLangLabel    // 国际化文本函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 行容器样式：水平布局，用于按钮的排列 */
.row {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
/* 元素翻转容器样式：针对复选框按钮的特定样式 */
.element-flip{
  /* 复选框按钮样式：移除内边距，由内容自适应尺寸 */
  .checkbox-button{
    padding:0;
  }
}
</style>