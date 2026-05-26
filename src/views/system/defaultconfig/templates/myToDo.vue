<template>
  <!-- 我的待办组件 (My ToDo Component) -->
  <!-- 展示用户待办事项的列表，支持标签页切换和事项办理 -->
  <div class="my-common-use mytoDo">
    <!-- 操作按钮区域 (Operation Buttons Area) -->
    <!-- 提供可自定义的操作按钮插槽，支持外部传入的按钮组件 -->
    <div class="opr-btns-cont">
      <slot name="tempateOprBtns"/>
    </div>
    
    <!-- 展示内容区域 (Display Content Area) -->
    <!-- 使用Element Plus标签页组件展示用户的待办事项列表 -->
    
    <el-tabs v-model="activeName" class="common-tabs" v-loading="loading">
      <!-- 标签页列表 (Tab Pages List) -->
      <!-- 使用v-for动态渲染标签页，目前主要展示"我的待办"标签页 -->
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :label="item.title" :name="item.name">
        <!-- 数据表格 (Data Table) -->
        <!-- 展示待办事项的表格，包含序号、事项内容、申请人、接收时间和操作等列 -->
        <el-table :data="tableData"  class="common-reports-table" empty-text="">
          <!-- 序号列 (Sequence Number Column) -->
          <!-- 显示表格行的序号，固定宽度为60像素 -->
          <el-table-column label="序号" width="60" type="index"></el-table-column>
          
          <!-- 事项内容列 (Content Column) -->
          <!-- 显示待办事项的标题或流程名称，支持超长文本溢出提示 -->
          <el-table-column label="事项内容" prop="flowName" min-width="160px" show-overflow-tooltip></el-table-column>
          
          <!-- 申请人列 (Applicant Column) -->
          <!-- 显示提交待办事项的申请人姓名，支持超长文本溢出提示 -->
          <el-table-column label="申请人" show-overflow-tooltip prop="createUserName"
                           min-width="140px"></el-table-column>
          
          <!-- 接收时间列 (Receive Time Column) -->
          <!-- 显示待办事项的创建或接收时间 -->
          <el-table-column label="接收时间" prop="createTime" min-width="180px"></el-table-column>
          
          <!-- 操作列 (Operation Column) -->
          <!-- 提供对当前待办事项的操作按钮，固定在表格右侧 -->
          <el-table-column fixed="right" label="操作" width="80">
            <template #default="scope">
              <!-- 办理按钮 (Handle Button) -->
              <!-- 点击可跳转到对应的待办事项办理页面 -->
              <el-button link type="primary" @click="toDo(scope.row)" class="handle">办理</el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 查看更多按钮区域 (View More Button Area) -->
        <!-- 提供跳转到完整待办事项列表页面的链接 -->
        <div class="more-info">
          <el-button link type="primary" @click="goToMore">查看更多 ></el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
/**
 * 我的待办组件脚本部分
 * @description 提供用户待办事项的展示和管理功能
 * @description 支持待办事项列表显示、详情跳转和事项办理
 * @description 集成数据加载、表格展示和页面导航功能
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 待办展示：展示用户当前的待办事项列表
 * 2. 事项办理：点击办理按钮跳转到对应的办理页面
 * 3. 更多查看：提供查看完整待办事项的入口
 * 4. 页面可见性监听：监听页面可见性变化，自动刷新数据
 * 
 * 数据流向：
 * - 外部数据：通过API获取用户的待办事项数据
 * - 页面跳转：通过router实现不同页面间的导航
 * - 用户交互：响应用户的点击和页面状态变化
 */

// ====================================================================
// API接口导入 (API Interface Import)
// ====================================================================
import { getMyTodoList } from "@/api/system/home"; // 获取我的待办列表数据的API接口

// ====================================================================
// Vue核心库导入 (Vue Core Library Import)
// ====================================================================
import { onMounted, nextTick } from "vue"; // Vue 3组合式API生命周期钩子

