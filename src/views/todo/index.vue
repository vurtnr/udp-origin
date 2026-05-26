<!--资讯+数据 详情模版-->
<template>
  <iframe :src="url" width="100%" height="98%" frameborder="0" id="screenEle"></iframe>
</template>

<script setup lang="ts">
import { ElMessage, ElTree } from "element-plus";
import {getSslfAddress} from "@/api/dataMarket/dataMarket";
import {getToken} from "@/utils/auth";
const route = useRoute();
const router = useRouter();
const url = ref('');

const initSslfAddress = async () => {
  const res = await getSslfAddress();
  console.log(res,'res');
  //https://ssdcp-web-test.trinasolar.com/ssdcp-uniauth-web/approval?token=token
  if(res.code == 200) {
    url.value = res.msg+'/ssdcp-uniauth-web/approval?inIframe=1&token='+getToken();
    console.log(url.value,'url.value');
  }
}
onMounted(async()=> {
  initSslfAddress();
})
</script>
<style lang="scss">
/*.app-main {
  padding: 0 !important;
}
@media screen {
  body {
    // background-color: blue !important;
    // UI框架主体
    .app-main {
      padding: 0 !important;
    }
  }
}*/
</style>
