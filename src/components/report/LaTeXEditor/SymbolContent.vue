<template>
  <!-- 符号内容渲染容器 -->
  <div class="symbol-content" v-html="svg"></div>
</template>

<script lang="ts">
// 导入Vue相关函数
import { computed, defineComponent } from 'vue'
// 导入LaTeX渲染工具
import { hfmath } from './hfmath'

// 定义符号内容组件
export default defineComponent({
  name: 'symbol-content',
  // 组件属性
  props: {
    /** LaTeX 符号代码 */
    latex: {
      type: String,
      required: true,
    },
  },
  // 组件设置
  setup(props) {
    /** 计算生成的 SVG 内容 */
    const svg = computed(() => {
      // 创建 hfmath 实例
      const eq = new hfmath(props.latex)
      // 生成 SVG
      return eq.svg({
        SCALE_X: 10, // X轴缩放比例
        SCALE_Y: 10, // Y轴缩放比例
      })
    })

    return {
      svg,
    }
  },
})
</script>
