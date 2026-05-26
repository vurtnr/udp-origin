<template>
  <!-- 最近浏览资产列表组件 -->
  <div class="panel-highlight review-list">
    <!-- 组件标题 -->
    <h5><svg-icon icon-class="review" />最近浏览</h5>
    <template v-if="dataSource.length">
      <div v-for="item in dataSource" :key="item.assetsId">
        <p class="review-list__title" @click="goToDetail(item.assetsId, item.classesId)">
          <span class="review-list__name">
            <span v-if="item.classesId === GroupIdEnums.BUSINESS_TERMS" class="long-text-img" v-html="replaceTermImgSrc(item.assetsName)" />
            <nariTooltip v-else :value="item.assetsName" :len="8" />
          </span>
          <span :class="['assets-classes-plain-tag', useGenerateTagProps(item.classesId).className]">{{ useGenerateTagProps(item.classesId).label }}</span>
          <el-button type="primary" link>详情&nbsp;&gt;</el-button>
        </p>
      </div>
    </template>
    <!-- 空数据提示 -->
    <el-empty v-else />
  </div>
</template>
<script setup>
// 导入空状态图标
import logoEmpty from '@/assets/logo/logo-empty-new.svg'
// 导入工具函数
import { openWindowInBrowser, replaceTermImgSrc } from '@/utils'
// 导入资产类型枚举
import { GroupIdEnums } from '@/enums/AssetsClassesEnum'
// 导入资产相关钩子函数
import { useGenerateTagProps, useGenerateDetailUrl } from '@/hooks/useAssetsClasses'
// 导入自定义tooltip组件
import nariTooltip from './nariTooltip.vue';

// 定义组件属性
const props = defineProps({
  /** 最近浏览数据源 */
  dataSource: {
    type: Array,
    default: () => []
  }
})

/** 
 * 跳转到资产详情页
 * @param {string} id - 资产ID
 * @param {number} groupId - 资产分组ID
 */
const goToDetail = (id, groupId) => {
  // 生成详情页URL
  const url = useGenerateDetailUrl(id, groupId)
  // 在浏览器中打开详情页
  openWindowInBrowser(url)
}
</script>

<style lang="scss">
// 最近浏览组件样式
.review-list {
  min-height: 460px;
  margin-bottom: 16px;
  
  // 长文本带图片样式
  .long-text-img {
    display: inline-flex !important;
    align-items:start;
    flex-wrap: wrap;
    flex-flow:row wrap;
    img {
      transform: translateY(-20%);
    }
  }
  
  // 重置默认边距
  p, h5 {
    margin: 0;
  }
  
  // 标题样式
  h5 {
    display: flex;
    align-items: center;
    font-weight: 500;
    font-size: 16px;
    color: #333;
    svg {
      margin-right: 4px;
      font-size: 24px;
    }
  }
  
  // 列表项样式
  >div {
    padding: 12px 0;
    border-bottom: 1px solid #eee;
  }
  
  // 标题行样式
  &__title {
    display: flex;
    margin: 5px 0px !important;
    font-size: 14px;
    color: #666;
    cursor: pointer;
    
    // 悬停效果
    &:hover {
      color: #1e62ff;
    }
    
    // 详情按钮样式
    .el-button {
      margin-left: auto;
    }
  }
  
  // 资产名称样式
  &__name {
    max-width: 9rem;
    overflow:hidden;
    white-space:nowrap;
    //text-overflow:ellipsis;
  }
}
</style>
