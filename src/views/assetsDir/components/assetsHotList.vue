<template>
  <!-- 热门资产列表组件 -->
  <div class="panel-highlight hot-list">
    <!-- 组件标题 -->
    <h5><svg-icon icon-class="hot" />热门资产</h5>
    <div v-for="(item,index) in dataSource" :key="index">
      <p class="hot-list__title">
        <span :class="'title_'+index">{{ index+1 }}</span>
        <span class="title_name" @click="goTo(item.id, item.groupId)">
          <span v-if="item.groupId === GroupIdEnums.BUSINESS_TERMS" class="long-text-img" v-html="replaceTermImgSrc(item.title)" />
          <nariTooltip v-else :value="item.title" :len="7" />
        </span>
        <span :class="['assets-classes-plain-tag', useGenerateTagProps(item.groupId).className]">{{ useGenerateTagProps(item.groupId).label }}</span>
        <span><el-icon><View /></el-icon>{{ item.viewNum }}</span>
      </p>
      <p class="hot-list__desc">数据Owner：{{ item.dataOwnerText }}</p>
    </div>
  </div>
</template>

<script setup>
// 导入事件总线
import bus from "@/utils/eventBus"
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
  /** 热门资产数据源 */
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
const goTo = (id, groupId) => {
  // 触发详情页访问事件
  bus.emit('monitorGoToDetail')
  // 生成详情页URL
  const url = useGenerateDetailUrl(id, groupId)
  // 在浏览器中打开详情页
  openWindowInBrowser(url)
}
</script>

<style lang="scss">
// 热门资产列表组件样式
.hot-list {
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
    padding: 16px 0;
    border-bottom: 1px solid #eee;
  }
  
  // 标题行样式
  &__title {
    margin: 5px 0px !important;
    font-size: 14px;
    color: #666;
    display: flex;
    
    // 资产名称样式
    .title_name {
      display: inline-block;
      max-width: 10rem;
      overflow:hidden;
      white-space:nowrap;
      //text-overflow:ellipsis;
      cursor: pointer;
    }
    
    // 排名样式（前三名特殊颜色）
    .title_0 { color: #e60012; } // 第一名红色
    .title_1 { color: #ff7b00; } // 第二名橙色
    .title_2 { color: #faad14; } // 第三名黄色
    
    // 资产名称左侧边距
    >span:nth-child(2) {
      padding-left: 7px;
    }
    
    // 浏览量样式
    >span:last-child {
      margin-left: auto;
      text-align: left;
      font-size: 12px;
      color: #999;
      .el-icon {
        vertical-align: middle;
        margin: 0 3px 2px 3px;
      }
    }
  }
  
  // 描述行样式
  &__desc {
    padding-left: 16px;
    font-size: 12px;
    color: #666;
  }
}
</style>
