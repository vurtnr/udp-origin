<template>
  <div
    class="card-wrap 11"
    :class="{ 'hide-controller': hideController }"
    :style="{
      width: width * scale + 'px',
      height: height * scale + 'px',
      transform: `scale(${1 / scale})`,
    }"
    @mousemove="autoHideController()"
    @click="autoHideController()"
  >
<!--    <card-->
<!--      :indexId="cardInfo.indexId"-->
<!--      :showType="cardInfo.showType"-->
<!--      :title="cardInfo.name"-->
<!--      :cycle_type="cardInfo.cycle_type"-->
<!--      :business_platform="cardInfo.business_platform"-->
<!--      :compareQueryValue="cardInfo.compareQueryValue"-->
<!--      :theme="cardInfo.theme"-->
<!--      :indexSubDesc="cardInfo.indexSubDesc"-->
<!--      :cardInfo="cardInfo"-->
<!--    />-->
<!--   {{cardInfo}}-->
    <div v-show="isMove" :style="{
      position:'absolute',
      width: '100%',
      height: '100%',
      pointerEvents: 'none'
    }"></div>
    <card-combination
      :hideHeader="true"
      :height="cardH"
      :info="cardInfo"
      :parentRowHeight="parentRowHeight"
      :condition="[]"
      ref="cardCombinationRef"
      @resizeComp="null"
      :id="cardInfo.langConfigId"
      :enable="false"
      :target="target"
      @load-index-card="loadIndexCard" />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue'
import useMSE from './useMSE'
import { message } from 'ant-design-vue'
// const emits = defineEmits(['resizeComp','loadIndexCard']);
import card from './cardCombination.vue'
// import CardCombination from "@/views/report/components/element/cardElement/CardWrap/cardCombination.vue";
import CardCombination from "@/views/indexCard/cardCombination.vue";

const secondToTime = (second = 0) => {
  if (second === 0 || isNaN(second)) return '00:00'

  const add0 = (num: number) => (num < 10 ? '0' + num : '' + num)
  const hour = Math.floor(second / 3600)
  const min = Math.floor((second - hour * 3600) / 60)
  const sec = Math.floor(second - hour * 3600 - min * 60)
  return (hour > 0 ? [hour, min, sec] : [min, sec]).map(add0).join(':')
}

const getBoundingClientRectViewLeft = (element: HTMLElement) => {
  return element.getBoundingClientRect().left
}


