<template>
  <!-- 屏幕播放组件，在全屏播放时显示 -->
  <Screen v-show="screening" />
  <!-- PPT编辑器组件，在PC端显示且非播放状态时使用，isView属性表示为查看模式 -->
  <PPTEditor v-show="isPC" :isView="true" />
  <!-- 移动端视图组件，在非全屏且非PC设备时显示 -->
  <Mobile v-show="!screening && !isPC" />
</template>

<script lang="ts">
// 导入Vue 3 Composition API相关函数
import {defineComponent, onMounted, onUnmounted} from 'vue'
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
// 导入快捷键配置常量
import {KEYS} from "@/configs/hotkey";
// 导入执行播放功能Hook
import useExecPlay from "@/views/report/Screen/hooks/useExecPlay";
// 导入多语言功能Hook
import useLanguage from "@/configs/language";

// 获取多语言标签的解构函数
const { getLangLabel } = useLanguage();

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

    // 解构执行播放相关的函数：上一页、下一页
    const {
      execPrev,
      execNext,
    } = useExecPlay()

    // 设置画布尺寸（宽高比例）的函数
    const updateViewportRatio = (value: number) => {
      slidesStore.setViewportRatio(value)
    }

    // 获取报告详情的函数
    const getDetail=()=>{
      // 从路由参数中获取reportId和cycleId
      const{reportId,cycleId}=route.query;
      const params={'reportId':reportId,'cycleId':cycleId,'editOrNot':1}
      // 调用API获取报告详情
      getReportDetail(params).then(res => {
        if(res.code == 200) {
          // 如果返回数据为'0'，表示无权限
          if(res.data==='0'){
            console.log('无权限吗2222----')
          }
          else{
            const pageList=res.data;

            if(pageList.length>0) {
              // 解析每个页面的elements字段（从JSON字符串转为对象）
              pageList.forEach((item: any) => { 
                item.elements = JSON.parse(item.elements)
              })
              // 更新画布的宽高比例
              updateViewportRatio(Number(pageList[0].viewportRatio))
              // 将页面数据设置到slidesStore中
              slidesStore.setSlides(pageList)
            } else {
              // 如果没有数据，显示错误消息
              proxy?.$modal.msgError(getLangLabel('REPORT_DETAIL_NO_DATA'));
            }
          }
        }
      })
    }

    // 移除指定CSS文件的函数
    const  removeCss=(src:string)=>{
      let el;
      // 获取页面中所有的link标签
      let list=document.documentElement.getElementsByTagName('link');
      for(let i=list.length-1;i>=0;i--){
        let styleValue=list[i].getAttribute('stylesheet');
        console.log('styleValue--',styleValue)
        // 如果link标签的stylesheet属性包含指定的src，则标记该元素
        if(styleValue&&styleValue.indexOf(src)!==-1){el=list[i]}
      }
      console.log('el---',el,src)
      // 移除找到的CSS文件
      el&&document.documentElement.removeChild(el)
    }
    
    // 动态加载CSS文件的函数
    const loadCSS=(url:string)=> {
      // 创建link元素
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      // 将CSS文件添加到head中
      document.head.appendChild(link);
    }

    // 样式链接的引用
    const styleLink = ref(null);

    // 添加样式链接的函数
    const addStyle=()=> {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/style1.scss';
      document.head.appendChild(link);
      styleLink.value = link;
    }

    // 移除样式链接的函数
    const removeStyle=()=> {
      if (styleLink.value) {
        document.head.removeChild(styleLink.value);
        styleLink.value = null;
      }
    }
    
    // 监听全屏、非全屏状态变化
    watch(screening,(val)=>{
      // 当进入全屏播放状态时
      if(val){
        nextTick(()=>{
          addStyle()
        })
      }
      // 当退出全屏播放状态时
      else{
        removeStyle()
      }
    })

    // 组件挂载时的生命周期钩子
    onMounted(() => {
      // 初始化快照数据库
      snapshotStore.initSnapshotDatabase()
      // 设置可用的字体列表
      mainStore.setAvailableFonts()
      // 组件挂载时执行的逻辑
      // 注意：原来的键盘事件监听器和getDetail()调用被注释掉了
    })

    // 组件卸载时的生命周期钩子（被注释掉了）
    // onUnmounted(() => document.removeEventListener('keydown', keydownListener))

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
      updateViewportRatio,         // 更新画布比例的函数
      execPrev,                    // 执行上一页的函数
      execNext,                    // 执行下一页的函数
    }
  },
})
</script>

<style lang="scss">
#app {
  height: 100%;

}
</style>

