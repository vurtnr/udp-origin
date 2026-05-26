<template>
  <div>
    <!-- <TitleCard use-title="" title-desc></TitleCard> -->
    <div class="user-table merge-panel data-market-wrap">
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div>
          <div class="data-dynamics-group">
            <div
              class="card-content"
              :class="activeIndex == item.id ? 'active':''"
              v-for="(item, index) in cardList"
              :key="item.id"
              @click="handleClick(item.id)"
            >
              <div :class="`content${index+1}`" >
                <span :class="`card-left${index+1}`" />
                <div class="card-right">
                  <p v-if="lang == 'zh-cn'">{{ item.name }}</p>
                  <p v-if="lang == 'en'">{{ item.englishName }}</p>
                </div>
              </div>
            </div>
          </div>
          <!--内容区域-->
          <i-frame v-if="activeIndex == '2'" class="self-iframe self" :style="{height:zoomRatio>1.2?'100vh':'calc(100vh - 220px)'}" v-model:src="url" />
          <!-- <data-goods v-if="activeIndex == '2'"> </data-goods> -->
<!--          <data-statements v-if="activeIndex == '1'" :busiType="busiType"> </data-statements>-->
          <data-application v-if="activeIndex == '6'"> </data-application>
          <data-report v-if="activeIndex == '4'"> </data-report>
          <combination-data-index v-if="activeIndex == '1'"> </combination-data-index>
          <data-index v-if="activeIndex == '3'" :isReflesh="isReflesh"> </data-index>
        </div>
      </transition>
      <el-backtop
        :bottom="100"
        :right="100"
        target=".app-main"
      >
      <template #default>
        <img
          src="@/assets/images/goTop.png"
          alt="回到顶部"
          class="backtop-img"
        >
        </template>
      </el-backtop>
    </div>
    <Drawer ></Drawer>
  </div>
</template>
<script setup lang="ts">
import Drawer from './components/drawer.vue'
import DataStatements from './components/dataStatements.vue'
import DataApplication from './components/dataApplication.vue'
import DataGoods from './components/dataGoods.vue'
import DataReport from './components/dataReport.vue'
import combinationDataIndex from './components/combinationDataIndex.vue'
import dataIndex from './components/dataIndex.vue'
// 导入工具函数
import { getToken } from '@/utils/auth';
// 导入Vue核心API
import {ComponentInternalInstance, ref, onMounted, onActivated, onDeactivated} from 'vue';
import { useRouter, useRoute } from 'vue-router'
// 导入API
import {getCardList,getSslfAddress} from "@/api/dataMarket/dataMarket";
// 导入语言配置
import useLanguage from "@/configs/language";

const { getLangLabel } = useLanguage();
const router = useRouter();
const route = useRoute()
// 获取组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 响应式数据
const activeIndex = ref('5');   // 默认选中指标卡
const url = ref(``) // iframe地址
const busiType = ref<any>('') // 业务类型
const cardList = ref<any>([]) // 卡片列表数据，存储各个功能模块的卡片信息
const lang = localStorage.getItem('userLang')||'zh-cn'; // 当前语言
const isFirst = ref(false); // 是否第一次加载

const isReflesh = ref(false); // 是否刷新

/** 初始化SSL地址 */
const initSslfAddress = async () => {
  const res = await getSslfAddress();
  console.log(res,'res');
  //http://10.42.148.11:39800/ssdcp-platform-web/scenePortal?token=${getToken()}
  if(res.code == 200) {
    url.value = res.msg+'/ssdcp-platform-web/scenePortal?token='+getToken()+'&from=portal&language='+(localStorage.getItem("userLang")||'zh-cn');
    console.log(url.value,'url.value');
  }
}
/** 获取类型列表|指标卡|报表|明细取数 */
const initCardList = async () => {
  const params = {"type":"function"}
  const res = await getCardList(params);

  if(res.code == 200) {
    //res.data.pop();
    cardList.value = res.data;
    jumpBlock();
  }
}

/** 处理卡片点击事件 */
const handleClick = (data: any) => { 
  activeIndex.value = data;
  isReflesh.value = true;
  // 如果选中数据商品，初始化SSL地址
  if(activeIndex.value == "2") initSslfAddress();
};

/** 根据地址参数默认选中卡片 */
const jumpBlock = () => {
  if(route.query.busiType) {
    busiType.value = route.query.busiType;
  }
  if(route.query.type) {
    handleClick(route.query.type)
  } else {
    handleClick(cardList.value[0].id)
  }
}

const zoomRatio = ref(1);

/** 组件挂载时执行 */
onMounted(() => {
  isFirst.value = true;
  isReflesh.value = true;
  // 初始化卡片列表
  initCardList();
  // 设置初始缩放比例
  zoomRatio.value = /macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;

  // 监听缩放变化
  window.addEventListener('resize', () => {
    zoomRatio.value = /macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;
  });

  // 设置页面标题
  document.title = getLangLabel('DATA-MENU-02');
});
const scrollHeight = ref(0)
const appMainElement =  ref();
/** 处理滚动事件 */
const dealScrollFun = () => {
  scrollHeight.value = appMainElement.value?.scrollTop
}

