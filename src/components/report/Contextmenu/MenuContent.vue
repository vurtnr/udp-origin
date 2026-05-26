<template>
  <!-- 菜单内容容器 -->
  <ul class="menu-content" :class="lang == 'en' && 'en-list'">
    <!-- 遍历菜单列表 -->
    <template v-for="(menu, index) in menus" :key="menu.text || index">
      <!-- 菜单项 -->
      <li
        v-if="!menu.hide"
        class="menu-item"
        @click.stop="handleClickMenuItem(menu)"
        :class="{'divider': menu.divider, 'disable': menu.disable}"
      >
        <!-- 菜单项内容 -->
        <div
          class="menu-item-content"
          :class="{
            'has-children': menu.children, // 有子菜单
            'has-handler': menu.handler, // 有点击事件处理函数
          }"
          v-if="!menu.divider"
        >
          <span class="text">{{menu.text}}</span> <!-- 菜单文本 -->
          <span class="sub-text" v-if="menu.subText && !menu.children">{{menu.subText}}</span> <!-- 菜单副标题 -->

          <!-- 递归渲染子菜单 -->
          <menu-content
            class="sub-menu"
            :class="lang == 'en' && 'en-list'"
            :menus="menu.children"
            v-if="menu.children && menu.children.length"
            :handleClickMenuItem="handleClickMenuItem"
          />
        </div>
      </li>
    </template>
  </ul>
</template>

<script lang="ts">
import { PropType, defineComponent } from 'vue'
import { ContextmenuItem } from './types'

// 获取当前语言设置
const lang = localStorage.getItem('userLang');

export default defineComponent({
  name: 'menu-content',
  props: {
    /** 菜单列表 */
    menus: {
      type: Array as PropType<ContextmenuItem[]>,
      required: true,
    },
    /** 菜单项点击事件处理函数 */
    handleClickMenuItem: {
      type: Function,
      required: true,
    },
  },
  data() {
    return {
      /** 当前语言 */
      lang: lang
    }
  },
})
</script>

<style lang="scss" scoped>
// 菜单宽度常量
$menuWidth: 170px;
// 菜单项高度常量
$menuHeight: 30px;
// 子菜单宽度常量
$subMenuWidth: 120px;

// 菜单内容容器样式
.menu-content {
  width: $menuWidth;
  padding: 5px 0;
  background: #fff;
  border: 1px solid $borderColor;
  box-shadow: $boxShadow;
  border-radius: 2px;
  list-style: none;
  margin: 0;
  // 英文菜单宽度调整
  &.en-list {
    width: 240px;
  }
}

// 菜单项样式
.menu-item {
  padding: 0 20px;
  color: #555;
  font-size: 12px;
  transition: all $transitionDelayFast;
  white-space: nowrap;
  height: $menuHeight;
  line-height: $menuHeight;
  background-color: #fff;
  cursor: pointer;

  // 鼠标悬停显示子菜单
  &:not(.disable):hover > .menu-item-content > .sub-menu {
    display: block;
  }

  // 鼠标悬停显示分隔线
  &:not(.disable):hover > .has-children.has-handler::after {
    transform: scale(1);
  }

  // 鼠标悬停背景色变化
  &:hover:not(.disable) {
    background-color: rgba($color: $themeColor, $alpha: .2);
  }

  // 分隔线样式
  &.divider {
    height: 1px;
    overflow: hidden;
    margin: 5px;
    background-color: #e5e5e5;
    line-height: 0;
    padding: 0;
  }

  // 禁用状态样式
  &.disable {
    color: #b1b1b1;
    cursor: no-drop;
  }
}

// 菜单项内容样式
.menu-item-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;

  // 有子菜单的箭头指示
  &.has-children::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    border-width: 1px;
    border-style: solid;
    border-color: #666 #666 transparent transparent;
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%) rotate(45deg);
  }

  // 有子菜单且有点击事件的分隔线
  &.has-children.has-handler::after {
    content: '';
    display: inline-block;
    width: 1px;
    height: 24px;
    background-color: #f1f1f1;
    position: absolute;
    right: 18px;
    top: 3px;
    transform: scale(0);
    transition: transform $transitionDelay;
  }

  // 副标题样式
  .sub-text {
    opacity: 0.6;
  }

  // 子菜单样式
  .sub-menu {
    width: $subMenuWidth;
    position: absolute;
    display: none;
    left: 112%;
    top: -6px;
    // 英文子菜单宽度自适应
    &.en-list {
      width: fit-content;
    }
  }
}
</style>
