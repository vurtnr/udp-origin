<template>
  <!-- 数智快讯组件 (Digital Intelligence News Component) -->
  <!-- 展示数智化相关的新闻、快讯和资讯内容 -->
  <div class="my-common-use com-news">
    <!-- 操作按钮区域 (Operation Buttons Area) -->
    <!-- 提供可自定义的操作按钮插槽，支持外部传入的按钮组件 -->
    <div class="opr-btns-cont">
      <slot name="tempateOprBtns" />
    </div>
    
    <!-- 展示内容区域 (Display Content Area) -->
    <!-- 使用Element Plus标签页组件展示数智快讯列表 -->
    
    <el-tabs v-model="activeName" class="common-tabs" v-loading="loading">
      <!-- 标签页列表 (Tab Pages List) -->
      <!-- 使用v-for动态渲染标签页，目前主要展示"数智快讯"标签页 -->
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :label="item.title" :name="item.name">
        <!-- 固定高度内容容器 (Fixed Height Content Container) -->
        <!-- 高度限制为332像素，展示快讯卡片列表 -->
        <div class="hei-332">
          <!-- 快讯卡片列表 (News Card List) -->
          <!-- 使用v-for动态渲染快讯卡片，每个卡片包含图片、标题和描述 -->
          <div class="card-list-item" v-for="(dataSource, index) in cardList">
            <!-- 卡片图片区域 (Card Image Area) -->
            <!-- 显示快讯相关的图片，支持点击跳转到详情页 -->
            <div class="card-list_img-pos">
              <img :src="dataSource.fileUrlPc" alt=""
                @click="goToDetail(Number(dataSource.activityType), dataSource.id)" />
            </div>
            
            <!-- 卡片内容区域 (Card Content Area) -->
            <!-- 显示快讯的标题和描述内容，支持点击跳转 -->
            <div class="card-list_cont-pos">
              <!-- 快讯标题 (News Title) -->
              <!-- 显示快讯的主标题，支持点击跳转到详情页 -->
              <p class="card-list_cot-title" @click="goToDetail(Number(dataSource.activityType), dataSource.id)">
                {{ dataSource.activityTitle }}
              </p>
              
              <!-- 快讯描述 (News Description) -->
              <!-- 显示快讯的摘要描述，支持文本截断 -->
              <p class="card-list_cot-subtit ellipsis">{{ dataSource.activityDesc }}</p>
            </div>
          </div>
        </div>
        
        <!-- 查看更多按钮区域 (View More Button Area) -->
        <!-- 提供跳转到完整快讯列表页面的链接 -->
        <div class="more-info">
          <el-button link type="primary" @click="goToMore">查看更多 ></el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
/**
 * 数智快讯组件脚本部分
 * @description 提供数智快讯内容的展示和管理功能
 * @description 支持快讯列表显示、详情跳转和更多查看
 * @description 集成数据加载、卡片展示和页面导航功能
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 快讯展示：展示数智化相关的新闻和快讯内容
 * 2. 详情跳转：点击卡片可跳转到对应的快讯详情页面
 * 3. 更多查看：提供查看完整快讯列表的入口
 * 4. 动态路由：根据快讯类型生成对应的详情页面URL
 * 
 * 数据流向：
 * - 外部数据：通过API获取快讯列表数据
 * - 页面跳转：通过router实现不同页面间的导航
 * - 用户交互：响应用户的点击和页面状态变化
 */

// ====================================================================
// 工具函数导入 (Tool Function Import)
// ====================================================================
import { useGenerateDetailUrl } from '@/hooks/useContent'; // 生成详情页面URL的工具函数

// ====================================================================
// API接口导入 (API Interface Import)
// ====================================================================
import { QueryCardList } from '@/api/content/manage'; // 查询卡片列表数据的API接口

// ====================================================================
// Vue核心库导入 (Vue Core Library Import)
// ====================================================================
import { onMounted } from "vue"; // Vue 3组合式API生命周期钩子

// ====================================================================
// 路由实例获取 (Router Instance Acquisition)
// ====================================================================
const router = useRouter(); // 获取Vue Router实例，用于页面跳转

// ====================================================================
// 响应式数据定义 (Reactive Data Definition)
// ====================================================================

/**
 * 当前激活的标签页名称
 * @description 控制当前显示的标签页，默认为'news'（数智快讯）
 * @type {string}
 */
const activeName = ref('news')

