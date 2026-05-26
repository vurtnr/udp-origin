<!-- 
 * 文件名称：titlePage.vue
 * 文件描述：首页标题轮播组件
 * 创建时间：
 * 最后修改：
 -->
<template>
  <!-- 标题页组件容器 -->
  <div class="title-page-comp">
    <!-- 轮播图区域 -->
    <swiper
      v-if="attachFiles && attachFiles?.length > 0"
      :modules="modules"
      :loop="true"
      :slides-per-view="1"
      :space-between="50"
      :autoplay="{ delay: timeInterval * 1000, disableOnInteraction: false }"
      :pagination="{ clickable: true }"
      :scrollbar="{ draggable: false }"
      class="mySwiper"
      @transitionStart="transitionStart"
      :effect="'fade'"
    >
      <!-- 轮播图项 -->
      <template v-for="(item) in attachFiles" :key="item.id">
        <swiper-slide
          class="banner"
          :class="item.redirectPath && 'hover'"
          @click.prevent="gotoUrl(item?.redirectPath)"
          :alt="item.remark"
          :style="{background: `url('${item.fileUrl}') no-repeat center`}"
        >
          <!-- 标题盒（已注释） -->
          <!-- <div class="title-box"  > -->
          <!-- <Transition name="title"> -->
          <!-- <div class="title-word" >
                <p class="main-title">{{ item.title }}</p>
                <p class="subtitle">{{ item.remark }}</p>
              </div> -->
          <!-- </Transition> -->
          <!-- </div> -->
        </swiper-slide>
      </template>
    </swiper>

    <!-- 空内容组件（已注释） -->
    <!--   <empty-content :desc="_desc" v-else />-->
  </div>
</template>
<script setup>
// 导入Swiper组件
import { Swiper, SwiperSlide } from 'swiper/vue';
// 导入空内容组件（已注释）
//import EmptyContent from './components/emptyContent.vue';
// 导入Swiper样式
import 'swiper/css/pagination'; // 轮播图底面的小圆点
import 'swiper/css/navigation'; // 轮播图两边的左右箭头
import 'swiper/css/effect-fade';
// 导入Swiper模块
import { Autoplay, Pagination, Navigation, Scrollbar, EffectFade } from 'swiper';
// 导入组ID枚举（已注释）
//import { GroupIdEnums } from '@/enums/AssetsClassesEnum';
// 导入Vue API
import { defineProps, computed } from 'vue';
// 导入路由（已注释）
//const router = useRouter();

// Swiper模块配置
const modules = [Autoplay, Pagination, Navigation, Scrollbar, EffectFade];

// 定义组件属性
const props = defineProps({
  // 轮播间隔时间
  timeInterval: {
    default: 0
  },
  // 附件文件列表
  attachFiles: [],
  // 加载状态
  loading: {
    default: true
  }
});

// 计算空状态描述
const _desc = computed(() => {
  return  props.loading ? "数据加载中" :"轮播图暂无数据"
})

/**
 * 跳转到指定URL
 * @param {string} url - 跳转地址
 */
const gotoUrl = (url) => {
  if(url) {
    window.open(url, '_blank');
  }
};
</script>
<style lang="scss" scoped>
// 标题页组件样式
.title-page-comp {
  height: auto;
  width: 100%;
  background-size: cover;
  //position: absolute;
  //top: 0;
  background-color: #fff;

  // Swiper容器样式
  .mySwiper {
    height: 386px;
    width: 100%;
    // Swiper内容包装器样式
    :deep(.swiper-wrapper) {
      border: 1px solid transparent;
      border-bottom-color: #fff;
    }
  }

  // 轮播图项样式
  .banner {
    background-size: cover;
    // 悬停样式
    &.hover {
      cursor: pointer;
    }
  }

  // 跳转按钮样式
  .btn-jump {
    position: absolute;
    left: 10%;
    top: 75%;
    cursor: pointer;
  }

  // 轮播图标题样式
  .title-box {
    width: 520px;
    overflow-x: hidden;
    margin-left: 10%;
    margin-top: 80px;

    // 标题文字样式
    .title-word {
      color: #000;
      white-space: nowrap;
      list-style: none;

      // 主标题样式
      .main-title {
        font-size: 48px;
        font-weight: 400;
        font-family: 'PingFangSC-Regular', 'PingFang SC';
        margin: 0;
      }

      // 副标题样式
      .subtitle {
        margin: 20px 0 0 0;
        font-size: 28px;
        font-weight: 200;
        font-family: 'PingFangSC-Thin', 'PingFang SC Thin', 'PingFang SC';
      }
    }
  }

  // 标题进入动画
  .title-enter-active,
  .title-leave-active {
    opacity: 1;
    transition: all 1s;
  }

  // 标题进入开始状态
  .title-enter-from {
    opacity: 1;
    transform: translateX(-500px);
  }

  // 标题进入结束状态和离开开始状态
  .title-enter-to,
  .title-leave-from {
    opacity: 1;
  }

  // 标题离开结束状态
  .title-leave-to {
    opacity: 1;
    transform: translateX(500px);
  }

  // 动画幻灯片样式
  .ani-slide p {
    transform: translateX(-200px);
    opacity: 1;
  }

  // 分页器样式
  .swiper-pagination {
    // position: absolute;
    // left: -770px;
    // top: 350px
    position: relative;
    top: -40px;
   // margin: 0 110px;
    text-align: center;
  }

  // 分页器圆点样式
  .swiper-pagination-bullet {
    width: 40px;
    height: 4px;
    border-radius: 0;
    background: #f2f2f2;
    opacity: 1;
  }

  // 分页器激活圆点样式
  .swiper-pagination-bullet-active {
    background: #1263fb;
  }

  // 横向指示器样式
  .el-carousel__indicators--horizontal {
    bottom: 100px;
    left: 10%;
  }
}
</style>
