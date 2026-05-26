<template>
  <!-- 详情标题组件 -->
  <div class="detail-title-container">
    <!-- 主标题 -->
    <p>
      <span class="detail-title">{{ desc.title }}</span>
    </p>
    <!-- 副标题和日期 -->
    <p>
      <span class="detail-sub-title">{{desc.subTitle}}</span>
      <span class="detail-date">2023年6月17日</span>
    </p>
  </div>
</template>

<script name="DetailTitle">
// 导入Vue API
import { defineProps } from 'vue';

// 定义组件属性
const props = defineProps({
  desc: {
    type: String, // 应该是Object类型，但当前定义为String
    default: () => {
      return {}
    } // 默认值为空对象
  },
});
</script>


<style lang="scss" scoped>
// 详情标题组件样式
.detail-title-container {
  // 主标题样式
  .detail-title {
    font-family: 'Arial Negreta', 'Arial Normal', 'Arial';
    font-weight: 700;
    font-size: 18px;
  }
  // 副标题样式
  .detail-sub-title {
    font-family: 'Arial Normal', 'Arial';
    font-weight: 400;
    margin-right: 15%;
  }
  // 日期样式
  .detail-date {
    width: 226px;
    word-wrap: break-word;
    font-family: "PingFangSC-Regular", "PingFang SC";
    font-weight: 400;
    font-style: normal;
    font-size: 12px;
    text-align: left;
  }
}
</style>
