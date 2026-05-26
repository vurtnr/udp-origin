<!--
 * @Author: louhongye hongye.lou@qq.com
 * @Date: 2025-01-06 17:35:38
 * @LastEditors: louhongye hongye.lou@qq.com
 * @LastEditTime: 2025-01-18 19:38:05
 * @FilePath: \udp-platform-web\src\components\IconSelect\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <!-- 图标选择组件容器 -->
  <div class="icon-body">
    <!-- 图标搜索输入框 -->
    <el-input
      v-model="iconName"
      style="position: relative;"
      clearable
      placeholder="请输入图标名称"
      @clear="filterIcons"
      @input="filterIcons"
    >
      <template #suffix><i class="el-icon-search el-input__icon" /></template>
    </el-input>
    <!-- 图标列表 -->
    <div class="icon-list">
      <div v-for="(item, index) in iconList" :key="index" @click="selectedIcon(item)">
        <!-- 图标显示 -->
        <svg-icon :icon-class="item" style="height: 30px;width: 16px;" />
        <!-- 图标名称 -->
        <span>{{ item }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * 图标选择组件
 * @description 提供图标搜索和选择功能
 */
import { ref } from 'vue';
import icons from './requireIcons';

// 图标搜索关键词
const iconName = ref('');
// 图标列表，初始化为所有可用图标
const iconList = ref(icons);
// 定义事件发射器，用于向父组件发送选择结果
const emit = defineEmits(['selected']);

/**
 * 过滤图标列表
 * @description 根据搜索关键词过滤显示的图标
 */
function filterIcons() {
  // 重置为所有图标
  iconList.value = icons;
  // 如果有搜索关键词，则过滤图标
  if (iconName.value) {
    iconList.value = icons.filter(item => item.indexOf(iconName.value) !== -1);
  }
}

/**
 * 选择图标
 * @description 触发选择事件并关闭弹窗
 * @param {string} name - 选择的图标名称
 */
function selectedIcon(name) {
  // 向父组件发送选择的图标名称
  emit('selected', name);
  // 点击文档关闭弹窗（通常用于弹窗场景）
  document.body.click();
}

/**
 * 重置组件
 * @description 清空搜索关键词并恢复所有图标
 */
function reset() {
  iconName.value = '';
  iconList.value = icons;
}

// 暴露重置方法给父组件使用
defineExpose({
  reset
});
</script>

<style lang='scss' scoped>
/* 图标选择组件容器样式 */
.icon-body {
  width: 100%;
  padding: 10px;
  
  /* 图标列表样式 */
  .icon-list {
    padding: 10px 0;
    height: 200px; /* 固定高度，超出部分滚动 */
    overflow-y: scroll;
    
    /* 图标项样式 */
    div {
      height: 30px;
      line-height: 30px;
      margin-bottom: 5px;
      cursor: pointer; /* 鼠标悬停显示指针 */
      width: 33%; /* 每行显示3个图标 */
      float: left;
    }
    
    /* 图标名称样式 */
    span {
      display: inline-block;
      vertical-align: -0.15em;
      fill: currentColor;
      overflow: hidden;
    }
  }
}
</style>