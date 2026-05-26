<template>
  <div>
    <!-- 标题卡片组件 -->
    <TitleCard :use-title="route.meta.title" title-desc></TitleCard>
    <div class="user-table merge-panel data-market-wrap">
      <!-- 搜索动画过渡效果 -->
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div>
          <!-- 数据应用组件 -->
          <data-application> </data-application>
        </div>
      </transition>
    </div>
  </div>
</template>
<script setup lang="ts">
// 导入数据应用组件
import DataApplication from './components/dataApplication.vue'
// 导入认证工具
import { getToken } from '@/utils/auth';
// 导入Vue核心API
import {ComponentInternalInstance, ref, onMounted} from 'vue';
// 导入路由API
import { useRoute } from 'vue-router';
// 导入数据市场API
import {getCardList,getSslfAddress} from "@/api/dataMarket/dataMarket";

// 获取组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
// 路由信息
const route = useRoute()

// 响应式数据定义
const activeIndex = ref('5'); // 当前激活的卡片索引
const url = ref(``) // SSLF地址
const cardList = ref<any>([]) // 卡片列表数据，存储各个功能模块的卡片信息
const zoomRatio = ref(1); // 缩放比例
// 初始化SSLF地址
const initSslfAddress = async () => {
  const res = await getSslfAddress();
  //http://10.42.148.11:39800/ssdcp-platform-web/scenePortal?token=${getToken()}
  if(res.code == 200) {
    url.value = res.msg+'/ssdcp-platform-web/scenePortal?token='+getToken()+'&from=portal&language='+(localStorage.getItem("userLang")||'zh-cn');
  }
}

// 初始化卡片列表
const initCardList = async () => {
  const params = {"type":"function"}
  const res = await getCardList(params);
  if(res.code == 200) {
    cardList.value = res.data;
    jumpBlock();
  }
}

// 处理卡片点击事件
const handleClick = (data: any) => {
  activeIndex.value = data;
  if(activeIndex.value == "2") initSslfAddress();
};

// 跳转到指定模块
const jumpBlock = () => {
  if(route.query.type) {
    handleClick(route.query.type)
  } else {
    handleClick(cardList.value[0].id)
  }
}

