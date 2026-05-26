<template>
  <div class="base-view" :class="{ 'laser-pen': laserPen }">
    <div class="show-title-head" v-if="showScreenTitle">
      <div class="logo">{{reportName}}</div>
<!--      <div @click="closeTitle"><span class="icon iconfont icon-delCom"></span></div>-->
    </div>
    <ScreenSlideList
      :slideWidth="slideWidth"
      :slideHeight="showScreenTitle?slideHeight-44:slideHeight"
      :animationIndex="animationIndex"
      :turnSlideToId="turnSlideToId"
      :manualExitFullscreen="manualExitFullscreen"
      @wheel="$event => screenSlideOpen?mousewheelListener($event):null"
      @touchstart="$event => touchStartListener($event)"
      @touchend="$event => touchEndListener($event)"
      v-contextmenu="contextmenus"
    />

    <SlideThumbnails v-if="slideThumbnailModelVisible" :turnSlideToIndex="turnSlideToIndex" @close="slideThumbnailModelVisible = false" />
    <WritingBoardTool :slideWidth="slideWidth" :slideHeight="slideHeight" v-if="writingBoardToolVisible" @close="writingBoardToolVisible = false" />

  </div>

</template>

<script lang="ts">
import {computed, defineComponent, PropType, ref, watch} from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { ContextmenuItem } from '@/components/report/Contextmenu/types'
import { enterFullscreen } from '@/utils/report/fullscreen'
import useScreening from '@/hooks/report/useScreening'
import useExecPlay from './hooks/useExecPlay'
import useSlideSize from './hooks/useSlideSize'
import useFullscreen from './hooks/useFullscreen'

import ScreenSlideList from './ScreenSlideList.vue'
import SlideThumbnails from './SlideThumbnails.vue'
import WritingBoardTool from './WritingBoardTool.vue'

import {useStorage } from "@/store/modules/useStorage";
import {setLangId} from "@/lang"

