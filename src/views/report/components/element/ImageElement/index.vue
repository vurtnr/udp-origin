<template>
  <!-- 可编辑图片元素容器 - 包含图片元素的所有交互和显示功能 -->
  <div
    class="editable-element-image"
    :class="{ 'lock': elementInfo.lock }"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转包装器 - 处理图片元素的旋转功能 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 图片裁剪处理器 - 当处于裁剪模式时显示，用于裁剪图片 -->
      <ImageClipHandler
        v-if="isCliping"
        :src="elementInfo.src"
        :clipData="elementInfo.clip"
        :width="elementInfo.width"
        :height="elementInfo.height"
        :top="elementInfo.top"
        :left="elementInfo.left"
        :rotate="elementInfo.rotate"
        :clipPath="clipShape.style"
        @clip="range => handleClip(range)"
      />
      <!-- 元素内容区域 - 当不处于裁剪模式时显示图片内容 -->
      <div
        class="element-content"
        v-else
        :style="{
          filter: shadowStyle ? `drop-shadow(${shadowStyle})` : '',
          transform: flipStyle,
        }"
        v-contextmenu="contextmenus"
        @mousedown="$event => handleSelectElement($event)"
      >
        <!-- 图片轮廓组件 - 显示图片的轮廓线 -->
        <ImageOutline :elementInfo="elementInfo" />

        <!-- 图片内容区域 - 显示裁剪后的图片内容 -->
        <div class="image-content" :style="{ clipPath: clipShape.style }">
          <!-- 图片元素 - 显示实际的图片内容 -->
          <img
            :src="elementInfo.src"
            :draggable="false"
            :style="{
              top: imgPosition.top,
              left: imgPosition.left,
              width: imgPosition.width,
              height: imgPosition.height,
              filter: filter,
            }"
            @dragstart.prevent
            alt=""
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入计算属性、组件定义和类型定义
import { computed, defineComponent, PropType } from 'vue'
// Pinia 状态管理导入 - 用于状态映射
import { storeToRefs } from 'pinia'
// 报告编辑器状态管理导入 - 用于获取画布缩放和当前裁剪状态
import { useMainStore, useSlidesStore } from '@/store/report'
// 图片裁剪和PPT图片元素类型导入 - 定义图片相关的类型
import { ImageElementClip, PPTImageElement } from '@/types/report/slides'
// 图片裁剪结果数据类型导入 - 定义裁剪事件的数据结构
import { ImageClipedEmitData } from '@/types/report/edit'
// 上下文菜单项类型导入 - 定义右键菜单的类型
import { ContextmenuItem } from '@/components/report/Contextmenu/types'
// 元素阴影效果Hook导入 - 用于处理元素阴影效果
import useElementShadow from '@/views/report/components/element/hooks/useElementShadow'
// 元素翻转效果Hook导入 - 用于处理元素翻转效果
import useElementFlip from '@/views/report/components/element/hooks/useElementFlip'
// 历史快照Hook导入 - 用于记录操作历史
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'
// 图片裁剪Hook导入 - 用于处理图片裁剪逻辑
import useClipImage from './useClipImage'
// 图片过滤器Hook导入 - 用于处理图片滤镜效果
import useFilter from './useFilter'

// 图片轮廓组件导入
import ImageOutline from './ImageOutline/index.vue'
// 图片裁剪处理器组件导入
import ImageClipHandler from './ImageClipHandler.vue'

