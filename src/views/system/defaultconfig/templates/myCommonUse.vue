<template>
  <!-- 我的常用内容组件 (My Common Use Component) -->
  <!-- 展示用户常用的报表和报告列表，支持标签页切换 -->
  <div class="my-common-use">
    <!-- 操作按钮区域 (Operation Buttons Area) -->
    <!-- 提供可自定义的操作按钮插槽，支持外部传入的按钮组件 -->
    <div class="opr-btns-cont">
      <slot name="tempateOprBtns" />
    </div>
    
    <!-- 展示内容区域 (Display Content Area) -->
    <!-- 使用Element Plus标签页组件展示不同类型的常用内容 -->
    
    <el-tabs v-model="activeName" class="common-tabs" v-loading="loading">
      <!-- 标签页列表 (Tab Pages List) -->
      <!-- 使用v-for动态渲染标签页，支持上会报告和天玑报表两个类别 -->
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :label="item.title" :name="item.name">
        <!-- 数据表格 (Data Table) -->
        <!-- 展示常用内容的表格，包含序号、名称、标签等列 -->
        <el-table :data="tableData" class="common-reports-table" empty-text="">
          <!-- 序号列 (Sequence Number Column) -->
          <!-- 显示表格行的序号，固定宽度为60像素 -->
          <el-table-column label="序号" width="60" type="index"></el-table-column>
          
          <!-- 名称列 (Name Column) -->
          <!-- 显示报表或报告的标题，支持超长文本溢出提示 -->
          <el-table-column :label="colName" prop="name" min-width="160px" show-overflow-tooltip>
            <template #default="scope">
              <!-- 可点击的名称链接 (Clickable Name Link) -->
              <!-- 点击可跳转到对应的详情页面 -->
              <span @click="goToDetail(scope.row)" style="cursor: pointer;">
                {{ scope.row.serviceTitle }}
              </span>
            </template>
          </el-table-column>
          
          <!-- 标签列 (Tags Column) -->
          <!-- 显示与报表或报告相关的业务标签，支持多标签显示 -->
          <el-table-column label="标签" prop="label" min-width="300px"
            :show-overflow-tooltip="{ content: (tableData[index]?.busOrgName || []).join('，') }">
            <template #default="scope">
              <!-- 标签容器 (Tags Container) -->
              <!-- 使用v-for渲染多个标签，每个标签显示为圆角样式 -->
              <span v-if="!!scope.row.busOrgName" v-for="(item, index) in scope.row.busOrgName" class="cell-tag" :key="index">
                {{ item }}
              </span>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 查看更多按钮区域 (View More Button Area) -->
        <!-- 提供跳转到完整列表页面的链接 -->
        <div class="more-info">
          <el-button link type="primary" @click="goToMore">查看更多 ></el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
/**
 * 我的常用组件脚本部分
 * @description 提供用户常用报表和报告的展示和管理功能
 * @description 支持标签页切换和详情跳转
 * @description 集成数据加载、表格展示和页面导航功能
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 数据展示：展示用户常用的报表和报告列表
 * 2. 标签页切换：在上会报告和天玑报表间切换
 * 3. 详情跳转：点击条目可跳转到详细页面
 * 4. 更多查看：提供查看完整列表的入口
 * 
 * 数据流向：
 * - 外部数据：通过API获取用户的常用列表数据
 * - 页面跳转：通过router实现不同页面间的导航
 * - 用户交互：响应用户的点击和切换操作
 */

// ====================================================================
// API接口导入 (API Interface Import)
// ====================================================================
import { getCommonUseList } from "@/api/system/home"; // 获取常用列表数据的API接口

// ====================================================================
// Vue核心库导入 (Vue Core Library Import)
// ====================================================================
import { onMounted } from "vue"; // Vue 3组合式API生命周期钩子

// ====================================================================
// 工具函数导入 (Utility Function Import)
// ====================================================================
import {encrypt} from "@/utils/jsencrypt"; // 数据加密工具函数，用于参数加密

// ====================================================================
// 路由实例获取 (Router Instance Acquisition)
// ====================================================================
const router = useRouter(); // 获取Vue Router实例，用于页面跳转

// ====================================================================
// 响应式数据定义 (Reactive Data Definition)
// ====================================================================

/**
 * 当前激活的标签页名称
 * @description 控制当前显示的标签页，默认为'report'（上会报告）
 * @type {string}
 */
const activeName = ref('report')

/**
 * 表格列名称
 * @description 根据当前标签页动态设置表格第一列的标题
 * @type {string}
 */
