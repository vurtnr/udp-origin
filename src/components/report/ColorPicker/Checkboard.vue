<template>
  <!-- 棋盘格背景组件 -->
  <div class="checkerboard" :style="bgStyle"></div>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'

// 棋盘格缓存对象，用于优化性能
const checkboardCache = {}

/**
 * 渲染棋盘格
 * @param {string} white - 白色格子颜色
 * @param {string} grey - 灰色格子颜色
 * @param {number} size - 格子大小
 * @returns {string|null} 棋盘格的 DataURL
 */
const renderCheckboard = (white: string, grey: string, size: number) => {
  // 创建 Canvas 元素
  const canvas = document.createElement('canvas')
  // 设置 Canvas 大小为 2x2 格子
  canvas.width = canvas.height = size * 2
  // 获取 Canvas 上下文
  const ctx = canvas.getContext('2d')
  
  if (!ctx) return null

  // 填充白色背景
  ctx.fillStyle = white
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  // 填充灰色格子
  ctx.fillStyle = grey
  ctx.fillRect(0, 0, size, size)
  // 平移坐标系
  ctx.translate(size, size)
  // 填充另一个灰色格子
  ctx.fillRect(0, 0, size, size)
  // 返回 Canvas 的 DataURL
  return canvas.toDataURL()
}

/**
 * 获取棋盘格（使用缓存优化）
 * @param {string} white - 白色格子颜色
 * @param {string} grey - 灰色格子颜色
 * @param {number} size - 格子大小
 * @returns {string|null} 棋盘格的 DataURL
 */
const getCheckboard = (white: string, grey: string, size: number) => {
  // 生成缓存键
  const key = white + ',' + grey + ',' + size
  // 如果缓存中存在，直接返回
  if (checkboardCache[key]) return checkboardCache[key]
  
  // 渲染新的棋盘格
  const checkboard = renderCheckboard(white, grey, size)
  // 缓存棋盘格
  checkboardCache[key] = checkboard
  // 返回棋盘格
  return checkboard
}

export default defineComponent({
  name: 'checkboard',
  emits: ['colorChange'],
  props: {
    size: {
      type: Number,
      default: 8,
    },
    white: {
      type: String,
      default: '#fff',
    },
    grey: {
      type: String,
      default: '#e6e6e6',
    },
  },
  setup(props) {
    // 背景样式计算属性
    const bgStyle = computed(() => {
      // 获取棋盘格 DataURL
      const checkboard = getCheckboard(props.white, props.grey, props.size)
      // 设置背景图片样式
      return { backgroundImage: `url(${checkboard})` }
    })

    return {
      bgStyle,
    }
  },
})
</script>

<style lang="scss" scoped>
/* 棋盘格样式 */
.checkerboard {
  background-size: contain; /* 背景图片大小自适应 */

  @include absolute-0(); /* 绝对定位覆盖父容器 */
}
</style>