<template>
    <index ref="indexPageRef" :from="props.from" :myStateData="myStateData" @refresh="init"></index>
    <div class="bottom-word" :style="`width:${appInnerWidth}px`" v-if="!fullScreen">© 天合光能股份有限公司版权所有 2024 苏ICP备05061346号-1</div>
    <Tour></Tour>
</template>

<script setup lang="ts">
import index from "./index.vue";

import Tour from '@/components/Tour/index.vue'
import { defineEmits} from 'vue';
import {getDefaultHomePage, getHomePageInfo} from "@/api/system/home";
import useHomeStore from '@/store/modules/home';
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
const props = defineProps({
  pageType: {
    type: String,
    default: 'index'
  },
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

const init = () => {
  if (route.query.type==='preview') {
    myStateData.value = {
      content: {layout: [{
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
        }]},
      homeName: '指标卡预览',
      pageId: '$1`',
      anyDog: false,
      updateAuth: true
    };
    emits('loaded');
    return;
  }
  let id = route.params.id;
  // console.log(route,id,'rrrr');
  //邮件分享工作台页面
  let defaultHomePage = id ? getHomePageInfo({id: id}) : getDefaultHomePage();
  defaultHomePage.then(res => {
    myStateData.value = {
      content: JSON.parse(res?.data?.content || "{}"),
      appContent: JSON.parse(res?.data?.appContent || "[]"),
      homeName: res?.data?.homeName || null,
      homeDesc: res?.data?.homeDesc || null,
      homeType: res?.data?.homeType || null,
      pageId: res?.data?.id || null,
      anyDog: res?.data?.anyDog || null,
      updateAuth: res?.data?.updateAuth || true
    };
    homeStore.setSelfHomePage(res?.data?.isSelfHomePage);
    homeStore.setDefaultId(res?.data?.id);
    homeStore.setLayout(JSON.parse(res.data?.content||"{}")?.layout || []);
    indexPageKey.value = new Date().getTime();
  }).finally(() => {
    emits('loaded');
  });
}

watch(() => homeStore.id, async (newVal) => {
  init();
}, {deep: true, immediate: true});

const appInnerWidth=ref(window.innerWidth)
watch(() => route.query.id, () => {
  //刷新路由
  window.location.reload();
})

onMounted(()=>{
  window.addEventListener('resize',()=>{
    appInnerWidth.value=window.innerWidth;
  })

  document.title = getLangLabel('DATA-MENU-01');
})

</script>

<style scoped lang="scss">
.index2-view-class {
  :deep(.default-back-inner-content) {
    padding: 0 10vw !important;
  }
}

.no-config-systemHome {
  display: flex;
  height: calc(100vh - 140px);
  align-items: center;
  justify-content: center;
}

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
