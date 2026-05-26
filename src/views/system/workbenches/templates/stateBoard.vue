<template>
  <div class="com-states">
    <!--操作按钮-->
    <!-- <div class="component-config">
      <span class="more-info" @click="goToMore" v-if="!stateVisible">更多<img src="@/assets/images/tianhe/u489.svg" /></span>
      <el-popover
        ref="popoverRef"
        :visible="popoverVisible"
        title=""
        placement="bottom-end"
        popper-class="state-popover"
        width="168"
      >
        <template #reference><el-button link type="primary" v-if="stateVisible" @click="drawer = true;">切换报表</el-button></template>
        <template #default>
          <p>您可以在这里切换报表</p>
          <el-button type="primary" plain size="small" @click="closePopover">知道了</el-button>
        </template>
      </el-popover>
      <el-button link type="primary" @click="goToCollect">我收藏的报表</el-button>
      <el-dropdown placement="bottom-end" popper-class="dropdown-menu" :teleported="false">
        <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">删除组件</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="showFeedback"><el-button link type="primary">反馈</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="handleOpenChooseUser" v-if="stateVisible"><el-button link type="primary">分享</el-button></el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div> -->
    <!-- 操作按钮区域：在访问页面隐藏 -->
    <div class="component-config" v-if="!isRedirectReport">
      <el-popover
        ref="popoverRef"
        :visible="popoverVisible"
        title=""
        placement="bottom-end"
        popper-class="state-popover"
        width="172"
        :teleported="false"
      >
        <template #reference><el-button link type="primary" @click="drawer = true;">{{ getLangLabel('WB-INDEX-STATE-0001') }}</el-button></template>
        <template #default>
          <p>{{ getLangLabel('WB-INDEX-STATE-0002') }}</p>
          <el-button type="primary" plain size="small" @click="closePopover">{{ getLangLabel('WB-INDEX-STATE-0003') }}</el-button>
        </template>
      </el-popover>
      <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" :teleported="true">
        <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{ getLangLabel('WB-INDEX-RP-0004') }}</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="showFeedback"><el-button link type="primary">{{ getLangLabel('WB-INDEX-RP-0005') }}</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="handleOpenChooseUser"><el-button link type="primary">{{ getLangLabel('WB-INDEX-STATE-0004') }}</el-button></el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <!--展示内容-->
    <!-- <el-tabs v-model="activeName" class="common-tabs" v-loading="loading">
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :label="item.title" :name="item.name">
        <ul class="state-list" v-if="!stateVisible">
          <li v-for="(state, index) in stateList" :key="index">
            <p>
              <img src="../../../../assets/images/tianhe/u902.svg" width="24" height="24" />
              <el-tooltip effect="dark" v-if="state.serviceTitle.length > 15" :content="state.serviceTitle" placement="top">
                <span @click="openIframe(state)">{{ state.serviceTitle.substring(0,15) }}...<el-icon><ArrowRightBold /></el-icon></span>
              </el-tooltip>
              <span @click="openIframe(state)" v-else>{{ state.serviceTitle }}<el-icon><ArrowRightBold /></el-icon></span>
            </p>
            <ol style="height: 22px;">
              <li v-for="(tag, index) in state.busOrgName" :key="index" class="tag-line tag-line__blue">
                <el-tooltip effect="dark" v-if="tag.length > 3" :content="tag" placement="top">
                  <span>{{ tag.substring(0,2) }}...</span>
                </el-tooltip>
                <span v-else>{{ tag }}</span>
              </li>
            </ol>
          </li>
        </ul>
        <p class="bottom-text" v-if="!stateVisible">
          <img src="../../../../assets/images/tianhe/u1015.svg" width="64" height="64" >
          <el-divider>点击报表 · 快速访问</el-divider>
        </p>
        <div class="state-iframe" v-if="stateVisible">
          <iframe :src="currentState.originLink" width="100%" height="100%" frameborder="0" id="screenEle"></iframe>
        </div>
        <el-drawer v-model="drawer" direction="rtl" class="state-drawer">
          <template #header>
            <div>
              <span>报表</span>
              <span class="more-info" @click="goToMore" v-if="stateVisible">更多<img src="@/assets/images/tianhe/u489.svg" /></span>
            </div>
          </template>
          <ul class="state-list" v-if="stateVisible">
            <li v-for="(state, index) in stateList" :key="index" :class="state.serviceId == currentState.serviceId ? 'state-active':''">
              <p>
                <img src="../../../../assets/images/tianhe/u902.svg" width="24" height="24" />
                <el-tooltip effect="dark" v-if="state.serviceTitle.length > 15" :content="state.serviceTitle" placement="top">
                  <span @click="openIframe(state)">
                    {{ state.serviceTitle.substring(0,15) }}...
                  </span>
                </el-tooltip>
                <span @click="openIframe(state)" v-else>{{ state.serviceTitle }}</span>
                <span @click="handleSetTop(state,state.topFlag == '1' ? 'false':'true')">{{ state.topFlag == '1' ? '取消置顶':'置顶' }}</span>
              </p>
              <ol style="height: 22px;">
                <li v-for="(tag, index) in state.busOrgName" :key="index" class="tag-line tag-line__blue">
                  <el-tooltip effect="dark" v-if="tag.length > 3" :content="tag" placement="top">
                    <span>{{ tag }}</span>
                  </el-tooltip>
                  <span v-else>{{ tag }}</span>
                </li>
              </ol>
            </li>
          </ul>
        </el-drawer>
      </el-tab-pane>
    </el-tabs> -->
    <el-tabs v-model="activeName" class="common-tabs" v-loading="loading">
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :label="item.title.value" :name="item.name">
        <div class="state-iframe" v-if="radioType == 'common'">
          <iframe :src="iframeSrc" :key="iframeKey" width="100%" height="100%" frameborder="0" id="screenEle"></iframe>
        </div>
        <div class="state-iframe" v-if="radioType == 'collect'">
          <iframe :src="iframeSrc" :key="iframeKey" width="100%" height="100%" frameborder="0" id="screenEle"></iframe>
        </div>
        <!-- <div class="state-iframe" style="display: flex;align-items: center;" v-if="radioType == 'collect' && currentState.authFlag !== '2'">
          <p style="width: 100%;text-align: center;font-size: 18px;">
            <span v-if="flag == '0'">{{ currentState.serviceTitle }}：该报表已下架</span>
            <span v-if="flag == '1'">{{ currentState.serviceTitle }}：您暂无该报表权限，请申请<span style="color: #1e62ff;cursor: pointer;" @click="goToLink">【{{ currentState.serviceTitle }}】</span>后再进行使用</span>
          </p>
        </div> -->
        <el-drawer v-model="drawer" direction="rtl" class="state-drawer">
          <template #header>
            <div>
              <span>{{ getLangLabel('WB-INDEX-STATE-0007') }}</span>
              <!-- <span class="more-info" @click="goToMore" v-if="stateVisible">更多<img src="@/assets/images/tianhe/u489.svg" /></span> -->
            </div>
          </template>
          <div class="state-list-wrap">
            <div class="top">
              <el-radio-group v-model="radioType" @change="handleNavChange">
                <el-radio-button :label="getLangLabel('WB-INDEX-RP-0032')" value="common" />
                <el-radio-button :label="getLangLabel('WB-INDEX-RP-0033')" value="collect" />
              </el-radio-group>
              <span class="more-info" @click="goToMore">{{getLangLabel('WB-INDEX-RP-0003')}}<i class="iconfont icon-arrow-right-up-box-line"></i></span>
            </div>
            <ul class="state-list">
              <li v-for="(state, index) in stateList" :key="index" :class="state.serviceId == currentState.serviceId ? 'state-active':''">
                <p>
                  <img src="../../../../assets/images/tianhe/u902.svg" width="24" height="24" v-if="theme == 'blue' || theme == 'black'" />
                  <img src="../../../../assets/images/theme-green/u902.svg" width="24" height="24" v-if="theme == 'green'" />
                  <img src="../../../../assets/images/theme-orange/u902.svg" width="24" height="24" v-if="theme == 'orange'" />
                  <img src="../../../../assets/images/theme-red/u902.svg" width="24" height="24" v-if="theme == 'red'" />
                  <el-tooltip effect="dark" v-if="state.serviceTitle.length > 15" :content="state.serviceTitle" placement="top">
                    <span @click="openIframe(state)">
                      {{ state.serviceTitle.substring(0,15) }}...
                    </span>
                  </el-tooltip>
                  <span @click="openIframe(state)" v-if="state.serviceTitle?.length <= 15">{{ state.serviceTitle }}</span>
                  <span @click="handleSetTop(state,state.topFlag == '1' ? 'false':'true')" v-if="radioType == 'common'">{{ state.topFlag == '1' ? '取消置顶':'置顶' }}</span>
                  <span @click="handleCollect(state)" v-if="radioType == 'collect'">{{ getLangLabel('WB-INDEX-STATE-0008') }}</span>
                </p>
              </li>
            </ul>
          </div>
        </el-drawer>
      </el-tab-pane>
    </el-tabs>
    <select-user ref="selectRef" type="qx" />
  </div>
