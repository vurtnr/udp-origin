<template>
  <!-- 我的订阅页面主容器 -->
  <div class="my-subscription">
    <!-- 页面标题卡片组件，使用路由元信息中的标题 -->
    <TitleCard :use-title="route.meta.title" title-desc />
    <!-- 用户表格合并面板容器 -->
    <div class="user-table merge-panel">
      <div class="content">
        <!-- 内容区域容器 -->
        <div class="content-class">
          <!-- 导航区域容器 -->
          <div class="content-nav">
            <!-- 左侧导航：导航类型选择（上会报告/天玑报表） -->
            <div class="content-nav-left">
              <!-- 导航类型单选按钮组，当前激活类型响应式绑定 -->
              <el-radio-group v-model="activeType" size="large" @change="handleNavChange">
                <!-- 上会报告选项 -->
                <el-radio-button label="上会报告" value="report" />
                <!-- 天玑报表选项 -->
                <el-radio-button label="天玑报表" value="sheet" />
              </el-radio-group>
            </div>
            <!-- 右侧导航：标签页选择（我订阅的/我发布的） -->
            <div class="content-nav-right">
              <!-- 标签页名称单选按钮组，当前激活名称响应式绑定 -->
              <el-radio-group v-model="activeName" @change="handleTypeChange">
                <!-- 我订阅的选项 -->
                <el-radio-button label="我订阅的" value="first" />
                <!-- 我发布的选项 -->
                <el-radio-button label="我发布的" value="second" />
              </el-radio-group>
            </div>
          </div>
          <!-- 内容主体区域，根据激活的标签页显示对应组件 -->
          <div class="content-body">
            <!-- 我订阅的报告组件，当激活名称为'first'时显示 -->
            <report v-if="activeName == 'first'" />
            <!-- 我发布的声明组件，当激活名称为'second'时显示 -->
            <statement v-if="activeName == 'second'" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
// 以下导入的组件暂时被注释掉，可能用于未来的功能扩展
// import myReport from '@/views/dataReport/components/myReport.vue';
// import mySubscription from '@/views/dataReport/components/mySubscription.vue';

// 导入我订阅的报告组件
import report from './report.vue';
// 导入我发布的声明组件
import statement from './components/statement.vue';

// 获取当前路由信息，用于读取页面标题等元信息
const route = useRoute();
// 获取路由器实例，用于页面跳转功能
const router = useRouter();

// 当前激活的导航类型，默认为'天玑报表'
const activeType = ref<any>('sheet'); // any - 当前激活的导航类型字符串
// 当前激活的标签页名称，默认为'我订阅的'
const activeName = ref<any>('first'); // any - 当前激活的标签页名称字符串

/**
 * 处理导航类型变化事件
 * @param tab - 导航类型字符串（'report' 或 'sheet'）
 * @param event - 原始事件对象
 */
const handleNavChange = (tab: any, event: any) => { // any - 导航类型字符串和事件对象
  if (tab == 'report') {
    // 如果选择的是上会报告，跳转到我的订阅页面
    router.push({ path: '/my-subscription' });
  }
}

/**
 * 处理标签页名称变化事件
 * @param tab - 标签页名称字符串（'first' 或 'second'）
 * @param event - 原始事件对象
 */
const handleTypeChange = (tab: any, event: any) => { // any - 标签页名称字符串和事件对象
  // 更新当前激活的标签页名称
  activeName.value = tab;
}

/**
 * 组件挂载后的生命周期钩子
 */
onMounted(()=> {
  // 输出路由查询参数中的名称信息（用于调试）
  console.log(route.query.name)
  // 如果路由查询参数中存在名称，则更新当前激活的标签页
  if(route.query.name) {
    activeName.value = route.query.name;
  }
})
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// 深度选择器：标题卡片组件样式重置
:deep(.title-card) {
  width: unset;
  height: 105px;
  // 移除默认背景图片
  background-image: unset !important;

  // 标题样式设置
  h5 {
    margin: 0;
    font-size: 24px;
    font-weight: 650;
    color: #171A1D;
  }
}

// 合并面板容器样式
.merge-panel {
  //margin-top: -65px;
  border: none;
  background: transparent;
}

