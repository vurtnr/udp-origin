<template>
  <!-- 放映屏幕主容器：包含基础视图和演讲者视图 -->
  <div class="pptist-screen">
    <!-- 基础视图模式：显示当前幻灯片和页面标题 -->
    <div v-if="viewMode === 'base'" style="height:100%">
      <!-- 页面标题显示区域：根据当前幻灯片标题和屏幕尺寸动态显示 -->
      <div class="show-pageTtile" :class="{'viewreport-title':currentSlide.pageTitle,'pageTit1680':is1680}" v-if="currentSlide.pageTitle">{{currentSlide.pageTitle}}</div>
      
      <!-- 基础视图组件：负责幻灯片的基本展示和交互 -->
      <BaseView :changeViewMode="changeViewMode"  />

      <!-- 页面描述工具栏：显示在屏幕底部，包含页面描述信息 -->
      <div class="tools-right" v-if="showPageDesc" :class="{ 'visible': mouseNearBottom }">
        {{!!pageDesc?pageDesc:setLangLabel('RP0001-85')}}
      </div>
    </div>

    <!-- 演讲者视图模式：提供更丰富的放映控制和备注显示 -->
    <PresenterView :changeViewMode="changeViewMode" v-else-if="viewMode === 'presenter'" />
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API相关模块导入
import {computed, defineComponent, onMounted, onUnmounted, ref, watch} from 'vue'
// 快捷键配置导入
import { KEYS } from '@/configs/hotkey'
// 放映相关Hook导入
import useScreening from '@/hooks/report/useScreening'

// 子组件导入：基础视图和演讲者视图
import BaseView from './BaseView.vue'
import PresenterView from './PresenterView.vue'
// 全屏功能工具导入
import {exitFullscreen, isFullscreen} from "@/utils/report/fullscreen";
// 状态管理Store导入
import {useScreenStore, useSlidesStore} from "@/store/report";
// 播放执行逻辑Hook导入
import useExecPlay from "@/views/report/Screen/hooks/useExecPlay";
// Pinia状态转响应式数据工具
import {storeToRefs} from "pinia";

// 本地存储Hook导入
import {useStorage } from "@/store/modules/useStorage";
// 国际化设置函数导入
import {setLangId} from "@/lang"

