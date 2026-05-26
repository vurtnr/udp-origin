<template>
  <!-- ========== 标签页内容容器 ========== -->
  <div class="my-tabs-content">
    <!-- 标签页列表 -->
    <ul class="">
      <!-- 动态渲染标签页项，点击切换当前标签 -->
      <li 
        v-for="(item, index) in list" 
        @click="changeTabPor(item.signName)" 
        :class="{active: curentTag === item.signName}" 
        :key="index"
      >
        {{item.signName}} <!-- 显示标签名称 -->
      </li>
    </ul>
  </div>
</template>

<script lang="ts" setup name="MyTabs">
import { defineProps, defineEmits } from "vue";
 const emit =  defineEmits(['changeTab'])
 defineProps({
    list:{
      type:Array,
      default: () => {
        return []
      }
    },
    curentTag:{
      type:String,
      default: ""
    }
 })

 const changeTabPor = (val:string) =>{
    emit("changeTab", val)
 }
</script>

<style lang="scss" scoped>
/* ========== 样式定义 ========== */

/* 标签页内容容器样式 */
.my-tabs-content {
  width: 100%; /* 宽度100% */
  display: flex;
  justify-content: center; /* 水平居中 */
  align-items: center; /* 垂直居中 */
  min-height: 103px; /* 最小高度103px */
}

/* 列表基础样式重置 */
ul, li {
  list-style: none; /* 移除默认列表样式 */
  margin: 0; /* 移除外边距 */
  padding: 0; /* 移除内边距 */
}

/* 标签页列表样式 */
ul {
  display: flex;
  justify-content: center; /* 水平居中对齐 */
  align-items: center; /* 垂直居中对齐 */
}

/* 标签页项样式 */
li {
  cursor: pointer; /* 鼠标悬停显示手型 */
  
  /* 标签项之间的间距 */
  + li {
    margin-left: 60px; /* 除第一个标签外，左边距60px */
  }
}

/* 激活状态的标签页样式 */
li.active {
  color: #006cf8; /* 蓝色文字 */
  border-bottom: 2px solid #006cf8; /* 底部蓝色边框 */
  padding-bottom: 2px; /* 下方内边距2px */
  // text-decoration: underline; /* 文字下划线（已注释） */
  // text-decoration-color: #006cf8; /* 下划线颜色（已注释） */
}
</style>