// ====================================================================
// 路由实例获取 (Router Instance Acquisition)
// ====================================================================
const router = useRouter(); // 获取Vue Router实例，用于页面跳转

// ====================================================================
// 响应式数据定义 (Reactive Data Definition)
// ====================================================================

/**
 * 表格数据列表
 * @description 存储从API获取的待办事项数据
 * @type {Array<Object>}
 */
const tableData = ref([]);

/**
 * 标签页配置列表
 * @description 定义标签页的基本信息，目前只包含"我的待办"一个标签页
 * @type {Array<Object>}
 */
const tabList = [
  {
    name: 'news', // 标签页名称
    title: '我的待办', // 标签页显示标题
  }
];

/**
 * 当前激活的标签页名称
 * @description 控制当前显示的标签页，默认为'news'（我的待办）
 * @type {string}
 */
const activeName = ref('news')

/**
 * 加载状态
 * @description 控制数据加载时的loading状态
 * @type {boolean}
 */
const loading = ref(false);

// ====================================================================
// 数据初始化函数 (Data Initialization Function)
// ====================================================================
/**
 * 初始化数据加载
 * @description 获取我的待办事项列表数据
 * @description 设置loading状态，处理成功和失败情况
 */
const init = () => {
  loading.value = true; // 开始加载
  getMyTodoList().then(res => {
    // 检查响应状态码和数据结构
    if (res.code === 200 && res.data.code === 200) {
      tableData.value = res.data.rows; // 更新表格数据
    }
  }).catch(err => {
    console.log(err); // 错误日志输出
  }).finally(() => {
    loading.value = false; // 结束加载
  });
}

// ====================================================================
// 页面可见性监听函数 (Page Visibility Change Handler)
// ====================================================================
/**
 * 页面可见性变化监听
 * @description 当页面变为可见状态时，自动刷新待办事项数据
 * @description 用于确保用户在切换回页面时看到最新的待办事项
 */
const visibilitychange = () => {
  if (document.visibilityState === 'visible') {
    init(); // 页面变为可见时重新初始化数据
  }
}

// ====================================================================
// 生命周期钩子 (Lifecycle Hook)
// ====================================================================
onMounted(() => {
  init(); // 组件挂载后初始化数据
  
  nextTick(() => {
    // 移除可能存在的事件监听器，避免重复添加
    document.removeEventListener("visibilitychange", visibilitychange);
    // 添加页面可见性变化监听器
    document.addEventListener("visibilitychange", visibilitychange);
  })
})

// ====================================================================
// 页面跳转函数 (Page Navigation Functions)
// ====================================================================

/**
 * 查看更多功能
 * @description 跳转到完整的待办事项列表页面
 * @description 在新窗口打开，保持当前页面不跳转
 */
const goToMore = () => {
  // 打开新页面 /todo/index
  const href = router.resolve({
    name: 'todoIndex', // 待办事项列表页面路由名称
    query: {}, // 传递查询参数（目前为空）
  }).href;
  window.open(href, "_blank"); // 在新窗口打开
};

/**
 * 跳转到事项办理页面
 * @description 根据待办事项信息跳转到对应的办理页面
 * @param info 当前行的数据信息，包含id等关键字段
 */
