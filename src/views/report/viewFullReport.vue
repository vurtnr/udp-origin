<template>
  <!-- 全屏播放组件，用于显示全屏模式的报告内容 -->
  <Screen />
</template>

<script lang="ts">
// 导入Vue 3 Composition API相关函数
import { defineComponent, onMounted } from 'vue'
// 导入Pinia状态管理工具
import { storeToRefs } from 'pinia'
// 导入报告相关的Pinia store
import {useScreenStore, useMainStore, useSnapshotStore, useSlidesStore} from '@/store/report'
// 导入IndexedDB数据库管理配置
import { LOCALSTORAGE_KEY_DISCARDED_DB } from '@/configs/storage'
// 导入设备类型检测工具函数
import { isPC } from '@/utils/report/common'

// 导入子组件：PPT编辑器、屏幕播放、移动端视图
import PPTEditor from './Editor/index.vue'
import Screen from './Screen/index.vue'
import Mobile from './Mobile.vue'

// 导入报告详情API函数
import {getReportDetail} from "@/views/report/api";
// 导入屏幕播放功能Hook
import useScreening from "@/hooks/report/useScreening";
// 导入Vue组件内部实例类型
import { ComponentInternalInstance } from 'vue';

// 定义Vue组件配置对象
export default defineComponent({
  name: 'viewFullReport',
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

    // 获取报告详情的函数
    const getDetail=()=>{
      // 从路由参数中获取reportId和cycleValue
      const{reportId,cycleValue}=route.params;
      const params={'reportId':reportId,'cycleValue':cycleValue,'editOrNot':1}

      // 调用API获取报告详情
      getReportDetail(params).then(res => {
        if(res.code == 200) {
          const pageList=res.data;

          if(pageList.length>0) {
            // 解析每个页面的elements字段（从JSON字符串转为对象）
            pageList.forEach((item: any) => { 
              item.elements = JSON.parse(item.elements)
            })
            // 将页面数据设置到slidesStore中
            slidesStore.setSlides(pageList)
          } else {
            // 如果没有数据，显示错误消息
            proxy?.$modal.msgError('该报告暂无可查看数据');
          }
        }
      })
    }

    // 组件挂载时的生命周期钩子
    onMounted(() => {
      // 初始化快照数据库
      snapshotStore.initSnapshotDatabase()
      // 设置可用的字体列表
      mainStore.setAvailableFonts()
      // 获取报告详情数据
      getDetail()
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
      screening,                    // 屏幕播放状态
      isPC: isPC(),                // 当前设备是否为PC的布尔值
      getDetail,                   // 获取报告详情的函数
      enterScreening,              // 进入屏幕播放的函数
      enterScreeningFromStart,     // 从头开始屏幕播放的函数
    }
  },
})
</script>

<style lang="scss">
/* 设置应用容器高度为100%，确保全屏显示效果 */
#app {
  height: 100%;
}
</style>