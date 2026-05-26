<template>
  <section class="app-main"  id="free-cont" :class="[homePageConfig?'homePageConfig':'',indexCardSetting?'indexCardSetting':'']">
    <!-- <router-view /> -->
    <router-view v-slot="{ Component, route }">
      <!-- <transition :enter-active-class="animante" mode="out-in"> -->
        <keep-alive include="DataMarket,IndexOnlineManage,Service-manage,ServiceCombinationManage">
          <component :is="Component" :key="route.path" />
        </keep-alive>
      <!-- </transition> -->
    </router-view>
    <iframe-toggle />
    <feedback />
  </section>
</template>

<script setup name="AppMain" lang="ts">
// import useTagsViewStore from '@/store/modules/tagsView';
import useSettingsStore from '@/store/modules/settings';
import IframeToggle from './IframeToggle/index.vue'
import { ComponentInternalInstance } from "vue";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import Feedback from "@/views/Feedback.vue";
const route = useRoute();
// const tagsViewStore = useTagsViewStore();
const homePageConfig=ref(false)
const indexCardSetting=ref(false)

// 随机动画集合
const animante = ref<string>('');
const animationEnable = ref(useSettingsStore().animationEnable);
const homePageFlag=(val:any)=>{
  if(val.path.indexOf('/system/index/edit')!==-1||val.path.indexOf('/system/index2view')!==-1||val.path.indexOf('/system/index/add')!==-1){
    homePageConfig.value=true
  }
  if(val.path.indexOf('indexCardSetting')!==-1){

    indexCardSetting.value=true
  }
  else{
    homePageConfig.value=false;
    indexCardSetting.value=false;
  }
}
onMounted(async()=> {
  
  homePageFlag(route)
})

watch(route,(val)=>{
  console.log(route,'routerouterouterouterouteroute');
  
  homePageFlag(val)
})
watch(() => useSettingsStore().animationEnable, (val) => {
  animationEnable.value = val;
  if (val) {
    animante.value = proxy?.animate.animateList[Math.round(Math.random() * proxy?.animate.animateList.length)] as string;
  } else {
    animante.value = proxy?.animate.defaultAnimate as string;
  }
}, { immediate: true });
</script>

<style lang="scss" scoped>
.app-main {
  /* 50= navbar  50  */
  height: calc(100% - 60px);
  //position: relative;
  //top: 60px;
  padding: 0 260px;
  overflow-x: hidden;
}


.fixed-header+.app-main {
  padding-top: 50px;
}

.hasTagsView {
  .app-main {
    /* 84 = navbar + tags-view = 50 + 34 */
    min-height: calc(100vh - 84px);
  }
}
</style>
<style lang="scss">
// fix css style bug in open el-dialog
html body #app .app-main.homePageConfig,html body #app .app-main.indexCardSetting{
  padding: 0!important;
}
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background-color: #fff;
}

::-webkit-scrollbar-thumb {
  background-color: rgba($color: #909399, $alpha: .3);
  border-radius: 3px;
}
</style>