const toDo = (info: any) => {
  // 打开新页面 /todo/do id = info.id
  const href = router.resolve({
    name: 'todoDo', // 待办事项办理页面路由名称
    query: { id: info.id }, // 传递待办事项ID参数
  }).href;
  window.open(href, "_blank"); // 在新窗口打开
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* ====================================================================
   组件特定样式定义 (Component Specific Style Definitions)
   ==================================================================== */

/**
 * 我的待办组件主容器样式
 * @description 针对mytoDo类的特定样式重写
 * @description 调整办理按钮的定位样式
 */
.my-common-use.mytoDo {
  /**
   * 主要操作按钮样式重写
   * @description 重置办理按钮的定位属性
   */
  :deep( .el-button--primary.is-link.handle) {
    position: unset; // 取消绝对定位
    top: unset; // 取消顶部定位
  }
}

/* ====================================================================
   查看更多按钮样式定义 (View More Button Style Definitions)
   ==================================================================== */

/**
 * 查看更多按钮容器样式
 * @description 设置按钮容器居中对齐
 */
.more-info{
  width: 100%; // 宽度100%
  text-align: center; // 文字居中对齐
  
  /**
   * 主要链接按钮样式重写
   * @description 设置查看更多按钮的主题色
   */
  :deep(.el-button--primary.is-link) {
    color: #2E7CE8; // 主题色文字
  }
}

/* ====================================================================
   Element Plus表格组件样式重写 (Element Plus Table Component Style Override)
   ==================================================================== */

/**
 * 表格头部样式重写
 * @description 设置表头的字体和背景色
 */
:deep(.el-table__header){
  thead th{ 
    font-family: 'PingFangSC-Regular', 'PingFang SC'; // 字体族
    background-color: rgba(249, 250, 253, 1)!important; // 浅蓝色背景
  }
}

/**
 * 表格主体样式重写
 * @description 设置表格内容的字体、颜色和按钮样式
 */
:deep(.el-table__body){
  td{
    font-family: 'PingFangSC-Regular', 'PingFang SC'; // 字体族
    color: #333; // 深灰色文字
    
    /**
     * 主要链接按钮样式
     * @description 设置表格内按钮的主题色
     */
    .el-button--primary.is-link{
      color: #2E7CE8; // 主题色文字
    }
  }
}

/* ====================================================================
   主容器样式定义 (Main Container Style Definitions)
   ==================================================================== */

/**
 * 我的常用内容主容器样式
 * @description 控制整个组件的外观和布局
 * @description 使用白色背景和边框突出内容
 * @description 设置固定高度和内边距
 */
.my-common-use {
  position: relative; // 相对定位
  z-index: 1000; // 高层级设置
  height: 430px; // 固定高度
  padding: 0 20px 18px; // 左右上下内边距
  background: #fff; // 白色背景
  box-sizing: border-box; // 盒模型设置
  border-radius: 5px; // 圆角边框
  box-shadow: 0px 2px 8px rgba(223, 227, 235, 1); // 阴影效果

  /**
   * 操作按钮容器样式
   * @description 绝对定位到右上角
   * @description 使用最高层级确保按钮可见
   */
  .opr-btns-cont {
    position: absolute; // 绝对定位
    z-index: 1000; // 最高层级
    right: 0; // 右对齐
    top: 0; // 顶部对齐
  }

  /**
   * 表格头部单元格样式
   * @description 设置表头的高度、字体和字重
   */
  :deep(.el-table__header thead th) {
    height: 48px; // 表头高度
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC'; // 字体族
    font-weight: 500; // 字体粗细
  }
}

/* ====================================================================
   Element Plus标签页组件样式重写 (Element Plus Tabs Component Style Override)
   ==================================================================== */

/**
 * 标签页容器样式
 * @description 控制标签页的整体布局和外观
 */
.el-tabs {
  /**
   * 标签页头部样式
   * @description 设置标签页头部的边距和阴影
   */
  :deep(.el-tabs__header) {
    margin-bottom: 0; // 无下边距
    margin-left: 0; // 无左边距
    box-shadow: none; // 无阴影
  }

  /**
   * 标签页内容区域样式
   * @description 设置内容区域的背景色和上边距
   */
  :deep(.el-tabs__content) {
    margin-top: 20px; // 上边距
    background: #fff; // 白色背景
  }

  /**
   * 标签页导航包装器底部线样式
   * @description 设置底部导航线的显示
   */
  :deep(.el-tabs__nav-wrap:after) {
    height: 1px; // 线条高度
  }

  /**
   * 标签页项目样式
   * @description 设置标签页项目的字体、大小和内边距
   */
  :deep(.el-tabs__item) {
    height: 32px; // 标签高度
    font-family: PingFangSC-Medium, "PingFang SC Medium", "PingFang SC"; // 字体族
    font-weight: 500; // 字体粗细
    font-size: 16px; // 字体大小

    /**
     * 第二个标签页项目样式
     * @description 设置第二个标签页的左内边距
     */
    &:nth-child(2) {
      padding-left: 0; // 无左内边距
    }

    /**
     * 最后一个标签页项目样式
     * @description 设置最后一个标签页的右内边距
     */
    &:last-child {
      padding-right: 20px !important; // 右内边距
    }
  }
  
  /**
   * 激活和悬停状态样式
   * @description 设置标签页项目的激活和悬停外观
   */
  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    background-color: transparent; // 透明背景
    color: #333; // 深灰色文字
  }

  /**
   * 激活标签页底部指示器样式
   * @description 隐藏底部指示器
   */
  :deep(.el-tabs__active-bar) {
    height: 0; // 高度为0
  }
}