// 深度选择器：内容区域样式
:deep(.content) {
  width: 100%;

  // 内容分类容器
  .content-class {
    position: relative;
    width: 100%;
    height: 56px;
    padding: 0 16px;
    border-radius: 6px 6px 0 0;
    background-color: #fff;

    // 导航区域布局
    .content-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;

      // 左侧导航区域
      .content-nav-left {
        // 单选按钮组样式
        .el-radio-group {

          // 单选按钮和内部文本样式重置
          .el-radio-button,
          .el-radio-button__inner {
            border: none;
            font-size: 16px;
            color: #333;
          }

          // 单选按钮内部文本样式
          .el-radio-button__inner {
            padding: 20px 30px;
          }

          // 激活状态的单选按钮样式（左侧导航）
          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            background-color: unset;
            border-color: unset;
            color: var(--el-color-primary);
            // 使用自定义选中背景图片
            background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;
            background-size: 100% 100%;
          }

          // 移除激活状态的阴影效果
          .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
            box-shadow: unset;
          }
        }
      }

      // 右侧导航区域
      .content-nav-right {
        // 单选按钮内部文本默认颜色
        .el-radio-button__inner {
          color: #333;
        }

        // 激活状态的单选按钮样式（右侧导航）
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          color: #fff;
          background-color: rgba(46, 124, 232, 1);
        }

      }

    }

  }

  // 内容主体区域样式
  .content-body {
    //width: 100%;
    //height: calc(100vh - 275px);
    margin: 20px -16px;
    border-radius: 6px;
    background-color: #fff;

    // 搜索区域样式
    .content-body__search {
      padding: 0 16px;
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171a1d;

      // 单选按钮组样式
      .el-radio-group {

        // 单选按钮和内部文本样式重置
        .el-radio-button,
        .el-radio-button__inner {
          border: none;
          font-size: 16px;
          color: #333;
        }

        // 单选按钮内部文本样式
        .el-radio-button__inner {
          padding: 20px 30px;
        }

        // 激活状态的单选按钮样式
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          background-color: unset;
          border-color: unset;
          color: var(--el-color-primary);
          // 使用自定义选中背景图片
          background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;
          background-size: 100% 100%;
        }

        // 移除激活状态的阴影效果
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          box-shadow: unset;
        }
      }

      // 段落样式
      >p {
        display: flex;
        align-items: baseline;
        padding: 12px 16px;
        margin: 0;

        // 第三个段落样式（可能用于特殊处理）
        &:nth-of-type(3) {
          //padding-top: 0;
          //border-bottom: 1px solid #f0f1f2;
        }

        // 第一个span（标签标题）
        >span {
          &:first-of-type {
            width: 80px;
            font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
            font-weight: 500;
            font-size: 14px;
            color: #171a1d;
          }

          // 最后一个span（标签内容区域）
          &:last-of-type {
            display: flex;
            align-items: center;
            gap: 25px;
            width: calc(100% - 100px);
            flex-wrap: wrap;

            // 标签样式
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

              // 选中状态的标签样式
              &.selected {
                background-color: rgba(237, 242, 249, 1);
                // color: var(--el-color-primary);
                color: rgb(46, 124, 232);
                border: 1px solid rgba(151, 193, 255, 1);
              }
            }
          }
        }
      }

      // 列表样式重置
      ul,
      li {
        list-style: none;
        margin: 0;
        padding: 0;
      }

      // 无序列表样式
      ul {
        margin-top: 16px;
        padding-right: 20px;
        text-align: right;

        // 列表项样式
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

          // 悬停状态样式
          &:hover {
            border-color: var(--el-color-primary);
            color: var(--el-color-primary);
          }
        }
      }

      // 单选按钮组样式（底部）
      .el-radio-group {
        margin-bottom: 16px;

        // 单选按钮内部文本样式
        .el-radio-button__inner {
          padding: 12px 20px;
        }

        // 激活状态的单选按钮样式（底部）
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
          //background-color: unset;
          border-radius: 0;
          border-bottom: 2px solid var(--el-color-primary);
          color: var(--el-color-primary);
          background: transparent;
        }
      }
    }

    // 内容列表区域样式
    .content-body__list {
      display: flex;
      flex-wrap: wrap;
      //justify-content: space-evenly;
      padding: 20px 10px;
      margin-top: 8px;
      border-top: 1px solid #ededed;

      // 空状态样式
      &.empty {
        height: 480px;
        padding: 60px 0;
        justify-content: center;
        text-align: center;

        // 空状态提示文字
        >p {
          width: 100%;
          margin-top: -60px;
          font-size: 14px;
        }
      }
    }

    // 分页组件样式
    .content-body__pagination {
      padding: 16px 20px 16px 0;

      // Element Plus分页组件样式调整
      .el-pagination {
        justify-content: flex-end;
      }
    }
  }
}

// Element Plus标签页组件样式重写
.el-tabs {
  // 深度选择器：标签页头部样式
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  // 深度选择器：标签页导航线条样式
  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }

  // 深度选择器：标签页项样式
  :deep(.el-tabs__item) {
    height: 56px;
    margin-left: 20px;
    font-size: 14px;

    // 第二个标签页项特殊样式
    &:nth-child(2) {
      padding-left: 20px !important;
    }

    // 最后一个标签页项特殊样式
    &:last-child {
      padding-right: 20px !important;
    }
  }

  // 深度选择器：激活和悬停状态的标签页项样式
  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    color: var(--el-color-primary);
    // 使用自定义选中背景图片
    background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;
    background-size: 100% 100%;
  }

  // 深度选择器：激活状态底部横条样式
  :deep(.el-tabs__active-bar) {
    height: 0;
  }
}

// 我的订阅页面主容器样式
.my-subscription {
  height: 100vh;
  margin: 0 -260px;
  padding: 0 260px;
  // 使用自定义背景图片
  background: url(../../assets/images/tianhe/u0.png) no-repeat;
  background-size: 100% 309px;
}
</style>