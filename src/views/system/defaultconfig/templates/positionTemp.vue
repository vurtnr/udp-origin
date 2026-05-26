<template>
  <!-- ========== 位置模板容器区域 (Position Template Container Area) ========== -->
  <!-- 提供一个可配置的位置模板容器，用于容纳和展示具体的模板内容 -->
  <!-- 支持标签管理和配置弹窗功能 -->
  <div class="position-template" :data-key="props.tagName">
    
    <!-- ========== 配置操作区域（已注释掉）(Configuration Operation Area - Currently Commented Out) ========== -->
    <!-- 配置按钮区域，包含设置和删除功能按钮（当前已禁用） -->
    <!-- <div class="tag-config setting pos48px" @click.prevent="toggleConfig('comps')">
      <img :src="setIcon" alt />
    </div>
    <div class="tag-config rabbish">
      <img :src="delIcon" alt />
    </div> -->

    <!-- ========== 模板位置插槽区域 (Template Position Slot Area) ========== -->
    <!-- 用于放置具体内容的位置插槽 -->
    <!-- 父组件可以通过slot="templatePos"传入具体的模板内容 -->
    <slot name="templatePos"></slot>
  </div>
</template>

<script setup lang="ts" name="PositionTemp">
/**
 * 位置模板组件脚本部分
 * @description 提供可配置的位置模板容器，支持标签管理和配置弹窗功能
 * @description 用于系统中需要动态配置位置和内容的场景
 * @description 支持标签名称标识和配置弹窗显示事件
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 位置容器：提供可配置的位置模板容器
 * 2. 标签管理：通过tagName属性标识不同的位置模板
 * 3. 内容插槽：支持外部传入的具体模板内容
 * 4. 配置弹窗：提供配置弹窗显示的事件接口
 * 
 * 数据流向：
 * - 外部数据：通过Props传入标签名称和配置信息
 * - 事件传递：向父组件传递配置弹窗显示事件
 * - 内容渲染：通过插槽机制渲染外部传入的内容
 */

// ====================================================================
// 图标资源导入 (Icon Resource Import)
// ====================================================================
import setIcon from '@/assets/images/thumbnail/normal_u549.svg'; // 设置图标 - 蓝色设置按钮图标
import delIcon from '@/assets/images/thumbnail/normal_u602.svg'; // 删除图标 - 红色删除按钮图标

// ====================================================================
// 框架导入 (Framework Import)
// ====================================================================
import { defineProps } from 'vue'; // Vue 3组合式API - Props定义

// ====================================================================
// 事件定义 (Event Definition)
// ====================================================================

/**
 * 定义组件可触发的事件
 * @description 向父组件暴露配置弹窗显示事件
 * @description 用于触发配置弹窗的显示
 * @param sign 配置标识符，用于区分不同的配置类型
 * @param tagName 标签名称，用于标识当前操作的位置模板
 */
const emit = defineEmits(['ConfigDailogShow']);

// ====================================================================
// Props定义 (Props Definition)
// ====================================================================

/**
 * 组件接收的props参数
 * @description 用于标识位置模板的标签名称
 * @description 支持不同位置模板的区分和配置
 */
const props = defineProps({
  /**
   * 标签名称
   * @description 用于标识当前位置模板的名称
   * @description 可用于配置管理和样式区分
   * @type {string}
   * @default ''
   */
  tagName: {
    type: String,
    default: ''
  }
});

// ====================================================================
// 组件方法 (Component Methods)
// ====================================================================

/**
 * 切换配置弹窗显示
 * @description 处理用户点击配置按钮的逻辑，触发配置弹窗事件
 * @description 用于打开对应的配置弹窗
 * @param sign 配置标识符，用于区分不同的配置类型
 * @returns {void}
 */
const toggleConfig = (sign: string) => {
  emit('ConfigDailogShow', sign, props.tagName);
};
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* ====================================================================
   样式定义 (Style Definitions)
   ==================================================================== */

/**
 * 位置模板容器样式
 * @description 定义位置模板容器的基本外观和布局
 * @description 使用虚线边框显示可配置区域
 * @description 支持最小高度设置和相对定位
 */
.position-template {
  width: 100%; /* 宽度100% */
  min-height: 451px; /* 最小高度451像素 */
  padding: 2px; /* 内边距2像素 */
  border: 1px dashed #008bd6; /* 蓝色虚线边框，表示可配置区域 */
  background-color: rgba(255, 255, 255, 0); /* 透明背景 */
  box-sizing: border-box; /* 盒模型设置为border-box */
  position: relative; /* 相对定位，为子元素提供定位参考 */
}

/**
 * 标签配置按钮样式
 * @description 定义配置按钮的通用样式
 * @description 包括尺寸、形状、定位和阴影效果
 * @description 支持点击交互和图标显示
 */
.tag-config {
  width: 28px; /* 按钮宽度28像素 */
  height: 28px; /* 按钮高度28像素 */
  border-radius: 28px; /* 圆形边框（按钮宽度的一半） */
  position: absolute; /* 绝对定位，相对于父容器 */
  right: 10px; /* 右边距10像素 */
  top: 10px; /* 顶部距离10像素 */
  display: flex; /* 弹性布局 */
  justify-content: center; /* 水平居中对齐 */
  align-items: center; /* 垂直居中对齐 */
  box-shadow: 1px 1px 4px rgba(91, 90, 90, 0.5); /* 阴影效果，增加立体感 */
  cursor: pointer; /* 鼠标悬停显示手型指针 */
}

/**
 * 设置按钮样式
 * @description 定义设置按钮的特定样式
 * @description 使用蓝色主题色
 */
.setting {
  background-color: #127cf8; /* 蓝色背景，主题色 */
}

/**
 * 删除按钮样式
 * @description 定义删除按钮的特定样式
 * @description 使用红色警示色
 */
.rabbish {
  background-color: #ff647a; /* 红色背景，警示色 */
}

/**
 * 48像素位置偏移样式
 * @description 为设置按钮提供额外的右侧偏移
 * @description 用于避免与删除按钮重叠
 */
.pos48px {
  right: 48px; /* 右边距48像素（标准10px + 额外38px） */
}

</style>