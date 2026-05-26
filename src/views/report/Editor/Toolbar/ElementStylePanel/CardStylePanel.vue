<template>
  <!-- 卡片样式面板主容器 -->
  <div class="card-style-panel">
    <!-- 面板标题 -->
    <div class="title">{{setLangLabel('RP0001-YS-28')}}：</div>
    <!-- 边框开关 -->
    <Switch
      :checked="hasOutline"
      @change="(checked: boolean) => toggleOutline(checked)"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
// Pinia状态管理
import { storeToRefs } from 'pinia'
// 报告编辑器状态管理
import { useMainStore, useSlidesStore } from '@/store/report'
// 元素边框类型定义
import { PPTElementOutline } from '@/types/report/slides'
// 历史快照Hook
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

// 国际化语言设置
import {setLangId} from "@/lang";
// 存储状态管理
import {useStorage} from "@/store/modules/useStorage";

// Ant Design Vue开关组件
import {Switch} from "ant-design-vue";

// 卡片样式面板组件
export default defineComponent({
  name: 'card-style-panel',
  // 组件注册
  components:{
    'Switch':Switch // 开关组件
  },
  setup() {
    // 使用Pinia状态管理：幻灯片数据
    const slidesStore = useSlidesStore()
    // 使用Pinia状态管理：当前操作的元素
    const { handleElement } = storeToRefs(useMainStore())

    // 响应式数据：当前元素的边框配置
    const outline = ref<PPTElementOutline>()
    // 响应式数据：是否有边框的标志
    const hasOutline = ref(false)

    /**
     * 监听当前操作元素的变化，更新边框配置状态
     * @param {Object} newValue - 新的元素对象
     * @param {Object} oldValue - 旧的元素对象
     */
    watch(handleElement, () => {
      // 如果当前没有操作的元素，则不执行任何操作
      if (!handleElement.value) return
      
      // 检查元素是否有outline属性，并更新边框配置
      outline.value = 'outline' in handleElement.value ? handleElement.value.outline : undefined
      // 更新是否有边框的状态标志
      hasOutline.value = !!outline.value
    }, { deep: true, immediate: true }) // 深度监听，立即执行

    // 使用历史快照Hook，用于记录操作历史
    const { addHistorySnapshot } = useHistorySnapshot()

    /**
     * 更新边框属性
     * @param {Partial<PPTElementOutline>} outlineProps - 边框属性对象
     */
    const updateOutline = (outlineProps: Partial<PPTElementOutline>) => {
      // 如果当前没有操作的元素，则不执行任何操作
      if (!handleElement.value) return
      
      // 合并当前边框配置与新属性
      const props = { outline: { ...outline.value, ...outlineProps } }
      console.log('outlineProps---',outlineProps)
      
      // 更新指定ID的元素属性
      slidesStore.updateElement({ id: handleElement.value.id, props })

      // 添加历史快照，记录操作
      addHistorySnapshot()
    }

    /**
     * 切换边框显示/隐藏状态
     * @param {boolean} checked - 是否显示边框
     */
    const toggleOutline = (checked: boolean) => {
      // 如果当前没有操作的元素，则不执行任何操作
      if (!handleElement.value) return

      if (checked) {
        // 如果开启边框，创建默认的边框配置
        const _outline: PPTElementOutline = { 
          width: 2,      // 边框宽度：2px
          color: '#000', // 边框颜色：黑色
          style: 'solid', // 边框样式：实线
          line:'allLine'  // 边框位置：全部边线
        }
        slidesStore.updateElement({ id: handleElement.value.id, props: { outline: _outline } })
      }
      else {
        // 如果关闭边框，移除元素的outline属性
        slidesStore.removeElementProps({ id: handleElement.value.id, propName: 'outline' })
      }
      // 添加历史快照，记录操作
      addHistorySnapshot()
    }

    // 国际化语言设置
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    /**
     * 国际化语言标签设置函数
     * @param {string} id - 语言标签ID
     * @returns {string} 国际化后的标签文本
     */
    // 国际化语言赋值
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    // 监听存储变化，实时更新语言设置
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    return {
      outline,           // 当前边框配置
      hasOutline,        // 是否有边框的状态标志
      toggleOutline,     // 切换边框显示/隐藏函数
      updateOutline,     // 更新边框属性函数
      handleElement,     // 当前操作的元素
      setLangLabel       // 语言标签设置函数
    }
  }
})
</script>

<style lang="scss">
/* 卡片样式面板主容器样式 */
.card-style-panel{
  .title{
    margin-right: 10px; /* 标题右侧间距 */
  }
  display: flex; /* 弹性布局 */
}
</style>