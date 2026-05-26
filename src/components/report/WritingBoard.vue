<!-- 手写板组件 -->
<template>
  <div class="writing-board" ref="writingBoardRef">
    <div class="blackboard" v-if="blackboard"></div> <!-- 黑板背景 -->

    <canvas class="canvas" ref="canvasRef"
      :style="{
        width: canvasWidth + 'px',
        height: canvasHeight + 'px',
      }"
      @mousedown="$event => handleMousedown($event)"
      @mousemove="$event => handleMousemove($event)"
      @mouseup="handleMouseup()"
      @touchstart="$event => handleMousedown($event)" 
      @touchmove="$event => handleMousemove($event)"
      @touchend="handleMouseup(); mouseInCanvas = false" 
      @mouseleave="handleMouseup(); mouseInCanvas = false"
      @mouseenter="mouseInCanvas = true"
      @wheel="$event => mousewheelListener($event)" 
    ></canvas>

    <template v-if="mouseInCanvas"> <!-- 鼠标在画布内时显示画笔/橡皮光标 -->
      <!-- 橡皮擦光标 -->
      <div 
        class="eraser"
        :style="{
          left: mouse.x - rubberSize / 2 + 'px',
          top: mouse.y - rubberSize / 2 + 'px',
          width: rubberSize + 'px',
          height: rubberSize + 'px',
        }"
        v-if="model === 'eraser'"
      ></div>
      
      <!-- 画笔光标 -->
      <div 
        class="pen"
        :style="{
          left: mouse.x - penSize / 2 + 'px',
          top: mouse.y - penSize * 6 + penSize / 2 + 'px',
          color: color,
        }"
        v-if="model === 'pen'"
      >
        <IconWrite class="icon" :size="penSize * 6" v-if="model === 'pen'" />
      </div>
      
      <!-- 标记笔光标 -->
      <div 
        class="pen"
        :style="{
          left: mouse.x - markSize / 2 + 'px',
          top: mouse.y + 'px',
          color: color,
        }"
        v-if="model === 'mark'"
      >
        <IconHighLight class="icon" :size="markSize * 1.5" v-if="model === 'mark'" />
      </div>
    </template>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, onUnmounted, PropType, ref, watch } from 'vue'
import { throttle } from 'lodash'

