<template>
  <!-- 自定义文本溢出提示组件 -->
  <el-tooltip ref="tooltip" effect="dark" :content="value" placement="top" v-if="value?.length > len">
    <!-- 文本溢出时显示截断文本和省略号 -->
    <span>{{ value.slice(0,len) + '...'}}</span>
  </el-tooltip>
  <!-- 文本未溢出时直接显示或显示'-' -->
  <span v-else>{{ value || '-' }}</span>
</template>
<script setup>
// 导入文本处理工具函数
import { replaceTermImgSrc } from '@/utils'

// 定义组件属性
const props = defineProps({
  /** 显示的文本内容 */
  value: {
    type: String
  },
  /** 文本截断长度，默认100个字符 */
  len: {
    type: Number,
    default: 100
  }
})
</script>
