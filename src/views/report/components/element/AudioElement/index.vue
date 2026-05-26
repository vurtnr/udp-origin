<template>
  <!-- 可编辑音频元素主容器，根据元素信息进行绝对定位 -->
  <div 
    class="editable-element-audio"
    :class="{ 'lock': elementInfo.lock }"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转容器，用于处理元素旋转 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容容器，支持右键菜单和元素选择 -->
      <div
        class="element-content"
        v-contextmenu="contextmenus"
        @mousedown="$event => handleSelectElement($event)"
      >
        <!-- 音频图标显示 -->
        <IconVolumeNotice
          class="audio-icon"
          :style="{
            fontSize: audioIconSize,
            color: elementInfo.color,
          }"
        />
        <!-- 音频播放器组件，只在当前处理的元素时显示 -->
        <AudioPlayer
          class="audio-player"
          v-if="handleElementId === elementInfo.id"
          :style="{ ...audioPlayerPosition }"
          :src="elementInfo.src"
          :loop="elementInfo.loop"
          :scale="canvasScale"
          @mousedown.stop
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// 导入Vue 3组合式API相关函数和类型
import { computed, defineComponent, PropType } from 'vue'

// 导入Pinia状态管理工具
import { storeToRefs } from 'pinia'

// 导入Pinia store
import { useMainStore, useSlidesStore } from '@/store/report'

// 导入音频元素类型定义
import { PPTAudioElement } from '@/types/report/slides'

// 导入右键菜单项类型定义
import { ContextmenuItem } from '@/components/report/Contextmenu/types'

// 导入画布配置常量
import { VIEWPORT_SIZE } from '@/configs/canvas'

// 导入音频播放器组件
import AudioPlayer from './AudioPlayer.vue'

export default defineComponent({
  name: 'editable-element-audio',
  components: {
    AudioPlayer, // 音频播放器组件
  },
  props: {
    // 音频元素信息对象（必需）
    elementInfo: {
      type: Object as PropType<PPTAudioElement>,
      required: true,
    },
    // 元素选择处理函数（必需）
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTAudioElement, canMove?: boolean) => void>,
      required: true,
    },
    // 右键菜单配置函数（可选）
    contextmenus: {
      type: Function as PropType<() => ContextmenuItem[]>,
    },
  },
  setup(props) {
    // 从main store中获取画布缩放比例和当前处理的元素ID
    const { canvasScale, handleElementId } = storeToRefs(useMainStore())
    // 从slides store中获取视口比例
    const { viewportRatio } = storeToRefs(useSlidesStore())

    // 计算音频图标大小
    const audioIconSize = computed(() => {
      // 返回音频元素宽高中较小值的字符串形式，用作图标大小
      return Math.min(props.elementInfo.width, props.elementInfo.height) + 'px'
    })

    // 计算音频播放器的显示位置
    const audioPlayerPosition = computed(() => {
      // 获取画布的宽度和高度
      const canvasWidth = VIEWPORT_SIZE
      const canvasHeight = VIEWPORT_SIZE * viewportRatio.value

      // 计算播放器在当前缩放比例下的实际尺寸
      const audioWidth = 280 / canvasScale.value
      const audioHeight = 50 / canvasScale.value

      // 获取音频元素的尺寸和位置信息
      const elWidth = props.elementInfo.width
      const elHeight = props.elementInfo.height
      const elLeft = props.elementInfo.left
      const elTop = props.elementInfo.top

      // 初始化播放器位置
      let left = 0      // 播放器左边位置
      let top = elHeight // 播放器顶部位置（默认显示在元素下方）

      // 如果播放器在水平方向会超出画布边界，则将其放在元素右侧
      if (elLeft + audioWidth >= canvasWidth) {
        left = elWidth - audioWidth
      }
      // 如果播放器在垂直方向会超出画布边界，则将其显示在元素上方
      if (elTop + elHeight + audioHeight >= canvasHeight) {
        top = -audioHeight
      }

      // 返回计算后的播放器位置
      return {
        left: left + 'px',
        top: top + 'px',
      }
    })

    // 处理元素选择事件
    const handleSelectElement = (e: MouseEvent) => {
      // 如果元素被锁定，则不响应选择事件
      if (props.elementInfo.lock) return
      // 阻止事件冒泡
      e.stopPropagation()

      // 调用父组件传入的选择处理函数
      props.selectElement(e, props.elementInfo)
    }

    // 返回组件暴露的属性和方法
    return {
      canvasScale,            // 画布缩放比例
      handleElementId,        // 当前处理的元素ID
      audioIconSize,          // 音频图标大小
      audioPlayerPosition,    // 音频播放器位置
      handleSelectElement,    // 处理元素选择
    }
  },
})
</script>

<style lang="scss" scoped>
// 可编辑音频元素主容器样式
.editable-element-audio {
  // 绝对定位，用于精确控制元素位置
  position: absolute;

  // 锁定状态下的音频图标样式
  &.lock .audio-icon {
    // 锁定状态下使用默认鼠标样式
    cursor: default;
  }
}

// 旋转容器样式
.rotate-wrapper {
  // 宽度100%
  width: 100%;
  // 高度100%
  height: 100%;
}

// 元素内容容器样式
.element-content {
  // 宽度100%
  width: 100%;
  // 高度100%
  height: 100%;
  // 使用flex布局使内容居中显示
  display: flex;
  // 水平居中对齐
  justify-content: center;
  // 垂直居中对齐
  align-items: center;
}

// 音频图标样式
.audio-icon {
  // 设置鼠标指针为移动样式
  cursor: move;
}

// 音频播放器样式
.audio-player {
  // 绝对定位
  position: absolute;
}
</style>