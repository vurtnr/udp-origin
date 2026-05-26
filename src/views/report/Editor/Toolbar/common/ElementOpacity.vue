<template>
  <!-- 元素透明度主容器：包含透明度标题和滑块控制 -->
  <div class="element-opacity">
    <!-- 透明度控制行：水平布局，包含标题和滑块 -->
    <div class="row">
      <!-- 标题：显示透明度标签文本 -->
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-73')}}：</div>
      <!-- 透明度滑块：范围0-1，步长0.1 -->
      <Slider
        class="slider"
        :min="0"
        :max="1"
        :step="0.1"
        :value="opacity"
        @change="value => updateOpacity(value)"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

export default defineComponent({
  name: 'element-opacity',
  setup() {
    // Pinia状态管理：获取幻灯片存储和当前处理元素
    const slidesStore = useSlidesStore()
    const { handleElement } = storeToRefs(useMainStore())

    // 透明度值：响应式引用，范围0-1，默认1（完全不透明）
    const opacity = ref<number>(1)

    // 监听当前处理元素的变化：同步元素的透明度状态到组件
    watch(handleElement, () => {
      // 检查当前是否有处理中的元素
      if (!handleElement.value) return
      
      // 同步透明度值：如果元素有opacity属性则使用该值，否则默认为1
      opacity.value = 'opacity' in handleElement.value && handleElement.value.opacity !== undefined 
        ? handleElement.value.opacity 
        : 1
    }, { deep: true, immediate: true })

    // 历史快照Hook：用于记录操作历史，支持撤销/重做功能
    const { addHistorySnapshot } = useHistorySnapshot()

    /**
     * 更新元素透明度：滑块变化时调用
     * @param value 新的透明度值（0-1之间）
     */
    const updateOpacity = (value: number) => {
      // 检查是否有当前处理的元素
      if (!handleElement.value) return
      
      // 创建透明度属性对象
      const props = { opacity: value }
      
      // 更新幻灯片中的元素透明度属性
      slidesStore.updateElement({ id: handleElement.value.id, props })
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
      opacity,          // 透明度值（0-1）
      updateOpacity,    // 更新透明度函数
      setLangLabel      // 国际化文本函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 行容器样式：水平布局，用于标题和滑块的排列 */
.row {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
/* 滑块样式：占据3倍剩余空间，适应透明度调节 */
.slider {
  flex: 3;
}
</style>