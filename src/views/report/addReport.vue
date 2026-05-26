<template>
  <Screen v-show="screening" />
  <!-- <div @click="enterScreeningFromStart()" v-if="isView">全屏播放</div> -->
  <!-- PPT编辑器容器，在PC端显示时使用 -->
  <PPTEditor v-show="isPC" />
</template>

<script lang="ts">
// 导入Vue 3相关功能
import { defineComponent, onMounted,onUnmounted, ref } from 'vue'
// 导入Pinia store状态管理相关工具
import { storeToRefs } from 'pinia'
// 导入多个报告相关的Pinia store
import {useScreenStore, useMainStore, useSnapshotStore, useSlidesStore} from '@/store/report'
// 导入IndexedDB相关的配置常量
import { LOCALSTORAGE_KEY_DISCARDED_DB } from '@/configs/storage'
// 导入设备检测工具函数
import { isPC } from '@/utils/report/common'

// 导入子组件：PPT编辑器、屏幕播放、移动端视图
import PPTEditor from './Editor/index.vue'
import Screen from './Screen/index.vue'
import Mobile from './Mobile.vue'

// 导入快捷键配置常量
import { KEYS } from '@/configs/hotkey'
// 导入执行播放相关Hook
import useExecPlay from "@/views/report/Screen/hooks/useExecPlay";

// 导入报告详情API函数
import {getReportDetail} from "@/views/report/api";
// 导入屏幕播放功能Hook
import useScreening from "@/hooks/report/useScreening";
// 导入Vue组件内部实例类型
import { ComponentInternalInstance } from 'vue';

// 定义Vue组件配置对象
export default defineComponent({
  name: 'viewReport',
  // 注册子组件
  components: {
    PPTEditor,
    Screen,
    Mobile,
  },
  // 组件的Composition API逻辑
  setup() {
    // 获取组件内部实例（proxy对象）
    const { proxy } = getCurrentInstance() as ComponentInternalInstance;
    // 初始化各个Pinia store
    const mainStore = useMainStore()
    const snapshotStore = useSnapshotStore()
    // 使用storeToRefs获取响应式数据
    const { databaseId } = storeToRefs(mainStore)
    const { screening } = storeToRefs(useScreenStore())

    // 获取屏幕播放相关的函数
    const { enterScreening, enterScreeningFromStart } = useScreening()

    // 获取幻灯片数据store
    const slidesStore = useSlidesStore()

    // 获取Vue Router的路由对象
    const route = useRoute();
    
    // 组件挂载时的生命周期钩子
    onMounted(() => {
      // 组件挂载时执行的逻辑
    })

    // 页面卸载时的事件监听器：向localStorage记录已废弃的IndexedDB数据库ID
    window.addEventListener('unload', () => {
      // 获取localStorage中已废弃的数据库ID列表
      const discardedDB = localStorage.getItem(LOCALSTORAGE_KEY_DISCARDED_DB)
      const discardedDBList: string[] = discardedDB ? JSON.parse(discardedDB) : []

      // 将当前数据库ID添加到废弃列表中
      discardedDBList.push(databaseId.value)

      // 将更新后的废弃数据库列表重新存储到localStorage
      const newDiscardedDB = JSON.stringify(discardedDBList)
      localStorage.setItem(LOCALSTORAGE_KEY_DISCARDED_DB, newDiscardedDB)
    })

    // 返回模板中需要使用的响应式数据和方法
    return {
      screening,          // 屏幕播放状态
      isPC: isPC(),       // 当前设备是否为PC的布尔值
      slidesStore,        // 幻灯片数据store
    }
  },
})
</script>

<style lang="scss">
// 应用主容器样式
#app {
  height: 100%;  // 设置高度为100%，占满整个视口
}
</style>