<template>
  <div class="screen-slide-list new-layout-cont-left" :class="showScreenTitle ? 'newHei' : ''">
    <div>

      <div ref="targetRef" class="button-box moveable-area" @click="openBox">
        <span class="operate-text">{{ getLangLabel('RP0001-60') }}</span>
        <ul class="button-list button-list-show" :class="lang == 'en' && 'en-list'" v-if="isOpen"
          @mouseleave="isOpen = false">
          <li @click="execPrevList()">{{ getLangLabel('RP0001-57') }}</li>
          <li @click="execNextList()">{{ getLangLabel('RP0001-58') }}</li>
          <li @click="exitScreening()">{{ getLangLabel('RP0001-59') }}</li>
        </ul>

      </div>
      <Moveable :dragTarget="'.moveable-area'" :target="targetRef" :draggable="true" :snappable="true" :bounds="bounds"
        @drag="onDrag" @dragEnd="onDragEnd" @onClick="openBox" />
    </div>
    <el-tooltip :visible="visible" class="box-item focusing" effect="dark" content="展开" placement="right">
      <template #content>
        <span>展开</span>
      </template>
      <span class="show-slide-list" @click="showSlide" @mouseover="mouseover" @mouseout="mouseout"></span>
    </el-tooltip>
    <div>
      <Thumbnails :isNeedPreLoad="true" class="layout-content-left screen-slide-left" :isView="false"
        :isShowAddBtn="false" v-if="showCon" @mouseleave="hideSlideCon" @mouseover="showSlideCon" />

      <el-tooltip class="box-item" effect="dark" :content="showCon ? '关闭' : '展开'" placement="right">
        <span class="show-slide-list" :class="showCon ? 'arrow-left' : 'arrow-right'" @click="showSlide">
          <span class="icon iconfont icon-fanhui"></span>
        </span>
      </el-tooltip>

    </div>
    <template v-for="(slide, index) in visibleSlides" :key="slide.id">
      <div :class="[
        'slide-item',
        `turning-mode-${slide.turningMode || 'slideY'}`,
        {
          'current': index === slideIndex,
          'before': index < slideIndex,
          'after': index > slideIndex,
          'hide': (index === slideIndex - 1 || index === slideIndex + 1) && slide.turningMode !== currentSlide.turningMode,
        }
      ]" v-show="Math.abs(slideIndex - index) < 2 || slide.animations?.length">
        <div v-show="isMove" class="isMove" :style="{
          position: 'absolute',
          width: '100%',
          height: '100%',
          zIndex: 1880
        }"></div>
        <div class="slide-content" :style="{
          width: slideWidth + 'px',
          height: slideHeight + 'px',
        }" v-show="Math.abs(slideIndex - index) < 2 || slide.animations?.length">
          <div class="iframePage" :style="{ width: slideWidth + 'px', height: slideHeight + 'px' }">
            <div class="handlerLeft"></div>
            <div class="handlerTop"></div>
            <ScreenSlide :slide="slide" :scale="scale" :animationIndex="animationIndex" :turnSlideToId="turnSlideToId"
              :manualExitFullscreen="manualExitFullscreen" />
          </div>

        </div>
      </div>
    </template>

  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, provide } from 'vue'
import { storeToRefs } from 'pinia'
import { useScreenStore, useSlidesStore } from '@/store/report'
import { injectKeySlideScale } from '@/types/report/injectKey'
import { VIEWPORT_SIZE } from '@/configs/canvas'
import Thumbnails from '@/views/report/Editor/Thumbnails/index.vue'
import DraggableSidebar from "@/components/DraggableSidebar/index"
import Moveable from "vue3-moveable";

import ScreenSlide from './ScreenSlide.vue'
import router from '@/router'
import useExecPlay from "@/views/report/Screen/hooks/useExecPlay";
import { exitFullscreen, isFullscreen } from "@/utils/report/fullscreen";

import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

