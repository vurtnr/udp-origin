<!--
 * @Author: louhongye hongye.lou@qq.com
 * @Date: 2025-01-06 17:35:38
 * @LastEditors: louhongye hongye.lou@qq.com
 * @LastEditTime: 2025-01-18 19:39:39
 * @FilePath: \udp-platform-web\src\components\SvgIcon\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <!-- SVG图标组件的模板结构 -->
  <svg :class="svgClass" aria-hidden="true">
    <!-- 使用use元素引用对应的SVG图标 -->
    <use :xlink:href="iconName" :fill="color" />
  </svg>
</template>

<script>
export default defineComponent({
  // 组件的属性定义
  props: {
    // 图标名称类，用于指定要显示的图标
    iconClass: {
      type: String,
      required: true,
      default: ''
    },
    // 自定义类名，用于添加额外的样式
    className: {
      type: String,
      default: ''
    },
    // 图标的颜色
    color: {
      type: String,
      default: ''
    },
  },
  // 组件的设置函数
  setup(props) {
    return {
      // 计算图标名称，格式为#icon-图标名称
      iconName: computed(() => `#icon-${props.iconClass}`),
      // 计算SVG元素的类名
      svgClass: computed(() => {
        if (props.className) {
          return `svg-icon ${props.className}`
        }
        return 'svg-icon'
      })
    }
  }
})
</script>

<style scope lang="scss">
// 子元素图标和导航图标的样式
.sub-el-icon,
.nav-icon {
  display: inline-block; // 行内块级元素
  font-size: 15px; // 字体大小
  margin-right: 12px; // 右侧外边距
  position: relative; // 相对定位
}

// SVG图标的基础样式
.svg-icon {
  width: 1em; // 宽度为1em，自适应父元素字体大小
  height: 1em; // 高度为1em，自适应父元素字体大小
  position: relative; // 相对定位
  fill: currentColor; // 填充颜色继承自父元素的文本颜色
  vertical-align: -2px; // 垂直对齐方式，微调位置
}
</style>
