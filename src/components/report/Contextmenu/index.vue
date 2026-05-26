<template>
  <!-- 遮罩层，用于点击关闭上下文菜单 -->
  <div 
    class="mask"
    @contextmenu.prevent="removeContextmenu()"
    @mousedown="removeContextmenu()"
  ></div>

  <!-- 上下文菜单容器 -->
  <div 
    class="contextmenu"
    :style="{
      left: style.left + 'px',
      top: style.top + 'px',
    }"
    @contextmenu.prevent
  >
    <!-- 菜单内容组件 -->
    <MenuContent 
      :menus="menus"
      :handleClickMenuItem="handleClickMenuItem" 
    />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
import { ContextmenuItem, Axis } from './types'

import MenuContent from './MenuContent.vue'

export default defineComponent({
  name: 'contextmenu',
  components: {
    MenuContent,
  },
  props: {
    /** 上下文菜单显示位置坐标 */
    axis: {
      type: Object as PropType<Axis>,
      required: true,
    },
    /** 触发上下文菜单的元素 */
    el: {
      type: Object as PropType<HTMLElement>,
      required: true,
    },
    /** 菜单列表 */
    menus: {
      type: Array as PropType<ContextmenuItem[]>,
      required: true,
    },
    /** 关闭上下文菜单的回调函数 */
    removeContextmenu: {
      type: Function,
      required: true,
    },
  },
  setup(props) {
    /** 计算上下文菜单的位置样式 */
    const style = computed(() => {
      // 菜单宽度常量
      const MENU_WIDTH = 170
      // 菜单项高度常量
      const MENU_HEIGHT = 30
      // 分隔线高度常量
      const DIVIDER_HEIGHT = 11
      // 内边距常量
      const PADDING = 5

      // 获取坐标
      const { x, y } = props.axis
      // 计算菜单项数量
      const menuCount = props.menus.filter(menu => !(menu.divider || menu.hide)).length
      // 计算分隔线数量
      const dividerCount = props.menus.filter(menu => menu.divider).length

      // 菜单宽度
      const menuWidth = MENU_WIDTH
      // 菜单高度（菜单项高度 * 菜单项数量 + 分隔线高度 * 分隔线数量 + 上下内边距）
      const menuHeight = menuCount * MENU_HEIGHT + dividerCount * DIVIDER_HEIGHT + PADDING * 2

      // 获取屏幕宽高
      const screenWidth = document.body.clientWidth
      const screenHeight = document.body.clientHeight

      // 计算菜单位置，确保菜单不会超出屏幕
      return {
        left: screenWidth <= x + menuWidth ? x - menuWidth : x,
        top: screenHeight <= y + menuHeight ? y - menuHeight : y,
      }
    })

    /** 处理菜单项点击事件 */
    const handleClickMenuItem = (item: ContextmenuItem) => {
      // 如果菜单项禁用，直接返回
      if (item.disable) return
      // 如果菜单项有子菜单且没有点击事件处理函数，直接返回
      if (item.children && !item.handler) return
      // 如果菜单项有点击事件处理函数，执行该函数
      if (item.handler) item.handler(props.el)
      // 关闭上下文菜单
      props.removeContextmenu()
    }

    return {
      style,
      handleClickMenuItem,
    }
  },
})
</script>

<style lang="scss">
// 遮罩层样式
.mask {
  position: fixed;
  left: 0;
  top: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9998; // 遮罩层层级
}

// 上下文菜单样式
.contextmenu {
  position: fixed;
  z-index: 9999; // 上下文菜单层级，高于遮罩层
  user-select: none; // 禁止文本选择
}
</style>