</template>
<script setup lang="ts">
import { getSysServList,serviceCancelTopping,serviceTopping } from '@/api/system/home/index';
import { getStatementCollectList, collect } from '@/api/myCollect/myCollect';
import SelectUser from "./selectUser.vue";
import { onMounted, defineProps } from "vue";
import eventBus from '@/utils/eventBus';
import useHomeStore from '@/store/modules/home';
import useSettingsStore from '@/store/modules/settings';
import { ComponentInternalInstance } from 'vue';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
const homeStore = useHomeStore()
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
const emit = defineEmits(['delete']);
const router = useRouter();
const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex'; //报表详情页路由（只读模式）
const theme = computed(() => { return useSettingsStore().theme });
const activeName = ref('stateboard')
const tabList = [
  {
    name: 'stateboard',
    title: computed(() => getLangLabel('WB-INDEX-STATE-0007')),
  }
];
const stateList = ref<any>([]);
const loading = ref(false);
const drawer = ref(false);
const radioType = ref('common');
const popoverVisible = ref(false);
const currentState = ref<any>({});
const selectRef = ref(SelectUser);
const popoverRef = ref<any>();
const iframeSrc = ref('');
const iframeKey = ref(1);
const flag = ref('');
const init = async() => {
  loading.value = true;
  await getSysServList({ pageNum: 1, pageSize: 20, categoryIdLevel0: '0', labelId: '0' }).then(res => {
    stateList.value = res.rows;
    currentState.value = res.rows[0];
    iframeSrc.value = currentState.value.originLink;
    if(homeStore.$state.popoverIsVisible) {
      popoverVisible.value = true;
    } else {
      popoverVisible.value = false;
    }
  }).catch(err => {
    console.log(err);
  }).finally(() => {
    loading.value = false;
  });
}

