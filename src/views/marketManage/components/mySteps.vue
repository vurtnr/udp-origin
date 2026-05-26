
<template>
  <!-- 步骤条主容器 -->
  <div class="my-steps">
    <!-- 步骤列表 -->
    <ul>
      <!-- 遍历步骤数据，生成步骤项 -->
      <li v-for="(step, index) in data" :key="index">
        <!-- 步骤主体内容 -->
        <div class="my-stemp__main">
          <!-- 当前激活步骤显示为蓝色按钮，其他步骤显示为默认按钮 -->
          <el-button v-if="index + 1 === currentStep" type="primary">{{index + 1}}</el-button>
          <el-button v-else >{{index + 1}}</el-button>
          <!-- 步骤标题文本 -->
          <span>{{step}}</span>
        </div>
        <!-- 步骤之间的连接线 -->
        <div class="my-step__line"></div>
      </li>
    </ul>
  </div>
</template>

<script lang="ts" setup name="MySteps">

// 导入Vue的defineProps API，用于定义组件属性
import { defineProps } from "vue";

// ============================== 响应式数据定义 ==============================
/**
 * 步骤数据定义
 * 功能：存储步骤条显示的步骤信息
 * 说明：包含步骤标题和顺序
 */
const data = ref(["基本信息","特性信息"]);

// ============================== 组件属性定义 ==============================
/**
 * 组件接收的Props参数
 * 功能：定义组件的属性接口，用于父子组件间的数据传递
 */
defineProps({
  // 当前激活的步骤索引
  currentStep: {
    type: Number,    // 数据类型为数字
    default: 1       // 默认值为1
  }
})

</script>

<style lang="scss" scoped>
// ============================== 重置样式 ==============================
/**
 * 列表元素重置样式
 * 功能：移除默认的边距、内边距和列表样式
 */
ul,
li {
  margin: none;        // 移除外边距
  padding: none;       // 移除内边距
  list-style: none;    // 移除列表样式
}

// ============================== 主容器样式 ==============================
/**
 * 步骤条主容器样式
 * 功能：设置步骤条的整体布局
 */
.my-steps {
  // 样式在子元素中定义
}

/**
 * 列表容器样式
 * 功能：设置列表的布局方式
 */
ul,
li {
  display: flex;           // 使用flex布局
  justify-content: flex-start; // 左对齐排列
}

/**
 * 步骤主体内容样式
 * 功能：设置单个步骤的布局和对齐方式
 */
.my-stemp__main {
  display: flex;           // 使用flex布局
  justify-content: flex-start; // 左对齐排列
  align-items: center;     // 垂直居中对齐
  margin-right: 10px;      // 右侧外边距10px
}

/**
 * 步骤连接线样式
 * 功能：设置步骤之间的视觉连接线
 */
.my-step__line {
  height: 0.5px;          // 线条高度0.5px
  margin-top: 14px;       // 顶部外边距14px
  left: 0;                // 左侧对齐
  right: 0;               // 右侧对齐
  border-color: inherit;   // 继承父元素的边框颜色
  background-color: var(--el-text-color-placeholder); // 使用主题色变量
  width: 300px;           // 固定宽度300px
  margin-right: 10px;     // 右侧外边距10px
}

/**
 * 最后一个步骤连接线隐藏
 * 功能：隐藏最后一个步骤的连接线，避免多余的线条
 */
li:last-of-type .my-step__line {
  display: none;          // 隐藏显示
}

/**
 * 按钮样式
 * 功能：设置步骤按钮的尺寸和间距
 */
.el-button {
  margin-right: 5px;      // 右侧外边距5px
  width: 32px;            // 宽度32px
  height: 32px;           // 高度32px
}
</style>