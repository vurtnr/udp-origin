<template>
  <!-- 文本截断和工具提示组件：根据长度自动显示截断文本和tooltip -->
  
  <!-- 当文本长度超过指定长度时：显示截断的文本 -->
  <span v-if="value?.length > len">{{ value.slice(0,len) }}</span>
  
  <!-- 工具提示组件：当文本长度超过指定长度时显示省略号和tooltip -->
  <el-tooltip ref="tooltip" effect="dark" placement="bottom" v-if="value?.length > len">
    <!-- tooltip内容：显示完整文本，限制最大宽度 -->
    <template #content>
      <span style="display: inline-block;max-width:500px">{{ value }}</span>
    </template>
    <!-- 省略号：点击后显示完整文本的tooltip -->
    <span>...</span>
  </el-tooltip>
  
  <!-- 当文本长度未超过指定长度时：直接显示完整文本或默认占位符 -->
  <span v-else>{{ value || '-' }}</span>
</template>

<script setup>
/**
 * 组件props定义
 * 用于接收要显示的文本和截断长度参数
 */
defineProps({
  // 要显示的文本内容
  value: {
    type: String
  },
  // 文本截断的长度阈值，默认为100个字符
  len: {
    type: Number,
    default: 100
  }
})
</script>

<style lang="scss" scoped>
/* 
 * 文本截断工具提示组件样式
 * 主要依靠Element Plus的el-tooltip组件提供样式
 * 当前组件没有定义额外的自定义样式
 * 工具提示的样式通过Element Plus主题配置控制
 */
</style>