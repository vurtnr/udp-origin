<!-- 
 * 文件名称：tagTemplateList.vue
 * 文件描述：标签模板列表组件
 * 创建时间：
 * 最后修改：
 -->
<template>
  <!-- 底部列表容器，根据activeName长度添加不同的样式 -->
  <div class="bottom-list" :class="{margiTopSmall:activeName.length === 0}">
    <!-- <div>TEST:{{JSON.stringify(TEMPLATE_COFIG[cmp.tmpId.toString()])}}</div> -->
    <!-- 标签页组件 -->
    <el-tabs
      v-model="activeName"
      :class="[{'hide-tab': hideTab},'bottom-list-tabs']"
      @tab-change="handleChange"
      v-if="udpSignDefVos && Object.keys(udpSignDefVos)?.length > 0"
    >
      <!-- 标签页项 -->
      <el-tab-pane v-for="(item,idx) in udpSignDefVos" :label="item.signName" :name="item.signName" :key="idx">
        <!-- 模板组件列表 -->
        <div class v-for="(cmp,index) in item.actRptList" :key="index">
          <template v-if="cmp.udpActVos">
            <!-- 动态渲染组件 -->
            <component
              class="temp-comp"
              v-for="(cmp,index) in item.actRptList"
              :key="`${idx}_${index}`"
              :is="TEMPLATE_COFIG[cmp.tmpId.toString()].displayComp"
              :name="item.signName"
              :code="cmp.tmpId"
              :tempIdx="index"
              :activeName="activeName"
              :sourceData="cmp.udpActVos"
            />
          </template>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!--    <empty-content :desc="_desc" v-else />-->
  </div>
</template>
<script setup>
// 导入组件
import EmptyContent from './components/emptyContent.vue';
// 导入模板配置
import { TEMPLATE_COFIG } from '@/views/system/defaultconfig/config';
// 导入空状态Logo
import logoEmpty from '@/assets/logo/logo-empty-new.svg';
// 导入知识枚举
import { KnowledgeEnum } from '@/enums/KnowledgeEnum';
// 导入默认属性
import { defaultProps } from 'element-plus/es/components/select-v2/src/useProps';
// 导入Vue API
import { defineProps, computed, ref, watch } from 'vue';

// 定义组件属性
const props = defineProps({
  // UDP签名定义列表
  udpSignDefVos: {
    type: Array,
    default: () => {
      return []
    }
  },
  // 加载状态
  loading: {
    type: Boolean,
    default: true
  }
});

// 计算空状态描述
const _desc = computed(() => {
  return  props.loading ? "数据加载中" :"组件暂无数据"
})

// 计算是否隐藏标签页
const hideTab = computed(() => {
  if (props.udpSignDefVos.every((item) => item.signName == '' || !item.signName)) {
    return true;
  } else {
    return false;
  }
});

// 活跃标签名称
const activeName = ref('');
// 跳转URL
const url = ref('');

/**
 * 处理标签页切换
 * @param {string} pane - 切换到的标签页名称
 */
const handleChange = (pane) => {
  activeName.value = pane;
};

// 查看更多跳转
const onCheckMore = () => {
  window.open(url.value, '_blank');
};

// 详情跳转
const toDetail = (url) => {
  window.open(url, '_blank');
};

