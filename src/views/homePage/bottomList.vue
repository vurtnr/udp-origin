<!--
 * @文件名称: bottomList.vue
 * @文件描述: 首页底部知识列表组件
 * @作者:
 * @日期:
 -->
<template>
  <!-- 底部列表主容器 -->
  <div class="bottom-list">
    <!-- 标签页组件 -->
    <el-tabs v-model="activeName" class="bottom-list-tabs" @tab-change="handleChange">
      <!-- 知识运营标签页 -->
      <el-tab-pane label="知识运营" name="3">
        <p class="sub-title">数字化转型、数据管理相关的专业知识系列</p>
        <!-- 内容区域 -->
        <div class="content">
          <div>
            <img class="concrete-img" src="../../assets/images/index/operations.png" />
            <!-- 知识列表 -->
            <ul v-if="knowList?.length > 0">
              <li v-for="(itemKnow, index) in knowList" :key="itemKnow.zoneId">
                <div class="left">
                  <p class="left-number">{{ index + 1 }}</p>
                  <p class="left-word">
                    <a @click="toDetail(itemKnow.redirectUrl)">{{ itemKnow.name || '-' }}</a>
                  </p>
                </div>
                <div class="right">
                  <p class="right-word">{{ KnowledgeEnum[`TYPE_${itemKnow.knowledgeType}`] }}</p>
                  <p class="right-time">
                    <svg-icon icon-class="jiantou" class-name="icon-bottom" />
                    <span>{{ itemKnow.createTime }}</span>
                  </p>
                </div>
              </li>
            </ul>
            <!-- 空状态 -->
            <el-empty v-else />
          </div>
        </div>
      </el-tab-pane>
      <!-- 流程制度标签页 -->
      <el-tab-pane label="流程制度" name="1">
        <p class="sub-title">数字化转型、数据管理相关的专业知识系列</p>
        <div class="content">
          <div>
            <img class="concrete-img" src="../../assets/images/index/operations.png" />
            <ul v-if="knowList?.length > 0">
              <li v-for="(itemKnow, index) in knowList" :key="itemKnow.zoneId">
                <div class="left">
                  <p class="left-number">{{ index + 1 }}</p>
                  <p class="left-word">
                    <a @click="toDetail(itemKnow.redirectUrl)">{{ itemKnow.name || '-' }}</a>
                  </p>
                </div>
                <div class="right">
                  <p class="right-word">{{ KnowledgeEnum[`TYPE_${itemKnow.knowledgeType}`] }}</p>
                  <p class="right-time">
                    <svg-icon icon-class="jiantou" class-name="icon-bottom" />
                    <span>{{ itemKnow.createTime }}</span>
                  </p>
                </div>
              </li>
            </ul>
            <el-empty v-else />
          </div>
        </div>
      </el-tab-pane>
      <!-- 赋能课题标签页 -->
      <el-tab-pane label="赋能课题" name="2">
        <p class="sub-title">数字化转型、数据管理相关的专业知识系列</p>
        <div class="content">
          <div>
            <img class="concrete-img" src="../../assets/images/index/operations.png" />
            <ul v-if="knowList?.length > 0">
              <li v-for="(itemKnow, index) in knowList" :key="itemKnow.zoneId">
                <div class="left">
                  <p class="left-number">{{ index + 1 }}</p>
                  <p class="left-word">
                    <a @click="toDetail(itemKnow.redirectUrl)">{{ itemKnow.name || '-' }}</a>
                  </p>
                </div>
                <div class="right">
                  <p class="right-word">{{ KnowledgeEnum[`TYPE_${itemKnow.knowledgeType}`] }}</p>
                  <p class="right-time">
                    <svg-icon icon-class="jiantou" class-name="icon-bottom" />
                    <span>{{ itemKnow.createTime }}</span>
                  </p>
                </div>
              </li>
            </ul>
            <el-empty v-else />
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 查看更多按钮 -->
    <div class="btn-more">
      <el-button type="primary" plain :disabled="!url" @click="onCheckMore">查看更多</el-button>
    </div>
  </div>
</template>
<script setup>
// 导入资源
import logoEmpty from '@/assets/logo/logo-empty-new.svg'
// 导入API
import { getKnowList } from './api';
import { getKnowledgeSetting } from "@/api/knowledge/index";
// 导入枚举类型
import { KnowledgeEnum } from '@/enums/KnowledgeEnum';

// 响应式数据
// 当前激活的标签页
const activeName = ref('3');
// 知识列表数据
const knowList = ref([]);
// 查看更多的跳转地址
const url = ref('')

/**
 * 处理标签页切换事件
 * @param {string} pane - 切换的标签页名称
 */
const handleChange = (pane) => {
  activeName.value = pane;
  getKnowData();
};

/**
 * 查看更多跳转
 */
const onCheckMore = () => {
  window.open(url.value, '_blank');
};

/**
 * 详情跳转
 * @param {string} url - 跳转地址
 */
const toDetail = (url) => {
  window.open(url, '_blank');
};

/**
 * 获取知识数据
 */
