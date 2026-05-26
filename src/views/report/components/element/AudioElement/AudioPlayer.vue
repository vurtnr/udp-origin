<template>
  <!-- 音频播放器主容器，根据缩放比例调整显示尺寸 -->
  <div 
    class="audio-player"
    :style="{ transform: `scale(${1 / scale})` }"
  >
    <!-- HTML5音频元素，隐藏原始控制器，使用自定义控制器 -->
    <audio
      class="audio"
      ref="audioRef"
      :src="src"
      :autoplay="autoplay"
      @durationchange="handleDurationchange()"
      @timeupdate="handleTimeupdate()"
      @play="handlePlayed()"
      @ended="handleEnded()"
      @progress="handleProgress()"
      @error="handleError()"
    ></audio>

    <!-- 自定义音频控制器 -->
    <div class="controller">
      <!-- 左侧控制按钮区域 -->
      <div class="icons">
        <!-- 播放/暂停按钮 -->
        <div class="icon play-icon" @click="toggle()">
          <span class="icon-content">
            <!-- 根据播放状态显示播放或暂停图标 -->
            <IconPlayOne v-if="paused" />
            <IconPause v-else />
          </span>
        </div>
        
        <!-- 音量控制区域 -->
        <div class="volume">
          <!-- 音量图标按钮 -->
          <div class="icon volume-icon" @click="toggleVolume()">
            <span class="icon-content">
              <!-- 根据音量大小显示不同的音量图标 -->
              <IconVolumeMute v-if="volume === 0" />
              <IconVolumeNotice v-else-if="volume === 1" />
              <IconVolumeSmall v-else />
            </span>
          </div>
          
          <!-- 音量进度条 -->
          <div
            class="volume-bar-wrap"
            @mousedown="$event => handleMousedownVolumeBar($event)"
            @touchstart="$event => handleMousedownVolumeBar($event)"
            @click="$event => handleClickVolumeBar($event)"
          >
            <div class="volume-bar" ref="volumeBarRef">
              <!-- 音量条填充部分 -->
              <div class="volume-bar-inner" :style="{ width: volumeBarWidth }">
                <!-- 音量条滑块 -->
                <span class="thumb"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间时间显示区域 -->
      <span class="time">
        <!-- 当前播放时间 / 总时长 -->
        <span class="ptime">{{ptime}}</span> / <span class="dtime">{{dtime}}</span>
      </span>

      <!-- 播放进度条区域 -->
      <div 
        class="bar-wrap"
        ref="playBarWrap"
        @mousedown="$event => handleMousedownPlayBar($event)"
        @touchstart="$event => handleMousedownPlayBar($event)"
        @mousemove="$event => handleMousemovePlayBar($event)"
        @mouseenter="playBarTimeVisible = true"
        @mouseleave="playBarTimeVisible = false"
      >
        <!-- 鼠标悬停时显示的时间提示 -->
        <div class="bar-time" :class="{ 'hidden': !playBarTimeVisible }" :style="{ left: playBarTimeLeft }">{{playBarTime}}</div>
        
        <!-- 播放进度条 -->
        <div class="bar">
          <!-- 已加载的进度条 -->
          <div class="loaded" :style="{ width: loadedBarWidth }"></div>
          <!-- 已播放的进度条 -->
          <div class="played" :style="{ width: playedBarWidth }">
            <!-- 播放进度条滑块 -->
            <span class="thumb"></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// 导入Vue 3组合式API相关函数和类型
import { computed, defineComponent, ref } from 'vue'

// 导入Ant Design Vue的消息组件，用于显示错误信息
import { message } from 'ant-design-vue'

// 辅助函数：将秒数转换为时间格式字符串 (MM:SS 或 HH:MM:SS)
const secondToTime = (second = 0) => {
  // 处理无效时间或零时间
  if (second === 0 || isNaN(second)) return '00:00'

  // 辅助函数：为个位数添加前导零
  const add0 = (num: number) => (num < 10 ? '0' + num : '' + num)
  
  // 计算小时、分钟、秒数
  const hour = Math.floor(second / 3600)
  const min = Math.floor((second - hour * 3600) / 60)
  const sec = Math.floor(second - hour * 3600 - min * 60)
  
  // 格式化时间字符串，如果小时大于0则显示小时，否则只显示分钟和秒
  return (hour > 0 ? [hour, min, sec] : [min, sec]).map(add0).join(':')
}

// 辅助函数：获取元素相对于视口的左边距离
const getBoundingClientRectViewLeft = (element: HTMLElement) => {
  return element.getBoundingClientRect().left
}