/**
 * 标签页配置列表
 * @description 定义标签页的基本信息，目前只包含"数智快讯"一个标签页
 * @type {Array<Object>}
 */
const tabList = [
  {
    name: 'news', // 标签页名称
    title: '数智快讯', // 标签页显示标题
  }
];

/**
 * 卡片列表数据
 * @description 存储从API获取的快讯数据
 * @type {Array<Object>}
 */
const cardList = ref<any>([]);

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
 * @description 获取数智快讯列表数据
 * @description 设置loading状态，处理成功和失败情况
 * @description 使用默认排序：按上架时间倒序排列，获取前4条数据
 */
const init = () => {
  loading.value = true; // 开始加载
  QueryCardList({ 
    pageNum: 1, // 页码：第1页
    pageSize: 4, // 页面大小：每页4条数据
    orderByColumn: 'onShelfTime', // 排序字段：上架时间
    isAsc: 'desc' // 排序方式：倒序（最新在前）
  }).then(res => {
    cardList.value = res.rows; // 更新卡片列表数据
  }).catch(err => {
    console.log(err); // 错误日志输出
  }).finally(() => {
    loading.value = false; // 结束加载
  });
}

// ====================================================================
// 生命周期钩子 (Lifecycle Hook)
// ====================================================================
onMounted(() => {
  init(); // 组件挂载后初始化数据
})

// ====================================================================
// 页面跳转函数 (Page Navigation Functions)
// ====================================================================

/**
 * 查看更多功能
 * @description 跳转到完整的数智快讯列表页面
 * @description 在新窗口打开，保持当前页面不跳转
 */
const goToMore = () => {
  const href = router.resolve({
    name: 'contentCenter', // 内容中心页面路由名称
    query: {}, // 传递查询参数（目前为空）
  }).href;
  window.open(href, "_blank"); // 在新窗口打开
};

/**
 * 跳转到快讯详情页面
 * @description 根据快讯类型和ID跳转到对应的详情页面
 * @description 动态生成URL，支持不同类型的快讯
 * @param type 快讯类型，用于确定详情页面的路由类型
 * @param id 快讯ID，用于获取具体内容
 */
const goToDetail = (type: any, id: any) => {
  const url = useGenerateDetailUrl(type, id, '0'); // 生成详情页面URL
  const href = router.resolve({
    path: url, // 生成的详情页面路径
    query: {}, // 传递查询参数（目前为空）
  }).href;
  window.open(href, "_blank"); // 在新窗口打开
}
</script>

<style lang="scss" scoped>
.my-common-use.com-news {
  position: relative;
  z-index: 1000;
  height: 430px;
  //height: 100%;
  padding: 0 20px 18px;
  background: #fff;
  //background: linear-gradient(0deg, #ffffff 0%, #ffffff 89%, #f3f8ff 100%, #f3f8ff 100%);
  box-sizing: border-box;
  //border: 1px solid #e6e6e6;
  border-radius: 5px;
  box-shadow: 0px 2px 8px rgba(223, 227, 235, 1);

  .opr-btns-cont {
    position: absolute;
    z-index: 1000;
    right: 0;
    top: 0;
  }

  .more-info{
    width: 100%;
    text-align: center;
    :deep(.el-button--primary.is-link) {
      color:#2E7CE8;
    }
  }

  :deep(.el-table__header thead th) {
    height: 48px;
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
    font-weight: 500;
  }
}

.el-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
    margin-left: 0;
    //border: 2px solid #fff;
    box-shadow: none;
  }

  :deep(.el-tabs__content) {
    margin-top: 20px;
    background: #fff;
    //border-radius: 6px;
  }

  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }

  :deep(.el-tabs__item) {
    height: 32px;
    font-family: PingFangSC-Medium, "PingFang SC Medium", "PingFang SC";
    font-weight: 500;
    font-size: 16px;

    &:nth-child(2) {
      padding-left: 0 !important;
    }

    &:last-child {
      padding-right: 20px !important;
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

    .card-list_cont-pos {
      margin-left: 16px;
      line-height: 24px;
      width: calc(100% - 120px);
      height: 50px;
      .card-list_cot-title {
        font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC'; // 字体族
        font-size: 16px; // 字体大小
        color: #333; // 深灰色文字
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
   高度固定容器样式定义 (Fixed Height Container Style Definitions)
   ==================================================================== */

/**
 * 高度固定容器样式
 * @description 设置内容区域的高度限制
 */
.hei-332{
  height: 332px; // 固定高度332像素
}

</style>