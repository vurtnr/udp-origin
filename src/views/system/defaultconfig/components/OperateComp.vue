<template>
  <!-- ========== 操作按钮布局容器 ========== -->
  <div class="operate-layout">
    <!-- ========== 操作组件列表 ========== -->
    <ul class="operate-comps">
      <!-- ========== 动态渲染操作按钮组件 ========== -->
      <li v-for="comp in operateList" :key="comp.name">
        <!-- ========== 操作按钮图标，点击触发相应操作 ========== -->
        <img 
          :src="comp.active ? comp.activeIcon : comp.icon" 
          :alt="comp.alt" 
          @click="toggleCmp(comp)" 
        />
      </li>
    </ul>
  </div>
</template>

<script setup name="OperateComp" lang="ts">
/**
 * @description 操作按钮组件脚本模块
 * @functionality 操作按钮列表展示、拖拽操作支持、组件图标管理
 * @imports 导入配置常量、图标资源和API接口
 * @data 定义响应式操作按钮列表数据和状态
 * @methods 实现拖拽操作和组件选择的核心业务逻辑
 * @emits 向父组件传递组件选择事件
 */

// ========== 框架导入 ==========
import { defineProps } from 'vue';

// ========== 图标资源导入 ==========
import previewIcon from '@/assets/images/thumbnail/preview_icon.svg'; // 预览图标
import saveIcon from '@/assets/images/thumbnail/save_icon.svg'; // 保存图标
import publishIcon from '@/assets/images/thumbnail/publish_icon.svg'; // 发布图标
import exitIcon from '@/assets/images/thumbnail/exit_icon.svg'; // 退出图标

// ========== 组件状态数据 ==========
/**
 * 操作组件列表
 * @description 定义各种操作按钮的配置信息，包括图标、名称和状态
 * @type {Array} 包含操作按钮配置对象的数组
 */
const operateList = ref([
  {
    alt: "预览", // 图片alt文本，用于无障碍访问
    icon: previewIcon, // 默认状态下的图标
    activeIcon: previewIcon, // 激活状态下的图标（目前与默认图标相同）
    name: "预览", // 操作按钮名称
    active: false // 是否处于激活状态
  }, 
  {
    alt: "保存",
    icon: saveIcon,
    activeIcon: saveIcon,
    name: "保存",
    active: false
  }, 
  {
    alt: "发布",
    icon: publishIcon,
    activeIcon: publishIcon,
    name: "发布",
    active: false
  }, 
  {
    alt: "退出",
    icon: exitIcon,
    activeIcon: exitIcon,
    name: "退出",
    active: false
  }
]);

// ========== 组件方法 ==========
/**
 * 切换组件状态
 * @param {Object} item - 操作项对象，包含alt、icon、activeIcon、name、active等属性
 * @description 处理用户点击操作按钮的逻辑，输出操作信息到控制台
 * @example
 * const previewItem = { alt: "预览", icon: previewIcon, name: "预览", active: false };
 * toggleCmp(previewItem);
 */
const toggleCmp = (item: any) => { 
  // 操作项对象类型: Object<{alt: string, icon: string, activeIcon: string, name: string, active: boolean}>
  console.log('operateItem:' + JSON.stringify(item));
  // TODO: 实现具体的操作逻辑
  // - 预览功能：打开预览弹窗或跳转到预览页面
  // - 保存功能：保存当前配置到服务器
  // - 发布功能：发布配置到生产环境
  // - 退出功能：返回上一页或关闭当前页面
}
</script>

<style lang="scss" scoped>
/* ========== 样式定义 ========== */

/* ========== 操作按钮布局容器样式 ========== */
.operate-layout {
  margin-bottom: 21px; /* 主容器底部间距21px，为下方内容留出空间 */
}

/* ========== 操作组件列表样式 ========== */
.operate-comps {
  /* 容器阴影效果 */
  box-shadow: 1px 1px 4px rgba(91, 90, 90, 0.5); /* 添加轻微阴影，增强视觉层次感 */
  
  /* 容器尺寸和布局设置 */
  width: 42px; /* 固定宽度42px，确保所有操作按钮对齐 */
  height: auto; /* 高度自适应，根据内容动态调整 */
  list-style: none; /* 移除默认列表样式点 */
  display: flex;
  flex-direction: column; /* 垂直排列操作按钮 */
  padding: 0; /* 移除内边距，使用自定义内边距 */
  
  /* 容器外观设置 */
  background-color: #fff; /* 白色背景，与整体设计保持一致 */
  border-radius: 22px; /* 圆角边框，现代化设计风格 */
  align-items: center; /* 水平居中对齐 */
  margin: 0; /* 移除外边距 */
  padding-top: 28px; /* 上方内边距28px，为顶部操作按钮留出空间 */
  
  /* ========== 列表项样式设置 ========== */
  li {
    width: 20px;
    height: 20px;
    margin-bottom: 42px;
    cursor: pointer;
  }
  img {
    width: 20px;
    height: 20px;
  }
}
</style>