const openIframe = (state: any) => {
  // if(homeStore.$state.popoverIsVisible) {
  //   popoverVisible.value = true;
  // }
  // if(stateVisible.value) {
  //   currentState.value = state;
  //   return;
  // }
  currentState.value = state;
  //stateVisible.value = true;
  //popoverVisible.value = true;
}

const handleCollect = async (state: any) => {
  await proxy?.$modal.confirm(`${getLangLabel('WB-INDEX-STATE-0011')}：“${state.serviceTitle}”${getLangLabel('WB-INDEX-STATE-0012')}？`);
  await collect({busiId:state.serviceId, type: '1'});
  proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-STATE-0013'));
  loading.value = true;
  await getStatementCollectList({ pageNum: 1, pageSize: 20, isAsc: 'desc' }).then(res => {
    stateList.value = res.rows;
    // if(currentState.value.serviceId == state.serviceId) {
    //   currentState.value = res.rows[0];
    //   iframeSrc.value = currentState.value.originLink;
    // }
  }).catch(err => {
    console.log(err);
  }).finally(() => {
    loading.value = false;
  });
};

const handleSetTop = (state: any,isSetTop: string) => {
  if(isSetTop == 'true') {
    serviceTopping({
      serviceId: state.serviceId
    }).then(res => {
      if(res.code == 200) {
        init();
      }
    }).catch(err => {
      console.log(err);
    })
  } else {
    serviceCancelTopping({
      serviceId: state.serviceId
    }).then(res => {
      if(res.code == 200) {
        init();
      }
    }).catch(err => {
      console.log(err);
    })
  }
}

