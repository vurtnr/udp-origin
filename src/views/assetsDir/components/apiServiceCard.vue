<template>
  <!-- API服务卡片组件 -->
  <el-card shadow="always">
    <!-- 卡片标题区域 -->
    <h5>
      <!-- 服务名称（超过10个字符时显示tooltip） -->
      <el-tooltip v-if="dataSource.serviceName.length > 10">
        <template #content>
          <span v-html="dataSource.serviceName" />
        </template>
        <span class="long-text" v-html="dataSource.serviceName" @click="goToDetail(dataSource)" />
      </el-tooltip>
      <span v-else class="long-text" v-html="dataSource.serviceName" @click="goToDetail(dataSource)" />
      <!-- 服务类型标签 -->
      <span class="label">{{ dataSource.serviceTypeText }}</span>
      <!-- 服务保密级别标签 -->
      <span
        :class="['service-status-tag', useSecretLevelTagProps(dataSource.secretLevel).className]"
        >{{ useSecretLevelTagProps(dataSource.secretLevel).label }}</span
      >
    </h5>
    <!-- 服务描述 -->
    <p class="desc">{{ dataSource.description }}</p>
    <!-- 发布时间 -->
    <p class="time">
      <el-icon><Position /></el-icon>{{ dataSource.publishTime }}
    </p>
  </el-card>
</template>
<script setup>
// 导入保密级别标签属性钩子
import { useSecretLevelTagProps } from '@/hooks/useAssetsClasses';
// 导入浏览器打开工具函数
import { openWindowInBrowser } from '@/utils';

/** 组件属性定义 */
defineProps({
  /** 服务数据源 */
  dataSource: {
    default: () => { },
  }
});

/** 
 * 跳转到服务详情页
 * @param {Object} data - 服务数据对象
 */
const goToDetail = (data) => {
  const { identifierCode, serviceId } = data;
  // 根据服务类型生成不同的详情页路径
  const path = identifierCode === 'API_PLATAPI' || identifierCode === 'API_SQLAPI' 
    ? `/service/market/m-detail-api?type=${identifierCode}&id=${serviceId}` 
    : `/service/market/m-detail-dataset?type=${identifierCode}&id=${serviceId}`;
  // 在浏览器中打开详情页
  openWindowInBrowser(path);
}
</script>
<style lang="scss" scoped>
// 长文本样式
.long-text {
  cursor: pointer;
}

// 服务卡片样式
.el-card.is-always-shadow {
  // 卡片宽度（3列布局）
  width: calc((100% - 40px)/3);
  min-width: 280px;
  margin: 0 20px 20px 0;
  border: 1px solid #fff;
  // 卡片背景渐变
  background: linear-gradient(180deg, rgba(240, 244, 249, 1) 0%, rgba(240, 244, 249, 1) 0%, rgba(255, 255, 255, 1) 52%, rgba(255, 255, 255, 1) 100%, rgba(255, 255, 255, 1) 100%);
  // 卡片阴影
  box-shadow: 0px 6px 12px rgba(193, 209, 242, 0.2);
  
  // 卡片悬停效果
  &:hover {
    background: linear-gradient(180deg, rgba(229, 237, 255, 1) 0%, rgba(229, 237, 255, 1) 0%, rgba(255, 255, 255, 1) 52%, rgba(255, 255, 255, 1) 100%, rgba(255, 255, 255, 1) 100%);
  }
  
  // 每行第3个卡片去除右侧边距
  &:nth-child(3n) {
    margin-right: 0;
  }
  
  // 卡片内容区域样式
  :deep(.el-card__body) {
    padding: 20px !important;
    
    // 内容区域悬停效果
    &:hover {
      background-image: url(../../../assets/images/u7271.png);
      background-position: 100% 100%;
      background-repeat: no-repeat;
      background-size: 80px 60px;
      box-shadow: 0px 12px 32px rgba(193, 209, 242, 0.4);
      
      // 标题颜色变化
      h5 {
        color: #1e62ff;
      }
    }
    
    // 标题样式
    h5 {
      display: flex;
      gap: 10px;
      margin: 0;
      align-items: center;
      font-size: 16px;
      color: #333;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      
      // 标签样式
      .label {
        padding: 0 7px;
        line-height: 20px;
        font-size: 12px;
        border: 1px solid #aab5c7;
        color: #5f7292;
      }
    }
    
    // 描述文本样式
    .desc {
      width: 24rem;
      margin: 12px 0 16px 0;
      overflow : hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 14px;
      color: #666;
      font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC';
    }
    
    // 时间文本样式
    .time {
      display: flex;
      align-items: center;
      margin: 0;
      font-size: 14px;
      color: #999;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      
      // 时间图标样式
      .el-icon {
        margin-right: 10px;
        font-size: 16px;
      }
    }
  }
}
</style>
