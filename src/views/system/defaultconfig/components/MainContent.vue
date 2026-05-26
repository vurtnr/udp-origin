<template>
  <!-- ========== 主容器区域 (Main Container Area) ========== -->
  <div class="main-container">
    <div class="main-container-content">
      
      <!-- ========== 轮播图区域 (Banner Area) ========== -->
      <div class="banner">
        <div class="rectangle">
          
          <!-- ========== 配置按钮区域 (Config Button Area) ========== -->
          <!-- 配置按钮 - 用于打开轮播图设置弹窗 -->
          <div class="tag-config setting" @click.prevent="toggleConfig('swiper')">
            <img :src="setIcon" alt="" />
          </div>
          
          <!-- ========== 删除按钮区域 (Delete Button Area) ========== -->
          <!-- 删除按钮 - 用于删除轮播图配置 -->
          <div class="tag-config rabbish">
            <img :src="delIcon" alt="" />
          </div>
          
          <!-- ========== 轮播图占位符区域 (Banner Placeholder Area) ========== -->
          <!-- 轮播图占位符 - 显示轮播图配置区域的提示文字 -->
          <div class="element">轮播图占位</div>
        </div>
      </div>

      <!-- ========== 主容器位置区域 (Main Container Position Area) ========== -->
      <div class="main-container-position">
        <div class="main-container-top-tags">
          
          <!-- ========== 标签配置按钮区域 (Tag Config Button Area) ========== -->
          <!-- 标签配置按钮 - 用于打开标签设置弹窗，带48px位置偏移 -->
          <div class="tag-config setting pos48px">
            <img :src="setIcon" alt="" @click.prevent="toggleConfig('tags')" />
          </div>
          
          <!-- ========== 标签删除按钮区域 (Tag Delete Button Area) ========== -->
          <!-- 标签删除按钮 - 用于删除标签配置 -->
          <div class="tag-config rabbish">
           111 <img :src="delIcon" alt="" />
          </div>
          
          <!-- ========== 标签页组件区域 (Tabs Component Area) ========== -->
          <!-- Element Plus 标签页组件 - 动态生成标签页 -->
          <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
            <el-tab-pane 
              style="width:100%" 
              v-for="(item, idx) in tags" 
              :key="idx" 
              :label="item.signName"
              :name="item.signName">
              
              <!-- ========== 位置模板插槽区域 (Position Template Slot Area) ========== -->
              <!-- 用于放置具体内容的位置模板插槽 -->
              <div class="main-container-position-comp">
                <slot name="positionTemp" />
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>
  </div>
</template>


<script setup lang="ts">
/**
 * 主内容容器组件
 * @description 提供页面主内容展示区域，支持轮播图和标签页布局
 * @description 管理配置按钮和删除操作，处理标签页切换和更新逻辑
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 轮播图展示：提供轮播图配置区域，支持配置和删除操作
 * 2. 标签页管理：动态渲染多个标签页，支持标签切换
 * 3. 配置管理：通过配置按钮触发各种设置弹窗
 * 4. 布局控制：提供响应式的主内容布局结构
 * 5. 插槽支持：支持内容插槽注入具体业务组件
 * 6. 事件传递：向父组件传递标签更新和配置事件
 * 
 * 数据流向：
 * - 父组件传入：tagsListFront (标签列表数据)
 * - 子组件传出：ConfigDailogShow (配置弹窗显示)、delConfig (删除配置)、upDateTagsInfo (标签更新)
 */

// ====================================================================
// 图标资源导入 (Icon Resources Import)
// ====================================================================
import setIcon from '@/assets/images/thumbnail/normal_u549.svg'; // 设置图标 - 配置按钮显示的图标
import delIcon from '@/assets/images/thumbnail/normal_u602.svg'; // 删除图标 - 删除按钮显示的图标

// ====================================================================
// 框架导入 (Framework Imports)
// ====================================================================
import { defineEmits, defineProps } from 'vue'; // Vue 组合式API，定义props和emits
import type { TabsPaneContext } from 'element-plus'; // Element Plus 标签页上下文类型