/** 组件激活时执行 */
onActivated(() => {
  if(isFirst.value){
    isFirst.value = false; 
  }else{
    let fromRoute:any = router.options.history.state.back || '';
    if(!fromRoute.startsWith('/index/detail?') && !fromRoute.startsWith('/combinationDetails?')){
      isReflesh.value = true;
      scrollHeight.value = 0;
      jumpBlock()
    }else{
      isReflesh.value = false;
    }
  }
  appMainElement.value = document.getElementById("free-cont");
  if(scrollHeight.value > 0){
    appMainElement.value?.scrollTo(0,scrollHeight.value);
  }
  appMainElement.value.addEventListener('scroll',dealScrollFun)
})

/** 组件失活时执行 */
onDeactivated(() => {
 isReflesh.value = false;
  appMainElement.value.removeEventListener('scroll',dealScrollFun)
})
</script>
<script lang="ts">
  export default {
    name: 'DataMarket'
  }
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

.theme-green {
  .data-dynamics-group {
    .card-left1 {
      background-image: url('../../assets/images/theme-green/u2261.png');
    }

    .content1:hover .card-left1 {
      background-image: url('../../assets/images/theme-green/u2262.png');
    }

    .card-left2 {
      background-image: url('../../assets/images/theme-green/u2234.png');
    }

    .content2:hover .card-left2 {
      background-image: url('../../assets/images/theme-green/u2235.png');
    }

    .card-left3 {
      background-image: url('../../assets/images/theme-green/u2243.png');
    }

    .content3:hover .card-left3 {
      background-image: url('../../assets/images/theme-green/u2244.png');
    }

    .card-left4 {
      background-image: url('../../assets/images/theme-green/u2252.png');
    }

    .content4:hover .card-left4 {
      background-image: url('../../assets/images/theme-green/u2253.png');
    }

  }
  .content {
    :deep(.content-class) {
      .el-radio-group {
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
          background: linear-gradient(180deg, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 1) 38%, rgba(230, 250, 244, 1) 98%, rgba(230, 250, 244, 1) 100%);
          border-radius: 0;
          border-bottom: 2px solid var(--el-color-primary);
        }
      }
    }
  }
}

.theme-orange {
  .data-dynamics-group {
    .card-left1 {
      background-image: url('../../assets/images/theme-orange/u2660.png');
    }

    .content1:hover .card-left1 {
      background-image: url('../../assets/images/theme-orange/u2661.png');
    }

    .card-left2 {
      background-image: url('../../assets/images/theme-orange/u2633.png');
    }

    .content2:hover .card-left2 {
      background-image: url('../../assets/images/theme-orange/u2634.png');
    }

    .card-left3 {
      background-image: url('../../assets/images/theme-orange/u2642.png');
    }

    .content3:hover .card-left3 {
      background-image: url('../../assets/images/theme-orange/u2643.png');
    }

    .card-left4 {
      background-image: url('../../assets/images/theme-orange/u2651.png');
    }

    .content4:hover .card-left4 {
      background-image: url('../../assets/images/theme-orange/u2652.png');
    }
  }
  .content {
    :deep(.content-class) {
      .el-radio-group {
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
          background: rgba(234, 154, 32, 0.0470588235294118);
          border-radius: 0;
          border-bottom: 2px solid var(--el-color-primary);
        }
      }
    }
  }
}

.theme-red {
  .data-dynamics-group {
    .card-left1 {
      background-image: url('../../assets/images/theme-red/u3346.png');
    }

    .content1:hover .card-left1 {
      background-image: url('../../assets/images/theme-red/u3347.png');
    }

    .card-left2 {
      background-image: url('../../assets/images/theme-red/u3319.png');
    }

    .content2:hover .card-left2 {
      background-image: url('../../assets/images/theme-red/u3320.png');
    }

    .card-left3 {
      background-image: url('../../assets/images/theme-red/u3310.png');
    }

    .content3:hover .card-left3 {
      background-image: url('../../assets/images/theme-red/u3311.png');
    }

    .card-left4 {
      background-image: url('../../assets/images/theme-red/u3337.png');
    }

    .content4:hover .card-left4 {
      background-image: url('../../assets/images/theme-red/u3338.png');
    }
  }
  .content {
    :deep(.content-class) {
      .el-radio-group {
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
          background: #fff;
          border-radius: 0;
          border-bottom: 2px solid var(--el-color-primary);
        }
      }
    }
  }
}

:deep(.title-card) {
  width: unset;
  height: 240px;
  margin: 0 -260px 0;
  padding-left: 260px;
  background-image: url(../../assets/images/tianhe/bg0514.png) !important;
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
  margin-top: 20px;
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
    background: #fff;
    border:2px solid #fff;
    border-radius: 5px;

    &:hover {
      transform: translateY(-5px);
      transition: 0.65s;
    }
    &.active {
      border:2px solid var(--el-color-primary);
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
      position: relative;
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171a1d;
      &.lang-en {
        >p {
          > span {
            &:first-of-type {
              width: 135px;
            }
            &:last-of-type {
              width: calc(100% - 175px);
            }
          }
        }
      }
      >div {
        position: absolute;
        right: 20px;
        top: 12px;
      }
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
            text-align: right;
            padding-right: 8px;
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
      .card-index-list{
        display: flex;
        flex-wrap: wrap;
        width: 100%;
      }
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