export default defineComponent({
  name: 'writing-board',
  props: {
    /** 画笔颜色 */
    color: {
      type: String,
      default: '#ffcc00',
    },
    /** 工具模式：pen(画笔)、eraser(橡皮擦)、mark(标记笔) */
    model: {
      type: String as PropType<'pen' | 'eraser' | 'mark'>,
      default: 'pen',
    },
    /** 是否显示黑板背景 */
    blackboard: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    /** Canvas 2D渲染上下文 */
    let ctx: CanvasRenderingContext2D | null = null
    /** 手写板容器引用 */
    const writingBoardRef = ref<HTMLElement>()
    /** Canvas元素引用 */
    const canvasRef = ref<HTMLCanvasElement>()

    /** 画笔大小 */
    const penSize = ref(6)
    /** 橡皮大小 */
    const rubberSize = ref(80)
    /** 标记笔大小 */
    const markSize = ref(24)

    /** 上一个绘制位置坐标 */
    let lastPos = {
      x: 0,
      y: 0,
    }
    /** 是否正在绘制状态 */
    let isMouseDown = false
    /** 上一次绘制时间 */
    let lastTime = 0
    /** 上一次绘制线宽 */
    let lastLineWidth = -1

    // 鼠标位置坐标：用于画笔或橡皮位置跟随
    const mouse = ref({
      x: 0,
      y: 0,
    })
    
    // 鼠标是否处在画布范围内：处在范围内才会显示画笔或橡皮
    const mouseInCanvas = ref(false)

    // 监听更新canvas尺寸
    const canvasWidth = ref(0)
    const canvasHeight = ref(0)

    /** Canvas宽度缩放比例 */
    const widthScale = computed(() => canvasRef.value ? canvasWidth.value / canvasRef.value.width : 1)
    /** Canvas高度缩放比例 */
    const heightScale = computed(() => canvasRef.value ? canvasHeight.value / canvasRef.value.height : 1)

    /**
     * 更新Canvas尺寸
     */
    const updateCanvasSize = () => {
      if (!writingBoardRef.value) return
      canvasWidth.value = writingBoardRef.value.clientWidth
      canvasHeight.value = writingBoardRef.value.clientHeight
    }
    
    // 创建ResizeObserver监听手写板容器尺寸变化
    const resizeObserver = new ResizeObserver(updateCanvasSize)
    
    // 组件挂载时监听尺寸变化
    onMounted(() => {
      if (writingBoardRef.value) resizeObserver.observe(writingBoardRef.value)
    })
    
    // 组件卸载时停止监听
    onUnmounted(() => {
      if (writingBoardRef.value) resizeObserver.unobserve(writingBoardRef.value)
    })

    /**
     * 初始化画布
     */
    const initCanvas = () => {
      if (!canvasRef.value || !writingBoardRef.value) return

      ctx = canvasRef.value.getContext('2d')
      if (!ctx) return

      // 设置Canvas实际尺寸
      canvasRef.value.width = writingBoardRef.value.clientWidth
      canvasRef.value.height = writingBoardRef.value.clientHeight

      // 设置线条样式：圆角端点和连接点
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
    }
    
    // 组件挂载时初始化Canvas
    onMounted(initCanvas)

    /**
     * 切换画笔模式时，更新Canvas上下文配置
     */
    const updateCtx = () => {
      if (!ctx) return
      if (props.model === 'mark') {
        // 标记模式：使用异或合成模式和半透明效果
        ctx.globalCompositeOperation = 'xor'
        ctx.globalAlpha = 0.5
      }
      else if (props.model === 'pen') {
        // 画笔模式：使用正常合成模式和不透明效果
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
      }
    }
    
    // 监听工具模式变化，更新Canvas上下文
    watch(() => props.model, updateCtx)

    /**
     * 绘制画笔墨迹方法
     * @param {number} posX - 当前绘制位置X坐标
     * @param {number} posY - 当前绘制位置Y坐标
     * @param {number} lineWidth - 线条宽度
     */
    const draw = (posX: number, posY: number, lineWidth: number) => {
      if (!ctx) return

      const lastPosX = lastPos.x
      const lastPosY = lastPos.y

      ctx.lineWidth = lineWidth
      ctx.strokeStyle = props.color
      ctx.beginPath()
      ctx.moveTo(lastPosX, lastPosY) // 移动到上一个绘制位置
      ctx.lineTo(posX, posY) // 绘制到当前位置
      ctx.stroke() // 执行绘制
      ctx.closePath() // 关闭路径
    }

    /**
     * 擦除墨迹方法
     * @param {number} posX - 当前擦除位置X坐标
     * @param {number} posY - 当前擦除位置Y坐标
     */
    const erase = (posX: number, posY: number) => {
      if (!ctx || !canvasRef.value) return
      const lastPosX = lastPos.x
      const lastPosY = lastPos.y

      const radius = rubberSize.value / 2

      // 计算擦除区域的四个顶点坐标
      const sinRadius = radius * Math.sin(Math.atan((posY - lastPosY) / (posX - lastPosX)))
      const cosRadius = radius * Math.cos(Math.atan((posY - lastPosY) / (posX - lastPosX)))
      const rectPoint1: [number, number] = [lastPosX + sinRadius, lastPosY - cosRadius]
      const rectPoint2: [number, number] = [lastPosX - sinRadius, lastPosY + cosRadius]
      const rectPoint3: [number, number] = [posX + sinRadius, posY - cosRadius]
      const rectPoint4: [number, number] = [posX - sinRadius, posY + cosRadius]

      // 擦除当前点周围的圆形区域
      ctx.save()
      ctx.beginPath()
      ctx.arc(posX, posY, radius, 0, Math.PI * 2)
      ctx.clip()
      ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
      ctx.restore()

      // 擦除两个点之间的矩形区域
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(...rectPoint1)
      ctx.lineTo(...rectPoint3)
      ctx.lineTo(...rectPoint4)
      ctx.lineTo(...rectPoint2)
      ctx.closePath()
      ctx.clip()
      ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
      ctx.restore()
    }

    /**
     * 计算鼠标两次移动之间的距离
     * @param {number} posX - 当前X坐标
     * @param {number} posY - 当前Y坐标
     * @returns {number} 移动距离
     */
    const getDistance = (posX: number, posY: number) => {
      const lastPosX = lastPos.x
      const lastPosY = lastPos.y
      return Math.sqrt((posX - lastPosX) * (posX - lastPosX) + (posY - lastPosY) * (posY - lastPosY))
    }

    /**
     * 根据鼠标两次移动之间的距离s和时间t计算绘制速度，速度越快，墨迹越细
     * @param {number} s - 移动距离
     * @param {number} t - 移动时间
     * @returns {number} 计算得到的线宽
     */
    const getLineWidth = (s: number, t: number) => {
      const maxV = 10 // 最大速度
      const minV = 0.1 // 最小速度
      const maxWidth = penSize.value // 最大线宽
      const minWidth = 3 // 最小线宽
      const v = s / t // 当前速度
      let lineWidth

      if (v <= minV) lineWidth = maxWidth
      else if (v >= maxV) lineWidth = minWidth
      else lineWidth = maxWidth - v / maxV * maxWidth

      if (lastLineWidth === -1) return lineWidth
      return lineWidth * 1 / 3 + lastLineWidth * 2 / 3 // 平滑过渡
    }

    /**
     * 路径操作
     * @param {number} x - 当前X坐标
     * @param {number} y - 当前Y坐标
     */
    const handleMove = (x: number, y: number) => {
      const time = new Date().getTime()

      if (props.model === 'pen') {
        const s = getDistance(x, y) // 计算距离
        const t = time - lastTime // 计算时间
        const lineWidth = getLineWidth(s, t) // 计算线宽

        draw(x, y, lineWidth) // 绘制线条
        lastLineWidth = lineWidth
      }
      else if (props.model === 'mark') draw(x, y, markSize.value) // 绘制标记笔
      else erase(x, y) // 擦除

      lastPos = { x, y } // 更新位置
      lastTime = new Date().getTime() // 更新时间
    }

    /**
     * 获取鼠标在canvas中的相对位置
     * @param {MouseEvent | TouchEvent} e - 鼠标或触摸事件
     * @returns {Array} 相对位置坐标 [x, y]
     */
    const getMouseOffsetPosition = (e: MouseEvent | TouchEvent) => {
      if (!canvasRef.value) return [0, 0]
      const event = e instanceof MouseEvent ? e : e.changedTouches[0] // 获取事件对象
      const canvasRect = canvasRef.value.getBoundingClientRect() // 获取canvas位置信息
      const x = event.pageX - canvasRect.x // 计算X坐标
      const y = event.pageY - canvasRect.y // 计算Y坐标
      return [x, y]
    }

    /**
     * 处理鼠标（触摸）事件 - 准备开始绘制/擦除墨迹（落笔）
     * @param {MouseEvent | TouchEvent} e - 鼠标或触摸事件
     */
    const handleMousedown = (e: MouseEvent | TouchEvent) => {
      const [mouseX, mouseY] = getMouseOffsetPosition(e) // 获取鼠标位置
      const x = mouseX / widthScale.value // 计算实际X坐标
      const y = mouseY / heightScale.value // 计算实际Y坐标

      isMouseDown = true // 设置绘制状态
      lastPos = { x, y } // 记录起始位置
      lastTime = new Date().getTime() // 记录起始时间

      if (e instanceof TouchEvent) {
        mouse.value = { x: mouseX, y: mouseY } // 更新鼠标位置
        mouseInCanvas.value = true // 设置鼠标在画布内状态
      }
    }

    /**
     * 处理鼠标（触摸）事件 - 开始绘制/擦除墨迹（移动）
     * @param {MouseEvent | TouchEvent} e - 鼠标或触摸事件
     */
    const handleMousemove = (e: MouseEvent | TouchEvent) => {
      const [mouseX, mouseY] = getMouseOffsetPosition(e) // 获取鼠标位置
      const x = mouseX / widthScale.value // 计算实际X坐标
      const y = mouseY / heightScale.value // 计算实际Y坐标

      mouse.value = { x: mouseX, y: mouseY } // 更新鼠标位置

      if (isMouseDown) handleMove(x, y) // 执行绘制操作
    }

    /**
     * 处理鼠标（触摸）事件 - 结束绘制/擦除墨迹（停笔）
     */
    const handleMouseup = () => {
      if (!isMouseDown) return
      isMouseDown = false // 取消绘制状态
    }

    /**
     * 清空画布
     */
    const clearCanvas = () => {
      if (!ctx || !canvasRef.value) return
      ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height) // 清空画布内容
    }

    // 获取 DataURL
    const getImageDataURL = () => {
      return canvasRef.value?.toDataURL()
    }
    
    // 设置 DataURL（绘制图片到 canvas）
    const setImageDataURL = (imageDataURL: string) => {
      const img = new Image()
      img.src = imageDataURL
      img.onload = () => {
        if (!ctx) return
        ctx.drawImage(img, 0, 0)
      }
    }

    // 滚动鼠标滚轮，调整笔触大小
    const mousewheelListener = throttle(function(e: WheelEvent) {
      if (props.model === 'eraser') {
        if (e.deltaY < 0 && rubberSize.value < 200) rubberSize.value += 20
        else if (e.deltaY > 0 && rubberSize.value > 20) rubberSize.value -= 20
      }
      if (props.model === 'pen') {
        if (e.deltaY < 0 && penSize.value < 10) penSize.value += 2
        else if (e.deltaY > 0 && penSize.value > 4) penSize.value -= 2
      }
      if (props.model === 'mark') {
        if (e.deltaY < 0 && markSize.value < 40) markSize.value += 4
        else if (e.deltaY > 0 && markSize.value > 16) markSize.value -= 4
      }
    }, 300, { leading: true, trailing: false })

    return {
      mouse,
      mouseInCanvas,
      penSize,
      rubberSize,
      markSize,
      writingBoardRef,
      canvasRef,
      canvasWidth,
      canvasHeight,
      handleMousedown,
      handleMousemove,
      handleMouseup,
      clearCanvas,
      getImageDataURL,
      setImageDataURL,
      mousewheelListener,
    }
  },
})
</script>

<style lang="scss" scoped>
.writing-board {
  z-index: 8;
  cursor: none;
  @include absolute-0();
}
.blackboard {
  width: 100%;
  height: 100%;
  background-color: #0f392b;
}
.canvas {
  position: absolute;
  top: 0;
  left: 0;
}
.eraser, .pen {
  pointer-events: none;
  position: absolute;
  z-index: 9;

  .icon {
    filter: drop-shadow(2px 2px 2px #555);
  }
}
.eraser {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  border: 4px solid rgba($color: #555, $alpha: .15);
  color: rgba($color: #555, $alpha: .75);
}
</style>