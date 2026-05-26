<template>
  <!-- 工作台页面主容器 - 只在所有iframe加载完成后显示 -->
  <div v-if="showIndex && jubao4 && jubao5">
    <!-- 工作台主组件 - 传递页面类型、来源和状态数据 -->
    <index ref="indexPageRef" :from="props.from" :myStateData="myStateData" @refresh="init"></index>
    <div class="bottom-word" :style="`width:${appInnerWidth}px`" v-if="!fullScreen">© 天合光能股份有限公司版权所有 2024
      苏ICP备05061346号-1</div>
    <Tour></Tour>
  </div>
</template>

<script setup lang="ts">
// ==================== 导入依赖和工具函数 ====================
import index from "./index.vue"; // 导入工作台主组件
import Tour from '@/components/Tour/index.vue' // 导入新手指引组件
import { defineEmits} from 'vue'; // 导入Vue的defineEmits函数
import {getDefaultHomePage, getHomePageInfo} from "@/api/system/home"; // 导入首页API接口
import useHomeStore from '@/store/modules/home'; // 导入首页状态管理store
import useLanguage from "@/configs/language"; // 导入语言配置
const { getLangLabel } = useLanguage(); // 获取语言标签函数
import { onActivated } from "vue";
const props = defineProps({
  // 页面类型 - 默认为首页
  pageType: {
    type: String,
    default: 'index'
  },
  // 来源标识 - 用于区分页面来源
  from: {
    type: String,
    default: ''
  },
});

let route = useRoute();
let emits = defineEmits(['loaded']);
const indexPageRef = ref();
const fullScreen = computed(() => {
  return indexPageRef.value?.isFullScreen;
});
const myStateData = ref<any>({});
const indexPageKey = ref(new Date().getTime())
const homeStore = useHomeStore();
const isRefreshed = computed(() => homeStore.getRefreshed)
const showIndex = ref(false)
// 标记是否是首次 init 调用，用于区分菜单导航和保存后刷新
const isFirstInit = ref(true)
/**
 * 获取页面渲染元素|有id通过id查找|没有获取用户默认的渲染页面
 */
const init = async () => {
  if (route.query.type === 'preview') {
    myStateData.value = {
      content: {
        layout: [{
          "id": "$preview",
          "name": "CardCombination",
          "title": "复合指标卡",
          "x": 0,
          "y": 0,
          "w": 8,
          "h": 8,
          "i": 1,
          "static": false,
          "minW": 9,
          "minH": 8,
          "isOne": false,
          "info": {}
        }]
      },
      homeName: '指标卡预览',
      pageId: '$1`',
      anyDog: false,
      updateAuth: true
    };
    emits('loaded'); // 发送加载完成事件
    return;
  }
  let layoutList = []
  let { query } = route

  // 检测路由参数和追加操作参数
  const routeId = route.query.id || route.params.id;
  const hasSpecialParams = query.isZj || query.isCopyNew || query.isZjCard ||
                           query.isNewWork || query.isNewWorkBb || query.isZjBb;

  // 首次挂载且没有路由参数时，忽略 homeStore 缓存，调用 getDefaultHomePage 获取真正的默认工作台
  // 这解决了从访问页面返回首页时显示错误工作台的问题
  let id;
  if (isFirstInit.value && !routeId && !hasSpecialParams) {
    // 首次挂载且没有参数，忽略缓存
    id = '';
  } else {
    // 有参数或非首次调用（如保存后刷新），使用正常逻辑
    id = routeId || homeStore.getDefaultId;
  }
  // 标记首次 init 已完成
  isFirstInit.value = false;

  console.log(route, homeStore.getDefaultId, 'prevPageIdprevPageIdprevPageId', 'isFirstInit:', isFirstInit.value);

  //如果是指标卡详情应用为新的个人工作台  不往下执行
  if(id) {
    localStorage.setItem('prevPageId', id)
  }
  if (query.isNewWork || query.isNewWorkBb || (query.isCopyNew && query.isWork == 'false')) return
  let defaultHomePage = id ? getHomePageInfo({ id: id }) : getDefaultHomePage();

  defaultHomePage.then(res => {
    // 设置状态数据
    myStateData.value = {
      content: JSON.parse(res?.data?.content || "{}"),
      appContent: JSON.parse(res?.data?.appContent || "[]"),
      homeName: res?.data?.homeName || localStorage.getItem('visitWorkName') || null,
      homeDesc: res?.data?.homeDesc || null,
      homeType: res?.data?.homeType || null,
      pageId: res?.data?.id || null,
      anyDog: res?.data?.anyDog || null,
      updateAuth: res?.data?.updateAuth || true
    };
    homeStore.setSelfHomePage(res?.data?.isSelfHomePage);
    homeStore.setDefaultId(res?.data?.id);
    homeStore.setPageTitle(myStateData.value.homeName)
    // 存储接口返回的 homeType 到 store，供子组件使用
    homeStore.setHomeType(res?.data?.homeType || '')
    layoutList = JSON.parse(res.data?.content || "{}")?.layout || []
    homeStore.setLayout(layoutList);
    indexPageKey.value = new Date().getTime();
  }).finally(() => {
    emits('loaded'); // 发送加载完成事件
  });
}

