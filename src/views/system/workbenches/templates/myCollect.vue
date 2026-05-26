<template>
  <!-- 我的收藏组件 -->
  <div class="com-collect">
    <!-- 操作按钮区域：在访问页面隐藏 -->
    <div class="component-config" v-if="!isRedirectReport">
      <el-dropdown placement="bottom-end" popper-class="dropdown-menu" :teleported="false">
        <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
        <template #dropdown>
          <el-dropdown-menu>
            <!-- 删除选项 -->
            <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">删除组件</el-button></el-dropdown-item>
            <!-- 反馈选项 -->
            <el-dropdown-item @click.stop="showFeedback"><el-button link type="primary">反馈</el-button></el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <!-- 展示内容区域 -->
    <el-tabs v-model="activeName" class="common-tabs" v-loading="loading">
      <!-- 收藏列表标签页 -->
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :label="item.title" :name="item.name">
        <!-- 自定义标签页标题（支持编辑） -->
        <template #label>
          <span class="custom-tabs-label">
            <!-- 组件标题显示 -->
            <span v-if="!editable">{{compTitle}}</span>
            <!-- 组件标题编辑输入框：在访问页面隐藏 -->
            <el-input v-model="compTitle" placeholder="请输入" @blur="changeInput" @keyup.enter="changeInput" v-if="editable && !isRedirectReport"  />
            <!-- 编辑图标：在访问页面隐藏 -->
            <i class="iconfont icon-mingchengbianji" @click="editable = !editable;" v-if="!isRedirectReport"></i>
          </span>
        </template>
        <!-- 收藏列表内容 -->
        <ul class="collect-list">
          <!-- 一级收藏项 -->
          <li v-for="(item, index) in collectList" :key="index">
            <div class="item-title">
              <span>
                <!-- 一级图标 -->
                <img src="@/assets/images/tianhe/u15625.svg" alt="" />
                <!-- 名称过长时显示省略号和提示 -->
                <el-tooltip effect="dark" v-if="item.name?.length > 15" :content="item.name" placement="top">
                  <span>{{ item.name.substring(0,15) }}...</span>
                </el-tooltip>
                <!-- 名称正常显示 -->
                <span v-else>{{item.name}}</span>
              </span>
            </div>
            <!-- 二级收藏项（子项） -->
            <ul v-if="!!item.children">
              <li v-for="(item1, index1) in item.children" :key="index1">
                <div class="item-title item1">
                  <span>
                    <!-- 二级图标 -->
                    <img src="@/assets/images/tianhe/u15628.svg" alt="" />
                    <!-- 名称过长时显示省略号和提示 -->
                    <el-tooltip effect="dark" v-if="item1.title?.length > 15" :content="item1.title" placement="top">
                      <span @click="handleTreeNodeClick(item1)">{{ item1.title.substring(0,15) }}...</span>
                    </el-tooltip>
                    <!-- 名称正常显示 -->
                    <span @click="handleTreeNodeClick(item1)" v-else>{{item1.title}}</span>
                  </span>
                </div>
              </li>
            </ul>
          </li>
        </ul>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
// 导入依赖和工具函数
import { getHomeCollectList } from "@/api/system/home"; // 获取首页收藏列表API
import { onMounted, defineProps } from "vue"; // Vue Composition API
import eventBus from '@/utils/eventBus'; // 事件总线
import router from "@/router"; // 路由实例
import useLanguage from "@/configs/language"; // 国际化语言配置
import { encrypt } from '@/utils/jsencrypt'; // 加密工具
const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex'; //报表详情页路由（只读模式）

// 组件属性定义
const props = defineProps({
  width: {
    type: Number,
    default: ''
  },
  info: {
    type: Object,
    default: () => {
      return {}
    }
  }
});

// 事件定义
const emit = defineEmits(['delete','change']);

// 国际化语言配置
const { getLangLabel } = useLanguage();

// 响应式数据定义
const activeName = ref('collect'); // 当前激活的标签页名称
const tabList = [
  {
    name: 'collect',
    title: computed(() => getLangLabel('DATA-COMMON-0093')), // 收藏标签页标题
  }
];
const compTitle = ref(''); // 组件标题
const editable = ref(false); // 标题编辑状态
const collectList = ref<any>([]); // 收藏列表数据
const loading = ref(false); // 加载状态

// 初始化方法：加载收藏数据
const init = () => {
  loading.value = true;
  getHomeCollectList().then(res => {
    collectList.value = res.data;
  }).catch(err => {
    console.log(err);
  }).finally(() => {
    loading.value = false;
  });
}