// ====================================================================
// Props 定义 (Props Definitions)
// ====================================================================
/**
 * 组件属性定义
 * @description 定义从父组件接收的标签页列表数据
 */
const props = defineProps({
  // 标签列表前端数据
  tagsListFront: {
    type: Object,
    default: null
  }
});

// ====================================================================
// 响应式数据 (Reactive Data)
// ====================================================================

/**
 * 标签列表数据
 * @description 存储当前显示的标签页数据，支持动态增删改查
 */
const tags = ref<any>([]); 

/**
 * 当前激活的标签页名称
 * @description 控制当前显示的标签页，用于标签切换状态管理
 */
const activeName = ref('');

// ====================================================================
// 监听器 (Watchers)
// ====================================================================

/**
 * 监听标签列表数据变化
 * @description 当父组件传入的标签数据发生变化时，更新本地标签列表和激活状态
 */
watch(
  () => props.tagsListFront,
  (val: any) => { // any - 标签列表前端数据 (Object<{tagsInfo: Array<{signName: string}>, active: number}>) 
    tags.value = [...val.tagsInfo];
    activeName.value = tags.value[val.active].signName;
  }
);

// ====================================================================
// 事件定义 (Event Definitions)
// ====================================================================

/**
 * 组件事件定义
 * @description 向父组件暴露配置弹窗、删除配置、标签更新等事件
 */
const emit = defineEmits(['ConfigDailogShow', 'delConfig', 'upDateTagsInfo']);

// ====================================================================
// 组件方法 (Component Methods)
// ====================================================================

/**
 * 切换配置弹窗显示
 * @param {string} sign 配置标识符 - 'swiper'轮播图配置, 'tags'标签配置
 * @description 处理用户点击配置按钮的逻辑，触发对应的配置弹窗事件
 */
const toggleConfig = (sign: string) => {
      emit('ConfigDailogShow', sign);
};

/**
 * 处理标签页点击事件
 * @description 当用户点击标签页时，触发标签更新事件通知父组件
 */
const handleClick = () => {
  // 向父组件传递当前激活的标签名称
  emit('upDateTagsInfo', activeName);
};
</script>

<style lang="scss" scoped>
// ==================== 样式导入 ====================
// 导入全局样式变量
@import '@/assets/styles/variables.module.scss';

// ==================== 主容器样式 ====================
// 页面主容器样式 - 定义整体布局和外包装
.main-container {
  width: 100%;                     // 占满父容器宽度
  box-shadow: 1px 1px 3px rgba(91, 90, 90, 0.5); // 深色阴影效果
  display: flex;                   // 使用弹性布局
  flex-direction: column;          // 垂直排列子元素
  justify-content: flex-start;     // 垂直顶部对齐
  align-items: center;             // 水平居中对齐
  height: auto;                    // 自适应高度
  padding: 0 70px;                 // 左右内边距70px
  background-color: #F9FBFF;       // 浅蓝色背景
}

// ==================== 主容器内容样式 ====================
// 主容器内部内容包装样式
.main-container-content {
  width: 100%;                     // 占满父容器宽度
}

// ==================== 轮播图容器样式 ====================
// 轮播图区域容器样式
.banner {
  width: 100%;                     // 占满父容器宽度
  height: 124px;                   // 固定高度124px
  padding: 2px 2px 2px 2px;        // 内边距2px
  background-color: rgba(255, 255, 255, 0); // 透明背景
  box-sizing: border-box;           // 盒模型为border-box
  margin-top: 10px;                // 顶部外边距10px
}

// ==================== 轮播图矩形容器样式 ====================
// 轮播图配置区域的矩形容器样式
.rectangle {
  width: 100%;                     // 占满父容器宽度
  height: 212px;                   // 固定高度212px
  padding: 0;                      // 无内边距
  border: 1px dashed var(--el-color-primary); // 主题色虚线边框
  background-color: #eaf4fb;       // 浅蓝色背景
  box-sizing: border-box;           // 盒模型为border-box
  display: flex;                   // 使用弹性布局
  justify-content: center;         // 水平居中对齐
  align-items: center;             // 垂直居中对齐
  position: relative;              // 相对定位
}