// 组件挂载时执行
onMounted(() => {
  initCardList();

  // 设置初始缩放比例
  zoomRatio.value = /macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;

  // 监听缩放变化
  window.addEventListener('resize', () => {
    zoomRatio.value = /macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;
  });
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
:deep(.title-card) {
  width: unset;
  height: 240px;
  margin: -60px -260px 0;
  padding-left: 260px;
  background-image: url(../../assets/images/tianhe/market.gif) !important;
  background-position: -260px 0px;
  background-size: calc(100% + 260px) 320px;
  h5 {
    margin: 0;
    font-size: 24px;
    font-weight: 650;
    color: #171A1D;
  }
  p {
    font-size: 14px;
    color: rgba(23, 26, 29, 0.8);
  }
}
.merge-panel {
  margin-top: -65px;
  border: none;
  background: transparent;
}
.data-dynamics-group {
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  background-color: transparent;
  .card-content {
    width: calc(20% - 12px);
    height: 98px;
    flex: 1;
    box-sizing: border-box;
    cursor: pointer;
    background: linear-gradient(to bottom,  #f0f3f8 0%,#ffffff 50%);
    border:2px solid #fff;
    border-radius: 5px;

    &:hover {
      transform: translateY(-5px);
      transition: 0.65s;
    }
    &.active {
      background: linear-gradient(to bottom,  #f0f3f8 0%,#ffffff 50%);
      border:2px solid var(--el-color-primary);
      //background-size: 100% 100%;
      .card-right {
        > p {
          color: var(--el-color-primary);
          &:last-child {
            color: var(--el-color-primary);
          }
        }
      }
    }
  }
  .card-content + .card-content {
    margin-left: 16px;
  }
  .content1,
  .content2,
  .content3,
  .content4,
  .content5 {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    height: 100px;
    width: 100%;
    margin: 0 16px;
  }
  .card-left1,
  .card-left2,
  .card-left3,
  .card-left4,
  .card-left5 {
    display: inline-block;
    width: 58px;
    height: 52px;
    background-size: cover;
  }

  .card-left1 {
    background-image: url('../../assets/images/tianhe/u2841.svg');
  }

  .content1:hover .card-left1 {
    background-image: url('../../assets/images/tianhe/u2842.svg');
  }

  .card-left2 {
    background-image: url('../../assets/images/tianhe/u2878.svg');
  }

  .content2:hover .card-left2 {
    background-image: url('../../assets/images/tianhe/u2879.svg');
  }

  .card-left3 {
    background-image: url('../../assets/images/tianhe/u2860.svg');
  }

  .content3:hover .card-left3 {
    background-image: url('../../assets/images/tianhe/u2861.svg');
  }

  .card-left4 {
    background-image: url('../../assets/images/tianhe/u2851.svg');
  }

  .content4:hover .card-left4 {
    background-image: url('../../assets/images/tianhe/u2852.svg');
  }

  .card-left5 {
    background-image: url('../../assets/images/tianhe/u2869.svg');
  }

  .content5:hover .card-left5 {
    background-image: url('../../assets/images/tianhe/u2870.svg');
  }

  .card-right {
    width: calc(100% - 100px);
    > p {
      margin: 0;
      line-height: 32px;
      font-size: 18px;
      font-weight: 600;
      font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
      color: #171A1D;
      // &:last-child {
      //   font-weight: 400;
      //   font-size: 16px;
      //   font-family: 'PingFangSC-Regular', 'PingFang SC';
      //   color: #171A1D99;
      // }
    }
  }
}
:deep(.content) {
  width: 100%;
  .content-class {
    position: relative;
    width: 100%;
    height: 56px;
    padding: 0 16px;
    border-radius: 6px 6px 0 0;
    background-color: #fff;
    .el-radio-group {
      .el-radio-button,
      .el-radio-button__inner {
        border: none;
        font-size: 16px;
        color: #333;
      }
      .el-radio-button__inner {
        padding: 20px 30px;
      }
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        background-color: unset;
        border-color: unset;
        color: var(--el-color-primary);
        background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;
        background-size: 100% 100%;
      }
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        box-shadow: unset;
      }
    }
  }
  .content-body {
    width: 100%;
    margin: 20px 0;
    border-radius: 6px;
    background-color: #fff;
    .content-body__search {
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171a1d;
      > p {
        display: flex;
        align-items: baseline;
        padding: 12px 16px;
        margin: 0;
        &:last-of-type {
          //padding-top: 0;
          border-bottom: 1px solid #f0f1f2;
        }
        > span {
          &:first-of-type {
            width: 80px;
            font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
            font-weight: 500;
            font-size: 14px;
            color: #171a1d;
          }
          &:last-of-type {
            display: flex;
            align-items: center;
            gap: 10px;
            width: calc(100% - 100px);
            flex-wrap: wrap;
            .el-tag {
              display: inline-block;
              height: 24px;
              line-height: 24px;
              padding: 0 8px;
              border: none;
              border-radius: 3px;
              background-color: #f7f8f9;
              font-size: 14px;
              font-family: 'PingFangSC-Regular', 'PingFang SC';
              color: rgba(23, 26, 29, 0.8);
              &.selected {
                background-color: var(--el-color-bg-light);
                color: var(--el-color-primary);
                border: 1px solid var(--el-color-primary);
              }
            }
          }
        }
      }
      ul,
      li {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      ul {
        margin-top: 16px;
        padding-right: 20px;
        text-align: right;
        li {
          display: inline-flex;
          align-items: center;
          height: 32px;
          line-height: 32px;
          margin-left: 12px;
          padding: 0 8px;
          border: 1px solid #ededed;
          border-radius: 6px;
          cursor: pointer;
          &:hover {
            border-color: var(--el-color-primary);
            color: var(--el-color-primary);
          }
        }
      }
      &-srot {
        display: inline-flex;
        flex-direction: column;
        margin-left: 2px;
        .svg-icon {
          position: relative;
          font-size: 15px;
          color: #939496;
          &:first-child {
            top: 5px;
            transform: rotate(180deg);
          }
          &:last-child {
            top: -4px;
          }
        }
      }
    }
    .content-body__list {
      display: flex;
      flex-wrap: wrap;
      //justify-content: space-evenly;
      padding: 20px 10px;
      &.empty {
        height: 480px;
        padding: 60px 0;
        justify-content: center;
        text-align: center;
        >p {
          width: 100%;
          margin-top: -60px;
          font-size: 14px;
        }
      }
    }
    .content-body__pagination {
      padding: 16px 20px 16px 0;
      .el-pagination {
        justify-content: flex-end;
      }
    }
  }
}
.self-iframe {
  height: calc(-220px + 100vh);
  margin: 20px -100px;
  padding: 0 100px;
}
@media screen and (min-width: 1500px) and (max-width: 1540px) {
  .content1,
  .content2,
  .content3,
  .content4,
  .content5 {
    gap: 10px;
    margin: 0 10px !important;
  }
  .card-left1,
  .card-left2,
  .card-left3,
  .card-left4,
  .card-left5 {
    width: 46px !important;
    height: 40px !important;
  }
  .card-right {
    width: calc(100% - 60px) !important;
    > p {
      font-size: 16px !important;
      // &:last-child {
      //   font-size: 14px !important;
      // }
    }
  }
}
.data-market-wrap{
  :deep(.card-index-info){
    border-radius: 15px;
  }
}
</style>
