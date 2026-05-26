<template>
  <div class="app-wrapper" :style="{ '--current-color': theme,width:ratio>1.3?appWarpWidth>2000&&appWarpWidth<3000?'':appWarpWidth+'px':'' }" :class="appWarpWidth>2000&&appWarpWidth<3000?'twoKScreen':''">
    <app-header ref="appHeaderRef" />
    <!-- <tags-view v-if="needTagsView" /> -->
    <router-view style="height: calc(100vh - 100px)" v-if="route.path==='/todo/index' || route.path==='/todo/do'"></router-view>

    <app-main v-else />
  </div>
</template>
<script setup lang="ts">
import { AppMain, AppHeader, TagsView } from './components' // 主体组件，顶部组件、设置组件、选项卡组件
import useSettingsStore from '@/store/modules/settings' // 设置状态库
const settingsStore = useSettingsStore()
const theme = computed(() => settingsStore.theme); // 主题
const needTagsView = computed(() => settingsStore.tagsView); // 选项卡
const appHeaderRef = ref(AppHeader);
const route = useRoute();

const appWarpWidth=ref(/macintosh|mac os x/i.test(navigator.userAgent) ? window.innerWidth : window.innerWidth*window.devicePixelRatio)
const ratio=ref(/macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio);

onMounted(() => {

  nextTick(() => {
    appHeaderRef.value.initTenantList();

    window.addEventListener('resize',()=>{
      appWarpWidth.value=/macintosh|mac os x/i.test(navigator.userAgent) ? window.innerWidth : window.innerWidth*window.devicePixelRatio;
      ratio.value=/macintosh|mac os x/i.test(navigator.userAgent) ? 1 : window.devicePixelRatio;
    })
  })
})
</script>
<style lang="scss" scoped>
@import "@/assets/styles/mixin.scss";
@import "@/assets/styles/variables.module.scss";
.app-wrapper {
  @include clearfix;
  position: relative;
  height: 100%;
  //min-width: 1280px;
}
.twoKScreen{
  :deep(.header-search){
    display: flex;
    justify-content: center;
    align-items: center;
  }
  }
</style>
