<template>
  <!-- 链接处理器主容器 - 显示元素的链接信息并提供编辑功能 -->
  <div class="link-handler" :style="{ top: height * canvasScale + 10 + 'px' }">
    <!-- 网页链接显示 - 当链接类型为web时显示超链接 -->
    <a class="link" v-if="link.type === 'web'" :href="link.target" target="_blank">{{link.target}}</a>
    <!-- 幻灯片链接显示 - 当链接类型为幻灯片时显示幻灯片信息 -->
    <a class="link" v-else>幻灯片页面 {{link.target}}</a>
    <!-- 操作按钮区域 -->
    <div class="btns">
      <!-- 更换链接按钮 - 打开链接设置对话框 -->
      <div class="btn" @click="openLinkDialog()">更换</div>
      <!-- 垂直分割线 -->
      <Divider type="vertical" />
      <!-- 移除链接按钮 - 删除元素的链接设置 -->
      <div class="btn" @click="removeLink(elementInfo)">移除</div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'
import { PPTElement, PPTElementLink } from '@/types/report/slides'
import useLink from '@/hooks/report/useLink'

import {Button, Divider, Popover, RadioGroup, Select, Slider, Switch,InputNumber,Drawer,Dropdown,Menu} from "ant-design-vue";
import Draggable from "vuedraggable";

export default defineComponent({
  name: 'link-handler',
  components: {
    'Select': Select,             // 选择器组件
    'Button': Button,             // 按钮组件
    'RadioGroup': RadioGroup,     // 单选按钮组组件
    'Slider': Slider,             // 滑块组件
    'Switch':Switch,              // 开关组件
    'Popover':Popover,            // 弹出框组件
    'Divider':Divider,            // 分割线组件
    'InputNumber':InputNumber,    // 数字输入框组件
    'Drawer':Drawer,              // 抽屉组件
    'Dropdown':Dropdown,          // 下拉菜单组件
    'Menu':Menu                   // 菜单组件
  },
  props: {
    elementInfo: {                      // 元素信息对象
      type: Object as PropType<PPTElement>,
      required: true,
    },
    link: {                             // 元素链接信息对象
      type: Object as PropType<PPTElementLink>,
      required: true,
    },
    openLinkDialog: {                   // 打开链接设置对话框功能函数
      type: Function as PropType<() => void>,
      required: true,
    },
  },
  setup(props) {
    // 获取主store中的画布缩放比例
    const { canvasScale } = storeToRefs(useMainStore())

    // 使用链接处理Hook - 获取移除链接等功能
    const { removeLink } = useLink()

    // 计算元素高度 - 线条元素高度为0，其他元素使用实际高度
    const height = computed(() => props.elementInfo.type === 'line' ? 0 : props.elementInfo.height)

    return {
      canvasScale,           // 画布缩放比例
      height,                // 元素高度
      removeLink,            // 移除链接功能
    }
  },
})
</script>

<style lang="scss" scoped>
// 链接处理器主容器样式 - 绝对定位的工具栏，显示链接信息和操作按钮
.link-handler {
  height: 30px;                  // 固定高度30px
  position: absolute;            // 绝对定位
  left: 0;                      // 左侧对齐
  font-size: 12px;              // 字体大小12px
  padding: 0 10px;              // 左右内边距10px
  background-color: #fff;       // 白色背景
  box-shadow: $boxShadow;       // 阴影样式
  display: flex;                // Flex布局
  align-items: center;          // 垂直居中对齐
  color: $themeColor;           // 主题色文字
}

// 链接文本样式 - 显示链接地址或幻灯片信息
.link {
  max-width: 300px;             // 最大宽度300px
  margin-right: 20px;           // 右侧外边距20px
  word-break: keep-all;         // 单词内不换行
  white-space: nowrap;          // 单行显示
  @include ellipsis-oneline();  // 单行省略号混入样式
}

// 操作按钮区域样式
.btns {
  display: flex;                // Flex布局
  align-items: center;          // 垂直居中对齐

  // 单个按钮样式
  .btn {
    word-break: keep-all;       // 单词内不换行
    cursor: pointer;           // 指针光标
  }
}
</style>