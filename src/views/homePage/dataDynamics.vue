<template>
  <!-- 数据动态主容器 -->
  <div class="data-dynamics">
    <!-- 主标题 -->
    <h2 class="assets-title">数据动态</h2>
    <!-- 副标题 -->
    <h3 class="assets-sub-title">数据资产消费热度排名</h3>

    <!-- 标签页组件 -->
    <el-tabs v-model="activeName" class="data-dynamics-tabs" type="border-card">
      <!-- 业务指标标签页 -->
      <el-tab-pane :name="GroupIdEnums.BUSINESS_METRICS">
        <template #label>
          <span class="custom-tabs-label" @mouseenter="mouseover(GroupIdEnums.BUSINESS_METRICS)">
            <img src="../../assets/images/index/business-indicators.png" />
            <span class="card-title">业务指标</span>
          </span>
        </template>
        <!-- 业务指标数据列表 -->
        <div class="data-dynamics-group" v-if="kpiList?.length > 0">
          <div class="data-dynamics-item" v-for="(itemKpi, index) in kpiList" :key="itemKpi.id">
            <el-card :class="['card-list', `top${index + 1}`]">
              <h3 @click="toDetail(itemKpi)">{{ itemKpi.title || '-' }}</h3>
              <p class="ellipsis-words">{{ itemKpi.textAttr1 || '-' }}</p>
              <div>
                <svg-icon icon-class="eye-open" class-name="icon" />
                <span>{{ itemKpi.viewNum }}</span>
              </div>
            </el-card>
          </div>
        </div>
        <!-- 空状态 -->
        <el-empty v-else />
      </el-tab-pane>
      <!-- 业务术语标签页 -->
      <el-tab-pane :name="GroupIdEnums.BUSINESS_TERMS">
        <template #label>
          <span class="custom-tabs-label" @mouseenter="mouseover(GroupIdEnums.BUSINESS_TERMS)">
            <img src="../../assets/images/index/business-terminology.png" />
            <span class="card-title">业务术语</span>
          </span>
        </template>
        <!-- 业务术语数据列表 -->
        <div class="data-dynamics-group" v-if="termList?.length > 0">
          <div class="data-dynamics-item" v-for="(itemTerm, index) in termList" :key="itemTerm.id">
            <el-card :class="['card-list', `top${index + 1}`]">
              <h3 @click="toDetail(itemTerm)" v-html="replaceTermImgSrc(itemTerm.title)" />
              <p class="ellipsis-words" v-if="itemTerm.classesId == 14" v-html="replaceTermImgSrc(itemTerm.textAttr7)" />
              <p class="ellipsis-words" v-else>{{ itemTerm.textAttr3 || '-' }}</p>
              <div>
                <svg-icon icon-class="eye-open" class-name="icon" />
                <span>{{ itemTerm.viewNum.toLocaleString() }}</span>
              </div>
            </el-card>
          </div>
        </div>
        <!-- 空状态 -->
        <el-empty />
      </el-tab-pane>
      <!-- 数据服务标签页 -->
      <el-tab-pane :name="GroupIdEnums.DATA_SERVICE">
        <template #label>
          <span class="custom-tabs-label" @mouseenter="mouseover(GroupIdEnums.DATA_SERVICE)">
            <img src="../../assets/images/index/data-service.png" />
            <span class="card-title">数据服务</span>
          </span>
        </template>
        <!-- 数据服务左侧标签页 -->
        <el-tabs tab-position="left" class="tabs-left">
          <!-- 热门数据服务 -->
          <el-tab-pane label="热门">
            <div class="data-dynamics-group" v-if="hotDataList?.length > 0">
              <div class="data-dynamics-item" v-for="(itemHot, index) in hotDataList" :key="itemHot.id">
                <el-card :class="['card-list', `top${index + 1}`]">
                  <h3 @click="toDetail(itemHot)">{{ itemHot.title || '-' }}</h3>
                  <p class="ellipsis-words">{{ itemHot.textAttr1 || '-' }}</p>
                  <div>
                    <svg-icon icon-class="eye-open" class-name="icon" />
                    <span>{{ itemHot.viewNum.toLocaleString() }}</span>
                  </div>
                </el-card>
              </div>
            </div>
            <!-- 空状态 -->
            <el-empty />
          </el-tab-pane>
          <!-- 最新数据服务 -->
          <el-tab-pane label="最新">
            <div class="data-dynamics-group" v-if="newDataList?.length > 0">
              <div class="data-dynamics-item" v-for="itemNew in newDataList" :key="itemNew.id">
                <el-card class="card-list-new">
                  <h3 @click="toDetail(itemNew)">{{ itemNew.title || '-' }}</h3>
                  <p class="ellipsis-words">{{ itemNew.textAttr1 || '-' }}</p>
                  <div>
                    <svg-icon icon-class="eye-open" class-name="icon" />
                    <span>{{ itemNew.viewNum.toLocaleString() }}</span>
                  </div>
                </el-card>
              </div>
            </div>
            <!-- 空状态 -->
            <el-empty />
          </el-tab-pane>
        </el-tabs>
      </el-tab-pane>
    </el-tabs>
    <!-- 查看更多按钮 -->
    <div class="btn-more">
      <el-button type="primary" plain @click="onCheckMore"> 查看更多 </el-button>
    </div>
  </div>
