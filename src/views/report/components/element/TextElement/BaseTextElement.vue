<template>
  <!-- 基础文本元素容器 - 包含文本元素的所有显示和定位功能 -->
  <div
    class="base-element-text"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
    }"
  >
    <!-- 旋转包装器 - 应用文本元素的旋转角度变换 -->
    <div
      class="rotate-wrapper"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <!-- 元素内容区域 - 文本内容的主要容器，包含样式和格式设置 -->
      <div
        class="element-content"
        :style="{
          backgroundColor: elementInfo.fill,           // 背景颜色
          opacity: elementInfo.opacity,                // 透明度
          textShadow: shadowStyle,                     // 文字阴影
          lineHeight: elementInfo.lineHeight,          // 行高
          letterSpacing: (elementInfo.wordSpace || 0) + 'px', // 字符间距
          color: elementInfo.defaultColor,             // 默认文字颜色
          fontFamily: elementInfo.defaultFontName,     // 默认字体
        }"
      >
        <!-- 元素轮廓组件 - 渲染文本元素的边框轮廓 -->
        <ElementOutline
          :width="elementInfo.width"
          :height="elementInfo.height"
          :outline="elementInfo.outline"
        />

        <!-- 文本内容区域 - 实际显示文本内容的容器 -->
        <div
          class="text ProseMirror-static"
          :style="{
            '--textIndent': `${elementInfo.textIndent || 0}px`,                        // 文本缩进
            '--paragraphSpace': `${elementInfo.paragraphSpace === undefined ? 5 : elementInfo.paragraphSpace}px`, // 段落间距
          }"
          v-html="elementInfo.content"  
        ></div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入组件定义、类型和计算属性
import { defineComponent, PropType, computed } from 'vue'
// PPT 文本元素类型导入 - 定义文本元素的数据结构
import { PPTTextElement } from '@/types/report/slides'
// 元素轮廓组件导入 - 用于渲染文本元素的边框轮廓
import ElementOutline from '@/views/report/components/element/ElementOutline.vue'

// 元素阴影Hook导入 - 用于处理元素阴影效果
import useElementShadow from '@/views/report/components/element/hooks/useElementShadow'

export default defineComponent({
  name: 'base-element-text',
  components: {
    ElementOutline, // 元素轮廓组件
  },
  props: {
    // 元素信息属性 - 包含文本元素的所有属性信息
    elementInfo: {
      type: Object as PropType<PPTTextElement>,
      required: true,
    },
  },
  setup(props) {
    // 计算阴影效果 - 监听元素的阴影属性变化
    const shadow = computed(() => props.elementInfo.shadow)
    // 使用元素阴影Hook获取阴影样式
    const { shadowStyle } = useElementShadow(shadow)

    return {
      shadowStyle, // 阴影样式，用于文本阴影效果
    }
  },
})
</script>

<style lang="scss" scoped>
// 基础文本元素容器样式 - 绝对定位的元素容器
.base-element-text {
  position: absolute;
}

// 旋转包装器样式 - 用于应用旋转变换的容器
.rotate-wrapper {
  width: 100%;
  height: 100%;
}

// 元素内容区域样式 - 文本内容的主要容器
.element-content {
  position: relative;
  padding: 10px;                 // 内边距
  line-height: 1.5;              // 行高
  word-break: break-word;        // 单词换行处理

  // 文本内容样式
  .text {
    position: relative;          // 相对定位
  }
}
</style>