export default defineComponent({
  name: 'screen-slide-list',
  components: {
    ScreenSlide,
    Thumbnails,
    DraggableSidebar,
    Moveable
  },
  props: {
    slideWidth: {
      type: Number,
      required: true,
    },
    slideHeight: {
      type: Number,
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
    const { slides, slideIndex, currentSlide, viewportRatio, screenSlideOpen, showScreenTitle, showPageDesc } = storeToRefs(useSlidesStore())
    const screenStore = useScreenStore();
    const { screening } = storeToRefs(screenStore)
    const slidesStore = useSlidesStore()
    const {
      execPrev,
      execNext,
      animationIndex,
    } = useExecPlay();

    // 过滤隐藏页面，只显示 pageShow !== "0" 的幻灯片
    const visibleSlides = computed(() => {
      return slides.value.filter(slide => slide.pageShow !== "0")
    })

    watch(screening, () => {
      showCon.value = false
    })

    const lang = localStorage.getItem('userLang');
    // 退出放映状态
    const exitScreening = () => {
      screenStore.setScreening(false)
      if (isFullscreen()) exitFullscreen()
      isOpen.value = false;
    }
    //上一页
    const execPrevList = () => {
      execPrev();
      isOpen.value = false;
    }
    //下一页
    const execNextList = () => {
      execNext();
      isOpen.value = false;
    }

    const showCon = ref(false);

    const isMove = ref(false);
    const threshold = 5;//距离屏幕右侧的距离

    // 鼠标移动事件处理函数
    const handleMouseMove = (e: any) => { // any - 鼠标移动事件对象，包含clientX等属性
      const windowWidth = window.innerWidth;
      const distanceToRight = windowWidth - e.clientX;

      // 当鼠标距离右侧小于阈值时显示侧边栏，否则隐藏
      if (distanceToRight <= threshold) {
        showCon.value = true
      }
      //showCon.value = distanceToRight <= threshold;
    };

    const targetRef = ref(null);
    const bounds = { "left": 0, "top": 0, "right": 0, "bottom": 0, "position": "css" };

    //拖转阻止X轴方向的移动，只允许Y轴移动
    const onDrag = (e: any) => { // any - 拖拽事件对象，包含translate等属性
      // 阻止X轴方向的移动，只允许Y轴移动
      e.target.style.transform = `translate(0, ${e.translate[1]}px)`;
      isMove.value = true
    };

    const isOpen = ref(false)

    const onDragEnd = () => {
      isMove.value = false
    }
    //显示缩略图
    const showThumbnails = () => {
      // this.$emit('showThumbnails',true);
      isOpen.value = false;
      showSlide()
    }
    //隐藏页面描述内容
    const hidePageDescList = () => {
      slidesStore.setShowPageDesc(false);
      isOpen.value = false;
    }

    const centerDialogVisible = ref(false)
    const flag = ref('');

    //页面画布比例调整
    const scale = computed(() => {
      if (viewportRatio.value == 0.5625) {
        return [props.slideWidth / VIEWPORT_SIZE, (props.slideWidth - 88) / VIEWPORT_SIZE];
      } else {
        return [props.slideWidth / VIEWPORT_SIZE, props.slideWidth / VIEWPORT_SIZE]
      }
    })

    provide(injectKeySlideScale, scale)

    //开始移动
    const startMove = (flag: boolean) => {
      isMove.value = flag
    }
    //结束移动
    const endtMove = (flag: boolean) => {
      isMove.value = flag
    }

    //跳转详情页面
    const goToLink = () => {
      const href = router.resolve({
        path: '/subscription/detail',
        query: { id: currentSlide.value.serviceId, pageType: 'dy' },
      }).href;
      window.open(href, "_blank");
    }

    watch(currentSlide, () => {
      if (currentSlide.value.pageType == '0' && currentSlide.value.formStatus !== '12') {
        // 报表名称：该报表已下架
        flag.value = '0';
        //centerDialogVisible.value = true;
      } else if (currentSlide.value.pageType == '0' && currentSlide.value.authFlag !== '2') {
        // 报表名称：您暂无该报表权限，请申请【链接报表详情】后再进行使用
        flag.value = '1';
        //centerDialogVisible.value = true;
      } else {
        flag.value = '';
        //centerDialogVisible.value = false;
      }
    })

    watch(isOpen, (newVal, oldVal) => {
      isOpen.value = newVal
    })

    //鼠标弹起
    const mouseup = () => {
      isMove.value = false
    }
    const mousedown = () => {
      isMove.value = true
    }
    //监听鼠标变化
    const resizeHandlerListener = () => {
      setTimeout(() => {
        let elementNodeListOf = document.querySelectorAll('.operate-resize-handler');
        elementNodeListOf.forEach((item: any) => { // any - DOM元素对象，resize-handler元素
          item.removeEventListener('mouseup', mouseup);
          item.addEventListener('mouseup', mouseup);
          item.removeEventListener('mousedown', mousedown);
          item.addEventListener('mousedown', mousedown);
        });
      }, 100)
    }

    onMounted(() => {
      // 监听鼠标移动事件
      window.addEventListener('mousemove', handleMouseMove);

      resizeHandlerListener();
      if (currentSlide.value.pageType == '0' && currentSlide.value.formStatus !== '12') {
        // 报表名称：该报表已下架
        flag.value = '0';
        //centerDialogVisible.value = true;
      } else if (currentSlide.value.pageType == '0' && currentSlide.value.authFlag !== '2') {
        // 报表名称：您暂无该报表权限，请申请【链接报表详情】后再进行使用
        flag.value = '1';
        //centerDialogVisible.value = true;
      } else {
        flag.value = '';
        //centerDialogVisible.value = false;
      }

    })
    const visible = ref(false)

    //显示页面
    const showSlide = () => {

      showCon.value = !showCon.value;
      visible.value = false;
      if (showCon.value) { slidesStore.updateScreenSlideOpen(false) }
      else {
        slidesStore.updateScreenSlideOpen(true)
      }

    }
    //隐藏处理
    const hideSlideCon = () => {
      showCon.value = false;
    }
    //显示处理
    const showSlideCon = () => {
      showCon.value = true;
    }

    //显示页面描述
    const showPageDescList = () => {
      slidesStore.setShowPageDesc(true);
      isOpen.value = false;
    }

    const mouseover = () => {
      visible.value = true
    }

    const mouseout = () => {
      visible.value = false
    }

    //点击内容处理
    const openBox = () => {
      isOpen.value = !isOpen.value;
    }

    onUnmounted(() => {
      // 移除事件监听器，防止内存泄漏
      window.removeEventListener('mousemove', handleMouseMove);
    });

    return {
      slides,
      visibleSlides,
      slideIndex,
      currentSlide,
      scale,
      flag,
      centerDialogVisible,
      goToLink,
      showCon,
      showSlide,
      visible,
      mouseover,
      mouseout,
      showThumbnails,
      showScreenTitle,
      isMove,
      endtMove,
      startMove,
      targetRef,
      bounds,
      onDrag,
      onDragEnd,
      isOpen,
      showPageDesc,
      lang,
      showPageDescList,
      hidePageDescList,
      execPrevList,
      execNextList,
      animationIndex,
      exitScreening,
      openBox,
      hideSlideCon,
      showSlideCon,
      getLangLabel
    }
  },
})
</script>

<style lang="scss">
@import '@/assets/styles/variables.module.scss';

.screen-slide-list {
  background-color: rgb(31, 32, 33);
  position: relative;
  width: 100%;
  height: calc(100%)
}

.slide-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;

  &.current {
    z-index: 2;
  }

  &.hide {
    opacity: 0;
  }

  &.turning-mode-no {
    &.before {
      transform: translateY(-100%);
    }

    &.after {
      transform: translateY(100%);
    }
  }

  &.turning-mode-fade {
    transition: opacity .75s;

    &.before {
      pointer-events: none;
      opacity: 0;
    }

    &.after {
      pointer-events: none;
      opacity: 0;
    }
  }

  &.turning-mode-slideX {
    transition: transform .35s;

    &.before {
      transform: translateX(-100%);
    }

    &.after {
      transform: translateX(100%);
    }
  }

  &.turning-mode-slideY {
    transition: transform .35s;

    &.before {
      transform: translateY(-100%);
    }

    &.after {
      //transform: translateY(100%);
    }
  }
}

