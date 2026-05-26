<template>
  <!-- 工具栏主容器 -->
  <div class="toolbar">
    <!-- 工具栏选项卡区域 -->
    <div class="tabs">
      <div
        class="tab"                                   
        v-for="tab in currentTabs"                     
        :key="tab.value"                            
        @click="setToolbarState(tab.value)"            
        :class="{ 'active': tab.value === toolbarState}" 
      >
        {{tab.label}}                                   
      </div>
    </div>
    
    <!-- 工具栏内容区域 -->
    <div class="content">
      <!-- 动态组件：根据当前工具栏状态显示对应的面板组件 -->
      <component :is="currentPanelComponent"></component>
    </div>
  </div>
</template>

<script lang="ts">
import {computed, defineComponent, ref, watch} from 'vue'
import { storeToRefs } from 'pinia'
import {useMainStore, useSlidesStore} from '@/store/report'
import { ToolbarStates } from '@/types/report/toolbar'

// ========== 导入组件 ==========

import ElementStylePanel from './ElementStylePanel/index.vue'     
import ElementPositionPanel from './ElementPositionPanel.vue'   
import ElementAnimationPanel from './ElementAnimationPanel.vue'
import SlideDesignPanel from './SlideDesignPanel.vue'
import SlideAnimationPanel from './SlideAnimationPanel.vue'
import MultiPositionPanel from './MultiPositionPanel.vue'
import SymbolPanel from './SymbolPanel.vue'

import {useStorage } from "@/store/modules/useStorage";
import {setLangId} from "@/lang"

// ========== 接口定义 ==========

/**
 * 工具栏选项卡接口
 * @description 定义单个选项卡的结构
 */
interface ElementTabs {
  label: string;           // 显示标签
  value: ToolbarStates;    // 工具栏状态值
}