const getKnowData = async () => {
  const listQuery = {
    knowledgeType: activeName.value,
    status: '0'
  };
  const linkQuery = {
    pageSize: 1,
    pageNum: 1,
    zoneType: activeName.value
  }
  // 获取知识专区列表
  await getKnowList(listQuery).then(res => {
    knowList.value = res.rows;
  });
  // 获取查看更多跳转地址
  getKnowledgeSetting(linkQuery).then(res => {
    if (res.rows.length > 0) {
      url.value = res?.rows[0]?.redirectUrl;
    }
  });
};

/**
 * 组件挂载时获取数据
 */
onMounted(() => {
  getKnowData();
})
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
/* 底部列表组件主样式 */
.bottom-list {
  position: absolute;
  top: 1932px;
  width: 100%;
  padding: 70px 100px 0 100px;
  height: 750px;
  background-image: url(../../assets/images/index/card03.png);
  background-repeat: no-repeat;
  background-size: 100% auto;

  :deep(.el-tabs__nav-scroll) {
    text-align: center;
  }

  :deep(.el-tabs__nav) {
    float: revert;
  }

  :deep(.el-tabs__nav .is-active) {
    float: revert;
    color: #fff;
  }

  :deep(.el-tabs__item) {
    display: inline-block;
    margin: 0 60px 10px 60px;
    font-size: 30px;
    color: #e0e9fe;
  }

  :deep(.el-tabs__nav-wrap:after) {
    height: 0.6px;
    background-color: rgba($color: #fff, $alpha: 0.1);
  }

  :deep(.el-tabs__nav-wrap:before) {
    height: 0.6px;
    content: '';
    display: block;
    transform: translateY(49px);
    background-color: rgba($color: #000, $alpha: 0.1);
  }

  :deep(.el-tabs__active-bar.is-top) {
    background-color: #fff;
  }

  /* 标签页样式 */
  .bottom-list-tabs {

    :deep(.el-tabs__content) {
      text-align: center;
      height: 520px;

      >p {
        font-size: 14px;
        margin-bottom: 70px;
        color: #e0e9fe;
      }

      .sub-title {
        color: #fff;
        font-size: 16px;
        font-weight: 200;
        font-family: 'PingFangSC-Thin', 'PingFang SC Thin', 'PingFang SC';
        margin-top: 0;
      }

      /* 内容区域样式 */
      .content {
        position: relative;
        display: flex;
        height: 410px;
        margin: 0 -32px;

        >div {
          background: url(../../assets/images/index/card02-middle.png) repeat-x;
          position: relative;
          padding: 18px 19px 40px 30px;
          margin: 0 48px;
          width: calc(100% - 96px);
          display: flex;
          justify-content: center;

          &:hover {
            .concrete-img {
              top: 120px;
            }
          }

          .concrete-img {
            width: 280px;
            height: 276px;
            position: absolute;
            left: 0%;
            top: 130px;
            transition: top 0.8s ease-in-out;
          }

          ul {
            width: 100%;
            list-style: none;
            text-align: left;

            li {
              margin: 0 0 0 240px;
              text-align: left;
              display: flex;
              align-items: center;
              justify-content: space-between;

              div,
              p {
                display: inline-block;
                font-size: 14px;
              }

              .left {
                width: 60%;
                display: flex;
                align-items: center;
                .left-number {
                  width: 32px;
                  height: 32px;
                  font-size: 13px;
                  color: #333;
                  text-align: center;
                  background: #f2f2f2;
                  border-radius: 3px;
                  line-height: 32px;
                  margin-right: 12px;
                }

                .left-word {
                  font-size: 16px;
                  color: #1E1E1E;
                  width: 100%;
                  // 文字超出隐藏显示
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap; // 不换行

                  a:hover {
                    color: #2f6ef6;
                  }
                }
              }
              .right {
                position: relative;
                float: right;
                right: 10px;

                .right-word {
                  height: 24px;
                  border: 1px solid #ccc;
                  color: #999;
                  border-radius: 2px;
                  padding: 0px 8px;
                  line-height: 24px;
                }

                .right-time {
                  color: #999999;
                  margin-left: 30px;

                  .icon-bottom {
                    display: inline-block;
                    margin-right: 8px;
                  }
                }
              }
            }
          }

          li:nth-child(-n+5) {
            border-bottom: 1px solid #dce4eb;
          }
        }

        &::before,
        &::after {
          content: '';
          position: absolute;
          top: 0;
          z-index: 2;
          display: block;
          width: 48px;
          height: 410px;
          background-repeat: no-repeat;
        }

        &::before {
          left: 0;
          background-image: url(../../assets/images/index/card02-left.png);
        }

        &::after {
          right: 0;
          background-image: url(../../assets/images/index/card02-right.png);
        }
      }

    }


  }

  /* 查看更多按钮样式 */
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
      background-color: var(--el-color-primary);
      color: #fff;
    }

    .is-disabled:hover {
      background-color: #ebf5ff;
      color: #9fceff;
    }
  }

}
</style>
