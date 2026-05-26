<template>
  <!--  VIEWPORT_SIZE * viewportRatio:{{VIEWPORT_SIZE * viewportRatio}}-->

  <div
    class="screen-slide"
    :style="{
      width: VIEWPORT_SIZE + 'px',
      height: VIEWPORT_SIZE * viewportRatio+ 'px',
      transform: `scale(${scale})`,
      //transform: viewportRatio===0.75?`scale(${scale[0]-0.06},${scale[1]-0.06})`:`scale(${scale[0]-0.09},${scale[1]-0.09})`,
      //transform: is1680?`scale(${scale})`:viewportRatio===0.75?`scale(${scale[0]-0.06},${scale[1]-0.06})`:`scale(${scale[0]-0.09},${scale[1]-0.09})`,
    }"
  >
    <div class="arrow-up" @click="execPrev"></div>
    <div class="arrow-down" @click="execNext"></div>
    <!-- <iframe v-if="isReportSlide" width="100%" height="100%" :src="slide.elements[0].url" frameborder="0"></iframe> -->
    <div v-if="isReportSlide" style="width: 100%;height: 100%;">
      <iframe v-if="slide.elements[0].formStatus == '12' && slide.elements[0].authFlag == '2'
        && slide.elements[0].yonghongAuthFlag !== '0' && slide.elements[0].yonghongAuthFlag !== '1' && slide.elements[0].jubaoAuthFlag !== '0'" width="100%" height="100%" :src="slide.elements[0].url" frameborder="0">
      </iframe> 

      <div v-else-if="slide.elements[0].formStatus == '12' && slide.elements[0].authFlag == '2' && slide.elements[0].yonghongAuthFlag == '0'" 
      class="background tipYu">{{ slide.elements[0].name }}：{{ getLangLabel('DATA-WGY-WORKBENCH-007') }}
      </div>
      <div v-else-if="slide.elements[0].formStatus == '12' && slide.elements[0].authFlag == '2' && slide.elements[0].yonghongAuthFlag == '1'"
      class="background tipYu">{{ slide.elements[0].name }}：{{ getLangLabel('DATA-WGY-WORKBENCH-008') }}</div>

      <div v-else-if="slide.elements[0].formStatus == '12' && slide.elements[0].authFlag == '2' && slide.elements[0].jubaoAuthFlag == '0'"
      class="background tipYu">{{ slide.elements[0].name }}：{{ getLangLabel('DATA-WGY-WORKBENCH-046') }}</div>
    </div>
    <template v-else>
      <div class="background" :style="{ ...backgroundStyle }"></div>
      <ScreenElement
        v-for="(element, index) in slide.elements"
        :key="element.id"
        :elementInfo="element"
        :elementIndex="index + 1"
        :animationIndex="animationIndex"
        :turnSlideToId="turnSlideToId"
        :manualExitFullscreen="manualExitFullscreen"
      />
    </template>
  </div>
</template>

<script lang="ts">
import { computed, PropType, defineComponent, provide } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { Slide } from '@/types/report/slides'
import { injectKeySlideId } from '@/types/report/injectKey'
import { VIEWPORT_SIZE } from '@/configs/canvas'
import useSlideBackgroundStyle from '@/hooks/report/useSlideBackgroundStyle'
import useExecPlay from "@/views/report/Screen/hooks/useExecPlay";
import useLanguage from "@/configs/language";
const {
  execPrev,
  execNext
} = useExecPlay()

import ScreenElement from './ScreenElement.vue'

export default defineComponent({
  name: 'screen-slide',
  components: {
    ScreenElement,
  },
  props: {
    slide: {
      type: Object as PropType<Slide>,
      required: true,
    },
    scale: {
      type: Array,
      required: true,
    },
    animationIndex: {
      type: Number,
      required: true,
    },
    turnSlideToId: {
      type: Function as PropType<(id: string) => void>,
      required: true,
    },
    manualExitFullscreen: {
      type: Function as PropType<() => void>,
      required: true,
    },
  },
  setup(props) {
    const { viewportRatio } = storeToRefs(useSlidesStore())

    const { getLangLabel } = useLanguage();

    const background = computed(() => props.slide.background)
    const { backgroundStyle } = useSlideBackgroundStyle(background)


    const is1680=computed(()=>{
      if(window.innerWidth===1674 || window.innerWidth===1680){return window.innerWidth===1674 || window.innerWidth===1680}
      if(window.innerWidth===1440 || window.innerWidth===1434){return window.innerWidth===1440 || window.innerWidth===1434}
    })

  //获取报表页面
  const isReportSlide = computed(() => {
    if (!props.slide || !props.slide.elements || props.slide.elements.length === 0 || props.slide.elements.length > 1) {
      return false;
    }
    return props.slide.elements[0].type === 'report';
  });
    const slideId = computed(() => props.slide.id)
    provide(injectKeySlideId, slideId)

    //浏览器适配分辨率调整显示
    const transform=()=>{
      let transform=ref('');
      if(window.innerWidth===1674){
        transform.value=`scale(${props.scale})`
      }
      else{
        transform.value=viewportRatio.value===0.75?`scale(${props.scale[0]-0.06},${props.scale[1]-0.06})`:`scale(${props.scale[0]-0.09},${props.scale[1]-0.09})`
      }
      return transform.value
    }

    return {
      backgroundStyle,
      VIEWPORT_SIZE,
      viewportRatio,
      transform,
      is1680,
      execPrev,
      execNext,
      isReportSlide,
      getLangLabel
    }
  },
})
</script>

<style lang="scss" scoped>
.screen-slide {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  overflow: hidden;
  &:hover{
    .arrow-up,.arrow-down{
      display: flex;
    }
  }
}
.background {
  width: 100%;
  height: 100%;
  background-position: center;
  position: absolute;
}
.tipYu{
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 32px;
}
.screenHor{
  left:70px;
}
.screenVer{
  left:70px;
}
.leftInher{
  left:0!important;
}
.arrow-up,.arrow-down{
  position: absolute;
  top:calc((100% - 35px)/2);
  width:35px;
  height:35px;
  border-radius: 20px;
  background: rgba(31, 45, 61, 0.11);
  border: 1px solid rgba(255, 255, 255, 0.21);;
  z-index:100000;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  &:before{
    width:20px;
    height:20px;
    content: "";
    display: inline-block;
  }
  &:hover{
    background: rgba(31, 45, 61, 0.21);
  }
}
.arrow-up{
  left:20px;
  &:before{
    background:url("@/assets/report/arrow-left-line.svg") center center no-repeat;
  }
}
.arrow-down{
  right:20px;
  &:before{
    background:url("@/assets/report/arrow-right-line.svg") center center no-repeat;
  }
}
</style>