export default defineComponent({
  name: 'editable-element-image',
  components: {
    ImageOutline,
    ImageClipHandler,
  },
  props: {
    // 元素信息属性 - 包含图片元素的所有属性信息
    elementInfo: {
      type: Object as PropType<PPTImageElement>,
      required: true,
    },
    // 选择元素处理函数属性 - 用于处理元素选择事件
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTImageElement, canMove?: boolean) => void>,
      required: true,
    },
    // 上下文菜单处理函数属性 - 用于生成右键菜单项
    contextmenus: {
      type: Function as PropType<() => ContextmenuItem[]>,
    },
  },
  setup(props) {
    // 获取主存储状态
    const mainStore = useMainStore()
    // 获取幻灯片存储状态
    const slidesStore = useSlidesStore()
    // 从主存储中获取裁剪中的图片元素ID
    const { clipingImageElementId } = storeToRefs(mainStore)

    // 是否正在裁剪计算属性 - 判断当前元素是否处于裁剪模式
    const isCliping = computed(() => clipingImageElementId.value === props.elementInfo.id)

    // 获取历史快照功能
    const { addHistorySnapshot } = useHistorySnapshot()

    // 元素阴影计算属性
    const shadow = computed(() => props.elementInfo.shadow)
    // 使用元素阴影Hook获取阴影样式
    const { shadowStyle } = useElementShadow(shadow)

    // 水平翻转计算属性
    const flipH = computed(() => props.elementInfo.flipH)
    // 垂直翻转计算属性
    const flipV = computed(() => props.elementInfo.flipV)
    // 使用元素翻转Hook获取翻转样式
    const { flipStyle } = useElementFlip(flipH, flipV)

    // 裁剪数据计算属性
    const clip = computed(() => props.elementInfo.clip)
    // 使用裁剪图片Hook获取裁剪形状和图片位置
    const { clipShape, imgPosition } = useClipImage(clip)

    // 滤镜数据计算属性
    const filters = computed(() => props.elementInfo.filters)
    // 使用过滤器Hook获取滤镜效果
    const { filter } = useFilter(filters)

    /**
     * 处理元素选择事件 - 触发元素选择逻辑
     * @param e - 鼠标事件对象
     */
    const handleSelectElement = (e: MouseEvent) => {
      // 如果元素被锁定，则不响应选择事件
      if (props.elementInfo.lock) return
      // 阻止事件冒泡
      e.stopPropagation()
      // 调用父组件的选择元素函数
      props.selectElement(e, props.elementInfo)
    }

    /**
     * 处理图片裁剪完成事件 - 更新裁剪后的图片属性
     * @param data - 裁剪结果数据，包含裁剪范围和位置信息
     */
    const handleClip = (data: ImageClipedEmitData) => {
      // 清除裁剪中的图片元素ID
      mainStore.setClipingImageElementId('')

      // 如果没有裁剪数据，则返回
      if (!data) return

      // 提取裁剪数据和位置信息
      const { range, position } = data
      // 获取原始裁剪配置，如果不存在则使用默认矩形裁剪
      const originClip: ImageElementClip = props.elementInfo.clip || { shape: 'rect', range: [[0, 0], [100, 100]] }

      // 计算裁剪后元素的最终位置和尺寸
      const left = props.elementInfo.left + position.left
      const top = props.elementInfo.top + position.top
      const width = props.elementInfo.width + position.width
      const height = props.elementInfo.height + position.height

      // 中心偏移量，用于处理旋转情况下的位置校正
      let centerOffsetX = 0
      let centerOffsetY = 0

      // 如果元素有旋转角度，计算中心点偏移
      if (props.elementInfo.rotate) {
        // 计算裁剪前后中心点的差值
        const centerX = (left + width / 2) - (props.elementInfo.left + props.elementInfo.width / 2)
        const centerY = -((top + height / 2) - (props.elementInfo.top + props.elementInfo.height / 2))

        // 将角度转换为弧度
        const radian = -props.elementInfo.rotate * Math.PI / 180

        // 计算旋转后的中心点坐标
        const rotatedCenterX = centerX * Math.cos(radian) - centerY * Math.sin(radian)
        const rotatedCenterY = centerX * Math.sin(radian) + centerY * Math.cos(radian)

        // 计算中心点偏移量
        centerOffsetX = rotatedCenterX - centerX
        centerOffsetY = -(rotatedCenterY - centerY)
      }

      // 准备更新的属性数据
      const _props = {
        clip: { ...originClip, range }, // 更新裁剪范围
        left: left + centerOffsetX,     // 更新左侧位置
        top: top + centerOffsetY,       // 更新顶部位置
        width,                           // 更新宽度
        height,                          // 更新高度
      }
      
      // 更新幻灯片中的元素属性
      slidesStore.updateElement({ id: props.elementInfo.id, props: _props })

      // 添加历史快照
      addHistorySnapshot()
    }

    return {
      isCliping,             // 是否正在裁剪
      handleClip,            // 裁剪处理函数
      clipingImageElementId, // 裁剪中的图片元素ID
      shadowStyle,           // 阴影样式
      handleSelectElement,   // 选择元素处理函数
      clipShape,             // 裁剪形状
      imgPosition,           // 图片位置
      filter,                // 滤镜效果
      flipStyle,             // 翻转样式
    }
  },
})
</script>

<style lang="scss" scoped>
.editable-element-image {
  position: absolute;

  // 锁定状态下的元素内容样式
  &.lock .element-content {
    cursor: default;
  }
}

// 旋转包装器样式
.rotate-wrapper {
  width: 100%;
  height: 100%;
}

// 元素内容区域样式
.element-content {
  width: 100%;
  height: 100%;
  position: relative;
  cursor: move;

  // 图片内容区域样式
  .image-content {
    width: 100%;
    height: 100%;
    overflow: hidden;
    position: relative;
  }
  
  // 图片元素样式
  img {
    position: absolute;
  }
}
</style>