// 标题编辑处理方法
const changeInput = (e:any) => {
  console.log(e.target.value,'input===============');
  editable.value = false;
  props.info.title = e.target.value;
  emit('change',props.info);
};

// 树节点点击处理方法：跳转到报表详情页
const handleTreeNodeClick = (data:any) => {
  const { reportId, cycleId, cycleValue, langConfigId, langType } = data;
  const params = encrypt(JSON.stringify({
    reportId: reportId,
    cycleId: cycleId,
    cycleValue: cycleValue,
    langConfigId: langConfigId,
    queryType: '1',
    langType: langType,
    form:'workspace'
  }));
  const href = router.resolve({
    path: `/viewReport/see`,
    query: { p: params }
  }).href;
  window.open(href, "_blank");
};

// 交互操作方法
// 删除组件
const handleDelete = () => {
  emit('delete',props.info.i);
}

// 显示反馈对话框
const showFeedback = () => {
  eventBus.emit('showFeedbackDialog', {moduleId : '1'});
};

// 生命周期钩子
// 组件挂载后初始化
onMounted(() => {
  compTitle.value = props.info.title;
  init();
})
</script>

<style lang="scss" scoped>
// 全局样式重置
* {
  margin: 0;
  padding: 0;
}

// 组件主容器样式
.com-collect {
  position: relative;
  z-index: 1000;
  height: 100%;
  overflow: hidden;
  padding: 20px;
  background: #fff;
  box-sizing: border-box;
  border-radius: 12px;

  // 移除焦点轮廓
  :focus-visible {
    outline: none !important;
  }

  // 操作按钮容器样式
  .opr-btns-cont {
    position: absolute;
    z-index: 1000;
    right: 0;
    top: 0;
  }

  // 树形组件样式
  .el-tree {
    height: 100%;
    overflow: auto;
    margin-top: 0;
  }
}

// 标签页组件样式
.el-tabs {
  // 标签页头部样式
  :deep(.el-tabs__header) {
    margin-bottom: 0;
    margin-left: 0;
    box-shadow: none;
  }

  // 标签页内容样式
  :deep(.el-tabs__content) {
    margin-top: 12px;
    background: #fff;
  }

  // 标签页面板样式
  :deep(.el-tab-pane) {
    height: 100%;
  }

  // 导航标签下划线样式
  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }

  // 标签页项样式
  :deep(.el-tabs__item) {
    height: 32px;
    font-family: PingFangSC-Medium, "PingFang SC Medium", "PingFang SC";
    font-weight: 500;
    font-size: 16px;

    // 第二个标签页的左边距
    &:nth-child(2) {
      padding-left: 0 !important;
    }

    // 最后一个标签页的右边距
    &:last-child {
      padding-right: 20px !important;
    }
  }

  // 激活和悬停状态样式
  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    background-color: transparent;
    color: #333;
  }

  // 激活标签页指示条样式
  :deep(.el-tabs__active-bar) {
    height: 0;
  }
}

// 自定义标签页标题样式
.custom-tabs-label {
  .el-input {
    height: 25px;
    margin-right: 10px;
  }
}

// 通用标签页样式
.common-tabs {
  height: 100%;
  >:deep(.el-tabs__header) {
    margin-top: 0;
    .el-tabs__item {
      height: 25px;
      padding: 0 !important;
      margin-right: 10px;
      font-size: 18px;
      font-family: Arial, Arial-Bold;
      font-weight: Bold;
      color: #333333;
      line-height: 21px;
      letter-spacing: 2.61px;
      cursor: default;
      border: unset !important;
      background: unset !important;
    }
    .el-tabs__nav-wrap:after {
      height: 0;
    }
  }
}

// 组件配置区域样式
.component-config {
  position: absolute;
  right: 20px;
  top: 22px;
  z-index: 99999;
  text-align: right;
  .el-dropdown {
    margin-top: 3px;
  }
}

// 收藏列表样式
.collect-list {
  height: 100%;
  overflow-x: auto;
  >li {
    .item-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      white-space: nowrap;
      font-size: 14px;
      color: #333;
      line-height: 32px;
      >span:first-of-type {
        >img {
          width: 16px;
          height: 16px;
          margin: -3px 6px 0 0;
        }
      }
      >.iconfont {
        cursor: pointer;
        font-size: 14px;
        color: #666;
      }
      // 二级项样式
      &.item1 {
        padding-left: 24px;
        >span {
          cursor: pointer;
        }
      }
    }
  }
}

// 滚动条样式
::-webkit-scrollbar-thumb {
  background-color: rgb(144 147 153 / 20%);
}
</style>