// 监听UDP签名定义列表变化
watch(
  () => props.udpSignDefVos,
  (val) => {
    if (val?.length > 0 && val[0]?.signName !== '') activeName.value = val[0]?.signName;
  }
);
</script>
<style lang="scss" scoped>
// 底部列表容器样式
.bottom-list {
  // 小间距样式
  &.margiTopSmall{
    margin-top: 0;
  }
  //  position: absolute;
  //top: 400px;
  width: 80%;
  //height: 659px;
  height: auto;

  // 标签页头部样式
  :deep(.el-tabs__header) {
    margin: 0 auto;
  }
  // 标签页导航滚动样式
  :deep(.el-tabs__nav-scroll) {
    text-align: center;
  }

  // 标签页导航样式
  :deep(.el-tabs__nav) {
    float: revert;
  }

  // 活跃标签样式
  :deep(.el-tabs__nav .is-active) {
    float: revert;
    color: var(--el-color-primary);
  }

  // 标签页项样式
  :deep(.el-tabs__item) {
    display: inline-block;
    margin: 0 60px 10px 60px;
    font-size: 28px;
    color: #000;

    box-sizing: border-box;
    font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
    font-weight: bold;
    line-height: 56px;
  }

  // 标签页导航包装器样式
  :deep(.el-tabs__nav-wrap:after) {
    height: 0.6px;
    background-color: rgba($color: #fff, $alpha: 0.1);
  }

  // 标签页导航包装器样式
  :deep(.el-tabs__nav-wrap:before) {
    height: 0.6px;
    content: '';
    display: block;
    transform: translateY(49px);
    background-color: rgba($color: #000, $alpha: 0.1);
  }

  // 活跃标签条样式
  :deep(.el-tabs__active-bar.is-top) {
    //background-color: #fff;
  }

  // 底部列表标签页样式
  .bottom-list-tabs {
    // 标签页内容样式
    :deep(.el-tabs__content) {
      text-align: center;
      //height: 560px;
      //margin-top: 36px;
      height: auto;
      > p {
        font-size: 14px;
        margin-bottom: 70px;
        color: #e0e9fe;
      }

      // 子标题样式
      .sub-title {
        color: #fff;
        font-size: 16px;
        font-weight: 200;
        font-family: 'PingFangSC-Thin', 'PingFang SC Thin', 'PingFang SC';
        margin-top: 0;
      }

      // 内容区域样式
      .content {
        position: relative;
        display: flex;
        height: 410px;
        margin: 0 -32px;

        // 卡片容器样式
        > div {
          background: url(../../assets/images/index/card02-middle.png) repeat-x;
          position: relative;
          padding: 18px 19px 40px 30px;
          margin: 0 48px;
          width: calc(100% - 96px);
          display: flex;
          justify-content: center;

          // 卡片悬停效果
          &:hover {
            .concrete-img {
              top: 120px;
            }
          }

          // 具体图片样式
          .concrete-img {
            width: 280px;
            height: 276px;
            position: absolute;
            left: 0%;
            top: 130px;
            transition: top 0.8s ease-in-out;
          }

          // 列表样式
          ul {
            width: 100%;
            list-style: none;
            text-align: left;

            // 列表项样式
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

              // 左侧内容样式
              .left {
                width: 60%;
                display: flex;
                align-items: center;
                // 左侧数字样式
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

                // 左侧文字样式
                .left-word {
                  font-size: 16px;
                  color: #1e1e1e;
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
              // 右侧内容样式
              .right {
                position: relative;
                float: right;
                right: 10px;

                // 右侧文字样式
                .right-word {
                  height: 24px;
                  border: 1px solid #ccc;
                  color: #999;
                  border-radius: 2px;
                  padding: 0px 8px;
                  line-height: 24px;
                }

                // 右侧时间样式
                .right-time {
                  color: #999999;
                  margin-left: 30px;

                  // 底部图标样式
                  .icon-bottom {
                    display: inline-block;
                    margin-right: 8px;
                  }
                }
              }
            }
          }

          // 列表项边框样式
          li:nth-child(-n + 5) {
            border-bottom: 1px solid #dce4eb;
          }
        }

        // 内容区域前后伪元素样式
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

        // 左侧装饰样式
        &::before {
          left: 0;
          background-image: url(../../assets/images/index/card02-left.png);
        }

        // 右侧装饰样式
        &::after {
          right: 0;
          background-image: url(../../assets/images/index/card02-right.png);
        }
      }
    }
  }

  // 更多按钮样式
  .btn-more {
    text-align: center;

    // 主按钮样式
    .el-button--primary {
      width: 108px;
      height: 40px;
      font-size: 14px;
      background: none;
      margin-top: 45px;
    }

    // 主按钮悬停样式
    .el-button--primary:hover {
      background-color: #0070ff;
      color: #fff;
    }

    // 禁用按钮悬停样式
    .is-disabled:hover {
      background-color: #ebf5ff;
      color: #9fceff;
    }
  }

  // 数据操作样式
  :deep(.data-operate) {
    height: auto;
  }
  // 轮播容器样式
  :deep(.el-carousel__container) {
    min-height: auto;
    height: 539px !important;
  }
  // 隐藏标签样式
  .hide-tab {
    :deep(.el-tabs__header) {
      display: none;
    }
  }
}
</style>