// ==================== 监听器定义 ====================
/**
 * 监听id 发生变化 页面重新渲染
 */
watch(() => homeStore.id, async (newVal) => {
  console.log(newVal, 'homeStoreId');

  init();
}, { deep: true, immediate: true });
watch(isRefreshed, (curr) => {
  console.log(curr, 'isRefreshed');
}, { immediate: true })
const appInnerWidth = ref(window.innerWidth)
watch(() => route.query.id, () => {
  // 刷新路由
  window.location.reload();
})
onMounted(() => {
  window.addEventListener('resize', () => {
    appInnerWidth.value = window.innerWidth;
  })
  loadYeMianFun()
  document.title = getLangLabel('DATA-MENU-01');

})

// ==================== iframe加载相关方法 ====================
const iframeSrc = ref(import.meta.env.VITE_APP_YONG_HONG);  // iframe源地址

/**
 * 加载页面功能 - 动态创建和加载iframe
 */
const loadYeMianFun = () => {
  const iframe = document.createElement('iframe'); // 创建iframe元素
  iframe.src = iframeSrc.value; // 设置iframe源地址
  iframe.width = '100%'; // 设置宽度
  iframe.height = '0px'; // 设置高度为0用于预加载
  iframe.id = 'dynamic-iframe'; // 设置唯一ID
  iframe.frameBorder = '0' // 隐藏边框

  // iframe加载完成回调
  iframe.onload = () => {
    showIndex.value = true // 显示主页面
    loadJuBao4(); // 加载组件4
    loadJuBao5(); // 加载组件5
  }

  // iframe加载错误回调
  iframe.onerror = () => {
    showIndex.value = true
    loadJuBao4();
    loadJuBao5();
  }

  // 挂载到DOM（必须！否则iframe不会显示）
  const container = document.body;
  container.appendChild(iframe);
}

const jubao4 = ref(false) // 组件4加载状态
/**
 * 加载组件4 - 动态创建和加载jubao4 iframe
 */
const loadJuBao4 = () => {
  const iframe = document.createElement('iframe');
  iframe.src = import.meta.env.VITE_APP_JUBAO4;
  iframe.width = '100%';
  iframe.height = '0px';
  iframe.id = 'dynamic-jubao4';
  iframe.frameBorder = '0'

  iframe.onload = () => {
    jubao4.value = true // 设置加载完成状态
  }
  iframe.onerror = () => {
    jubao4.value = true
  }

  const container = document.body;
  container.appendChild(iframe);
}

const jubao5 = ref(false) // 组件5加载状态
/**
 * 加载组件5 - 动态创建和加载jubao5 iframe
 */
const loadJuBao5 = () => {
  const iframe = document.createElement('iframe');
  iframe.src = import.meta.env.VITE_APP_JUBAO5;
  iframe.width = '100%';
  iframe.height = '0px';
  iframe.id = 'dynamic-jubao5';
  iframe.frameBorder = '0'

  iframe.onload = () => {
    jubao5.value = true // 设置加载完成状态
  }
  iframe.onerror = () => {
    jubao5.value = true
  }

  const container = document.body;
  container.appendChild(iframe);
}
</script>

<style scoped lang="scss">
// ==================== 页面布局样式 ====================
.index2-view-class {
  :deep(.default-back-inner-content) {
    padding: 0 10vw !important;
  }
}

// ==================== 无配置系统首页样式 ====================
.no-config-systemHome {
  display: flex;
  height: calc(100vh - 140px);
  align-items: center;
  justify-content: center;
}

// ==================== 底部版权信息样式 ====================
.bottom-word {
  margin: 0 -260px;
  text-align: center;
  font-size: 13px;
  width: 100%;
  color: #A7B0BB;
  height: 80px;
  background-color: #f6f6f6;
  box-sizing: border-box;
  line-height: 80px;
}
</style>
