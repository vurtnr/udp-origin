<template>
  <!-- 线性渐变 - 当类型为线性时渲染 -->
  <linearGradient 
    v-if="type === 'linear'"
    :id="id" 
    x1="0%" 
    y1="0%" 
    x2="100%" 
    y2="0%" 
    :gradientTransform="`rotate(${rotate},0.5,0.5)`"
  >
    <!-- 渐变起始颜色停止点 -->
    <stop offset="0%" :stop-color="color1" />
    <!-- 渐变结束颜色停止点 -->
    <stop offset="100%" :stop-color="color2" />
  </linearGradient>

  <!-- 径向渐变 - 当类型不为线性时渲染 -->
  <radialGradient :id="id" v-else>
    <!-- 渐变起始颜色停止点 -->
    <stop offset="0%" :stop-color="color1" />
    <!-- 渐变结束颜色停止点 -->
    <stop offset="100%" :stop-color="color2" />
  </radialGradient>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'

export default defineComponent({
  name: 'gradient-defs',
  props: {
    id: {
      type: String,
      required: true,  
    },
    type: {
      type: String as PropType<'linear' | 'radial'>,  
    },
    color1: {
      type: String,
      required: true, 
    },
    color2: {
      type: String,
      required: true, 
    },
    rotate: {
      type: Number,
      default: 0,  
    },
  },
})
</script>