export default defineComponent({
  name: 'audio-player',
  props: {
    // 音频文件源地址（必需）
    src: {
      type: String,
      required: true,
    },
    // 是否循环播放（必需）
    loop: {
      type: Boolean,
      required: true,
    },
    // 是否自动播放（可选，默认为false）
    autoplay: {
      type: Boolean,
      default: false,
    },
    // 播放器缩放比例（可选，默认为1）
    scale: {
      type: Number,
      default: 1,
    },
  },
  setup(props) {
    // 音频元素DOM引用
    const audioRef = ref<HTMLAudioElement>()
    // 播放进度条DOM引用
    const playBarWrap = ref<HTMLElement>()
    // 音量条DOM引用
    const volumeBarRef = ref<HTMLElement>()

    // 音量值（0-1之间，默认为0.5）
    const volume = ref(0.5)
    // 播放状态（true表示暂停，false表示播放中）
    const paused = ref(true)
    // 当前播放时间（秒）
    const currentTime = ref(0)
    // 音频总时长（秒）
    const duration = ref(0)
    // 已加载进度（秒）
    const loaded = ref(0)

    // 播放进度条时间提示可见性状态
    const playBarTimeVisible = ref(false)
    // 播放进度条时间提示文本
    const playBarTime = ref('00:00')
    // 播放进度条时间提示位置
    const playBarTimeLeft = ref('0')

    // 计算属性：将当前时间转换为格式化字符串
    const ptime = computed(() => secondToTime(currentTime.value))
    // 计算属性：将总时长转换为格式化字符串
    const dtime = computed(() => secondToTime(duration.value))
    // 计算属性：已播放进度条宽度百分比
    const playedBarWidth = computed(() => currentTime.value / duration.value * 100 + '%')
    // 计算属性：已加载进度条宽度百分比
    const loadedBarWidth = computed(() => loaded.value / duration.value * 100 + '%')
    // 计算属性：音量条填充宽度百分比
    const volumeBarWidth = computed(() => volume.value * 100 + '%')

    // 跳转到指定时间播放
    const seek = (time: number) => {
      if (!audioRef.value) return

      // 限制时间范围在0到总时长之间
      time = Math.max(time, 0)
      time = Math.min(time, duration.value)

      // 设置音频当前播放时间并更新状态
      audioRef.value.currentTime = time
      currentTime.value = time
    }

    // 开始播放音频
    const play = () => {
      if (!audioRef.value) return

      // 更新播放状态并开始播放
      paused.value = false
      audioRef.value.play()
    }

    // 暂停音频播放
    const pause = () => {
      if (!audioRef.value) return

      // 更新播放状态并暂停播放
      paused.value = true
      audioRef.value.pause()
    }

    // 切换播放/暂停状态
    const toggle = () => {
      if (paused.value) play() 
      else pause()
    }

    // 设置音量大小
    const setVolume = (percentage: number) => {
      if (!audioRef.value) return

      // 限制音量范围在0到1之间
      percentage = Math.max(percentage, 0)
      percentage = Math.min(percentage, 1)

      // 设置音频音量和状态
      audioRef.value.volume = percentage
      volume.value = percentage
      // 如果当前是静音状态且音量不为0，则取消静音
      if (audioRef.value.muted && percentage !== 0) audioRef.value.muted = false
    }

    // 音频时长变化事件处理
    const handleDurationchange = () => {
      duration.value = audioRef.value?.duration || 0
    }

    // 音频播放时间更新事件处理
    const handleTimeupdate = () => {
      currentTime.value = audioRef.value?.currentTime || 0
    }

    // 音频开始播放事件处理
    const handlePlayed = () => {
      paused.value = false
    }

    // 音频播放结束事件处理
    const handleEnded = () => {
      // 如果不循环播放，则暂停；如果循环播放，则重置并继续播放
      if (!props.loop) pause()
      else {
        seek(0)
        play()
      }
    }

    // 音频加载进度事件处理
    const handleProgress = () => {
      loaded.value = audioRef.value?.buffered.length ? audioRef.value.buffered.end(audioRef.value.buffered.length - 1) : 0
    }

    // 音频加载错误事件处理
    const handleError = () => message.error('视频加载失败')

    // 进度条滑块拖拽移动处理函数
    const thumbMove = (e: MouseEvent | TouchEvent) => {
      if (!audioRef.value || !playBarWrap.value) return
      // 获取鼠标或触摸事件的位置
      const clientX = 'clientX' in e ? e.clientX : e.changedTouches[0].clientX
      // 计算鼠标位置相对于进度条宽度的百分比
      let percentage = (clientX - getBoundingClientRectViewLeft(playBarWrap.value)) / playBarWrap.value.clientWidth
      // 限制百分比范围在0到1之间
      percentage = Math.max(percentage, 0)
      percentage = Math.min(percentage, 1)
      // 根据百分比计算对应的播放时间
      const time = percentage * duration.value

      // 设置音频当前播放时间并更新状态
      audioRef.value.currentTime = time
      currentTime.value = time
    }

    // 进度条滑块拖拽结束处理函数
    const thumbUp = (e: MouseEvent | TouchEvent) => {
      if (!audioRef.value || !playBarWrap.value) return

      // 获取鼠标或触摸事件的位置
      const clientX = 'clientX' in e ? e.clientX : e.changedTouches[0].clientX
      // 计算鼠标位置相对于进度条宽度的百分比
      let percentage = (clientX - getBoundingClientRectViewLeft(playBarWrap.value)) / playBarWrap.value.clientWidth
      // 限制百分比范围在0到1之间
      percentage = Math.max(percentage, 0)
      percentage = Math.min(percentage, 1)
      // 根据百分比计算对应的播放时间
      const time = percentage * duration.value

      // 设置音频当前播放时间并更新状态
      audioRef.value.currentTime = time
      currentTime.value = time

      // 移除拖拽事件监听器
      document.removeEventListener('mousemove', thumbMove)
      document.removeEventListener('touchmove', thumbMove)
      document.removeEventListener('mouseup', thumbUp)
      document.removeEventListener('touchend', thumbUp)
    }

    // 开始拖拽播放进度条的处理函数
    const handleMousedownPlayBar = () => {
      // 添加拖拽相关的事件监听器
      document.addEventListener('mousemove', thumbMove)
      document.addEventListener('touchmove', thumbMove)
      document.addEventListener('mouseup', thumbUp)
      document.addEventListener('touchend', thumbUp)
    }

    // 音量条滑块拖拽移动处理函数
    const volumeMove = (e: MouseEvent | TouchEvent) => {
      if (!volumeBarRef.value) return
      // 获取鼠标或触摸事件的位置
      const clientX = 'clientX' in e ? e.clientX : e.changedTouches[0].clientX
      // 计算音量条点击位置相对于音量条宽度的百分比（考虑滑块宽度偏移）
      const percentage = (clientX - getBoundingClientRectViewLeft(volumeBarRef.value) - 5.5) / 35
      // 设置音量大小
      setVolume(percentage)
    }

    // 音量条滑块拖拽结束处理函数
    const volumeUp = () => {
      // 移除音量拖拽相关的事件监听器
      document.removeEventListener('mousemove', volumeMove)
      document.removeEventListener('touchmove', volumeMove)
      document.removeEventListener('mouseup', volumeUp)
      document.removeEventListener('touchend', volumeUp)
    }

    // 开始拖拽音量条的处理函数
    const handleMousedownVolumeBar = () => {
      // 添加音量拖拽相关的事件监听器
      document.addEventListener('mousemove', volumeMove)
      document.addEventListener('touchmove', volumeMove)
      document.addEventListener('mouseup', volumeUp)
      document.addEventListener('touchend', volumeUp)
    }

    // 点击音量条的处理函数
    const handleClickVolumeBar = (e: MouseEvent) => {
      if (!volumeBarRef.value) return
      // 计算音量条点击位置相对于音量条宽度的百分比（考虑滑块宽度偏移）
      const percentage = (e.clientX - getBoundingClientRectViewLeft(volumeBarRef.value) - 5.5) / 35
      // 设置音量大小
      setVolume(percentage)
    }

    // 鼠标移动到进度条上时显示时间提示的处理函数
    const handleMousemovePlayBar = (e: MouseEvent) => {
      // 确保有音频时长和进度条元素
      if (duration.value && playBarWrap.value) {
        // 获取进度条相对于视口的左边距离
        const px = playBarWrap.value.getBoundingClientRect().left
        // 计算鼠标位置相对于进度条的X坐标
        const tx = e.clientX - px
        // 如果鼠标位置超出进度条范围，则不处理
        if (tx < 0 || tx > playBarWrap.value.offsetWidth) return

        // 根据鼠标位置计算对应的播放时间
        const time = duration.value * (tx / playBarWrap.value.offsetWidth)
        // 设置时间提示文本的位置（考虑不同时间格式的宽度）
        playBarTimeLeft.value = `${tx - (time >= 3600 ? 25 : 20)}px`
        // 设置时间提示文本内容
        playBarTime.value = secondToTime(time)
        // 显示时间提示
        playBarTimeVisible.value = true
      }
    }

    // 切换静音/取消静音的处理函数
    const toggleVolume = () => {
      if (!audioRef.value) return

      // 如果当前是静音状态，则取消静音并设置音量
      if (audioRef.value.muted) {
        audioRef.value.muted = false
        setVolume(0.5)
      }
      // 如果当前不是静音状态，则设置为静音
      else {
        audioRef.value.muted = true
        setVolume(0)
      }
    }

    return {
      audioRef,
      playBarWrap,
      volumeBarRef,
      volume,
      paused,
      ptime,
      dtime,
      playBarTime,
      playBarTimeVisible,
      playBarTimeLeft,
      playedBarWidth,
      loadedBarWidth,
      volumeBarWidth,
      play,
      pause,
      toggle,
      setVolume,
      handleDurationchange,
      handleTimeupdate,
      handlePlayed,
      handleEnded,
      handleProgress,
      handleError,
      handleMousedownPlayBar,
      handleMousedownVolumeBar,
      handleClickVolumeBar,
      handleMousemovePlayBar,
      toggleVolume,
    }
  },
})
</script>