.slide-content {
  width: 100%;
  height: 100% !important;
  background-color: #fff;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  justify-content: center;
  align-items: center;
  color: #333;
}

.show-pageTtile {
  width: 100%;
  padding: 10px 10px;
  position: fixed;
  z-index: 1;
  width: 100%;
  font-weight: 700;
  font-style: normal;
  font-size: 16px;
  display: flex;
  align-items: center;
  top: 0;

  &:before {
    margin-right: 10px;
    content: "";
    display: inline-block;
    width: 4px;
    height: 24px;
    background-color: rgba(22, 119, 255, 1);
  }
}

.iframePage {
  width: 100%;
  height: 100%;
  background: transparent;
  position: relative;
}

.handlerTop {
  cursor: pointer;
  width: 100%;
  height: 40px;
  background: transparent;
  position: absolute;
  top: 0;
  left: 0
}

.handlerBottom {
  cursor: pointer;
  width: 20px;
  height: 100%;
  background: transparent;
  position: absolute;
  top: 0;
  right: 0
}

.handlerLeft {
  cursor: pointer;
  width: 20px;
  height: 100%;
  background: transparent;
  position: absolute;
  top: 0;
  left: 0
}


:deep(.el-dialog__body) {
  font-size: 18px;
}

.screen-slide-left {
  position: fixed;
  right: 0;
  top: 0;
  z-index: 1000;
  width: 315px;
  height: 100%;
  overflow: auto;
  box-shadow: -4px 0 10px -5px rgba(0, 0, 0, 0.4);

  .thumbnails {
    border-right: 0;
  }

  .thumbnail-list::-webkit-scrollbar {
    width: 7px;
    background-color: rgba(34, 34, 34, 0.8980392157);
  }

  .thumbnail-list::-webkit-scrollbar-track {
    background-color: rgba(34, 34, 34, 0.8980392157);
  }

  .thumbnail-list::-webkit-scrollbar-thumb {
    background-color: #888889;
    border-radius: 5px;
  }

  .thumbnail-list {
    background-color: #fff;

    .thumbnail-item {
      .card-wrap {
        width: 100% !important;
        height: 100% !important;
        transform: none !important;
      }

      &.active {
        .label {
          color: var(--el-color-primary);
        }

        .thumbnail-slide {
          outline: 2px solid var(--el-color-primary);
        }
      }

      .label {
        //color: rgba(255, 255, 255, 0.647058823529412);
      }
    }
  }
}

