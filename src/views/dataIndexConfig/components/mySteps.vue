<template>
  <!-- 自定义步骤组件 -->
  <div class="my-steps">
    <ul>
      <li v-for="(step, index) in data" :key="index">
        <!-- 步骤主要内容 -->
        <div class="my-stemp__main">
          <!-- 当前步骤按钮高亮显示 -->
          <el-button v-if="index + 1 === currentStep" type="primary">{{index + 1}}</el-button>
          <!-- 非当前步骤按钮 -->
          <el-button v-else >{{index + 1}}</el-button>
          <!-- 步骤名称 -->
          <span>{{step}}</span>
        </div>
        <!-- 步骤连接线 -->
        <div class="my-step__line"></div>
      </li>
    </ul>
  </div>
</template>
<script lang="ts" setup name="MySteps">
// 导入Vue核心API
import { ref, defineProps } from "vue";

// 步骤数据
const data = ref(["基本信息","数据项","查询条件","效果预览及配置效验"]);

// 组件属性定义
defineProps({
     // 当前步骤索引
     currentStep: {
       type: Number,
       default: 1
     }
})
</script>
<style lang="scss" scoped>
/* 重置列表样式 */
ul,
li {
  margin: none;
  padding: none;
  list-style: none;
}

/* 步骤主要内容样式 */
.my-stemp__main {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-right: 10px;
}

/* 列表容器和列表项样式 */
ul,
li {
  display: flex;
  justify-content: flex-start;
}

/* 步骤连接线样式 */
.my-step__line {
  height: 0.5px;
  margin-top: 14px;
  left: 0;
  right: 0;
  border-color: inherit;
  background-color: var(--el-text-color-placeholder);
  width: 300px;
  margin-right: 10px;
}

/* 隐藏最后一个步骤的连接线 */
li:last-of-type .my-step__line {
  display: none;
}

/* 步骤按钮样式 */
.el-button{
    margin-right: 5px;
    width: 32px;
    height: 32px;
}
</style>