</template>
<script setup>
/**
 * 文件名称: dataDynamics.vue
 * 文件描述: 数据动态页面组件，展示数据资产消费热度排名
 */

// 导入资源
import logoEmpty from '@/assets/logo/logo-empty-new.svg'
// 导入工具函数
import { openWindowInBrowser, replaceTermImgSrc } from '@/utils';
// 导入API
import { getHotTopAssetsList } from './api';
// 导入钩子函数
import { useGenerateDetailUrl } from '@/hooks/useAssetsClasses';
// 导入枚举类型
import { GroupIdEnums } from '@/enums/AssetsClassesEnum'
// 导入权限判断
import { isDisabledMenu } from '@/utils/auth'

// 获取当前实例
const { proxy } = getCurrentInstance();
// 当前激活的标签页
const activeName = ref(GroupIdEnums.BUSINESS_METRICS);
// 业务指标列表
const kpiList = ref([]);
// 业务术语列表
const termList = ref([]);
// 热门数据服务列表
const hotDataList = ref([]);
// 最新数据服务列表
const newDataList = ref([]);

/**
 * 获取热门数据列表
 * @returns {Promise<void>}
 */
const getHotList = async () => {
  await getHotTopAssetsList().then(res => {
    kpiList.value = res.data.kpiList;
    termList.value = res.data.termList;
    hotDataList.value = res.data.hotDataList;
    newDataList.value = res.data.newDataList;
  });
  // 根据数据自动切换到有数据的标签页
  if (kpiList.value?.length > 0) {
    activeName.value = GroupIdEnums.BUSINESS_METRICS;
  } else if (termList.value?.length > 0) {
    activeName.value = GroupIdEnums.BUSINESS_TERMS;
  } else {
    activeName.value = GroupIdEnums.DATA_SERVICE;
  }
};

/**
 * 跳转到详情页
 * @param {Object} data - 数据项
 */
const toDetail = (data) => {
  // 跳转到数据目录权限
  if (isDisabledMenu('assets-dir')) {
    ElMessage({ type: 'error', message: '数据目录页面已停止访问，请联系管理员' })
    return
  }
  if (data.serviceType) {
    const { identifierCode, id } = data;
    const path = identifierCode === 'API_PLATAPI' || identifierCode === 'API_SQLAPI' ? `/service/market/m-detail-api?type=${identifierCode}&id=${id}` : `/service/market/m-detail-dataset?type=${identifierCode}&id=${id}`
    openWindowInBrowser(path);
  } else {
    const url = useGenerateDetailUrl(data.id, data.groupId);
    openWindowInBrowser(url);
  }
};

/**
 * 点击查看更多跳转到数据目录
 */
const onCheckMore = () => {
  // 跳转到数据目录权限
  if (isDisabledMenu('assets-dir')) {
    ElMessage({ type: 'error', message: '数据目录页面已停止访问，请联系管理员' })
    return
  }
  if (activeName.value === GroupIdEnums.DATA_SERVICE) {
    proxy?.$router.push({ path: '/service/market' })
    return
  }
  proxy?.$router.push({ path: '/assets-dir', query: { classesId: activeName.value } });
};

/**
 * 鼠标悬停切换标签页
 * @param {string} pane - 标签页名称
 */
const mouseover = (pane) => {
  activeName.value = pane;
};