<style scoped lang="scss">
// 音频播放器主容器样式
.audio-player {
  // 固定宽度和高度
  width: 280px;
  height: 50px;
  // 相对定位，用于内部元素的绝对定位
  position: relative;
  // 禁用文本选择
  user-select: none;
  // 设置行高
  line-height: 1;
  // 设置变换原点为左上角
  transform-origin: 0 0;
  // 黑色背景
  background: #000;
}

// 控制器容器样式
.controller {
  // 绝对定位，贴合底部
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  // 固定高度
  height: 41px;
  // 左右内边距
  padding: 0 20px;
  // 禁用文本选择
  user-select: none;
  // 平滑过渡动画
  transition: all 0.3s ease;

  // 进度条容器样式
  .bar-wrap {
    // 垂直内边距
    padding: 5px 0;
    // 鼠标指针样式
    cursor: pointer;
    // 绝对定位
    position: absolute;
    // 距离底部35px
    bottom: 35px;
    // 宽度为容器宽度减去40px（左右内边距）
    width: calc(100% - 40px);
    // 固定高度
    height: 3px;

    // 鼠标悬停时显示进度条滑块
    &:hover .bar .played .thumb {
      transform: scale(1);
    }

    // 时间提示气泡样式
    .bar-time {
      // 绝对定位
      position: absolute;
      left: 0;
      top: -20px;
      // 圆角边框
      border-radius: 4px;
      // 内边距
      padding: 5px 7px;
      // 半透明黑色背景
      background-color: rgba(0, 0, 0, 0.62);
      // 白色文字
      color: #fff;
      // 字体大小
      font-size: 12px;
      // 文字居中
      text-align: center;
      // 不透明度
      opacity: 1;
      // 过渡动画
      transition: opacity 0.1s ease-in-out;
      // 文本换行控制
      word-wrap: normal;
      word-break: normal;
      // 设置层级
      z-index: 2;
      // 禁用鼠标事件
      pointer-events: none;

      // 隐藏状态样式
      &.hidden {
        opacity: 0;
      }
    }
    
    // 进度条主体样式
    .bar {
      // 相对定位
      position: relative;
      // 固定高度
      height: 3px;
      // 宽度100%
      width: 100%;
      // 半透明白色背景
      background: rgba(255, 255, 255, 0.2);
      // 鼠标指针样式
      cursor: pointer;

      // 已加载进度条样式
      .loaded {
        // 绝对定位，左上角开始
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        // 较亮的半透明白色背景
        background: rgba(255, 255, 255, 0.4);
        // 固定高度3px
        height: 3px;
        // 过渡动画
        transition: all 0.5s ease;
        // 优化性能
        will-change: width;
      }
      
      // 已播放进度条样式
      .played {
        // 绝对定位，左上角开始
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        // 固定高度3px
        height: 3px;
        // 优化性能
        will-change: width;
        // 白色背景
        background-color: #fff;

        // 播放进度条滑块样式
        .thumb {
          // 绝对定位
          position: absolute;
          top: 0;
          right: 5px;
          // 负边距调整位置
          margin-top: -4px;
          margin-right: -10px;
          // 固定尺寸11px圆形
          height: 11px;
          width: 11px;
          border-radius: 50%;
          // 鼠标指针样式
          cursor: pointer;
          // 过渡动画
          transition: all 0.3s ease-in-out;
          // 默认缩小隐藏
          transform: scale(0);
          // 白色背景
          background-color: #fff;
        }
      }
    }
  }
  
  // 左侧控制按钮区域样式
  .icons {
    // 固定高度
    height: 38px;
    // 绝对定位，贴合左侧和底部
    position: absolute;
    bottom: 0;
    left: 14px;
    // 弹性布局，垂直居中
    display: flex;
    align-items: center;

    // 控制按钮基础样式
    .icon {
      // 固定尺寸
      width: 36px;
      height: 100%;
      // 相对定位
      position: relative;
      // 鼠标指针样式
      cursor: pointer;
      // 弹性布局，垂直居中
      display: flex;
      align-items: center;
      // 图标字体大小
      font-size: 20px;

      // 播放按钮特殊样式（更大）
      &.play-icon {
        font-size: 26px;
      }

      // 图标内容样式
      .icon-content {
        // 过渡动画
        transition: all 0.2s ease-in-out;
        // 默认透明度
        opacity: 0.8;
        // 白色文字
        color: #fff;
      }

      // 激活状态样式
      &.active .icon-content {
        opacity: 1;
      }
      
      // 鼠标悬停样式
      &:hover .icon-content {
        opacity: 1;
      }
    }
    
    // 音量控制区域样式
    .volume {
      // 固定高度
      height: 100%;
      // 相对定位
      position: relative;
      // 鼠标指针样式
      cursor: pointer;
      // 弹性布局，垂直居中
      display: flex;
      align-items: center;

      // 鼠标悬停时显示音量条
      &:hover {
        .volume-bar-wrap .volume-bar {
          width: 45px;
        }
        .volume-bar-wrap .volume-bar .volume-bar-inner .thumb {
          transform: scale(1);
        }
      }
      
      // 激活状态样式
      &.volume-active {
        .volume-bar-wrap .volume-bar {
          width: 45px;
        }
        .volume-bar-wrap .volume-bar .volume-bar-inner .thumb {
          transform: scale(1);
        }
      }
    }
    
    // 音量条容器样式
    .volume-bar-wrap {
      // 行内块级元素
      display: inline-block;
      // 外边距（左右15px，下边距0，上边距-5px）
      margin: 0 15px 0 -5px;
      // 垂直居中对齐
      vertical-align: middle;
      // 高度100%
      height: 100%;
    }
    
    // 音量条样式
    .volume-bar {
      // 相对定位
      position: relative;
      // 距离顶部17px
      top: 17px;
      // 默认宽度0（鼠标悬停时展开）
      width: 0;
      // 固定高度3px
      height: 3px;
      // 灰色背景
      background: #aaa;
      // 过渡动画
      transition: all 0.3s ease-in-out;

      // 音量条填充部分样式
      .volume-bar-inner {
        // 绝对定位，底部对齐
        position: absolute;
        bottom: 0;
        left: 0;
        // 高度100%
        height: 100%;
        // 过渡动画
        transition: all 0.1s ease;
        // 优化性能
        will-change: width;
        // 白色背景
        background-color: #fff;

        // 音量条滑块样式
        .thumb {
          // 绝对定位
          position: absolute;
          top: 0;
          right: 5px;
          // 负边距调整位置
          margin-top: -4px;
          margin-right: -10px;
          // 固定尺寸11px圆形
          height: 11px;
          width: 11px;
          border-radius: 50%;
          // 鼠标指针样式
          cursor: pointer;
          // 过渡动画
          transition: all 0.3s ease-in-out;
          // 默认缩小隐藏
          transform: scale(0);
          // 白色背景
          background-color: #fff;
        }
      }
    }
  }

  // 时间显示区域样式
  .time {
    // 固定高度
    height: 38px;
    // 绝对定位，贴合右侧和底部
    position: absolute;
    right: 20px;
    bottom: 0;
    // 弹性布局，垂直居中
    display: flex;
    align-items: center;
    // 行高
    line-height: 38px;
    // 浅灰色文字
    color: #eee;
    // 文字阴影效果
    text-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
    // 垂直居中对齐
    vertical-align: middle;
    // 字体大小
    font-size: 13px;
    // 默认鼠标样式
    cursor: default;

    // 当前播放时间样式
    .ptime {
      // 右边距2px
      margin-right: 2px;
    }
    
    // 总时长样式
    .dtime {
      // 左边距2px
      margin-left: 2px;
    }
  }
}
</style>