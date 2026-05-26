<!--资讯+数据 详情模版-->
<template>
  <div class="detail-info">
    <p>{{ descInfo.activityTitle }}</p>
    <p>{{ descInfo.activitySubtitle }}</p>
    <p>
      <span class="type" :class="descInfo.activityType == '1' ? 'type1' : 'type2'">{{ descInfo.activityTypeName
        }}</span>
      <span><img src="../../../assets/images/tianhe/u466.png" />{{ descInfo.onShelfTime || '--' }}</span>
      <span v-if="from != '1'">
        <span style="cursor:pointer" v-if="descInfo.ifCollect == '0'"><img @click="updateCollectChange(descInfo?.id, descInfo.ifCollect)"
            src="../../../assets/images/tianhe/u160.svg" />收藏</span>
        <span style="cursor:pointer" v-else><img @click="updateCollectChange(descInfo?.id, descInfo.ifCollect)"
            src="../../../assets/images/tianhe/u164.svg" />已收藏</span>
      </span>
    </p>
    <p class="detail-desc" v-if="descInfo.activityDesc">【摘要】{{ descInfo.activityDesc }}</p>
    <p class="detail-content" v-html="descInfo.activityContent"></p>
    <div class="detail-footer">
      <img :src="descInfo.reportCoverUrl" />
      <p>{{ descInfo.reportTitle }}</p>
      <p class="right-oper" @click="openReportUrl(descInfo.reportId)"><img
          src="../../../assets/images/tianhe/u644.svg" />报表详情 ></p>
    </div>
  </div>
</template>

<script setup name="DetailFromInfo2">
// 导入API接口
import { getDetailById } from '@/api/content/manage';
import { UpdateCollect } from "@/api/dataMarket/dataMarket";
//import {openWindowInBrowser} from "@/utils";
// 导入Vue组合式API
import { ref, onMounted } from 'vue';
import { useRoute, useRouter, } from 'vue-router';

// 获取当前路由实例
const route = useRoute();
// 获取路由导航实例
const router = useRouter();

// 活动详情数据
const descInfo = ref({});
// 来源参数（用于控制收藏功能显示）
const from = ref({});

/**
 * 更新收藏状态
 * @param {string} id - 活动ID
 * @param {string} ifCollect - 当前收藏状态（0: 未收藏, 1: 已收藏）
 */
const updateCollectChange = async (id, ifCollect) => {
  console.log(id, ifCollect);
  // 调用收藏更新API
  const { code } = await UpdateCollect({ busiId: id, type: '4' });
  // 显示操作结果提示
  code === 200 && ElMessage({ message: ifCollect == "0" ? '收藏成功' : '已取消收藏', type: 'success' });
  // 更新本地收藏状态
  descInfo.value.ifCollect = ifCollect == "0" ? '1' : '0';
}

/**
 * 打开报表详情页面
 * @param {string} id - 报表ID
 */
const openReportUrl = (id) => {
  //openWindowInBrowser(`redirect-report/${id}`)
  // 解析路由并打开新窗口
  const href = router.resolve({
    path: '/subscription/detail',
    query: { id: id, pageType: 'market' },
  }).href;
  window.open(href, "_blank");
}

/**
 * 组件挂载时执行
 */
onMounted(async () => {
  // 获取来源参数
  if (route.params.from) {
    from.value = route.params.from;
  }
  // 获取活动详情数据
  const res = await getDetailById(route.params.id);
  // 更新详情数据
  if (res.code == 200) descInfo.value = res.data;
  // 设置页面标题
  document.title = descInfo.value.activityTitle;
})
</script>

<style lang="scss" scoped>
* {
  margin: 0;
  padding: 0;
}

.detail-info {
  position: relative;
  // margin: 20px calc((100vw - 1520px) / 2) 0;
  padding: 30px 60px;
  background-color: #fff;
  border-radius: 4px;
  text-align: center;

  >p:first-of-type {
    margin-bottom: 12px;
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
    font-weight: 500;
    font-size: 28px;
    color: #333;
  }

  >p:nth-of-type(2) {
    margin-bottom: 20px;
    padding-bottom: 24px;
    border-bottom: 1px solid #d9d9d9;
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-weight: 400;
    font-size: 18px;
    color: rgba(23, 26, 29, 0.8);
  }

  >p:nth-of-type(3) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 30px;
    margin-bottom: 20px;

    .type {
      display: inline-block;
      //width: 85px;
      height: 24px;
      padding: 0 12px;
      //margin-right: 30px;
      line-height: 24px;
      border: none;
      border-radius: 4px;
      border-bottom-left-radius: 0px;
      text-align: center;
      font-size: 13px;
      color: #fff;

      &.type1 {
        background: linear-gradient(270deg, rgba(85, 135, 255, 1) 0%, rgba(85, 135, 255, 1) 0%, rgba(30, 98, 255, 1) 100%, rgba(30, 98, 255, 1) 100%)
      }

      &.type2 {
        background: linear-gradient(90deg, rgba(255, 106, 84, 1) 0%, rgba(255, 106, 84, 1) 2%, rgba(255, 173, 122, 1) 100%, rgba(255, 173, 122, 1) 100%);
      }
    }

    >span {
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: rgba(23, 26, 29, 0.8);

      img {
        width: 16px;
        height: 16px;
        vertical-align: middle;
        margin-right: 5px;
        margin-bottom: 3px;
      }
    }
  }

  .detail-desc {
    padding: 16px;
    margin-bottom: 30px;
    border: 1px solid rgba(235, 235, 235, 1);
    border-radius: 5px;
    background-color: #f9f9f9;
    text-align: left;
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-weight: 400;
    font-size: 16px;
    color: #333;
  }

  .detail-content {
    width: 100%;
    text-align: left;

    img {
      max-width: 100%;
    }
  }

  .detail-footer {
    width: 80%;
    height: 140px;
    padding: 20px;
    margin: 30px auto 0;
    position: relative;
    display: flex;
    background-color: rgba(248, 248, 250, 1);
    border-radius: 5px;

    >img {
      width: 172px;
      height: 100px;
    }

    >p:first-of-type {
      margin: 16px 0 0 20px;
      font-family: '微软雅黑 Bold', '微软雅黑 Regular', '微软雅黑';
      font-weight: 700;
      font-size: 16px;
    }

    .right-oper {
      position: absolute;
      bottom: 16px;
      right: 20px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-family: 'MicrosoftYaHei', '微软雅黑';
      font-weight: 400;
      font-size: 16px;
      color: #FF6600;
      cursor: pointer;

      >img {
        width: 16px;
        height: 16px;
      }
    }
  }
}

@media screen and (max-width: 1920px) {
  .detail-info {
    margin: 20px calc((100vw - 1520px) / 2) 0;
  }
}
</style>
