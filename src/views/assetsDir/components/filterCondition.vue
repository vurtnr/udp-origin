<template>
  <!-- 筛选条件组件主容器 -->
  <div class="panel-highlight">
    <!-- 筛选条件标题 -->
    <span class="condi-txt">筛选条件：</span>
    
    <!-- 筛选条件列表（当条件数量不多时显示全部） -->
    <ul class="condi-group" ref="spaceRef" v-if="!more">
      <li class="condi-item" v-for="(item,index) in dataSource" :key="index">
        <span class="label">{{ item.subjectDomainLabel }}</span> <!-- 条件分类标签 -->
        <span class="tag">
          {{ item.nodeLabel }} <!-- 条件值 -->
          <el-icon @click="removeItem(item)"><Close /></el-icon> <!-- 移除条件图标 -->
        </span>
      </li>
    </ul>
    
    <!-- 筛选条件列表（当条件数量多时只显示前2个） -->
    <ul class="condi-group" ref="spaceRef" v-if="more">
      <li class="condi-item" v-for="(item,index) in dataSource.slice(0,2)" :key="index">
        <span class="label">{{ item.subjectDomainLabel }}</span> <!-- 条件分类标签 -->
        <span class="tag">
          {{ item.nodeLabel }} <!-- 条件值 -->
          <el-icon @click="removeItem(item)"><Close /></el-icon> <!-- 移除条件图标 -->
        </span>
      </li>
      <li class="condi-item">
        <!-- 展开按钮 -->
        <el-button type="primary" @click="isZk = true" v-if="!isZk" :icon="ArrowDownBold" />
        <!-- 收起按钮 -->
        <el-button type="primary" @click="isZk = false" v-if="isZk" :icon="ArrowUpBold" />
      </li>
    </ul>
    
    <!-- 展开的筛选条件列表（固定定位） -->
    <ul class="condi-group fixed" v-if="isZk">
      <li class="condi-item" v-for="(item,index) in dataSource" :key="index">
        <span class="label">{{ item.subjectDomainLabel }}</span> <!-- 条件分类标签 -->
        <span class="tag">
          {{ item.nodeLabel }} <!-- 条件值 -->
          <el-icon @click="removeItem(item)"><Close /></el-icon> <!-- 移除条件图标 -->
        </span>
      </li>
    </ul>
    
    <!-- 全部清空按钮 -->
    <el-button @click="removeAll"><svg-icon icon-class="clean-up" />全部清空</el-button>
  </div>
</template>
<script setup>
// 导入 Element Plus 图标
import { ArrowDownBold, ArrowUpBold } from '@element-plus/icons-vue';
// 导入 Vue 响应式 API
import { ref, watch, nextTick } from 'vue';

// 条件容器引用
const spaceRef = ref(null)
// 是否显示更多条件（超过2个时为true）
const more = ref(false)
// 是否展开所有条件
const isZk = ref(false)

// 定义组件事件
const emits = defineEmits([
  'onRemoveItem', // 移除单个条件事件
  'onRemoveAll'   // 移除所有条件事件
]);

// 定义组件属性
const props = defineProps({
  // 筛选条件数据源
  dataSource: {
    type: Array,
    default: () => []
  }
})

// 监听数据源变化，控制条件显示方式
watch(() => props.dataSource, (newValue, oldValue) => {
  nextTick(() => {
    // 如果条件数量超过2个，显示更多按钮
    if (newValue.length > 2) {
      more.value = true;
    } else {
      // 否则隐藏展开面板和更多按钮
      isZk.value = false;
      more.value = false;
    }
    // 如果没有条件，隐藏展开面板
    if (newValue.length == 0) {
      isZk.value = false;
    }
  })
}, { deep: true })

// 移除单个条件
const removeItem = (item) => {
  emits("onRemoveItem", item)
}

// 移除所有条件
const removeAll = () => {
  // 重置状态
  more.value = false;
  isZk.value = false;
  // 触发移除所有条件事件
  emits("onRemoveAll");
}
</script>

<style lang="scss" scoped>
// 筛选条件面板容器样式
.panel-highlight {
  position: relative; // 相对定位，用于展开面板的绝对定位
  font-size: 14px; // 字体大小
  color: #333; // 字体颜色
  //min-height: 62px;
  height: 60px; // 面板高度
  //overflow: hidden;
  padding-bottom: 4px !important; // 底部内边距
  margin-bottom: 8px; // 底部外边距
  display: flex; // 使用弹性布局
  
  // 筛选条件标题样式
  .condi-txt {
    width: 78px; // 固定宽度
    line-height: 26px; // 行高
  }
  
  // 筛选条件组样式
  .condi-group {
    flex: 1; // 占满剩余空间
    margin: 0; // 外边距
    padding: 0; // 内边距
    
    // 展开的条件组样式（固定定位）
    &.fixed {
      position: absolute; // 绝对定位
      left: 0; // 左边对齐
      top: 60px; // 距离顶部高度
      width: 100%; // 宽度占满
      max-height: 280px; // 最大高度
      overflow: auto; // 超出部分滚动
      z-index: 2001; // 层级
      padding: 15px 10px 0; // 内边距
      border-radius: 3px; // 圆角
      box-shadow: 0 2px 12px #0000001a; // 阴影效果
      background-color: #fff; // 背景颜色
      
      // 关闭按钮样式
      .li-close {
        position: absolute; // 绝对定位
        right: 16px; // 右边距
        top: 16px; // 上边距
        list-style: none; // 无列表样式
        cursor: pointer; // 指针样式
      }
    }
  }

  // 筛选条件项样式
  .condi-item {
    height: 30px; // 高度
    margin: 0 10px 12px 0; // 外边距
    list-style: none; // 无列表样式
    display: inline-block; // 行内块级元素
    
    // 条件分类标签样式
    .label {
      padding: 6px 7px; // 内边距
      line-height: 30px; // 行高
      border-radius: 3px 0 0 3px; // 圆角（左上、左下）
      box-sizing: border-box; // 盒模型
      font-size: 14px; // 字体大小
      background-color: #f1f3f9; // 背景颜色
      color: #333; // 字体颜色
      border: 1px solid #E5E5E6; // 边框
    }
    
    // 条件值标签样式
    .tag {
      padding: 6px 7px; // 内边距
      line-height: 30px; // 行高
      border-radius: 0 3px 3px 0; // 圆角（右上、右下）
      box-sizing: border-box; // 盒模型
      font-size: 14px; // 字体大小
      background-color: #fff; // 背景颜色
      color: #1e62ff; // 字体颜色
      border: 1px solid #E5E5E6; // 边框
      border-left: unset; // 左边框取消
      
      // 移除图标样式
      .el-icon {
        margin: -3px 0 0 8px; // 外边距
        vertical-align: middle; // 垂直居中
        cursor: pointer; // 指针样式
      }
    }
    
    // 展开/收起按钮样式
    .el-button {
      height: 34px; // 高度
      margin-top: -3px; // 上边距
      border-color: #e5e5e6; // 边框颜色
    }
  }
  
  // 全部清空按钮样式
  .el-button {
    margin-left: auto; // 自动左边距，将按钮推到最右边
    
    // SVG图标样式
    .svg-icon {
      margin-right: 8px; // 右边距
      font-size: 16px; // 图标大小
      color: #333; // 图标颜色
    }
    
    // 按钮悬停、激活、聚焦状态样式
    &:hover,
    &:active,
    &:focus {
      .svg-icon {
        color: #1e62ff !important; // 图标颜色变为主题色
      }
    }
  }
}
</style>