export default defineComponent({
  name: 'toolbar',         // 组件名称
  
  // ========== 组件逻辑 ==========
  
  setup() {
    // ========== 状态管理 ==========
    
    // 使用 Pinia store 管理状态
    const mainStore = useMainStore()
    const { activeElementIdList, handleElement, toolbarState } = storeToRefs(mainStore)

    const slidesStore = useSlidesStore()
    const { currentSlide } = storeToRefs(useSlidesStore())

    // ========== 国际化支持 ==========
    
    /**
     * 缓存当前语言设置
     * @description 从本地存储获取用户的语言配置
     */
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    /**
     * 国际化语言赋值函数
     * @description 根据用户语言设置获取对应的文本内容
     * @param id - 文本ID
     * @returns 对应语言的文本内容
     */
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    /**
     * 监听语言配置变化
     * @description 当用户语言设置改变时，更新缓存的语言配置
     */
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    // ========== 工具栏选项卡配置 ==========
    
    /**
     * 元素操作选项卡（根据元素类型动态显示不同选项卡）
     * @description 根据当前选中元素的类型返回对应的选项卡配置
     */
    const elementTabs = computed<ElementTabs[]>(() => {
      if (handleElement.value?.type === 'text') {
        return [
          { label: setLangLabel('RP0001-YS-1'), value: ToolbarStates.EL_STYLE },        // 元素样式
          // { label: '符号', value: ToolbarStates.SYMBOL },                              // 符号面板（已注释）
          { label: setLangLabel('RP0001-WZ-1'), value: ToolbarStates.EL_POSITION },     // 元素位置
          // { label: '动画', value: ToolbarStates.EL_ANIMATION },                        // 元素动画（已注释）
        ]
      }
      return [
        { label: setLangLabel('RP0001-YS-1'), value: ToolbarStates.EL_STYLE },          // 元素样式
        { label:setLangLabel('RP0001-WZ-1'), value: ToolbarStates.EL_POSITION },        // 元素位置
        // { label: '动画', value: ToolbarStates.EL_ANIMATION },                          // 动画（已注释）
      ]
    })
    
    /**
     * 幻灯片操作选项卡
     * @description 当没有选中任何元素时显示的选项卡配置
     */
    const slideTabs = [
      { label: setLangLabel('RP0001-SJ-1'), value: ToolbarStates.SLIDE_DESIGN },        // 幻灯片设计
      // { label: '切换', value: ToolbarStates.SLIDE_ANIMATION },                        // 幻灯片动画（已注释）
      // { label: '动画', value: ToolbarStates.EL_ANIMATION },                           // 动画（已注释）
    ]

    /**
     * 多选操作选项卡
     * @description 当选中多个元素时显示的选项卡配置
     */
    const multiSelectTabs = [
      { label: setLangLabel('RP0001-YS-1'), value: ToolbarStates.EL_STYLE },            // 元素样式
      { label: setLangLabel('RP0001-WZ-1'), value: ToolbarStates.MULTI_POSITION },      // 多选位置
    ]

    // ========== 工具栏状态管理 ==========
    
    /**
     * 设置工具栏状态
     * @description 更改当前工具栏显示的状态
     * @param value - 新的工具栏状态值
     */
    const setToolbarState = (value: ToolbarStates) => {
      mainStore.setToolbarState(value)
    }

    /**
     * 当前显示的选项卡（根据选中的元素状态动态切换）
     * @description 根据当前选中元素的数量和类型返回对应的选项卡配置
     */
    const currentTabs = computed(() => {
      if (!activeElementIdList.value.length) return slideTabs                    // 未选择元素时显示幻灯片选项卡
      else if (activeElementIdList.value.length > 1) return multiSelectTabs      // 多选时显示多选选项卡
      return elementTabs.value                                                  // 单选元素时显示元素选项卡
    })

    /**
     * 监听选项卡变化，确保当前状态在可用选项卡范围内
     * @description 当选项卡配置发生变化时，自动调整工具栏状态
     */
    watch(currentTabs, () => {
      const currentTabsValue: ToolbarStates[] = currentTabs.value.map(tab => tab.value)
      if (!currentTabsValue.includes(toolbarState.value)) {
        mainStore.setToolbarState(currentTabsValue[0])
      }
    })

    // ========== 动态组件管理 ==========
    
    /**
     * 当前面板组件（根据工具栏状态返回对应的面板组件）
     * @description 通过状态映射表返回当前需要显示的面板组件
     */
    const currentPanelComponent = computed(() => {
      const panelMap = {
        [ToolbarStates.EL_STYLE]: ElementStylePanel,          // 元素样式面板
        [ToolbarStates.EL_POSITION]: ElementPositionPanel,    // 元素位置面板
        [ToolbarStates.EL_ANIMATION]: ElementAnimationPanel,  // 元素动画面板
        [ToolbarStates.SLIDE_DESIGN]: SlideDesignPanel,       // 幻灯片设计面板
        [ToolbarStates.SLIDE_ANIMATION]: SlideAnimationPanel, // 幻灯片动画面板
        [ToolbarStates.MULTI_POSITION]: MultiPositionPanel,   // 多选位置面板
        [ToolbarStates.SYMBOL]: SymbolPanel                   // 符号面板
      }
      return panelMap[toolbarState.value] || null
    })

    // ========== 返回模板数据 ==========
    
    return {
      toolbarState,               // 当前工具栏状态
      currentTabs,                // 当前显示的选项卡
      setToolbarState,            // 设置工具栏状态函数
      currentPanelComponent,      // 当前面板组件
      currentSlide,               // 当前幻灯片
      setLangLabel                // 国际化标签函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* ========== 工具栏主容器样式 ========== */
.toolbar {
  border-left: solid 1px $borderColor;    /* 左侧边框 */
  background-color: #fff;                /* 白色背景 */
  display: flex;
  flex-direction: column;                 /* 垂直布局 */
}

/* ========== 工具栏选项卡区域样式 ========== */
.tabs {
  height: 48px;                          /* 固定高度 */
  font-size: 12px;                       /* 字体大小 */
  flex-shrink: 0;                        /* 防止收缩 */
  display: flex;
  user-select: none;                     /* 禁用文本选择 */
}

/* ========== 单个选项卡样式 ========== */
.tab {
  flex: 1;                              /* 平均分配宽度 */
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: $lightGray;          /* 浅灰色背景 */
  border-bottom: 1px solid $borderColor; /* 底部边框 */
  cursor: pointer;                       /* 鼠标指针 */

  /* ========== 激活状态样式 ========== */
  &.active {
    background-color: #fff;              /* 白色背景 */
    border-bottom-color: #fff;           /* 透明底部边框 */
  }

  /* ========== 相邻选项卡分隔线 ========== */
  & + .tab {
    border-left: 1px solid $borderColor;
  }
}

/* ========== 工具栏内容区域样式 ========== */
.content {
  padding: 12px;                        /* 内边距 */
  font-size: 13px;                      /* 字体大小 */

  @include overflow-overlay();          /* 自定义滚动条样式 */
}

/* ========== 底部边框样式 ========== */
.tabs{border-bottom: 1px solid #ddd;}
.tab{border-bottom: 0;}

/* ========== 激活选项卡特殊样式 ========== */
.tab.active{
  background: url("@/assets/report/tab_selected_bg.png") left top no-repeat;  /* 激活状态背景图 */
  background-color: inherit;
  background-size: 100% 49px;           /* 背景图大小 */
}

/* ========== 选项卡间分隔线样式 ========== */
.tab + .tab{border-left:0}
</style>