<template>
  <!-- 标题卡片组件的模板结构 -->
  <div class="title-card" :style="{backgroundImage: `url(${imgPath})`}">
    <!-- 标题区域 -->
    <h5>
      <!-- 标题内容 -->
      {{ useTitle }}
      <!-- 返回按钮（仅当isAuth为true时显示） -->
      <span style="cursor: pointer" v-if="isAuth" @click="goBack">&lt;返回</span>
    </h5>
    <!-- 描述文本（仅当titleDesc不为空时显示） -->
    <p v-if="!!titleDesc">{{ titleDesc }}</p>
    <!-- 隐藏的图片分割线 -->
    <el-image style="width: 85px; height: 8px;display: none;" :src="defImageLine" />
  </div>
</template>

<script setup lang="ts">
// 导入Vue的getCurrentInstance方法和图片资源
import { getCurrentInstance } from 'vue'
import defImageLine from '@/assets/images/image01.png' // 分割线图片
import defImageBg from '@/assets/images/bg01-new.png' // 默认背景图片

// 获取当前组件实例
const { proxy }: any = getCurrentInstance()

// 定义组件的属性
const props = defineProps({
  // 标题内容
  useTitle: {
    type: String,
    default: "",
  },
  // 描述文本
  titleDesc: {
    type: String,
    default: "",
  },
  // 背景图片地址
  imgPath: {
    type: String,
    default: defImageBg,
  },
  // 用户数量
  num: {
    type: Number,
    default: 0,
  },
  // 是否为二级页面（控制是否显示返回按钮）
  isAuth: {
    type: Boolean,
    default: false,
  },
});

// 返回上一页的方法
const goBack = () => {
  proxy?.$router.go(-1);
}
</script>

<style lang="scss" scoped>
// 导入全局样式变量
@import '@/assets/styles/variables.module.scss';

// 标题卡片容器样式
.title-card {
  display: grid;
  width: 100%;
  height: 80px;
  //padding: 30px 0;
  //background-size: 110% 220px;
  //background-repeat: no-repeat;

  // 标题样式
  h5 {
    display: inline-flex;
    align-items: center;
    margin: 0;
    line-height: 32px;
    font-size: 20px;
    color: #000;
    font-weight: normal;

    // 返回按钮样式
    span {
      margin-left: 15px;
      font-size: 14px;
      color: #333;
      
      // 返回按钮悬停样式
      &:hover {
        color: var(--el-color-primary);
      }
    }
  }

  // 描述文本样式
  p{
    margin: 0 0 12px;
    font-size: 18px;
    font-weight: normal;
  }
}
</style>
