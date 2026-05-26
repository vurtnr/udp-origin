<template>
  <!-- 元素创建选择器主容器 - 通过鼠标拖拽创建新元素时的选择区域 -->
  <div
    class="element-create-selection"
    ref="selectionRef"
    @mousedown.stop="$event => createSelection($event)"
    @contextmenu.stop.prevent
  >
    <!-- 选择区域容器 - 显示创建元素的预览框 -->
    <div :class="['selection', creatingElement?.type]" v-if="start && end" :style="position">

      <!-- 线条绘制专用SVG - 当创建线条元素时显示线条预览 -->
      <svg
        v-if="creatingElement?.type === 'line' && lineData"
        overflow="visible"
        :width="lineData.svgWidth"
        :height="lineData.svgHeight"
      >
				<path
          :d="lineData.path"
          stroke="#d14424"
          fill="none"
          stroke-width="2"
        ></path>
			</svg>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useKeyboardStore } from '@/store/report'

export default defineComponent({
  name: 'element-create-selection',
  emits: ['created'],  // 创建元素事件
  setup(props, { emit }) {
    // 获取主store和键盘store状态
    const mainStore = useMainStore()
    const { creatingElement } = storeToRefs(mainStore)
    const { ctrlOrShiftKeyActive } = storeToRefs(useKeyboardStore())

    // 鼠标拖拽起始位置
    const start = ref<[number, number]>()
    // 鼠标拖拽结束位置
    const end = ref<[number, number]>()

    // 选择器容器引用
    const selectionRef = ref<HTMLElement>()
    // 容器偏移量 - 用于计算相对位置
    const offset = ref({
      x: 0,  // 水平偏移量
      y: 0,  // 垂直偏移量
    })
    
    // 组件挂载时获取容器位置偏移
    onMounted(() => {
      if (!selectionRef.value) return
      const { x, y } = selectionRef.value.getBoundingClientRect()
      offset.value = { x, y }
    })

    // 鼠标拖动创建元素功能 - 处理鼠标拖拽事件并计算元素位置大小
    const createSelection = (e: MouseEvent) => {
      let isMouseDown = true

      // 记录拖拽起始位置的页面坐标
      const startPageX = e.pageX
      const startPageY = e.pageY
      start.value = [startPageX, startPageY]

      // 监听鼠标移动事件
      document.onmousemove = e => {
        if (!creatingElement.value || !isMouseDown) return

        let currentPageX = e.pageX
        let currentPageY = e.pageY

        // 按住Ctrl键或者Shift键时的特殊处理：
        // 对于非线条元素需要锁定宽高比例，对于线条元素需要锁定水平或垂直方向
        if (ctrlOrShiftKeyActive.value) {
          const moveX = currentPageX - startPageX
          const moveY = currentPageY - startPageY

          // 计算水平和垂直方向的拖动距离，以拖动距离较大的方向为基础计算另一方向
          const absX = Math.abs(moveX)
          const absY = Math.abs(moveY)

          // 形状元素的特殊处理 - 保持宽高比例
          if (creatingElement.value.type === 'shape') {
            // 判断是否为反向拖动：从左上到右下为正向操作，此外所有情况都是反向操作
            const isOpposite = (moveY > 0 && moveX < 0) || (moveY < 0 && moveX > 0)

            // 如果水平移动距离更大，以水平为基础计算垂直
            if (absX > absY) {
              currentPageY = isOpposite ? startPageY - moveX : startPageY + moveX
            }
            // 如果垂直移动距离更大，以垂直为基础计算水平
            else {
              currentPageX = isOpposite ? startPageX - moveY : startPageX + moveY
            }
          }
          // 线条元素的特殊处理 - 锁定水平或垂直方向
          else if (creatingElement.value.type === 'line') {
            // 水平移动距离更大时，锁定垂直位置
            if (absX > absY) currentPageY = startPageY
            // 垂直移动距离更大时，锁定水平位置
            else currentPageX = startPageX
          }
        }

        // 更新结束位置
        end.value = [currentPageX, currentPageY]
      }

      // 监听鼠标释放事件
      document.onmouseup = e => {
        document.onmousemove = null
        document.onmouseup = null

        // 右键点击时取消创建并清除创建元素状态
        if (e.button === 2) {
          setTimeout(() => mainStore.setCreatingElement(null), 0)
          return
        }

        isMouseDown = false

        // 获取鼠标释放时的页面坐标
        const endPageX = e.pageX
        const endPageY = e.pageY

        // 最小尺寸限制
        const minSize = 30

        // 线条元素的尺寸验证 - 只需要水平或垂直方向的最小距离
        if (
          creatingElement.value?.type === 'line' &&
          (Math.abs(endPageX - startPageX) >= minSize || Math.abs(endPageY - startPageY) >= minSize)
        ) {
          emit('created', {
            start: start.value,
            end: end.value,
          })
        }
        // 非线条元素的尺寸验证 - 需要水平和垂直方向的最小距离
        else if (
          creatingElement.value?.type !== 'line' &&
          (Math.abs(endPageX - startPageX) >= minSize && Math.abs(endPageY - startPageY) >= minSize)
        ) {
          emit('created', {
            start: start.value,
            end: end.value,
          })
        }
        // 如果尺寸不满足最小要求，使用默认尺寸创建元素
        else {
          const defaultSize = 200
          const minX = Math.min(endPageX, startPageX)
          const minY = Math.min(endPageY, startPageY)
          const maxX = Math.max(endPageX, startPageX)
          const maxY = Math.max(endPageY, startPageY)
          const offsetX = maxX - minX >= minSize ? maxX - minX : defaultSize
          const offsetY = maxY - minY >= minSize ? maxY - minY : defaultSize
          emit('created', {
            start: [minX, minY],
            end: [minX + offsetX, minY + offsetY],
          })
        }
      }
    }

    // 计算线条绘制路径相关数据 - 仅当创建线条元素时使用
    const lineData = computed(() => {
      // 没有起始或结束位置时返回null
      if (!start.value || !end.value) return null
      // 不是线条元素时返回null
      if (!creatingElement.value || creatingElement.value.type !== 'line') return null

      const [_startX, _startY] = start.value
      const [_endX, _endY] = end.value
      const minX = Math.min(_startX, _endX)
      const maxX = Math.max(_startX, _endX)
      const minY = Math.min(_startY, _endY)
      const maxY = Math.max(_startY, _endY)

      // 确保SVG有最小尺寸
      const svgWidth = maxX - minX >= 24 ? maxX - minX : 24
      const svgHeight = maxY - minY >= 24 ? maxY - minY : 24

      // 计算线条在SVG中的起始和结束坐标
      const startX = _startX === minX ? 0 : maxX - minX
      const startY = _startY === minY ? 0 : maxY - minY
      const endX = _endX === minX ? 0 : maxX - minX
      const endY = _endY === minY ? 0 : maxY - minY

      // 生成SVG路径字符串
      const path = `M${startX}, ${startY} L${endX}, ${endY}`

      return {
        svgWidth,     // SVG宽度
        svgHeight,    // SVG高度
        startX,       // 起始点X坐标
        startY,       // 起始点Y坐标
        endX,         // 结束点X坐标
        endY,         // 结束点Y坐标
        path,         // SVG路径字符串
      }
    })

    // 计算元素创建时的位置和大小 - 根据拖拽范围计算元素显示位置
    const position = computed(() => {
      if (!start.value || !end.value) return {}

      const [startX, startY] = start.value
      const [endX, endY] = end.value
      const minX = Math.min(startX, endX)
      const maxX = Math.max(startX, endX)
      const minY = Math.min(startY, endY)
      const maxY = Math.max(startY, endY)

      const width = maxX - minX
      const height = maxY - minY

      return {
        left: minX - offset.value.x + 'px',    // 左侧位置（考虑偏移）
        top: minY - offset.value.y + 'px',     // 顶部位置（考虑偏移）
        width: width + 'px',                   // 宽度
        height: height + 'px',                 // 高度
      }
    })

    // 返回模板中使用的数据
    return {
      selectionRef,       // 选择器容器引用
      start,              // 起始位置
      end,                // 结束位置
      creatingElement,    // 当前创建的元素类型
      createSelection,    // 创建选择功能函数
      lineData,           // 线条数据
      position,           // 位置样式
    }
  },
})
</script>

<style lang="scss" scoped>
// 元素创建选择器主容器样式 - 全屏覆盖，十字光标
.element-create-selection {
  position: absolute;              // 绝对定位
  top: 0;                         // 顶部对齐
  left: 0;                        // 左侧对齐
  width: 100%;                    // 宽度100%
  height: 100%;                   // 高度100%
  z-index: 2;                     // 高层级显示
  cursor: crosshair;              // 十字光标

  // SVG元素样式 - 溢出可见
  svg {
    overflow: visible;            // 允许内容溢出显示
  }
}

// 选择区域样式 - 半透明背景
.selection {
  position: absolute;             // 绝对定位
  opacity: .8;                    // 透明度80%

  // 非线条元素样式 - 显示边框
  &:not(.line) {
    border: 1px solid $themeColor; // 主题色边框
  }
}
</style>