export default defineComponent({
  name: 'pptist-screen', // 组件名称：PPTIST屏幕组件
  components: {
    BaseView,      // 基础视图组件注册
    PresenterView, // 演讲者视图组件注册
  },
  setup() {
    // ========== 响应式状态定义 ==========
    
    // 视图模式状态：控制显示基础视图还是演讲者视图
    const viewMode = ref<'base' | 'presenter'>('base')

    // 屏幕状态管理Store
    const screenStore = useScreenStore()

    // ========== 视图切换功能 ==========
    
    /**
     * 切换视图模式
     * @param mode 目标视图模式：'base' 基础视图 | 'presenter' 演讲者视图
     */
    const changeViewMode = (mode: 'base' | 'presenter') => {
      viewMode.value = mode
    }

    // ========== 幻灯片状态引用 ==========
    
    // 从SlidesStore获取响应式状态
    const { slides, slideIndex,showPageDesc } = storeToRefs(useSlidesStore())

    // 幻灯片Store实例
    const slidesStore = useSlidesStore()
    // 当前幻灯片数据
    const { currentSlide } = storeToRefs(slidesStore)

    // ========== 缩放比例管理 ==========
    
    // 屏幕缩放比例：用于适配不同设备和分辨率
    const zoomRatio = ref(1);

    // ========== 页面描述控制 ==========
    
    // 页面描述显示标志位
    const pageDescFlag=ref(false)

    /**
     * 隐藏页面描述信息
     */
    const hidePageDesc=()=>{
      slidesStore.setShowPageDesc(false)
    }

    // ========== 国际化语言处理 ==========
    
    // 获取本地存储的国际化语言配置
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    /**
     * 根据语言ID获取对应的国际化文本
     * @param id 语言标识符
     * @returns 对应的国际化文本
     */
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    // ========== 语言配置变化监听 ==========
    
    // 监听本地存储中的语言配置变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    // ========== 播放执行逻辑Hook ==========
    
    // 使用播放执行Hook，获取所有播放相关的方法和状态
    const {
      autoPlayTimer,           // 自动播放定时器
      autoPlay,               // 开始自动播放
      closeAutoPlay,          // 停止自动播放
      mousewheelListener,     // 鼠标滚轮事件监听
      touchStartListener,     // 触摸开始事件监听
      touchEndListener,       // 触摸结束事件监听
      turnPrevSlide,          // 切换到上一张幻灯片
      turnNextSlide,          // 切换到下一张幻灯片
      turnSlideToIndex,       // 跳转到指定索引的幻灯片
      turnSlideToId,          // 跳转到指定ID的幻灯片
      execPrev,               // 执行上一页操作（包含动画处理）
      execNext,               // 执行下一页操作（包含动画处理）
      animationIndex,         // 当前动画执行索引
    } = useExecPlay()

    // ========== 计算属性定义 ==========
    
    /**
     * 计算当前幻灯片的页面描述文本
     * 如果有页面描述则显示，否则显示默认文本
     */
    const pageDesc = computed(() => currentSlide.value?.pageDesc || '')

    // 鼠标是否靠近屏幕底部：用于控制页面描述工具栏的显示
    const mouseNearBottom=ref(true)

    // ========== 键盘事件处理 ==========
    
    /**
     * 快捷键退出放映事件监听
     * @param e 键盘事件对象
     */
    const keydownListener = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase()
      if (key === KEYS.ESC) exitScreening()
    }

    /**
     * 快捷键翻页事件监听（上下方向键和PageUp/PageDown）
     * @param e 键盘事件对象
     */
    const keydownListenerUpDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase()
      if (key === KEYS.UP || key === KEYS.PAGEUP) execPrev()
      else if (key === KEYS.DOWN || key === KEYS.PAGEDOWN
      ) execNext()
    }

    // ========== 生命周期钩子 ==========
    
    onMounted(() => {
      // 设置初始缩放比例：Mac系统使用1倍，其他系统使用设备像素比
      zoomRatio.value = /macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;

      // 监听窗口尺寸变化，动态调整缩放比例
      window.addEventListener('resize', () => {
        zoomRatio.value = /macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;
      });

      // 注册键盘事件监听器
      document.addEventListener('keydown', keydownListener)
      document.addEventListener('keydown', keydownListenerUpDown)
    })
    
    onUnmounted(() =>{
      // 清理事件监听器，防止内存泄漏
      document.removeEventListener('keydown', keydownListenerUpDown)
      document.removeEventListener('keydown', keydownListener)
    } )

    // ========== 放映控制功能 ==========
    
    /**
     * 退出放映状态
     * 1. 设置ScreenStore的screening状态为false
     * 2. 如果当前处于全屏状态，则退出全屏
     */
    const exitScreening = () => {
      screenStore.setScreening(false)
      if (isFullscreen()) exitFullscreen()
    }

    // ========== 页面跳转功能 ==========
    
    // 跳转页码输入值
    let jumpNum = ref(1);
    
    /**
     * 执行页面跳转
     * 将jumpNum的值限制在有效范围内，然后跳转到对应页面
     */
    const jumpPage = () => {
      if (jumpNum.value > slides.value.length) {
        jumpNum.value = slides.value.length
      }
      if (jumpNum.value < 1) {
        jumpNum.value = 1
      }
      turnSlideToIndex(jumpNum.value - 1);
    }

    // ========== 底部菜单控制 ==========
    
    /**
     * 显示底部操作菜单
     */
    const showBomMenu=()=>{
      mouseNearBottom.value=true
    }

    /**
     * 隐藏底部操作菜单
     */
    const hideBomMenu=()=>{
      mouseNearBottom.value=false
    }

    // ========== 分辨率适配 ==========
    
    /**
     * 判断是否为1680或相关分辨率
     * 用于特定分辨率下的UI适配
     */
    const is1680=computed(()=>{
      if(window.innerWidth===1674 || window.innerWidth===1680){return window.innerWidth===1674 || window.innerWidth===1680}
      if(window.innerWidth===1440 || window.innerWidth===1434){return window.innerWidth===1440 || window.innerWidth===1434}
    })

    /**
     * 计算窗口宽度（考虑缩放比例）
     */
    const windowWid=computed(()=>window.innerWidth*zoomRatio.value)

    // ========== 返回模板需要的数据 ==========
    return {
      viewMode,                    // 当前视图模式
      changeViewMode,             // 切换视图模式的方法
      exitScreening,              // 退出放映的方法
      pageDesc,                   // 当前页面描述文本
      execPrev,                   // 执行上一页
      execNext,                   // 执行下一页
      slideIndex,                 // 当前幻灯片索引
      turnSlideToIndex,           // 跳转到指定索引
      jumpPage,                   // 页面跳转方法
      jumpNum,                    // 跳转页码输入值
      currentSlide,               // 当前幻灯片数据
      mouseNearBottom,            // 鼠标是否在底部
      showBomMenu,                // 显示底部菜单
      hideBomMenu,                // 隐藏底部菜单
      is1680,                     // 是否为特定分辨率
      zoomRatio,                  // 缩放比例
      windowWid,                  // 窗口宽度
      pageDescFlag,               // 页面描述标志位
      showPageDesc,               // 是否显示页面描述
      hidePageDesc,               // 隐藏页面描述
      setLangLabel                // 获取国际化文本的方法
    }
  },
})
</script>

