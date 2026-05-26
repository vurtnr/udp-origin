import { computed, Ref } from 'vue'
import { PPTElementShadow } from '@/types/report/slides'

// 计算元素的阴影样式
export default (shadow: Ref<PPTElementShadow | undefined>) => {
  // 计算阴影样式，返回CSS box-shadow属性值
  const shadowStyle = computed(() => {
    if (shadow.value) {
      // 解构阴影参数：水平偏移、垂直偏移、模糊半径、颜色
      const { h, v, blur, color } = shadow.value
      // 返回标准CSS阴影语法：水平偏移 垂直偏移 模糊半径 颜色
      return `${h}px ${v}px ${blur}px ${color}`
    }
    // 如果没有阴影配置，返回空字符串（无阴影）
    return ''
  })

  // 返回计算后的阴影样式
  return {
    shadowStyle,
  }
}