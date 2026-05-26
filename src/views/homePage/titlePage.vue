<template>
  <!-- 首页标题页组件 -->
  <div class="title-page-comp">
    <!-- 轮播图（banner） -->
    <swiper
      :modules="modules"
      :loop="true"
      :slides-per-view="1"
      :space-between="50"
      :autoplay="{ delay: 4000, disableOnInteraction: false }"
      :pagination="{ clickable: true }"
      :scrollbar="{ draggable: false }"
      class="mySwiper"
      @transitionStart="transitionStart"
      :effect="'fade'"
    >
      <template v-for="(item, index) in bannerList" :key="item.id">
        <swiper-slide :class="item.class">
          <!-- 标题容器 -->
          <div class="title-box">
            <!-- 标题过渡动画 -->
            <Transition name="title">
              <div class="title-word" v-show="bannerTitle[index]">
                <p class="main-title">{{ item.title }}</p>
                <p class="subtitle">{{ item.subTitle }}</p>
              </div>
            </Transition>
          </div>
        </swiper-slide>
      </template>
    </swiper>

    <!-- 搜索框组件 -->
    <assets-search mode="index" style="position: absolute; top: 200px;  z-index:2" />

    <!-- 资产汇总卡片 -->
    <div class="box-card-row">
      <!-- 左侧卡片：数据资产总数 -->
      <div class="box-card-row__left">
        <div class="box-card-left">
          <div class="card-content" @click="goToAssetsDir(GroupIdEnums.ALL)">
            <div class="card-left" />
            <div class="card-right">
              <p>数据资产总数（个）</p>
              <span>{{ summaryData.totalNum?.toLocaleString() }}</span>
            </div>
          </div>
        </div>
      </div>
      <!-- 右侧卡片：各类资产数量 -->
      <div class="box-card-row__right">
        <div class="box-card-right">
          <!-- 业务对象数 -->
          <div class="card-content" @click="goToAssetsDir(GroupIdEnums.BUSINESS_OBJECT)">
            <div class="content1">
              <span class="card-left1" />
              <div class="card-right">
                <p>业务对象数</p>
                <span>{{ summaryData.businessObjectNum?.toLocaleString() }}</span>
              </div>
            </div>
          </div>
          <!-- 逻辑实体数 -->
          <div class="card-content" @click="goToAssetsDir(GroupIdEnums.LOGICAL_ENTITY)">
            <div class="content2">
              <span class="card-left2" />
              <div class="card-right">
                <p>逻辑实体数</p>
                <span>{{ summaryData.lgcEntityNum?.toLocaleString() }}</span>
              </div>
            </div>
          </div>
          <!-- 数据标准数 -->
          <div class="card-content" @click="goToAssetsDir(GroupIdEnums.DATA_STANDARD)">
            <div class="content3">
              <span class="card-left3" />
              <div class="card-right">
                <p>数据标准数</p>
                <span>{{ summaryData.dataStandardNum?.toLocaleString() }}</span>
              </div>
            </div>
          </div>
          <!-- 业务指标数 -->
          <div class="card-content" @click="goToAssetsDir(GroupIdEnums.BUSINESS_METRICS)">
            <div class="content4">
              <span class="card-left4" />
              <div class="card-right">
                <p>业务指标数</p>
                <span>{{ summaryData.businessIndicatorNum?.toLocaleString() }}</span>
              </div>
            </div>
          </div>
          <!-- 业务术语数 -->
          <div class="card-content" @click="goToAssetsDir(GroupIdEnums.BUSINESS_TERMS)">
            <div class="content5">
              <span class="card-left5" />
              <div class="card-right">
                <p>业务术语数</p>
                <span>{{ summaryData.businessTermNum?.toLocaleString() }}</span>
              </div>
            </div>
          </div>
          <!-- 数据服务数 -->
          <div class="card-content" @click="goToAssetsDir(GroupIdEnums.DATA_SERVICE)">
            <div class="content6">
              <span class="card-left6" />
              <div class="card-right">
                <p>数据服务数</p>
                <span>{{ summaryData.dataServiceNum?.toLocaleString() }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
/**
 * 文件名称: titlePage.vue
 * 文件描述: 首页标题页组件，包含轮播图、搜索框和资产汇总卡片
 */

// 导入 Swiper 组件
import { Swiper, SwiperSlide } from 'swiper/vue'

// 导入 Swiper 样式
import 'swiper/css/pagination' // 轮播图底面的小圆点
import 'swiper/css/navigation' // 轮播图两边的左右箭头
import 'swiper/css/effect-fade'; // 轮播图淡入淡出效果

// 导入 Swiper 模块
import { Autoplay, Pagination, Navigation, Scrollbar, EffectFade } from 'swiper'

// 导入 API
import { summaryCard } from './api';

// 导入枚举类型
import { GroupIdEnums } from '@/enums/AssetsClassesEnum'

// 导入路由
const router = useRouter();

// Swiper 模块配置
const modules = [Autoplay, Pagination, Navigation, Scrollbar, EffectFade]

// 轮播图数据
const bannerList = [
  {
    id: '1',
    title: '一个平台 | 自助取数',
    subTitle: 'Data All in One Platform',
    class: 'banner1',
  },
  // {
  //   id: '2',
  //   title: '得未尝有 | 数创未来',
  //   subTitle: 'Data for All',
  //   class: 'banner2',
  // },
  {
    id: "2",
    title: '连接 | 在线 | 共享 | 智能',
    subTitle: 'Link | Online | Share | Intelligence',
    class: 'banner3',
  }
]

// 资产汇总数据
const summaryData = ref({});

// 轮播图标题显示控制
const bannerTitle = ref([true, false, false]);

/**
 * 轮播图切换时的回调函数
 * @param {Object} swiper - Swiper 实例
 */
const transitionStart = (swiper) => {
  const index = swiper.realIndex;
  for (let i = 0; i < bannerTitle.value.length; i++) {
    if (i === index) {
      bannerTitle.value[i] = true;
    } else {
      bannerTitle.value[i] = false;
    }
  }
};

/**
 * 跳转到资产目录页面
 * @param {number} classesId - 资产分类 ID
 */
const goToAssetsDir = classesId => {
  if (classesId == 99) {
    //跳转到服务市场
    router.push({
      path: '/service/market',
    })
  } else {
    router.push({
      path: '/assets-dir',
      query: { classesId }
    })
  }
}

// 组件挂载时获取资产汇总数据
onMounted(async () => {
  await summaryCard().then(res => {
    if (res.code == 200) {
      summaryData.value = res.data;
    }
  })
})
</script>
<style lang="scss">
.title-page-comp {
  height: 580px;
  width: 100%;
  background-size: cover;
  position: absolute;
  top: 0;
  background-color: #fff;

  .mySwiper {
    height: 468px;
    width: 100%;
  }

  // banner 标题
  .title-box {
    width: 520px;
    overflow-x: hidden;
    margin-left: 100px;
    margin-top: 80px;

    .title-word {
      color: #000;
      white-space: nowrap;
      list-style: none;

      .main-title {
        font-size: 48px;
        font-weight: 400;
        font-family: 'PingFangSC-Regular', 'PingFang SC';
        margin: 0;
      }

      .subtitle {
        margin: 20px 0 0 0;
        font-size: 28px;
        font-weight: 200;
        font-family: 'PingFangSC-Thin', 'PingFang SC Thin', 'PingFang SC';
      }
    }
  }

  .title-enter-active,
  .title-leave-active {
    opacity: 1;
    transition: all 1s;
  }

  .title-enter-from {
    opacity: 1;
    transform: translateX(-500px);
  }

  .title-enter-to,
  .title-leave-from {
    opacity: 1;
  }

  .title-leave-to {
    opacity: 1;
    transform: translateX(500px);
  }

  .banner1 {
    background: url("../../assets/images/index/banner-01.png") no-repeat center;
    background-size: cover;
  }

  .banner2 {
    background: url("../../assets/images/index/banner-02.png") no-repeat center;
    background-size: cover;
  }

  .banner3 {
    background: url("../../assets/images/index/banner-03.png") no-repeat center;
    background-size: cover;
  }

  .ani-slide p {
    transform: translateX(-200px);
    opacity: 1;
  }

  .swiper-pagination {
    // position: absolute;
    // left: -770px;
    // top: 350px
    position: relative;
    top: -125px;
    margin: 0 110px;
    text-align: left;
  }

  .swiper-pagination-bullet {
    width: 40px;
    height: 4px;
    border-radius: 0;
    background: #f2f2f2;
    opacity: 1;
  }

  .swiper-pagination-bullet-active {
    background: #1263fb;
  }


  .el-carousel__indicators--horizontal {
    bottom: 100px;
    left: 10%;
  }


  // 搜索框样式
  .assets-search {
    margin-top: 40px;
    margin-left: 100px;
    text-align: left;

    .assets-search__input {
      .el-input {
        width: 520px;
        height: 48px;
      }

      .el-button {
        width: 100px;
        height: 48px;
        font-size: 14px;
      }
    }
  }

  .box-card-row {
    position: relative;
    top: -50px;
    z-index: 2;
    display: flex;
    margin: 0 100px;
    height: 30px;

    &__left {
      height: 40px;
      width: 260px;
      margin-right: 20px;
      margin-left: 16px;
    }

    &__right {
      height: 40px;
      flex: 1;
      margin-right: 28px;
    }
  }

  // 资产汇总卡片样式
  .box-card-left {
    height: 133px;
    border: 0;
    position: relative;
    margin: 0 25px 40px 9px;
    background-image: url(../../assets/images/index/card01-middle.png);
    background-repeat: repeat-x;

    &::before,
    &::after {
      content: '';
      position: absolute;
      top: 0;
      z-index: 0;
      display: block;
      width: 37px;
      height: 133px;
      background-repeat: no-repeat;
    }

    &::before {
      left: -37px;
      background-image: url(../../assets/images/index/card01-left.png);
    }

    &::after {
      right: -37px;
      background-image: url(../../assets/images/index/card01-right.png);
    }

    .card-left {
      transform: translateX(-11px);
      height: 78px;
      width: 78px;
      background-image: url("../../assets/images/index/data-asstes.png");
      background-size: cover;
    }

    .card-content {
      height: 105px;
      display: flex;
      align-items: center;
      cursor: pointer;
      .card-right {
        color: #1E1E1E;

        p {
          margin: 0;
          font-size: 14px;
          font-weight: 200;
          font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC';
          white-space: nowrap;
          transform: translateY(-10px);
        }

        span {
          font-size: 24px;
          font-weight: 650;
          font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
        }
      }

      &:hover .card-left {
        transform: scale(1.07) translateX(-11px);
        transition: .65s;
      }
    }
  }

  .box-card-right {
    position: relative;
    height: 133px;
    margin: 0 0 40px 37px;
    display: flex;
    flex-direction: row;
    justify-content: space-around;
    background-image: url(../../assets/images/index/card01-middle.png);
    background-repeat: repeat-x;

    &::before,
    &::after {
      content: '';
      position: absolute;
      top: 0;
      z-index: 1;
      display: block;
      width: 37px;
      height: 133px;
      background-repeat: no-repeat;
    }

    &::before {
      left: -37px;
      background-image: url(../../assets/images/index/card01-left.png);
    }

    &::after {
      right: -37px;
      background-image: url(../../assets/images/index/card01-right.png);
    }

    .card-content {
      position: relative;
      cursor: pointer;
      &::after {
        position: absolute;
        right: 0;
        top: 50%;
        margin-top: -30px;
        content: '';
        display: block;
        width: 1px;
        height: 60px;
        background-color: #d5dfe9;
      }

      &:last-child::after {
        display: none;
      }
    }

    .card-left1,
    .card-left2,
    .card-left3,
    .card-left4,
    .card-left5,
    .card-left6 {
      width: 38px;
      height: 38px;
      background-size: cover;
    }

    .card-left1 {
      background-image: url("../../assets/icons/svg/obj.svg");
    }

    .content1:hover .card-left1 {
      background-image: url("../../assets/icons/svg/objhover.svg");
    }

    .card-left2 {
      background-image: url("../../assets/icons/svg/logic.svg");
    }

    .content2:hover .card-left2 {
      background-image: url("../../assets/icons/svg/logichover.svg");
    }

    .card-left3 {
      background-image: url("../../assets/icons/svg/standard.svg");
    }

    .content3:hover .card-left3 {
      background-image: url("../../assets/icons/svg/standardhover.svg");
    }

    .card-left4 {
      background-image: url("../../assets/icons/svg/term.svg");
    }

    .content4:hover .card-left4 {
      background-image: url("../../assets/icons/svg/termhover.svg");
    }

    .card-left5 {
      background-image: url("../../assets/icons/svg/quota.svg");
    }

    .content5:hover .card-left5 {
      background-image: url("../../assets/icons/svg/quotahover.svg");
    }

    .card-left6 {
      background-image: url("../../assets/icons/svg/service.svg");
    }

    .content6:hover .card-left6 {
      background-image: url("../../assets/icons/svg/servicehover.svg");
    }

    .card-content {
      height: 105px;
      flex: 1;

      >div {
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        padding: 0 3% 0 0;
        display: flex;
        align-items: center;
        justify-content: space-evenly;

        >span {
          margin-right: 16px;
        }
      }

      .card-right {
        color: #1E1E1E;

        p {
          margin: 0;
          font-size: 14px;
          font-weight: 200;
          font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC';
          white-space: nowrap;
          transform: translateY(-10px);
        }

        span {
          font-size: 24px;
          font-weight: 650;
          font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
        }
      }
    }
  }
}
</style>
