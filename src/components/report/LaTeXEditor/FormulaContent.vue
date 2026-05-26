<template>
  <!-- 公式内容渲染 SVG -->
  <svg
    class="formula-content"
    overflow="visible"
    :width="box.w + 32"
    :height="box.h + 32"
    stroke="#000"
    stroke-width="1"
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <!-- 公式路径组 -->
    <g :transform="`scale(${scale}, ${scale}) translate(0,0) matrix(1,0,0,1,0,0)`" transform-origin="0 50%">
      <path :d="pathd"></path>
    </g>
  </svg>
</template>

<script lang="ts">
// 导入Vue相关函数
import { computed, defineComponent, ref, watch } from 'vue'
// 导入LaTeX渲染工具
import { hfmath } from './hfmath'

// 定义公式内容组件
export default defineComponent({
  name: 'formula-content',
  // 组件属性
  props: {
    /** LaTeX 公式代码 */
    latex: {
      type: String,
      required: true,
    },
    /** 容器宽度 */
    width: {
      type: Number,
      required: true,
    },
    /** 容器高度 */
    height: {
      type: Number,
      required: true,
    },
  },
  // 组件设置
  setup(props) {
    /** 公式边界框 */
    const box = ref({ x: 0, y: 0, w: 0, h: 0 })
    /** 公式路径数据 */
    const pathd = ref('')

    /** 监听 LaTeX 变化，更新公式 */
    watch(() => props.latex, () => {
      // 创建 hfmath 实例
      const eq = new hfmath(props.latex)
      // 生成路径数据
      pathd.value = eq.pathd({})
      // 获取边界框
      box.value = eq.box({})
    }, { immediate: true })

    /** 计算缩放比例 */
    const scale = computed(() => {
      // 公式实际宽度
      const boxW = box.value.w + 32
      // 公式实际高度
      const boxH = box.value.h + 32

      // 如果公式超出容器，计算缩放比例
      if (boxW > props.width || boxH > props.height) {
        if (boxW / boxH > props.width / props.height) {
          // 宽度超出更多，按宽度缩放
          return props.width / boxW
        }
        // 高度超出更多，按高度缩放
        return props.height / boxH
      }
      // 不需要缩放
      return 1
    })

    return {
      box,
      pathd,
      scale,
    }
  },
})
</script>

<style lang="scss" scoped>
// SVG 样式
svg {
  overflow: hidden;
}
</style>
