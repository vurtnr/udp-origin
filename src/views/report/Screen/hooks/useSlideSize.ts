import { onMounted, onUnmounted, Ref, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'

/**
 * 幻灯片尺寸自适应 Hook
 * @description 提供幻灯片内容尺寸计算和自适应屏幕功能，保持幻灯片比例不变形
 * @param wrapRef - 可选的外层容器引用，如果不提供则使用 body 元素
 * @returns 幻灯片尺寸信息
 */
export default (wrapRef?: Ref<HTMLElement | undefined>) => {
  // ========== Store 状态管理 ==========
  
  /**
   * 幻灯片 Store
   * @description 获取幻灯片状态管理 Store
   */
  const slidesStore = useSlidesStore()
  
  /**
   * 视口比例
   * @description 获取幻灯片的标准宽高比（例如 16:9, 4:3 等）
   */
  const { viewportRatio } = storeToRefs(slidesStore)

  // ========== 响应式状态变量 ==========

  /**
   * 幻灯片宽度
   * @description 根据容器尺寸和比例计算出的幻灯片实际显示宽度
   */
  const slideWidth = ref(0)
  
  /**
   * 幻灯片高度
   * @description 根据容器尺寸和比例计算出的幻灯片实际显示高度
   */
  const slideHeight = ref(0)

  /**
   * 设置幻灯片内容尺寸
   * @description 根据容器尺寸和视口比例，计算并更新幻灯片的最佳显示尺寸
   * 保持幻灯片比例不变形，同时最大化利用可用空间
   */
  const setSlideContentSize = () => {
    // 获取容器元素（优先使用传入的引用，否则使用 body 元素）
    const slideWrapRef = wrapRef?.value || document.body
    
    // 获取容器的实际显示尺寸
    const winWidth = slideWrapRef.clientWidth
    const winHeight = slideWrapRef.clientHeight
    
    // 定义计算结果变量
    let width: number
    let height: number

    // 根据容器比例和幻灯片比例的关系，计算最佳显示尺寸
    
    // 情况1：容器比例等于幻灯片比例，直接使用容器尺寸
    if (winHeight / winWidth === viewportRatio.value) {
      width = winWidth
      height = winHeight
    }
    // 情况2：容器比幻灯片"更高"（容器高宽比大于幻灯片比例）
    // 以宽度为基准，计算对应的高度
    else if (winHeight / winWidth > viewportRatio.value) {
      width = winWidth
      height = winWidth * viewportRatio.value
    }
    // 情况3：容器比幻灯片"更宽"（容器高宽比小于幻灯片比例）
    // 以高度为基准，计算对应的宽度
    else {
      width = winHeight / viewportRatio.value
      height = winHeight
    }
    
    // 更新响应式尺寸变量
    slideWidth.value = width
    slideHeight.value = height
  }

  // ========== 生命周期钩子 ==========

  /**
   * 组件挂载时初始化
   * @description 设置尺寸计算和窗口大小变化监听
   */
  onMounted(() => {
    // 初始计算尺寸
    setSlideContentSize()
    
    // 添加窗口大小变化监听器
    window.addEventListener('resize', setSlideContentSize)
  })

  /**
   * 组件卸载时清理
   * @description 移除事件监听器，防止内存泄漏
   */
  onUnmounted(() => {
    // 移除窗口大小变化监听器
    window.removeEventListener('resize', setSlideContentSize)
  })

  // ========== 返回公共接口 ==========
  return {
    slideWidth,    // 幻灯片显示宽度
    slideHeight,   // 幻灯片显示高度
  }
}