/* ====================================================================
   卡片列表样式定义 (Card List Style Definitions)
   ==================================================================== */

/**
 * 常用标签页样式
 * @description 控制卡片列表项的布局和对齐
 */
.common-tabs {
  /**
   * 卡片列表项样式
   * @description 设置列表项的宽度、内边距和对齐方式
   */
  .card-list-item {
    width: 100%; // 宽度100%
    display: flex; // 弹性布局
    align-items: center; // 垂直居中对齐
    padding: 0; // 无内边距

    /**
     * 卡片列表图片容器样式
     * @description 设置图片容器的尺寸和鼠标指针样式
     */
    .card-list_img-pos {
      width: 107px; // 宽度
      height: 60px; // 高度
      cursor: pointer; // 鼠标指针样式

      /**
       * 图片样式
       * @description 设置图片填满容器并添加圆角
       */
      >img {
        width: 100%; // 宽度100%
        height: 100%; // 高度100%
        border-radius: 8px; // 圆角
      }
    }

    /**
     * 卡片列表内容容器样式
     * @description 设置内容容器的边距、行高、宽度和高度
     */
    .card-list_cont-pos {
      margin-left: 16px; // 左外边距
      line-height: 24px; // 行高
      width: calc(100% - 120px); // 计算宽度（减去图片宽度和间距）
      height: 50px; // 高度

      /**
       * 卡片列表标题样式
       * @description 设置标题的字体、大小、颜色和鼠标指针
       */
      .card-list_cot-title {
        font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC'; // 字体族
        font-size: 16px; // 字体大小
        color: var(--el-color-primary); // 主题色文字
        cursor: pointer; // 鼠标指针样式
      }

      /**
       * 卡片列表副标题样式
       * @description 设置副标题的字体、字重和颜色
       */
      .card-list_cot-subtit {
        font-family: 'PingFangSC-Regular', 'PingFang SC'; // 字体族
        font-weight: 400; // 字体粗细
        color: rgba(23, 26, 29, 0.6); // 半透明深色文字
      }
    }
  }
  
  /**
   * 文本截断样式
   * @description 用于单行文本的截断处理
   */
  .ellipsis {
    white-space: nowrap; /* 防止文本换行 */
    overflow: hidden; /* 隐藏溢出的内容 */
    text-overflow: ellipsis; /* 显示省略号 */
  }
  
  /**
   * 卡片列表项间距样式
   * @description 为除第一个以外的列表项添加上外边距
   */
  .card-list-item+.card-list-item {
    margin-top: 16px; // 上外边距
  }
}

/* ====================================================================
   常用报表表格样式定义 (Common Reports Table Style Definitions)
   ==================================================================== */

/**
 * 常用报表表格样式
 * @description 设置表格的宽度和高度
 * @description 移除表格底部的伪元素
 */
.common-reports-table{
  width: 100%; // 宽度100%
  height: 332px; // 固定高度
  
  /**
   * 表格内部包装器样式
   * @description 移除底部的伪元素
   */
  :deep(.el-table__inner-wrapper:before){
    display:none; // 隐藏伪元素
  }
}

</style>