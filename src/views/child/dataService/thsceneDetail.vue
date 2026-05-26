<template>
  <!--保活模式，name相同则复用一个子应用实例，改变url无效，必须采用通信的方式告知路由变化 -->
  <div style="margin:0 -100px;" class="self-iframe">
    <WujieVue width="100%" height="100%" name="thsceneDetail" :url="url" :sync="true" :props="props"></WujieVue>
  </div>
</template>

<script setup lang="ts">
import { getToken } from '@/utils/auth'
import hostMap from "../hostMap";
const route = useRoute();
const url = computed(() => hostMap("//localhost:2048") + route.path)
console.log('url:', url);
const props = {
  token: getToken(),
  clientHeight: document.documentElement.clientHeight,
  id: route.query.id,
  showReqService: route.query.showReqService
}
</script>