export default defineComponent({
  name: 'screen',
  components: {
    ScreenSlideList,
    SlideThumbnails,
    WritingBoardTool,
  },
  props: {
    changeViewMode: {
      type: Function as PropType<(mode: 'base' | 'presenter') => void>,
      required: true,
    },
  },
  setup(props) {
    const { slides, slideIndex,screenSlideOpen,showScreenTitle,reportName } = storeToRefs(useSlidesStore())

    const {
      autoPlayTimer,
      autoPlay,
      closeAutoPlay,
      mousewheelListener,
      touchStartListener,
      touchEndListener,
      turnPrevSlide,
      turnNextSlide,
      turnSlideToIndex,
      turnSlideToId,
      execPrev,
      execNext,
      animationIndex,
    } = useExecPlay()

    const { slideWidth, slideHeight } = useSlideSize()
    const { exitScreening } = useScreening()
    const { fullscreenState, manualExitFullscreen } = useFullscreen()

    const rightToolsVisible = ref(false)
    const writingBoardToolVisible = ref(false)
    const slideThumbnailModelVisible = ref(false)
    const laserPen = ref(false)

    //获取国际化缓存
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    //国际化语言赋值
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    //监听缓存变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    //鼠标右键操作功能
    const contextmenus = (): ContextmenuItem[] => {
      return [
        {
          text: setLangLabel('RP0001-57'),
          subText: '↑ ←',
          disable: slideIndex.value <= 0,
          handler: () => turnPrevSlide(),
        },
        {
          text: setLangLabel('RP0001-58'),
          subText: '↓ →',
          disable: slideIndex.value >= slides.value.length - 1,
          handler: () => turnNextSlide(),
        },
        {
          text: setLangLabel('RP0001-62'),
          disable: slideIndex.value === 0,
          handler: () => turnSlideToIndex(0),
        },
        {
          text: setLangLabel('RP0001-63'),
          disable: slideIndex.value === slides.value.length - 1,
          handler: () => turnSlideToIndex(slides.value.length - 1),
        },
        { divider: true },
        {
          text: setLangLabel('RP0001-64'),
          handler: () => rightToolsVisible.value = true,
        },
        {
          text: setLangLabel('RP0001-65'),
          handler: () => slideThumbnailModelVisible.value = true,
        },
        {
          text: setLangLabel('RP0001-66'),
          handler: () => writingBoardToolVisible.value = true,
        },
        {
          text: setLangLabel('RP0001-67'),
          handler: () => props.changeViewMode('presenter'),
        },
        { divider: true },
        {
          text: autoPlayTimer.value ? setLangLabel('RP0001-70') : setLangLabel('RP0001-68'),
          handler: autoPlayTimer.value ? closeAutoPlay : autoPlay,
        },
        {
          text: setLangLabel('RP0001-69'),
          subText: 'ESC',
          handler: exitScreening,
        },
      ]
    }

    const slidesStore = useSlidesStore()
    const { currentSlide} = storeToRefs(slidesStore)

    //页面描述
    const pageDesc = computed(() => currentSlide.value?.pageDesc || '')

    //显示备注
    const showRemark = (remark: string) => {
      if (remark) {
        ElMessage({
          message: remark,
          type: 'info',
          duration: 2000,
          showClose:true
        })
      }
    }
    //跳转到第几页
    let jumpNum = ref(1);
    const jumpPage = () => {
      if (jumpNum.value > slides.value.length) {
        jumpNum.value = slides.value.length
      }
      if (jumpNum.value < 1) {
        jumpNum.value = 1
      }
      turnSlideToIndex(jumpNum.value - 1);
    }
    return {
      slides,
      slideIndex,
      slideWidth,
      slideHeight,
      mousewheelListener,
      touchStartListener,
      touchEndListener,
      animationIndex,
      contextmenus,
      execPrev,
      execNext,
      turnSlideToIndex,
      turnSlideToId,
      slideThumbnailModelVisible,
      writingBoardToolVisible,
      rightToolsVisible,
      fullscreenState,
      exitScreening,
      enterFullscreen,
      manualExitFullscreen,
      laserPen,
      showRemark,
      jumpNum,
      jumpPage,
      pageDesc,
      screenSlideOpen,
      showScreenTitle,
      reportName
    }
  },
})
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.base-view {
  width: 100%;
  height: 100%;

  &.laser-pen {
    cursor: url(data:image/png;base64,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) 20 20, default !important;
  }
}
.tools-right {
  height: 66px;
  position: fixed;
  bottom: -66px;
  right: 0;
  z-index: 5;
  padding: 8px;
  transition: bottom $transitionDelay;

  &.visible {
    bottom: 0;
  }

  &::after {
    content: '';
    width: 100%;
    height: 66px;
    position: absolute;
    left: 0;
    top: -66px;
  }

  .content {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: $borderRadius;
    font-size: 25px;
    background-color: #fff;
    color: $textColor;
    padding: 8px 10px;
    box-shadow: 0 2px 12px 0 rgb(56 56 56 / 20%);
    border: 1px solid #e2e6ed;
  }

  .tool-btn {
    cursor: pointer;

    &:hover, &.active {
      color: $themeColor;
    }

    & + .tool-btn {
      margin-left: 15px;
    }
  }
  .page-number {
    font-size: 13px;
    padding: 8px 12px;
    cursor: pointer;
  }
}
.exitFull{
  padding: 19px;
  background: var(--el-color-primary) url("@/assets/report/exitFull.svg") center center no-repeat;
  background-size: 65% 65%;
}
.tools-left{
  .el-button{
    min-height: 40px;
  }
}
.show-pageTipMessage{
  background: var(--el-color-primary) url("@/assets/report/textIcon.svg") -15px 7px no-repeat;
  background-size: 62% 62%;
  padding-left: 35px;
  color:#fff;
  display: flex;
  align-items: center;
}
.pageUp,.pageDown{
  font-size: 16px;
  color:#333
}
.pageCon{
  margin-left: 40px;
  font-size: 16px;
  color: #171A1D;
  display: flex;
  align-items: center;
  margin-bottom: 0;
  padding-bottom:0;
  .currentPageSize{
    margin-right: 20px;
  }
  .el-input{
    margin: 0 10px;
  }
  .el-input--small .el-input__wrapper {
    padding: 1px 7px;
    min-height: 38px;

  }
}
.show-title-head{ height: 44px;}
.show-title-head{
  height: 44px;
  position: relative;
  width: 100%;
  z-index: 11;
  background: #fff;
  box-shadow: 0 1px 4px 0 rgb(56 56 56 / 20%);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  .icon-delCom{
    font-size: 24px;
    color: #868889;
    margin: 0 8px 0 0;
  }
  .logo {
    display: flex;
    align-items: center;
    &:before{
      display: inline-block;
      content: "";
      margin: 0 10px;
      width: 101px;
      height: 26px;
      background: url("@/assets/logo/Logo.png") left top no-repeat;
      background-size: 100% 100%;
    }
  }

}
</style>
