import { computed, Ref } from 'vue'
import { PPTElementOutline } from '@/types/report/slides'

// 计算边框相关属性值，主要是对默认值的处理
export default (outline: Ref<PPTElementOutline | undefined>) => {
  // 计算边框宽度，如果未定义则默认为0
  const outlineWidth = computed(() => outline.value?.width ?? 0)
  
  // 计算边框样式，如果未定义则默认为实线边框
  const outlineStyle = computed(() => outline.value?.style || 'solid')
  
  // 计算边框颜色，如果未定义则默认为橙红色
  const outlineColor = computed(() => outline.value?.color || '#d14424')

  // 返回计算后的边框属性值
  return {
    outlineWidth,
    outlineStyle,
    outlineColor,
  }
}