const colName = ref('报表名称')

/**
 * 标签页配置列表
 * @description 定义标签页的基本信息，包括名称、标题、类型和API路径
 * @type {Array<Object>}
 */
const tabList = [
  {
    name: 'report', // 标签页名称
    title: '上会报告', // 标签页显示标题
    type: '0', // 标签页类型标识
    url:'/dataProduct/udpReport/listSubscribeReport?labelId=0&pageSize=5&pageNum=1' // API请求路径
  },
  {
    name: 'statement',
    title: '天玑报表',
    type: '1',
    url:'/dataProduct/dgService/mySubReportlist?categoryIdLevel0=0&labelId=0&pageSize=5&pageNum=1'
  }
];

/**
 * 表格数据列表
 * @description 存储从API获取的常用列表数据
 * @type {Array<Object>}
 */
const tableData = ref([]);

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
 * @description 根据当前激活的标签页获取对应的常用列表数据
 * @description 设置loading状态，处理成功和失败情况
 */
const init = () => {
  loading.value = true; // 开始加载
  // 根据当前激活的标签页名称查找对应的URL
  getCommonUseList(tabList.find(item => item.name === activeName.value)?.url).then(res => {
    // 数据映射处理：将API返回的数据转换为表格需要的格式
    let map = res.rows.map(item => {
      return {
        serviceTitle: item.serviceTitle || item.reportName, // 服务标题或报表名称
        busOrgName: item.busOrgName || item.orgAndBusiLabelNameNoPath.split(','), // 业务组织名称
        serviceId : item.serviceId, // 服务ID
        reportId: item.reportId, // 报表ID
        cycleId: item.cycleId // 周期ID
      }
    });
    tableData.value = map // 更新表格数据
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
// 监听器定义 (Watcher Definition)
// ====================================================================
/**
 * 监听标签页切换
 * @description 当activeName变化时，更新列名并重新加载数据
 * @param val 新的标签页名称
 */
watch(activeName, (val) => {
  if (val === 'statement') {
    colName.value = '报表名称' // 天玑报表显示"报表名称"
  } else {
    colName.value = '报告名称' // 上会报告显示"报告名称"
  }
  tableData.value = []; // 清空表格数据
  init(); // 重新初始化数据
});

// ====================================================================
// 页面跳转函数 (Page Navigation Functions)
// ====================================================================

/**
 * 查看更多功能
 * @description 根据当前标签页类型跳转到对应的完整列表页面
 * @description 在新窗口打开，保持当前页面不跳转
 */
const goToMore = () => {
  // 定义跳转路径和类型参数
  let path = '/subscription/my-report'; // 统一跳转到我的报表页面
  let type = activeName.value === 'statement' ?'sheet':'report' // 根据标签页确定类型
  // 构建路由跳转信息
  const href = router.resolve({
    path: path,
    query: {type, name: 'second' }, // 传递类型和名称参数
  }).href;
  window.open(href, "_blank"); // 在新窗口打开
};

/**
 * 跳转到详情页
 * @description 根据当前标签页类型和数据信息跳转到对应的详情页面
 * @param info 当前行的数据信息，包含serviceId、reportId、cycleId等
 */
const goToDetail = (info: any) => {
  if (activeName.value === 'statement') {
    // 天玑报表：跳转到重定向报表页面
    const params:any = encrypt(JSON.stringify({ id: info.serviceId+'',path:'1'}));
    const href = router.resolve({
      path: `subscription/redirect-report`,
      query: { p: params} // 传递加密的参数
    }).href;
    window.open(href, "_blank");
  } else {
    // 上会报告：跳转到查看报告页面
    const { reportId, cycleId } = info;
    const href = router.resolve({
      path: `/viewReport/see`,
      query: { reportId: reportId, cycleId: cycleId, queryType: '1' }
    }).href;
    window.open(href, "_blank");
  }
}
</script>

<style lang="scss">
@import '@/assets/styles/variables.module.scss';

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
  background: #fff; // 白色背景
  z-index: 1000; // 高层级设置
  height: 430px; // 固定高度
  padding: 0 20px 20px; // 左右上下内边距
  box-sizing: border-box; // 盒模型设置
  border: 1px solid #e7eef3; // 浅灰色边框
  border-radius: 5px; // 圆角边框
  box-shadow: 0px 2px 8px rgba(223, 227, 235, 1); // 阴影效果

  /**
   * 操作按钮容器样式
   * @description 绝对定位到右上角
   * @description 使用最高层级确保按钮可见
   */
  .opr-btns-cont {
    position: absolute;
    z-index: 1000; // 最高层级
    right: 0; // 右对齐
    top: 0; // 顶部对齐
  }

  /* ====================================================================
     Element Plus表格组件样式重写 (Element Plus Table Component Style Override)
     ==================================================================== */

  /**
   * 表格头部样式重写
   * @description 移除表格底部的伪元素
   */
  .el-table--fit .el-table__inner-wrapper:before{display: none}
  
  /**
   * 表格头部单元格样式
   * @description 设置表头的高度、字体和背景色
   */
  .el-table__header thead th {
    height: 48px; // 表头高度
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC'; // 字体族
    font-weight: 500; // 字体粗细
    background-color: rgba(249, 250, 253, 1) !important; // 浅蓝色背景
  }
  
  /**
   * 叶子节点单元格样式
   * @description 移除底部边框
   */
  .el-table th.el-table__cell.is-leaf{
    border-bottom: 0; // 无底部边框
  }
  
  /**
   * 表格单元格样式
   * @description 设置单元格的高度和内边距
   */
  .el-table .el-table__cell{
    height: 48px; // 单元格高度
    padding: 0; // 无内边距
  }

  /* ====================================================================
     Element Plus标签页组件样式重写 (Element Plus Tabs Component Style Override)
     ==================================================================== */

  /**
   * 标签页容器样式
   * @description 控制标签页的整体布局和间距
   */
  .el-tabs {
    /**
     * 标签页头部样式
     * @description 设置标签页头部的边距和阴影
     */
    .el-tabs__header {
      margin-top: 10px; // 上边距
      margin-bottom: 0; // 无下边距
      margin-left: 0; // 无左边距
      box-shadow: none; // 无阴影
    }

    /**
     * 标签页内容区域样式
     * @description 设置内容区域的背景色和上边距
     */
    .el-tabs__content {
      margin-top: 20px; // 上边距
      background: #fff; // 白色背景
    }

    /**
     * 标签页导航包装器底部线样式
     * @description 隐藏底部的导航线
     */
    :deep(.el-tabs__nav-wrap:after) {
      height: 0; // 高度为0
    }

    /**
     * 标签页项目样式
     * @description 设置标签页项目的字体、大小和内边距
     */
    .el-tabs__item {
      height: 32px; // 标签高度
      border-radius: 4px; // 圆角
      font-family: PingFangSC-Medium, "PingFang SC Medium", "PingFang SC"; // 字体族
      font-weight: 500; // 字体粗细
      font-size: 16px; // 字体大小
      position: relative; // 相对定位
      padding: 0 6px!important; // 左右内边距
      margin-right: 10px; // 右外边距
    }
    
    /**
     * 激活和悬停状态样式
     * @description 设置标签页项目的激活和悬停外观
     */
    .el-tabs__item.is-active, .el-tabs__item:hover {
      color: #2E7CE8; // 主题色文字
      background: #EDF2F9; // 浅蓝色背景
      background-size: 100% 100%; // 背景尺寸
      border-radius: 5px; // 圆角
    }

    /**
     * 激活标签页底部指示器样式
     * @description 隐藏底部指示器
     */
    .el-tabs__active-bar {
      height: 0; // 高度为0
    }
  }
}

/* ====================================================================
   标签和表格样式定义 (Tags and Table Style Definitions)
   ==================================================================== */

/**
 * 单元格标签样式
 * @description 设置标签项的圆角、颜色和字体
 * @description 使用弹性布局实现标签间的间距
 */
.cell-tag {
  display: inline-block; // 行内块元素
  height: 28px; // 标签高度
  padding: 0 8px; // 左右内边距
  background-color: #EDF2F9; // 浅蓝色背景
  box-sizing: border-box; // 盒模型
  border-radius: 30px; // 大圆角
  box-shadow: none; // 无阴影
  font-family: 'PingFangTC-Regular', 'PingFang TC'; // 字体族
  font-weight: 400; // 字体粗细
  line-height: 28px; // 行高与高度相等，实现垂直居中
  color: #2E7CE8; // 主题色文字

  /**
   * 相邻标签样式
   * @description 为除了第一个以外的标签添加左外边距
   */
  +.cell-tag {
    margin-left: 10px; // 左外边距
  }
}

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

/**
 * 标签页导航包装器底部线样式
 * @description 隐藏底部的导航线（全局样式）
 */
.el-tabs__nav-wrap:after{display: none}

</style>