// ==================== 元素占位符样式 ====================
// 轮播图占位符文字样式
.element {
  width: 180px;                    // 固定宽度180px
  height: 32px;                    // 固定高度32px
  padding: 2px 2px 2px 2px;        // 内边距2px
  background-color: #eaf4fb;       // 浅蓝色背景
  box-sizing: border-box;           // 盒模型为border-box
  font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif; // 苹方字体
  color: #333333;                  // 深灰色文字
  text-align: center;              // 文字居中对齐
  line-height: normal;             // 行高正常
}

// ==================== 主容器顶部标签样式 ====================
// 标签页容器头部样式
.main-container-top-tags {
  position: relative;              // 相对定位

  // ========== 无序列表样式 ==========
  .ul {
    width: 100%;                   // 占满父容器宽度
    min-height: 68px;              // 最小高度68px
    box-sizing: border-box;         // 盒模型为border-box
    list-style: none;              // 无列表样式
    margin: 0 auto;                // 水平居中外边距
    display: flex;                 // 使用弹性布局
    justify-content: space-between; // 两端对齐
    align-items: flex-start;       // 顶部对齐

    // ========== 列表项样式 ==========
    .li {
      text-decoration: #eeeeee;    // 文字装饰颜色
      color: #171a1d;              // 深色文字
      cursor: pointer;             // 鼠标悬停显示手型

      // ========== 相邻列表项样式 ==========
      +.li {
        margin-left: 58px;         // 左边距58px
      }

      // ========== 鼠标悬停样式 ==========
      &:hover {
        text-underline-position: above; // 下划线位置
      }
    }
  }
}

// ==================== 主容器位置样式（预留） ====================
// 主容器位置区域样式 - 目前为空样式块，为后续扩展预留
.main-container-position {}

// ==================== 主容器位置组件样式 ====================
// 标签页内容展示区域样式
.main-container-position-comp {
  width: 100%;                     // 占满父容器宽度
  min-height: 451px;               // 最小高度451px
  padding: 2px 2px 2px 2px;        // 内边距2px
  border: 1px dashed transparent;  // 透明虚线边框
  background-color: rgba(255, 255, 255, 0); // 透明背景
  box-sizing: border-box;           // 盒模型为border-box
  position: relative;              // 相对定位
}

// ==================== 标签配置按钮样式 ====================
// 配置和删除按钮的统一样式
.tag-config {
  width: 28px;                     // 固定宽度28px
  height: 28px;                    // 固定高度28px
  border-radius: 28px;             // 圆形边框
  position: absolute;              // 绝对定位
  right: 10px;                     // 右边距10px
  top: 10px;                       // 顶部距离10px
  display: flex;                   // 使用弹性布局
  justify-content: center;         // 水平居中对齐
  align-items: center;             // 垂直居中对齐
  box-shadow: 1px 1px 4px rgba(91, 90, 90, 0.5); // 阴影效果
  cursor: pointer;                 // 鼠标悬停显示手型
}

// ==================== 设置按钮样式 ====================
// 配置按钮的蓝色样式
.setting {
  background-color: #127cf8;       // 蓝色背景
}

// ==================== 删除按钮样式 ====================
// 删除按钮的红色样式
.rabbish {
  background-color: #ff647a;       // 红色背景
}

// ==================== 48px位置偏移样式 ====================
// 标签配置按钮的特殊定位样式
.pos48px {
  right: 48px;                     // 右边距48px
}

// ==================== Element Plus 标签页内容样式重写 ====================
// 重写Element Plus标签页内容区域样式
.el-tabs__content {
  width: 100%;                     // 占满父容器宽度
  padding: 32px;                   // 内边距32px
  color: #6b778c;                  // 灰色文字
  font-size: 32px;                 // 字体大小32px
  font-weight: 600;                // 字体粗细600
}

// ==================== Element Plus 标签页头部样式重写 ====================
// 重写Element Plus标签页头部样式
.el-tabs__header {
  width: 60%;                      // 宽度60%
  margin: 10px auto;               // 上下外边距10px，水平居中
}
</style>