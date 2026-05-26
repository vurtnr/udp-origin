<template>
  <!-- 卡片包装器容器 - 根据scale参数缩放显示，支持自动隐藏控制器 -->
  <div
    class="card-wrap"
    :class="{ 'hide-controller': hideController }"
    :style="{
      width: width * scale + 'px',
      height: height * scale + 'px',
      transform: `scale(${1 / scale})`,
    }"
    @mousemove="autoHideController()"
    @click="autoHideController()"
  >
    <!-- 卡片组件 - 渲染实际的卡片内容，传递所有卡片相关属性 -->
    <card
      :indexId="cardInfo.indexId"
      :showType="cardInfo.showType"
      :title="cardInfo.name"
      :cycle_type="cardInfo.cycle_type"
      :business_platform="cardInfo.business_platform"
      :compareQueryValue="cardInfo.compareQueryValue"
      :theme="cardInfo.theme"
      :indexSubDesc="cardInfo.indexSubDesc"
      :cardInfo="cardInfo"
    />
<!--   <div>-->
<!--     <p>CMBU-组件实际产能（万元）</p>-->
<!--     <p>48,280</p>-->
<!--   </div>-->
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue'
import useMSE from './useMSE'
import { message } from 'ant-design-vue'

import card from '@/components/dataIndex/components/card'

/**
 * 将秒数转换为时间格式字符串 (MM:SS 或 HH:MM:SS)
 * @param second - 秒数
 * @returns 格式化的时间字符串
 */
const secondToTime = (second = 0) => {
  if (second === 0 || isNaN(second)) return '00:00'

  const add0 = (num: number) => (num < 10 ? '0' + num : '' + num)
  const hour = Math.floor(second / 3600)
  const min = Math.floor((second - hour * 3600) / 60)
  const sec = Math.floor(second - hour * 3600 - min * 60)
  return (hour > 0 ? [hour, min, sec] : [min, sec]).map(add0).join(':')
}

/**
 * 获取元素相对于视口左边的距离
 * @param element - HTML元素
 * @returns 元素左边界相对于视口的像素距离
 */
const getBoundingClientRectViewLeft = (element: HTMLElement) => {
  return element.getBoundingClientRect().left
}

