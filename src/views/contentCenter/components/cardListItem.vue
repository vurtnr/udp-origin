<template>
  <!-- 卡片列表项组件 -->
  <div class="panel-highlight card-list-item">
    <!-- 活动类型和日期区域 -->
    <p>
      <!-- 活动类型标签，根据活动类型显示不同样式 -->
      <span 
        class="card-list_cot-type" 
        :class="dataSource.activityType == '1111'?'type2':'type1'"
      >{{dataSource.activityTypeName}}</span>
      <!-- 活动上架日期，格式化为MM/DD -->
      <span class="cont-date">{{dataSource.onShelfTime?.slice(5,10).replace(new RegExp('-','g'),"/")}}</span>
    </p>
    
    <!-- 活动内容区域 -->
    <div>
      <!-- 活动图片 -->
      <div class="card-list_img-pos">
        <img :src="dataSource.fileUrlPc" alt />
      </div>
      
      <!-- 活动信息区域 -->
      <div class="card-list_cont-pos">
        <!-- 活动标题，点击可跳转详情页 -->
        <p 
          class="card-list_cot-title" 
          @click="goToDetail(Number(dataSource.activityType),dataSource.id)"
        >
          {{dataSource.activityTitle}}
        </p>
        <!-- 活动描述 -->
        <p class="card-list_cot-subtit">{{dataSource.activityDesc}}</p>
      </div>
    </div>
  </div>
  <!-- 分隔线 -->
  <el-divider />
</template>
<script setup>
// 导入模块和工具
import bus from '@/utils/eventBus'; // 事件总线
// import { openWindowInBrowser } from '@/utils'; // 浏览器打开窗口工具
import { useGenerateDetailUrl } from '@/hooks/useContent'; // 生成详情页URL的钩子
import { useRouter } from 'vue-router'; // 路由钩子

const router = useRouter();

// 定义组件属性
const props = defineProps({
  dataSource: {
    default: () => {}, // 卡片列表项数据源，包含活动的各种信息
    type: Object
  },
});

/**
 * 跳转到详情页
 * @param {Number} type - 活动类型
 * @param {String} id - 活动ID
 */
const goToDetail = (type, id) => {
  bus.emit('monitorGoToDetail'); // 触发跳转到详情页的监控事件
  // 生成详情页URL
  const url = useGenerateDetailUrl(type, id, '0');
  console.log("url:" + url);
  // 构建新的URL，移除当前路径中的/content-center部分
  let _newUrl = window.location.href.replace(/\/content-center/, '');
  // 在新窗口中打开详情页
  window.open(`${_newUrl}${url}`);
}
</script>

<style lang="scss" scoped>
// 高亮面板样式
.panel-highlight {
  height: 160px;
  width: calc(100% - 40px);
  padding: 12px 20px;
  margin: 10px 20px 12px;
  border: none;
  border-radius: 8px;
  background: #fff;
}

// 卡片列表项样式
.card-list-item {
  display: flex;
  align-items: center;
  
  // 鼠标悬停效果
  &:hover {
    background: #f8f9fa;
  }

  // 内部内容区域
  >div {
    display: flex;
    align-items: center;
    width: calc(100% - 150px);
  }
  
  // 左侧信息区域
  >p {
    display: grid;
    width: 140px;
    padding: 10px 10px 10px 0;
    text-align: center;
    border-right: 1px solid #e2e2e2;
    
    // 日期样式
    .cont-date {
      margin-bottom: 10px;
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 650;
      font-size: 20px;
    }
  }

  // 活动图片容器样式
  .card-list_img-pos {
    width: 200px;
    height: 112px;
    margin: 0 20px;
    background-color: #EDF2F5;
    border-radius: 4px;

    // 活动图片样式
    img {
      border-width: 0px;
      width: 100%;
      height: 100%;
      object-fit: scale-down; // 保持图片比例，缩放到容器内
    }
  }

  // 活动类型标签样式
  .card-list_cot-type {
    display: inline-block;
    width: 85px;
    height: 24px;
    line-height: 24px;
    margin: 0 auto 20px;
    border: none;
    border-radius: 4px;
    border-bottom-left-radius: 0px;
    text-align: center;
    font-size: 13px;
    color: #fff;
    
    // 类型1样式（蓝色渐变）
    &.type1 {
      background: linear-gradient(270deg, rgba(85, 135, 255, 1) 0%, rgba(85, 135, 255, 1) 0%, rgba(30, 98, 255, 1) 100%, rgba(30, 98, 255, 1) 100%);
    }
    
    // 类型2样式（橙色渐变）
    &.type2 {
      background: linear-gradient(90deg, rgba(255, 106, 84, 1) 0%, rgba(255, 106, 84, 1) 2%, rgba(255, 173, 122, 1) 100%, rgba(255, 173, 122, 1) 100%);
    }
  }

  // 活动内容信息区域样式
  .card-list_cont-pos {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: flex-start;
    
    // 段落样式重置
    >p {
      margin: 0;
    }
    
    // 活动标题样式
    .card-list_cot-title {
      height: 50px;
      margin-bottom: 10px;
      font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
      font-weight: 500;
      font-size: 18px;
      cursor: pointer;
    }
    
    // 活动内容样式
    .card-list_cot-content {
      height: 50px;
      margin-bottom: 10px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      font-weight: 400;
      font-size: 14px;
      color: #171A1D;
      text-align: left;
    }
    
    // 最后一个段落的样式（活动描述）
    >p:last-child {
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2; // 规定最多显示2行，超出显示省略号
      -webkit-box-orient: vertical;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      font-weight: 400;
      font-size: 14px;
      color: rgba(23, 26, 29, 0.8);
    }
  }
}

// 水平分隔线样式
.el-divider--horizontal {
  width: 93%;
  margin: 0 auto !important;
  border-color: #eaeced;
}
</style>