export default defineComponent({
  name: 'card-wrap',
  components:{CardCombination, card},
  props: {
    width: {
      type: Number,
      required: true,
    },
    height: {
      type: Number,
      required: true,
    },
    src: {
      type: String,
      required: true,
    },
    scale: {
      type: Number,
      default: 1,
    },
    cardInfo: {
      type: Object,
      required: true,
    },
    target:{
      type: String,
      required: true,
    }
  },
  setup(props) {
    const videoRef = ref<HTMLVideoElement>()
    const playBarWrap = ref<HTMLElement>()
    const volumeBarRef = ref<HTMLElement>()

    const volume = ref(0.5)
    const paused = ref(true)
    const currentTime = ref(0)
    const duration = ref(0)
    const loaded = ref(0)
    const loop = ref(false)
    const bezelTransition = ref(false)
    const playbackRate = ref(1)

    const playBarTimeVisible = ref(false)
    const playBarTime = ref('00:00')
    const playBarTimeLeft = ref('0')

    const ptime = computed(() => secondToTime(currentTime.value))
    const dtime = computed(() => secondToTime(duration.value))
    const playedBarWidth = computed(() => currentTime.value / duration.value * 100 + '%')
    const loadedBarWidth = computed(() => loaded.value / duration.value * 100 + '%')
    const volumeBarWidth = computed(() => volume.value * 100 + '%')

    const cardItem=ref({'indexId':'1849285292039274314',"cycle_type":'2024-10','business_platform':'全集团','compareQueryValue':'tong_bi'})

    const isMove=ref(false)

    const mouseup = () => {
      isMove.value = false
    }
    const mousedown = () => {
      isMove.value = true
    }

    const speedMenuVisible = ref(false)
    const speedOptions = [
      { label: '2x', value: 2 },
      { label: '1.5x', value: 1.5 },
      { label: '1.25x', value: 1.25 },
      { label: '1x', value: 1 },
      { label: '0.75x', value: 0.75 },
      { label: '0.5x', value: 0.5 },
    ]

    const seek = (time: number) => {
      if (!videoRef.value) return

      time = Math.max(time, 0)
      time = Math.min(time, duration.value)

      videoRef.value.currentTime = time
      currentTime.value = time
    }

    const play = () => {
      if (!videoRef.value) return

      paused.value = false
      videoRef.value.play()
      bezelTransition.value = true
    }

    const pause = () => {
      if (!videoRef.value) return

      paused.value = true
      videoRef.value.pause()
      bezelTransition.value = true
    }

    const toggle = () => {
      if (paused.value) play()
      else pause()
    }

    const setVolume = (percentage: number) => {
      if (!videoRef.value) return

      percentage = Math.max(percentage, 0)
      percentage = Math.min(percentage, 1)

      videoRef.value.volume = percentage
      volume.value = percentage
      if (videoRef.value.muted && percentage !== 0) videoRef.value.muted = false
    }
    const cardH = ref(6);
    const parentRowHeight = ref(10);
    const loadIndexCard = (metaData,item) => {
      let cardHeight = props.height * props.scale;
      cardH.value = metaData.h;
      parentRowHeight.value = cardHeight / metaData.h;
    }
    const speed = (rate: number) => {
      if (videoRef.value) videoRef.value.playbackRate = rate
      playbackRate.value = rate
    }

    const handleDurationchange = () => {
      duration.value = videoRef.value?.duration || 0
    }

    const handleTimeupdate = () => {
      currentTime.value = videoRef.value?.currentTime || 0
    }

    const handleEnded = () => {
      if (!loop.value) pause()
      else {
        seek(0)
        play()
      }
    }

    const handleProgress = () => {
      loaded.value = videoRef.value?.buffered.length ? videoRef.value.buffered.end(videoRef.value.buffered.length - 1) : 0
    }

    const handleError = () => message.error('视频加载失败')

    const thumbMove = (e: MouseEvent | TouchEvent) => {
      if (!videoRef.value || !playBarWrap.value) return
      const clientX = 'clientX' in e ? e.clientX : e.changedTouches[0].clientX
      let percentage = (clientX - getBoundingClientRectViewLeft(playBarWrap.value)) / playBarWrap.value.clientWidth
      percentage = Math.max(percentage, 0)
      percentage = Math.min(percentage, 1)
      const time = percentage * duration.value

      videoRef.value.currentTime = time
      currentTime.value = time
    }

    const thumbUp = (e: MouseEvent | TouchEvent) => {
      if (!videoRef.value || !playBarWrap.value) return

      const clientX = 'clientX' in e ? e.clientX : e.changedTouches[0].clientX
      let percentage = (clientX - getBoundingClientRectViewLeft(playBarWrap.value)) / playBarWrap.value.clientWidth
      percentage = Math.max(percentage, 0)
      percentage = Math.min(percentage, 1)
      const time = percentage * duration.value

      videoRef.value.currentTime = time
      currentTime.value = time

      document.removeEventListener('mousemove', thumbMove)
      document.removeEventListener('touchmove', thumbMove)
      document.removeEventListener('mouseup', thumbUp)
      document.removeEventListener('touchend', thumbUp)
    }

    const handleMousedownPlayBar = () => {
      document.addEventListener('mousemove', thumbMove)
      document.addEventListener('touchmove', thumbMove)
      document.addEventListener('mouseup', thumbUp)
      document.addEventListener('touchend', thumbUp)
    }

    const volumeMove = (e: MouseEvent | TouchEvent) => {
      if (!volumeBarRef.value) return
      const clientX = 'clientX' in e ? e.clientX : e.changedTouches[0].clientX
      const percentage = (clientX - getBoundingClientRectViewLeft(volumeBarRef.value) - 5.5) / 35
      setVolume(percentage)
    }

    const volumeUp = () => {
      document.removeEventListener('mousemove', volumeMove)
      document.removeEventListener('touchmove', volumeMove)
      document.removeEventListener('mouseup', volumeUp)
      document.removeEventListener('touchend', volumeUp)
    }

    const handleMousedownVolumeBar = () => {
      document.addEventListener('mousemove', volumeMove)
      document.addEventListener('touchmove', volumeMove)
      document.addEventListener('mouseup', volumeUp)
      document.addEventListener('touchend', volumeUp)
    }

    const handleClickVolumeBar = (e: MouseEvent) => {
      if (!volumeBarRef.value) return
      const percentage = (e.clientX - getBoundingClientRectViewLeft(volumeBarRef.value) - 5.5) / 35
      setVolume(percentage)
    }

    const handleMousemovePlayBar = (e: MouseEvent) => {
      if (duration.value && playBarWrap.value) {
        const px = playBarWrap.value.getBoundingClientRect().left
        const tx = e.clientX - px
        if (tx < 0 || tx > playBarWrap.value.offsetWidth) return

        const time = duration.value * (tx / playBarWrap.value.offsetWidth)
        playBarTimeLeft.value = `${tx - (time >= 3600 ? 25 : 20)}px`
        playBarTime.value = secondToTime(time)
        playBarTimeVisible.value = true
      }
    }

    const toggleVolume = () => {
      if (!videoRef.value) return

      if (videoRef.value.muted) {
        videoRef.value.muted = false
        setVolume(0.5)
      }
      else {
        videoRef.value.muted = true
        setVolume(0)
      }
    }

    const toggleLoop = () => {
      loop.value = !loop.value
    }

    const autoHideControllerTimer = ref(-1)
    const hideController = ref(false)
    const autoHideController = () => {
      hideController.value = false;
      isMove.value=true;
      clearTimeout(autoHideControllerTimer.value)
      autoHideControllerTimer.value = setTimeout(() => {
        if (videoRef.value?.played.length) hideController.value = true
      }, 3000)
    }

    useMSE(props.src, videoRef)

    const resizeHandlerListener =  () => {
      setTimeout(() => {
        let elementNodeListOf = document.querySelectorAll('.operate-resize-handler');
        elementNodeListOf.forEach((item: any) => {
          item.removeEventListener('mouseup', mouseup);
          item.addEventListener('mouseup', mouseup);
          item.removeEventListener('mousedown', mousedown);
          item.addEventListener('mousedown', mousedown);
        });
      },100)
    }
    const showCoverDiv = () => {
      isMove.value = true;
    }
    const hideCoverDiv = () => {
      isMove.value = false;
    }
    onMounted(()=>{
      resizeHandlerListener();
    })

    return {
      videoRef,
      playBarWrap,
      volumeBarRef,
      volume,
      loop,
      paused,
      ptime,
      dtime,
      playBarTime,
      playBarTimeVisible,
      playBarTimeLeft,
      playedBarWidth,
      loadedBarWidth,
      volumeBarWidth,
      hideController,
      bezelTransition,
      playbackRate,
      speedMenuVisible,
      speedOptions,
      seek,
      play,
      pause,
      toggle,
      setVolume,
      speed,
      handleDurationchange,
      handleTimeupdate,
      handleEnded,
      handleProgress,
      handleMousedownPlayBar,
      handleMousedownVolumeBar,
      handleClickVolumeBar,
      handleMousemovePlayBar,
      toggleVolume,
      toggleLoop,
      autoHideController,
      handleError,
      cardItem,
      loadIndexCard,
      cardH,
      parentRowHeight,
      isMove,
      resizeHandlerListener,
      showCoverDiv,
      hideCoverDiv
    }
  },
})
</script>

<style scoped lang="scss">
@import './style.scss';
.thumbnail-item{
  .card-wrap{
    width: 100%!important;
    height: 100%!important;
    transform: none!important;

  }
}

</style>