export default defineComponent({
  name: 'card-wrap',
  components:{card},
  props: {
    // 卡片宽度（像素）
    width: {
      type: Number,
      required: true,
    },
    // 卡片高度（像素）
    height: {
      type: Number,
      required: true,
    },
    // 卡片媒体源地址
    src: {
      type: String,
      required: true,
    },
    // 画布缩放比例
    scale: {
      type: Number,
      default: 1,
    },
    // 卡片详细信息对象
    cardInfo: {
      type: Object,
      required: true,
    },
  },
  setup(props) {
    // 视频元素引用
    const videoRef = ref<HTMLVideoElement>()
    // 播放进度条包装器引用
    const playBarWrap = ref<HTMLElement>()
    // 音量条容器引用
    const volumeBarRef = ref<HTMLElement>()

    // 音量值（0-1）
    const volume = ref(0.5)
    // 是否暂停状态
    const paused = ref(true)
    // 当前播放时间（秒）
    const currentTime = ref(0)
    // 视频总时长（秒）
    const duration = ref(0)
    // 已加载进度
    const loaded = ref(0)
    // 是否循环播放
    const loop = ref(false)
    // 是否显示过渡效果
    const bezelTransition = ref(false)
    // 播放速率
    const playbackRate = ref(1)

    // 播放进度条时间提示是否可见
    const playBarTimeVisible = ref(false)
    // 播放进度条时间提示文本
    const playBarTime = ref('00:00')
    // 播放进度条时间提示左边距
    const playBarTimeLeft = ref('0')

    // 计算属性：将当前时间转换为格式化字符串
    const ptime = computed(() => secondToTime(currentTime.value))
    // 计算属性：将总时长转换为格式化字符串
    const dtime = computed(() => secondToTime(duration.value))
    // 计算属性：已播放进度条宽度百分比
    const playedBarWidth = computed(() => currentTime.value / duration.value * 100 + '%')
    // 计算属性：已加载进度条宽度百分比
    const loadedBarWidth = computed(() => loaded.value / duration.value * 100 + '%')
    // 计算属性：音量条宽度百分比
    const volumeBarWidth = computed(() => volume.value * 100 + '%')

    // 卡片数据引用
    const cardItem=ref({'indexId':'1849285292039274314',"cycle_type":'2024-10','business_platform':'全集团','compareQueryValue':'tong_bi'})

    // 播放速度菜单是否可见
    const speedMenuVisible = ref(false)
    // 播放速度选项列表
    const speedOptions = [
      { label: '2x', value: 2 },
      { label: '1.5x', value: 1.5 },
      { label: '1.25x', value: 1.25 },
      { label: '1x', value: 1 },
      { label: '0.75x', value: 0.75 },
      { label: '0.5x', value: 0.5 },
    ]

    /**
     * 跳转到指定时间点
     * @param time - 目标时间（秒）
     */
    const seek = (time: number) => {
      if (!videoRef.value) return

      time = Math.max(time, 0)
      time = Math.min(time, duration.value)

      videoRef.value.currentTime = time
      currentTime.value = time
    }

    /**
     * 播放视频
     */
    const play = () => {
      if (!videoRef.value) return

      paused.value = false
      videoRef.value.play()
      bezelTransition.value = true
    }

    /**
     * 暂停视频
     */
    const pause = () => {
      if (!videoRef.value) return

      paused.value = true
      videoRef.value.pause()
      bezelTransition.value = true
    }

    /**
     * 切换播放/暂停状态
     */
    const toggle = () => {
      if (paused.value) play()
      else pause()
    }

    /**
     * 设置音量
     * @param percentage - 音量百分比（0-1）
     */
    const setVolume = (percentage: number) => {
      if (!videoRef.value) return

      percentage = Math.max(percentage, 0)
      percentage = Math.min(percentage, 1)

      videoRef.value.volume = percentage
      volume.value = percentage
      if (videoRef.value.muted && percentage !== 0) videoRef.value.muted = false
    }

    /**
     * 设置播放速度
     * @param rate - 播放速率
     */
    const speed = (rate: number) => {
      if (videoRef.value) videoRef.value.playbackRate = rate
      playbackRate.value = rate
    }

    /**
     * 处理视频时长变化事件
     */
    const handleDurationchange = () => {
      duration.value = videoRef.value?.duration || 0
    }

    /**
     * 处理视频时间更新事件
     */
    const handleTimeupdate = () => {
      currentTime.value = videoRef.value?.currentTime || 0
    }

    /**
     * 处理视频播放结束事件
     */
    const handleEnded = () => {
      if (!loop.value) pause()
      else {
        seek(0)
        play()
      }
    }

    /**
     * 处理视频加载进度事件
     */
    const handleProgress = () => {
      loaded.value = videoRef.value?.buffered.length ? videoRef.value.buffered.end(videoRef.value.buffered.length - 1) : 0
    }

    /**
     * 处理视频错误事件
     */
    const handleError = () => message.error('视频加载失败')

    /**
     * 处理进度条拖拽移动事件
     * @param e - 鼠标或触摸事件
     */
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

    /**
     * 处理进度条拖拽结束事件
     * @param e - 鼠标或触摸事件
     */
    const thumbUp = (e: MouseEvent | TouchEvent) => {
      if (!videoRef.value || !playBarWrap.value) return

      const clientX = 'clientX' in e ? e.clientX : e.changedTouches[0].clientX
      let percentage = (clientX - getBoundingClientRectViewLeft(playBarWrap.value)) / playBarWrap.value.clientWidth
      percentage = Math.max(percentage, 0)
      percentage = Math.min(percentage, 1)
      const time = percentage * duration.value

      videoRef.value.currentTime = time
      currentTime.value = time

      // 移除全局事件监听器
      document.removeEventListener('mousemove', thumbMove)
      document.removeEventListener('touchmove', thumbMove)
      document.removeEventListener('mouseup', thumbUp)
      document.removeEventListener('touchend', thumbUp)
    }

    /**
     * 开始拖拽进度条
     */
    const handleMousedownPlayBar = () => {
      document.addEventListener('mousemove', thumbMove)
      document.addEventListener('touchmove', thumbMove)
      document.addEventListener('mouseup', thumbUp)
      document.addEventListener('touchend', thumbUp)
    }

    /**
     * 处理音量条拖拽移动事件
     * @param e - 鼠标或触摸事件
     */
    const volumeMove = (e: MouseEvent | TouchEvent) => {
      if (!volumeBarRef.value) return
      const clientX = 'clientX' in e ? e.clientX : e.changedTouches[0].clientX
      const percentage = (clientX - getBoundingClientRectViewLeft(volumeBarRef.value) - 5.5) / 35
      setVolume(percentage)
    }

    /**
     * 处理音量条拖拽结束事件
     */
    const volumeUp = () => {
      document.removeEventListener('mousemove', volumeMove)
      document.removeEventListener('touchmove', volumeMove)
      document.removeEventListener('mouseup', volumeUp)
      document.removeEventListener('touchend', volumeUp)
    }

    /**
     * 开始拖拽音量条
     */
    const handleMousedownVolumeBar = () => {
      document.addEventListener('mousemove', volumeMove)
      document.addEventListener('touchmove', volumeMove)
      document.addEventListener('mouseup', volumeUp)
      document.addEventListener('touchend', volumeUp)
    }

    /**
     * 处理音量条点击事件
     * @param e - 鼠标事件
     */
    const handleClickVolumeBar = (e: MouseEvent) => {
      if (!volumeBarRef.value) return
      const percentage = (e.clientX - getBoundingClientRectViewLeft(volumeBarRef.value) - 5.5) / 35
      setVolume(percentage)
    }

    /**
     * 处理进度条鼠标悬停事件
     * @param e - 鼠标事件
     */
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

    /**
     * 切换静音/取消静音状态
     */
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

    /**
     * 切换循环播放状态
     */
    const toggleLoop = () => {
      loop.value = !loop.value
    }

    // 自动隐藏控制器定时器ID
    const autoHideControllerTimer = ref(-1)
    // 是否隐藏控制器
    const hideController = ref(false)

    /**
     * 自动隐藏控制器（3秒后隐藏）
     */
    const autoHideController = () => {
      hideController.value = false
      clearTimeout(autoHideControllerTimer.value)
      autoHideControllerTimer.value = setTimeout(() => {
        if (videoRef.value?.played.length) hideController.value = true
      }, 3000)
    }

    // 使用MSE（Media Source Extensions）支持
    useMSE(props.src, videoRef)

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
      cardItem
    }
  },
})
</script>

<style scoped lang="scss">
@import './style.scss';
/* 卡片包装器样式 - 由外部SCSS文件定义 */
.card-wrap{

}
</style>