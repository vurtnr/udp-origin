<template>
  <div class="my-subscription">
    <TitleCard :use-title="route.meta.title" title-desc></TitleCard>
    <div class="user-table merge-panel">
      <div class="content">
        <div class="content-class">
          <div class="content-body">
            <statement-combination :counter="counter" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import statementCombination from "./components/statementCombination.vue";
const route = useRoute();
const counter = ref(0);
onActivated(() => {
  if(!isFirst.value){
    counter.value += 1;
  }else{
    isFirst.value = false;
  }
})
const isFirst = ref(false)
onMounted(() => {
  isFirst.value = true
})
</script>
<script lang="ts">
export default {
  name:'ServiceCombinationManage'
}
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
:deep(.title-card) {
  width: unset;
  //height: 105px;
  background-image: unset !important;

  h5 {
    font-weight: 650;
    color: #171A1D;
  }
}

.merge-panel {
  //margin-top: -65px;
  border: none;
  background: transparent;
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

    .content-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .content-nav-left {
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

          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            background-color: unset;
            border-color: unset;
            color: var(--el-color-primary);
            background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;
            background-size: 100% 100%;
          }

          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            box-shadow: unset;
          }
        }
      }

      .content-nav-right {
        .el-radio-button__inner {
          color: #333;
        }

        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          color: #fff;
          background-color: var(--el-color-primary);
        }

      }

    }

  }

  .content-body {
    //width: 100%;
    //height: calc(100vh - 275px);
    margin: 0 -16px;
    border-radius: 6px;
    background-color: #fff;

    .content-body__search {
      padding: 0 16px;
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171a1d;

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

        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          background-color: unset;
          border-color: unset;
          color: var(--el-color-primary);
          background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;
          background-size: 100% 100%;
        }

        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          box-shadow: unset;
        }
      }

      >p {
        display: flex;
        align-items: baseline;
        padding: 12px 16px;
        margin: 0;

        >span {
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
            gap: 25px;
            width: calc(100% - 100px);
            flex-wrap: wrap;

            .el-tag {
              cursor: pointer;
              display: inline-block;
              height: 24px;
              line-height: 24px;
              padding: 0 9px;
              border: none;
              border-radius: 3px;
              // background-color: #f7f8f9;
              background-color: rgba(247, 248, 249, 1);
              font-size: 14px;
              font-family: 'PingFangSC-Regular', 'PingFang SC';
              // color: rgba(23, 26, 29, 0.8);
              color: rgba(23, 26, 29, 0.6);

              &.selected {
                background-color: var(--el-color-bg-light);
                color: var(--el-color-primary);
                border: 1px solid var(--el-color-bg-light);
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

      .el-radio-group {
        margin-bottom: 16px;

        .el-radio-button__inner {
          padding: 12px 20px;
        }

        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          //background-color: unset;
          border-radius: 0;
          border-bottom: 2px solid var(--el-color-primary);
          color: var(--el-color-primary);
          background: transparent;
        }
      }
    }

    .content-body__list {
      display: flex;
      flex-wrap: wrap;
      //justify-content: space-evenly;
      padding: 20px 10px;
      margin-top: 8px;
      border-top: 1px solid #ededed;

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

.el-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }

  :deep(.el-tabs__item) {
    height: 56px;
    margin-left: 20px;
    font-size: 14px;

    &:nth-child(2) {
      padding-left: 20px !important;
    }

    &:last-child {
      padding-right: 20px !important;
    }
  }

  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    color: var(--el-color-primary);
    background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;
    background-size: 100% 100%;
  }

  :deep(.el-tabs__active-bar) {
    height: 0;
  }
}

.my-subscription {
  height: 100vh;
  margin: 0 -260px;
  padding: 0 260px;
}
</style>