const handleDelete = () => {
  emit('delete',props.info.i);
  homeStore.setPopoverIsVisible(true);
}

const handleNavChange = async(val: string) => {
  loading.value = true;
  if(val == 'common') {
    await getSysServList({ pageNum: 1, pageSize: 20, categoryIdLevel0: '0', labelId: '0' }).then(res => {
      stateList.value = res.rows;
    }).catch(err => {
      console.log(err);
    }).finally(() => {
      loading.value = false;
    });
  } else {
    await getStatementCollectList({ pageNum: 1, pageSize: 20, isAsc: 'desc' }).then(res => {
      stateList.value = res.rows;
    }).catch(err => {
      console.log(err);
    }).finally(() => {
      loading.value = false;
    });
  }
}

const handleOpenChooseUser = () => {
  console.log('selectRef.value', selectRef.value)
  exitFullscreen();
  selectRef.value.show(currentState.value.serviceId,'state');
}

const goToMore = () => {
  if(radioType.value == 'common') {
    const href = router.resolve({
      path: '/data-market',
      query: { type: '1', busiType: '1' }
    }).href;
    window.open(href, "_blank");
  } else {
    const href = router.resolve({
      path: '/collect/myCollect'
    }).href;
    window.open(href, "_blank");
  }
}

const handleScroll = () => {
  const popoverInstance = popoverRef.value;

  if (popoverInstance && popoverInstance.showPopper) {
    // 如果悬浮框正在显示，则调用 updatePopper 更新位置
    popoverInstance.updatePopper();
  }
}

const handleVisible = (visible:any) => {
  if (visible) {
    exitFullscreen();
  }
};

const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

const showFeedback = () => {
  if(currentState.value.serviceId) {
    eventBus.emit('showFeedbackDialog', {moduleId : '0', busiId: currentState.value.serviceId, type: '1'});
  } else {
    eventBus.emit('showFeedbackDialog', {moduleId : '1'});
  }
};

const closePopover = () => {
  homeStore.setPopoverIsVisible(false);
  popoverVisible.value = false;
}

const goToLink = () => {
  const href = router.resolve({
    path: '/subscription/detail',
    query: { id: currentState.value.serviceId, pageType: 'market' },
  }).href;
  window.open(href, "_blank");
}

watch(() => currentState.value, (newVal) => {
  iframeSrc.value = newVal.originLink;
  iframeKey.value++;
  if(radioType.value == 'collect' && currentState.value.authFlag !== '2') {
    // 报表名称：您暂无该报表权限，请申请【链接报表详情】后再进行使用
    flag.value = '1';
  } else {
    flag.value = '';
  }
});

