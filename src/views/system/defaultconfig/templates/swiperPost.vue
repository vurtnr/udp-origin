<template>
  <!-- ========== 轮播海报组件容器 (Swiper Post Component Container) ========== -->
  <!-- 轮播海报组件的主容器，使用Element Plus轮播图实现 -->
  <!-- 支持多张图片的循环展示和指示器控制 -->
  <div class="swiper-post">
    
    <!-- ========== 调试信息（已注释）(Debug Information - Currently Commented) ========== -->
    <!-- 用于调试数据源信息的调试代码，当前已注释掉 -->
    <!-- <div>{{JSON.stringify(sourceData)}}</div> -->
    
    <!-- ========== 轮播间隔设置（已注释）(Carousel Interval Setting - Currently Commented) ========== -->
    <!-- 轮播图自动切换的时间间隔设置，当前已注释掉 -->
    <!-- :interval="sourceData.interval * 1000" -->
    
    <!-- ========== 轮播图容器 (Carousel Container) ========== -->
    <!-- Element Plus轮播器外部显示图组件，支持指示 -->
    <el-carousel indicator-position="outside" >
      
      <!-- ========== 轮播图项目循环 (Carousel Item Loop) ========== -->
      <!-- 遍历数据源中的附件文件，为每个文件创建轮播图项目 -->
      <el-carousel-item v-for="item in sourceData.attachFiles" :key="item.ossId">
        
        <!-- ========== 内部图片内容容器 (Inner Image Content Container) ========== -->
        <!-- 轮播图项目的内部容器，用于承载图片内容 -->
        <div class="inner-img-content">
          
          <!-- ========== 轮播图片 (Carousel Image) ========== -->
          <!-- 轮播图显示的图片，支持imageUrl和fileUrl两种格式 -->
          <!-- 当图片URL不为空时显示图片，设置全屏显示样式 -->
          <img 
            :src="item.imageUrl || item.fileUrl" 
            :alt="item.fileName" 
            class="img-pos" 
            v-if="item.imageUrl !=='' || item.fileUrl !==''"
          >
          
        </div>
           
      </el-carousel-item>
      
    </el-carousel>
  </div>
</template>

<script setup lang="ts" name="template1">
/**
 * 轮播海报组件脚本部分
 * @description 使用Element Plus轮播图实现的多图片展示组件
 * @description 支持循环播放、指示器控制和响应式图片显示
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 轮播展示：支持多张图片的循环轮播展示
 * 2. 指示器控制：支持外部指示器显示和点击控制
 * 3. 图片适配：支持不同尺寸图片的全屏显示
 * 4. 响应式布局：支持100%容器宽度和高度自适应
 * 5. 兼容性处理：支持imageUrl和fileUrl两种图片地址格式
 * 
 * 数据流向：
 * - 数据输入：通过props接收sourceData数据源
 * - 数据处理：解析attachFiles数组生成轮播内容
 * - 图片渲染：根据item.imageUrl或item.fileUrl渲染图片
 * - 容器适配：图片自动适配容器大小
 */

// ====================================================================
// 框架导入 (Framework Import)
// ====================================================================

/**
 * Vue 3组合式API导入
 * @description 导入defineProps用于Props定义
 */
import { defineProps } from 'vue';

// ====================================================================
// Props定义 (Props Definition)
// ====================================================================

/**
 * 组件属性定义
 * @description 接收父组件传递的数据源
 * @description 包含轮播图所需的数据和配置信息
 */
defineProps({
  sourceData: {
    type: Array,
    default: []
  }
});
</script>

<style lang="scss" scoped>
.swiper-post{
  width: 100%; /* 宽度100%，占据父容器的全部宽度 */
  height: 100%; /* 高度100%，占据父容器的全部高度 */
}

/**
 * 轮播图片样式
 * @description 定义轮播图中图片的尺寸和显示方式
 * @description 图片自动适配容器大小，保持纵横比
 */
.img-pos{
  width: 100%; /* 图片宽度100%，占满容器宽度 */
  height: 100%; /* 图片高度100%，占满容器高度 */
}

/**
 * 轮播图项目内部内容样式
 * @description 定义轮播图项目的内部容器样式
 * @description 包括弹性布局、文字样式、行高等属性
 */
.el-carousel__item .inner-img-content {
  display: flex; /* 弹性布局 */
  color: #475669; /* 文字颜色为深灰色 */
  opacity: 0.75; /* 透明度75% */
  line-height: 300px; /* 行高300像素 */
  margin: 0; /* 外边距为0 */
}

/**
 * 轮播图项目奇数项样式
 * @description 定义轮播图奇数编号项目的背景色
 * @description 用于创建视觉上的交替效果
 */
.el-carousel__item:nth-child(2n + 1) {
  background-color: #d3dce6; /* 浅灰色背景 */
}

/**
 * 轮播图项目偶数项样式
 * @description 定义轮播图偶数编号项目的背景色
 * @description 用于创建视觉上的交替效果
 */
.el-carousel__item:nth-child(2n) {
  background-color: #99a9bf; /* 中等灰色背景 */
}
</style>