// 组件挂载时获取数据
onMounted(() => {
  getHotList();
})
</script>
<style lang="scss">
/** 数据动态组件样式 */
.data-dynamics {
  position: absolute;
  top: 1294px;
  width: 100%;

  /** 数据项分组容器 */
  .data-dynamics-group {
    display: flex;
  }

  /** 单个数据项 */
  .data-dynamics-item {
    width: 20%;
    margin-right: 12px;

    &:last-child {
      margin-right: 0;
    }
  }

  /** 主标题样式 */
  .assets-title {
    background: #fff;
    text-align: center;
    width: 100%;
    font-size: 32px;
    font-weight: 500;
    color: #333;
    margin: 0;
    height: 30px;
  }

  /** 副标题样式 */
  .assets-sub-title {
    background: #fff;
    text-align: center;
    width: 100%;
    font-size: 16px;
    font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC';
    font-weight: lighter;
    margin: 0;
    height: 50px;
    line-height: 50px;
  }

  /** 标签页样式 */
  .data-dynamics-tabs {
    border: none !important;
    margin-top: -10px;
    background: none;

    /** 自定义标签页标签 */
    .custom-tabs-label {
      img {
        width: 160px;
      }
    }

    /** 标签页标签悬停效果 */
    .custom-tabs-label:hover {
      img {
        transform: translateY(-5px);
        transition: 1s;
      }
    }

    /** 标签页标题 */
    .card-title {
      display: block;
      font-size: 20px;
    }

    // 文字超过两行溢出隐藏并省略显示
    .ellipsis-words {
      font-family: "PingFangSC-Light", "PingFang SC Light", "PingFang SC";
      font-size: 16px;
      color: #747774;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }

    /** 标签页内容区域 */
    .el-tabs__content {
      padding-left: 100px;
      padding-right: 100px;
    }

    /** 标签页项 */
    .el-tabs__header .el-tabs__item {
      border: none;
      transition: none;
    }

    /** 激活的标签页项 */
    .el-tabs__header .el-tabs__item.is-active {
      border-bottom: 3px solid !important;
    }

    /** 顶部标签页 */
    .el-tabs__header .is-top {
      margin: 10px 20px 0px 20px;
    }

    /** 左侧标签页容器 */
    .el-tabs--left {
      overflow: visible;

      .el-tabs__content {
        overflow: visible;
      }
    }

    /** 标签页内容样式 */
    .el-tabs__content {
      background: none;

      /** 卡片列表样式 */
      .card-list {
        height: 100%;
        position: relative;
        background-repeat: no-repeat, no-repeat;
        background-position: 90% 0, 100% 100%;
        border: 2px solid #fff;
        box-shadow: 3px 6px 10px rgba(230, 230, 230, 1);

        .el-card__body {
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        h3 {
          width: 80%;
          font-size: 16px;
          margin-top: 0;
          margin-bottom: 20px;
          cursor: pointer;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        p {
          color: #747774;
          font-family: "PingFangSC-Light", "PingFang SC Light", "PingFang SC";
          font-size: 14px;
          margin: 0 0 20px 0;
        }

        span {
          color: #666;
          font-size: 10px;
        }
      }

      /** 卡片列表悬停效果 */
      .card-list:hover {
        transform: translateY(-5px);
        transition: .65s;

        h3 {
          color: rgb(0, 112, 255);
        }

        background-repeat: no-repeat,
        no-repeat;
        background-position: 90% 0,
        100% 100%;
      }

      /** 图标样式 */
      .icon {
        font-size: 16px;
        color: #666;
        margin-right: 10px;
        transform: translateY(1px);
      }

      /** 最新卡片列表样式 */
      .card-list-new {
        height: 100%;
        position: relative;
        background-image: url(../../assets/icons/svg/new.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(230, 230, 230, 0.5) 20%, rgba(255, 255, 255, 1) 50%, rgba(255, 255, 255, 1));
        background-repeat: no-repeat, no-repeat, no-repeat;
        background-position: 80% 10%, 100% 100%;
        border: 2px solid #fff;
        box-shadow: 0px 12px 32px rgba(193, 209, 242, 0.3);

        :deep(.el-card__body) {
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        h3 {
          width: 80%;
          font-size: 16px;
          margin-top: 0;
          margin-bottom: 20px;
          cursor: pointer;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        p {
          color: #747774;
          font-family: "PingFangSC-Light", "PingFang SC Light", "PingFang SC";
          font-size: 14px;
          margin: 0 0 20px 0;
        }

        .icon {
          font-size: 10px;
        }

        span {
          color: #666;
          font-size: 10px;
        }
      }

      /** 最新卡片列表悬停效果 */
      .card-list-new:hover {
        transform: translateY(-5px);
        transition: .65s;
        background-image: url(../../assets/icons/svg/new.svg),
          url(../../assets/images/index/data-dynamics.png),
          linear-gradient(rgba(147, 197, 253, 0.1), #fff);
        background-repeat: no-repeat,
          no-repeat,
          no-repeat;
        background-position: 80% 10%,
          100% 100%;

        h3 {
          color: rgb(0, 112, 255);
        }
      }
    }

    /** 左侧标签页 */
    .tabs-left {
      .el-tabs__header .el-tabs__item.is-active {
        border-bottom: 0px !important;
      }
    }

    /** 左侧标签页头部 */
    .el-tabs--left .el-tabs__header.is-left {
      margin-top: 30px;
      position: absolute;
      width: 80px;
      height: 80px;

      .el-tabs__nav-scroll {
        height: 100px;
      }
    }
  }

  /** 标签页导航滚动区域 */
  .el-tabs__nav-scroll {
    text-align: center;
    background: #ffffff;

  }

  /** 标签页导航 */
  .el-tabs__nav {
    float: revert;
  }

  /** 边框卡片标签页激活项 */
  .el-tabs--border-card>.el-tabs__header .el-tabs__item.is-active {
    height: 100%;
    border: none;
    border-bottom: 1px solid;
  }

  /** 查看更多按钮容器 */
  .btn-more {
    text-align: center;

    .el-button--primary {
      width: 108px;
      height: 40px;
      font-size: 14px;
      background: none;
      margin-top: 45px;
    }

    .el-button--primary:hover {
      background-color: #1e62ff;
      color: #fff;
    }

    .is-disabled:hover {
      background-color: #ebf5ff;
      color: #9fceff;
    }
  }

  /** 排名第一样式 */
  .top1 {
    background-image: url(../../assets/icons/svg/top1.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(230, 230, 230, 0.5) 20%, rgba(255, 255, 255, 1) 50%, rgba(255, 255, 255, 1));
  }

  /** 排名第二样式 */
  .top2 {
    background-image: url(../../assets/icons/svg/top2.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(230, 230, 230, 0.5) 20%, rgba(255, 255, 255, 1) 50%, rgba(255, 255, 255, 1));
  }

  /** 排名第三样式 */
  .top3 {
    background-image: url(../../assets/icons/svg/top3.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(230, 230, 230, 0.5) 20%, rgba(255, 255, 255, 1) 50%, rgba(255, 255, 255, 1));
  }

  /** 排名第四样式 */
  .top4 {
    background-image: url(../../assets/icons/svg/top4.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(230, 230, 230, 0.5) 20%, rgba(255, 255, 255, 1) 50%, rgba(255, 255, 255, 1));
  }

  /** 排名第五样式 */
  .top5 {
    background-image: url(../../assets/icons/svg/top5.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(230, 230, 230, 0.5) 20%, rgba(255, 255, 255, 1) 50%, rgba(255, 255, 255, 1));
  }

  /** 排名第一悬停样式 */
  .top1:hover {
    background-image: url(../../assets/icons/svg/top1.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(147, 197, 253, 0.1), #fff);
  }

  /** 排名第二悬停样式 */
  .top2:hover {
    background-image: url(../../assets/icons/svg/top2.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(147, 197, 253, 0.1), #fff);
  }

  /** 排名第三悬停样式 */
  .top3:hover {
    background-image: url(../../assets/icons/svg/top3.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(147, 197, 253, 0.1), #fff);
  }

  /** 排名第四悬停样式 */
  .top4:hover {
    background-image: url(../../assets/icons/svg/top4.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(147, 197, 253, 0.1), #fff);
  }

  /** 排名第五悬停样式 */
  .top5:hover {
    background-image: url(../../assets/icons/svg/top5.svg), url(../../assets/images/index/data-dynamics.png), linear-gradient(rgba(147, 197, 253, 0.1), #fff);
  }


}
</style>