<!-- 全局样式：覆盖应用级别的样式 -->
<style lang="scss">
html #app{
  overflow-y: hidden; /* 隐藏垂直滚动条，用于全屏放映模式 */
}
.note {
  background: rgba(31, 32, 33, 0.5)!important; /* 备注提示背景：半透明黑色 */
  font-size: 20px !important;                   /* 备注文字大小 */
  color: #fff !important;                       /* 备注文字颜色：白色 */
  left:0!important;                             /* 左边距：0 */
  bottom:60px!important;                        /* 底部距离：60px */
  border: 0 !important;                         /* 边框：无 */
  border-radius: 0 !important;                  /* 圆角：无 */
  box-shadow:none;                              /* 阴影：无 */
}
/* 隐藏备注提示的箭头 */
.el-popper.note[data-popper-placement^=top] .el-popper__arrow:before{
   display: none;
}
</style>

<!-- 组件局部样式 -->
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* ========== 放映屏幕主容器样式 ========== */
.pptist-screen {
  width: 100%;   /* 宽度：100% */
  height: 100%;  /* 高度：100% */
}

/* ========== 工具栏样式 ========== */
.tools-right{
  /* 工具栏内按钮样式 */
  .el-button{
    min-height: 40px; /* 最小高度：40px */
  }
  /* 关闭按钮样式 */
  span{
    position: absolute; /* 绝对定位 */
    right:10px;         /* 右边距：10px */
    top:10px;           /* 顶部边距：10px */
    cursor: pointer;     /* 鼠标样式：指针 */
  }
}

/* ========== 底部工具栏样式 ========== */
.tools-right {
  height: 60px;                    /* 高度：60px */
  overflow-y: auto;               /* 垂直滚动：自动 */
  position: absolute;             /* 绝对定位 */
  bottom: 0;                      /* 底部对齐 */
  right: 0;                       /* 右边对齐 */
  z-index: 5;                     /* 层级：5 */
  transition: bottom $transitionDelay; /* 底部过渡动画 */
  width:100%;                     /* 宽度：100% */
  display: flex;                  /* 布局：弹性盒子 */
  justify-content: center;        /* 主轴对齐：居中 */
  background: rgba(0, 0, 0, 0.7); /* 背景：半透明黑色 */
  padding: 10px;                  /* 内边距：10px */
  align-items: cener;             /* 交叉轴对齐：居中（注意：原文有拼写错误） */
  color: #fff;                    /* 文字颜色：白色 */
  /* 工具栏内按钮样式重置 */
  .el-button{
    border: 0!important;          /* 边框：无 */
  }
  /* 工具按钮基础样式 */
  .tool-btn {
    cursor: pointer;              /* 鼠标样式：指针 */

    &:hover {
      /* 悬停状态：无额外样式 */
    }
    /* 工具按钮之间的间距 */
    & + .tool-btn {
      margin-left: 8px;           /* 左边距：8px */
    }
  }
  /* 工具栏显示状态 */
  &.visible {
    bottom: 0;                    /* 底部对齐 */
  }

  /* 工具栏上方的透明触发区域 */
  &::after {
    content: '';                  /* 内容：空 */
    width: 100%;                  /* 宽度：100% */
    height: 66px;                 /* 高度：66px */
    position: absolute;           /* 绝对定位 */
    left: 0;                      /* 左边对齐 */
    top: -66px;                   /* 顶部位置：-66px */
  }

  /* 工具栏内容区域 */
  .content {
    width: 100%;                  /* 宽度：100% */
    height: 100%;                 /* 高度：100% */
    display: flex;                /* 布局：弹性盒子 */
    justify-content: center;      /* 主轴对齐：居中 */
    align-items: center;          /* 交叉轴对齐：居中 */
    border-radius: $borderRadius; /* 圆角：使用变量 */
    font-size: 25px;              /* 字体大小：25px */
    background-color: #fff;       /* 背景：白色 */
    color: $textColor;            /* 文字颜色：使用变量 */
    padding: 8px 10px;            /* 内边距：8px 10px */
    box-shadow: 0 2px 12px 0 rgb(56 56 56 / 20%); /* 阴影效果 */
    border: 1px solid #e2e6ed;    /* 边框：浅灰色 */
  }
}

