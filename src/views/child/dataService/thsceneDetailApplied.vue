<template>
  <!--保活模式，name相同则复用一个子应用实例，改变url无效，必须采用通信的方式告知路由变化 -->
  <TitleCard use-title="场景包申请明细"></TitleCard>
  <div class="self-iframe" style="margin: 0 -20px;">
    <WujieVue width="100%" height="100%" name="thsceneDetailApplied" :url="url" :sync="true" :props="props"></WujieVue>
  </div>
</template>

<script setup lang="ts">
import { getToken } from '@/utils/auth'
import hostMap from "../hostMap";
const route = useRoute();
//const router = useRouter();
const url = computed(() => hostMap("//localhost:2048") + route.path)
// console.log('url:', url);
const props = {
  // jump: (location: string) => {
  //   router.push(location);
  // },
  token: getToken(),
  clientHeight: document.documentElement.clientHeight,
  id: route.query.id
}
</script>
