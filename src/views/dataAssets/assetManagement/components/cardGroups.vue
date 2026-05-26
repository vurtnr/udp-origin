<template>
  <!-- 卡片组容器 -->
  <div class="card-group">
    <el-row :gutter="20">
      <!-- 总数卡片 -->
      <el-col :span="4">
        <div className="item-card">
          <dl>
            <dt>
              <span className="bg-primary">
                <i className="iconfont icon-zongshu2" />
              </span>
              总数
            </dt>
            <dd>{{ cardData.assetsTotal }}</dd>
          </dl>
        </div>
      </el-col>
      <!-- 上线卡片 -->
      <el-col :span="4">
        <div className="item-card">
          <dl>
            <dt>
              <span className="bg-green">
                <i className="iconfont icon-shangxian" />
              </span>
              上线
            </dt>
            <dd>{{ cardData.onlineTotal }}</dd>
          </dl>
        </div>
      </el-col>
      <!-- 下线卡片 -->
      <el-col :span="4">
        <div className="item-card">
          <dl>
            <dt>
              <span className="bg-orange">
                <i className="iconfont icon-xiaxian" />
              </span>
              下线
            </dt>
            <dd>{{ cardData.offlineTotal }}</dd>
          </dl>
        </div>
      </el-col>
      <!-- 未发布卡片 -->
      <el-col :span="4">
        <div className="item-card">
          <dl>
            <dt>
              <span className="bg-deep">
                <i className="iconfont icon-weifabu" />
              </span>
              未发布
            </dt>
            <dd>{{ cardData.toPubTotal }}</dd>
          </dl>
        </div>
      </el-col>
      <!-- 失效卡片 -->
      <el-col :span="4">
        <div className="item-card">
          <dl>
            <dt>
              <span className="bg-grey">
                <i className="iconfont icon-shixiao1" />
              </span>
              失效
            </dt>
            <dd>{{ cardData.invalidTotal }}</dd>
          </dl>
        </div>
      </el-col>
      <!-- 操作按钮卡片 -->
      <el-col :span="4">
        <div className="item-card">
          <div>
            <el-button type="text" size="small">手动更新</el-button>
          </div>
          <div>
            <el-button type="text" size="small">更新日志</el-button>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
/**
 * 组件属性定义
 */
const props = defineProps({
  cardData: {
    type: Object,
    default: () => {
      return {
        assetsTotal: 0, // 资产总数
        invalidTotal: 0, // 无效资产数
        offlineTotal: 0, // 下线资产数
        onlineTotal: 0, // 上线资产数
        toPubTotal: 0 // 未发布资产数
      }
    }
  }
});
</script>

<style scoped lang="scss">
/* 卡片组容器样式 */
.card-group {
  margin-bottom: 10px;

  /* 卡片项样式 */
  .item-card {
    height: 100%;
    border: 1px solid #e4e4e4;
    padding: 15px 10px;

    /* 卡片内容布局 */
    dl {
      display: flex;
      justify-content: space-between;
      align-items: center;

      /* 卡片标题样式 */
      dt {
        color: #999;
        line-height: 40px;
        font-size: 12px;

        /* 图标容器样式 */
        span {
          width: 40px;
          height: 40px;
          line-height: 40px;
          float: left;
          text-align: center;
          border-radius: 3px;
          margin-right: 5px;

          /* 图标样式 */
          i {
            font-size: 24px;
            color: #fff;
          }
        }
      }

      /* 背景颜色样式 */
      .bg-primary {
        background: #1e62ff !important; /* 总数卡片背景色 */
      }

      .bg-orange {
        background: #f90 !important; /* 下线卡片背景色 */
      }

      .bg-green {
        background: #0c6 !important; /* 上线卡片背景色 */
      }

      .bg-deep {
        background: #7d82a8 !important; /* 未发布卡片背景色 */
      }

      .bg-grey {
        background: #ccc !important; /* 失效卡片背景色 */
      }
    }
  }

  /* 最后一个卡片（操作按钮卡片）样式 */
  :last-child {
    .item-card {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
  }
}
</style>
