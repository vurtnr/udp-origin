<template>
  <!-- 动态链接组件：根据链接类型渲染a标签或router-link -->
  <component :is="type" v-bind="linkProps()">
    <!-- 插槽：用于插入链接显示内容 -->
    <slot />
  </component>
</template>

<script setup lang="ts">
// 导入外部链接判断工具函数
import { isExternal } from '@/utils/validate'

// 定义组件属性
const props = defineProps({
    // 链接目标：可以是字符串路径或路由对象
    to: {
        type: [String, Object],
        required: true
    }
})

// 判断是否为外部链接
const isExt = computed(() => {
    return isExternal(props.to as string)
})

// 计算需要渲染的组件类型
const type = computed(() => {
    if (isExt.value) {
        return 'a'  // 外部链接使用a标签
    }
    return 'router-link'  // 内部链接使用router-link
})

/**
 * 计算链接组件的属性
 * @returns 链接组件的属性对象
 */
function linkProps() {
    if (isExt.value) {
        // 外部链接属性：href、target和rel
        return {
            href: props.to,
            target: '_blank',  // 新窗口打开
            rel: 'noopener'  // 安全策略
        }
    }
    // 内部链接属性：to
    return {
        to: props.to,
    }
}
</script>