/* ========== 退出全屏按钮样式 ========== */
.exitFull{
  padding: 19px;                              /* 内边距：19px */
  background: var(--el-color-primary)         /* 背景色：主题色 */
              url("@/assets/report/exitFull.svg") /* 背景图：退出全屏图标 */
              center center no-repeat;        /* 背景位置：居中 */
  background-size: 65% 65%;                   /* 背景大小：65% */
}

/* ========== 显示页面提示信息按钮样式 ========== */
.show-pageTipMessage{
  background: var(--el-color-primary)         /* 背景色：主题色 */
              url("@/assets/report/textIcon.svg") /* 背景图：文字图标 */
              -15px 7px no-repeat;           /* 背景位置：偏移显示 */
  background-size: 62% 62%;                   /* 背景大小：62% */
  padding-left: 35px;                         /* 左内边距：35px */
  color:#fff;                                 /* 文字颜色：白色 */
  display: flex;                              /* 布局：弹性盒子 */
  align-items: center;                        /* 交叉轴对齐：居中 */
}

/* ========== 上一页/下一页按钮样式 ========== */
.tools-right .pageUp,.tools-right .pageDown{
  background: transparent;                    /* 背景：透明 */
  border:1px solid rgba(94, 94, 94, 1)!important; /* 边框：灰色 */
  color: #c9c9c9;                            /* 文字颜色：浅灰色 */
  &:hover{
    color: #fff;                             /* 悬停时文字颜色：白色 */
  }
}

/* ========== 页面控制区域样式 ========== */
.pageCon{
  margin-left: 40px;                         /* 左边距：40px */
  font-size: 16px;                           /* 字体大小：16px */
  color: #c9c9c9;                           /* 文字颜色：浅灰色 */
  display: flex;                             /* 布局：弹性盒子 */
  align-items: center;                       /* 交叉轴对齐：居中 */
  margin-bottom: 0;                          /* 下边距：0 */
  padding-bottom:0;                          /* 下内边距：0 */

  /* 当前页码显示区域 */
  .currentPageSize{
    margin-right: 20px;                      /* 右边距：20px */
  }
  /* 输入框样式 */
  .el-input{
    margin: 0 10px;                          /* 外边距：0 10px */
  }
  /* 小尺寸输入框包装器样式 */
  .el-input--small .el-input__wrapper {
    padding: 1px 7px;                        /* 内边距：1px 7px */
    min-height: 38px;                        /* 最小高度：38px */
  }
}

/* ========== 报告标题样式 ========== */
.viewreport-title {
  height: 40px;                             /* 高度：40px */
  color: #333;                              /* 文字颜色：深灰色 */
  font-size: 26px;                          /* 字体大小：26px */
  font-family: '微软雅黑';                  /* 字体：微软雅黑 */
  font-weight: bold;                        /* 字体粗细：粗体 */
  margin-left: 62px;                        /* 左边距：62px */
  margin-top: 20px;                         /* 顶部边距：20px */
  position: fixed;                          /* 位置：固定定位 */
  display: flex;                            /* 布局：弹性盒子 */
  align-items: center;                      /* 交叉轴对齐：居中 */
  z-index: 11;                              /* 层级：11 */
  /* 1680分辨率适配 */
  &.pageTit1680{
    margin-left: 0;                         /* 左边距：0 */
  }
  /* 标题前的蓝色竖条装饰 */
  &:before{
    margin-right: 10px;                     /* 右边距：10px */
    content: "";                            /* 内容：空 */
    display: inline-block;                  /* 显示：行内块 */
    width: 4px;                             /* 宽度：4px */
    height: 40px;                           /* 高度：40px */
    background-color: rgba(22, 119, 255, 1); /* 背景色：蓝色 */
  }
}
</style>