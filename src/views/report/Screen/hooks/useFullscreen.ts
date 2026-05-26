import { onMounted, onUnmounted, ref } from 'vue'
import { isFullscreen, exitFullscreen } from '@/utils/report/fullscreen'
import useScreening from '@/hooks/report/useScreening'

/**
 * 全屏状态管理 Hook
 * @description 提供全屏状态监控、自动退出和手动控制功能，用于幻灯片放映场景
 * @returns 全屏状态和操作方法
 */
export default () => {
  // ========== 响应式状态变量 ==========
  
  /**
   * 当前全屏状态
   * @description 标记当前是否处于全屏模式
   */
  const fullscreenState = ref(true)
  
  /**
   * ESC 键退出控制
   * @description 控制是否响应 ESC 键自动退出全屏模式
   */
  const escExit = ref(true)

  // ========== 依赖的 Hook ==========
  
  /**
   * 退出放映模式 Hook
   * @description 获取退出幻灯片放映模式的方法
   */
  const { exitScreening } = useScreening()

  /**
   * 全屏状态变化事件处理
   * @description 监听全屏状态变化，自动处理退出放映模式逻辑
   */
  const handleFullscreenChange = () => {
    // 更新当前全屏状态
    fullscreenState.value = isFullscreen()
    
    // 如果退出全屏且允许 ESC 退出，自动退出放映模式
    if (!fullscreenState.value && escExit.value) {
      exitScreening()
    }

    // 重置 ESC 退出控制标志
    escExit.value = true
  }

  // ========== 生命周期钩子 ==========

  /**
   * 组件挂载时初始化
   * @description 设置全屏状态监听和初始状态
   */
  onMounted(() => {
    // 初始化全屏状态
    fullscreenState.value = isFullscreen()
    
    // 添加全屏状态变化监听器（标准事件）
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    
    // 添加全屏状态变化监听器（Safari 兼容）
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  })

  /**
   * 组件卸载时清理
   * @description 移除事件监听器，防止内存泄漏
   */
  onUnmounted(() => {
    // 移除全屏状态变化监听器（标准事件）
    document.removeEventListener('fullscreenchange', handleFullscreenChange)
    
    // 移除全屏状态变化监听器（Safari 兼容）
    document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  })

  // ========== 控制方法 ==========

  /**
   * 手动退出全屏
   * @description 提供手动控制退出全屏的方法，通常用于按钮点击事件
   */
  const manualExitFullscreen = () => {
    // 如果当前不在全屏模式，直接返回
    if (!fullscreenState.value) return
    
    // 禁用 ESC 自动退出（避免重复触发）
    escExit.value = false
    
    // 执行全屏退出
    exitFullscreen()
  }

  // ========== 返回公共接口 ==========
  return {
    fullscreenState,           // 当前全屏状态
    manualExitFullscreen,      // 手动退出全屏方法
  }
}