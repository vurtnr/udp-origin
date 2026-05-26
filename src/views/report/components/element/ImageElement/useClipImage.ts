import { computed, Ref } from 'vue'
// 图片裁剪配置导入 - 包含各种裁剪形状的预设配置
import { CLIPPATHS, ClipPathTypes } from '@/configs/imageClip'
// 图片元素裁剪类型导入 - 定义图片裁剪的数据结构
import { ImageElementClip } from '@/types/report/slides'

/**
 * 图片裁剪Hook - 用于处理图片裁剪相关的逻辑
 * @param clip - 图片裁剪数据的响应式引用
 * @returns 包含裁剪形状和图片位置的计算属性
 */
export default (clip: Ref<ImageElementClip | undefined>) => {
  /**
   * 裁剪形状计算属性 - 根据裁剪配置获取对应的裁剪形状信息
   * @returns 裁剪形状对象，包含类型、半径、路径等属性
   */
  const clipShape = computed(() => {
    // 如果没有裁剪数据，返回默认矩形裁剪
    if (!clip.value) return CLIPPATHS.rect
    // 获取裁剪形状类型，默认为矩形
    const shape = clip.value.shape || ClipPathTypes.RECT

    // 返回对应形状的裁剪配置
    return CLIPPATHS[shape]
  })

  /**
   * 图片位置计算属性 - 根据裁剪范围计算图片在容器中的位置和尺寸
   * @returns 包含top、left、width、height样式的对象
   */
  const imgPosition = computed(() => {
    // 如果没有裁剪数据，返回默认全图显示
    if (!clip.value) {
      return {
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
      }
    }

    // 从裁剪数据中获取起始和结束点
    const [start, end] = clip.value.range

    // 计算裁剪区域的缩放比例
    const widthScale = (end[0] - start[0]) / 100
    const heightScale = (end[1] - start[1]) / 100
    // 计算裁剪区域的起始位置
    const left = start[0] / widthScale
    const top = start[1] / heightScale

    // 返回图片位置样式
    return {
      left: -left + '%',
      top: -top + '%',
      width: 100 / widthScale + '%',
      height: 100 / heightScale + '%',
    }
  })

  // 返回裁剪相关的计算属性
  return {
    clipShape, // 裁剪形状信息
    imgPosition, // 图片位置样式
  }
}