.new-layout-cont-left .thumbnail-item {
  display: inherit
}

.show-slide-list {
  position: fixed;
  background: rgba(34, 34, 34, 0.6) url("../../../assets/report/arrow1-right.svg") left center no-repeat;
  background-size: 86% 100%;
  top: calc(50% - 80px);
  width: 15px;
  height: 50px;
  line-height: 50px;
  z-index: 1200;
  cursor: pointer;
  right: -100px;
  //box-shadow: -5px 0 15px -3px rgba(0, 0, 0, 0.1),
  //0 -5px 15px -3px rgba(0, 0, 0, 0.1),
  //0 5px 15px -3px rgba(0, 0, 0, 0.1);

  &.arrow-right,
  &.arrow-left {
    background: rgba(255, 255, 255, 1) url("../../../assets/report/arrow1-right.svg") left center no-repeat;
    background-size: 86% 100%;
    right: 0;
    text-align: center;
  }

  &.arrow-right {
    border-top-left-radius: 5px;
    border-bottom-left-radius: 5px;
    right: 0;
    box-shadow: -3px 0 3px rgba(75, 85, 99, 0.3),
      0 -3px 3px rgba(75, 85, 99, 0.3),
      0 3px 3px rgba(75, 85, 99, 0.3);
  }

  &.arrow-left {
    right: 315px;
    border-top-right-radius: 5px;
    border-bottom-right-radius: 5px;
    transform: rotate(-180deg);
    box-shadow: 0 -3px 3px rgba(100, 100, 100, 0.3),
      /* 右侧投影 */
      3px 0 3px rgba(100, 100, 100, 0.3),
      /* 底部投影 */
      0 3px 3px rgba(100, 100, 100, 0.3);
  }
}

.screen-slide-list .view-report-iframe {
  width: 100%;
  height: 100%;
}

.adaptive {
  width: 100%;
  position: absolute;
  z-index: 2;
  height: 100%;
  background: #fff;

  &.current-iframe {
    background: #fff;
    z-index: 3 !important;
  }
}

.nuAuth-wrap {
  height: 100%;
  width: 100%;
  display: flex;
  align-items: center;

  .nuAuth-con {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 18px;
    background: #fff;
  }
}

.button-box {
  height: 64px;
  width: 64px;
  position: absolute;
  top: 100px;
  right: 10px;
  cursor: pointer;
  z-index: 1882;
  background: #fff url("@/assets/report/setSlide.png") center 10px no-repeat;
  box-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
  border-radius: 50px;

  //background-size: 100% 100%;
  .operate-text {
    display: flex;
    justify-content: center;
    align-items: center;
    color: var(--el-color-primary);
    margin-top: 35px;
    font-size: 12px;
  }
}