onMounted(() => {
  init();
  // 监听全局滚动事件
  window.addEventListener('scroll', handleScroll);
})
onUnmounted(() => {
  // 移除全局滚动事件监听
  window.removeEventListener('scroll', handleScroll);
})
</script>
<style lang="scss">
@import '@/assets/styles/variables.module.scss';
.state-popover {
  background-color: var(--el-color-primary) !important;
  border-radius: 3px !important;
  text-align: right;
  color: #fff !important;
  .el-popper__arrow:before {
    background: var(--el-color-primary) !important;
    border-color: var(--el-color-primary) !important;
  }
  .el-button:hover {
    background-color: #fff !important;
    color: var(--el-color-primary) !important;
  }
}
.state-drawer {
  width: 380px !important;
  z-index: inherit;
  border-radius: 0 12px 12px 0;
  .el-drawer__body {
    padding: 16px;
  }
  .state-list-wrap {
    .top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      .more-info {
        margin-right: 0;
        font-size: 13px;
      }
    }
    .state-list {
      padding: 0 !important;
      >li {
        width: 100% !important;
        >p:first-of-type {
          position: relative;
          >span:last-child {
            width: unset !important;
            position: absolute;
            right: 0;
            text-decoration: underline;
            color: var(--el-color-primary) !important;
            cursor: pointer;
          }
        }
        // .iconfont {
        //   font-size: 24px;
        //   color: var(--el-color-primary);
        // }
      }
      .state-active {
        > p:first-of-type > span:first-of-type {
          color: var(--el-color-primary) !important;
          font-weight: bold;
        }
      }
    }
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.com-states {
  position: relative;
  z-index: 1000;
  height: 100%;
  overflow: hidden;
  padding: 20px;
  background: #fff;
  //background: linear-gradient(0deg, #ffffff 0%, #ffffff 89%, #f3f8ff 100%, #f3f8ff 100%);
  box-sizing: border-box;
  //border: 1px solid #e6e6e6;
  border-radius: 12px;
  //box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);

  .state-iframe {
    position: relative;
    height: 100%;
  }

  :focus-visible {
    outline: none !important;
  }

  :deep(.el-overlay) {
    z-index: 99999 !important;
    border-radius: 12px;
  }

  .state-list {
    display: inline-flex;
    flex-wrap: wrap;
    width: 100%;
    //gap: 20px;
    padding: 20px 0 20px 20px;
    //background-color: #f5f9fe;
    border: none;
    border-radius: 0px;
    >li {
      width: calc(33.33% - 20px);
      // display: flex;
      // justify-content: space-between;
      // align-items: center;
      background-color: #fff;
      padding: 12px 0;
      border-bottom: 1px solid #e7e9ec;
      //border-radius: 8px;
      >p:first-of-type {
        display: flex;
        margin-bottom: 0;
        >span {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-left: 10px;
          cursor: pointer;
          font-family: 'PingFangSC-Regular', 'PingFang SC';
          font-weight: 400;
          font-size: 14px;
          color: #333333;
        }
      }
      >ol {
        display: block;
        width: 100%;
        margin-left: 32px;
        >li {
          display: inline-block;
        }
      }
    }
  }

  .bottom-text {
    width: 100%;
    text-align: center;
    margin: 100px 0;
    .el-divider--horizontal {
      width: 50%;
      margin: 30px auto 0 !important;
    }
    :deep(.el-divider__text) {
      background-color: #f5f9fe !important;
    }
  }
}

.el-tabs {
  height: 100%;
  :deep(.el-tabs__header) {
    margin-bottom: 0;
    margin-left: 0;
    //border: 2px solid #fff;
    box-shadow: none;
  }

  :deep(.el-tabs__content) {
    margin-top: 20px;
    background: #fff;
    //border-radius: 6px;
  }

  :deep(.el-tab-pane) {
    height: 100%;
    // overflow-y: auto;
    // overflow-x: hidden;
    // background-color: #f5f9fe;
  }

  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }

  :deep(.el-tabs__item) {
    height: 32px;
    font-family: PingFangSC-Medium, "PingFang SC Medium", "PingFang SC";
    font-weight: 500;
    font-size: 16px;

    &:nth-child(2) {
      padding-left: 0 !important;
    }

    &:last-child {
      padding-right: 20px !important;
    }
  }

  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    background-color: transparent;
    //border-color: unset;
    color: #333;
    //background: url(../../../../assets/images/tianhe/u266_selected.png) no-repeat;
    //background-size: 100% 100%;
  }

  :deep(.el-tabs__active-bar) {
    height: 0;
  }
}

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

.component-config {
  position: absolute;
  right: 20px;
  top: 22px;
  z-index: 99999;
  width: calc(100% - 115px);
  display: flex;
  justify-content: flex-end;
  .el-dropdown {
    margin-top: 3px;
  }
  .el-button {
    margin-right: 12px;
  }
}
.more-info {
  margin-right: 12px;
  cursor: pointer;
  color: var(--el-color-primary);
  >.iconfont {
    margin-left: 2px;
    vertical-align: middle;
  }
}
.tag-line {
  height: 20px !important;
  line-height: 18px !important;
  color: var(--el-color-primary) !important;
  background-color: var(--el-color-bg-light) !important;
  border-radius: 4px !important;
  padding: 0 3px!important;
  margin-right: 5px!important;
  border: 1px solid var(--el-color-bg-light) !important;
  font-size: 13px;
}
</style>