.button-list {
  &-show {
    display: block;
    width: 160px;
    margin: 0;
    padding: 16px;
    position: absolute;
    right: 0;
    top: 80px;
    background-color: #fff;
    border-radius: 24px;
    box-shadow: 0 0 2px rgba(0, 0, 0, 0.5);

    >li {
      padding: 0 10px;
      line-height: 32px;
      text-align: left;
      color: var(--el-color-primary);
      font-weight: 600;

      //&:first-child {
      //  &::before {
      //    content: '';
      //    display: inline-block;
      //    width: 24px;
      //    height: 24px;
      //    background-image: url('@/assets/images/tianhe/u3900.svg');
      //    background-size: 100% 100%;
      //    vertical-align: text-top;
      //    margin-top: -3px;
      //    margin-right: 8px;
      //  }
      //  &:hover {
      //    &::before {
      //      content: '';
      //      display: inline-block;
      //      width: 24px;
      //      height: 24px;
      //      background-image: url('@/assets/images/tianhe/u3900_mouseover.svg');
      //      background-size: 100% 100%;
      //      vertical-align: text-top;
      //      margin-top: -3px;
      //      margin-right: 8px;
      //    }
      //  }
      //}
      //&:nth-child(2) {
      //  &::before {
      //    content: '';
      //    display: inline-block;
      //    width: 24px;
      //    height: 24px;
      //    background-image: url('@/assets/images/tianhe/u3905.svg');
      //    background-size: 100% 100%;
      //    vertical-align: text-top;
      //    margin-top: -3px;
      //    margin-right: 8px;
      //  }
      //  &:hover {
      //    &::before {
      //      content: '';
      //      display: inline-block;
      //      width: 24px;
      //      height: 24px;
      //      background-image: url('@/assets/images/tianhe/u3905_mouseover.svg');
      //      background-size: 100% 100%;
      //      vertical-align: text-top;
      //      margin-top: -3px;
      //      margin-right: 8px;
      //    }
      //  }
      //}
      &:nth-child(1) {
        &::before {
          content: '';
          display: inline-block;
          width: 24px;
          height: 24px;
          background-image: url('@/assets/images/tianhe/u3913_mouseover.svg');
          background-size: 100% 100%;
          vertical-align: text-top;
          margin-top: -3px;
          margin-right: 8px;
        }

        &:hover {
          &::before {
            content: '';
            display: inline-block;
            width: 24px;
            height: 24px;
            background-image: url('@/assets/images/tianhe/u3913_mouseover.svg');
            background-size: 100% 100%;
            vertical-align: text-top;
            margin-top: -3px;
            margin-right: 8px;
          }
        }
      }

      &:nth-child(2) {
        &::before {
          content: '';
          display: inline-block;
          width: 24px;
          height: 24px;
          background-image: url('@/assets/images/tianhe/u3917_mouseover.svg');
          background-size: 100% 100%;
          vertical-align: text-top;
          margin-top: -3px;
          margin-right: 8px;
        }

        &:hover {
          &::before {
            content: '';
            display: inline-block;
            width: 24px;
            height: 24px;
            background-image: url('@/assets/images/tianhe/u3917_mouseover.svg');
            background-size: 100% 100%;
            vertical-align: text-top;
            margin-top: -3px;
            margin-right: 8px;
          }
        }
      }

      &:last-child {
        &::before {
          content: '';
          display: inline-block;
          width: 24px;
          height: 24px;
          background-image: url('@/assets/images/tianhe/u3921_mouseover.svg');
          background-size: 100% 100%;
          vertical-align: text-top;
          margin-top: -3px;
          margin-right: 8px;
        }

        &:hover {
          &::before {
            content: '';
            display: inline-block;
            width: 24px;
            height: 24px;
            background-image: url('@/assets/images/tianhe/u3921_mouseover.svg');
            background-size: 100% 100%;
            vertical-align: text-top;
            margin-top: -3px;
            margin-right: 8px;
          }
        }
      }

      &:hover {
        background-color: rgba(#ccc, $alpha: 0.2);
        border-radius: 28px;
      }

      &+li {
        margin-top: 10px;
      }
    }
  }

  &.en-list {
    width: 180px;
  }
}

.rCS1w3zcxh {
  --moveable-color: transparent;
  --bounds-color: transparent;

  .moveable-control.moveable-origin {
    display: none;
    transform: unset;
  }

  .moveable-line {
    border: 0;
    background: none !important;
  }
}

.screen-slide-list.newHei {
  height: calc(100% - 44px)
}
</style>
