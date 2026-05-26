<template>
  <el-config-provider :locale="appStore.locale">
    <router-view />
  </el-config-provider>
</template>

<script setup lang="ts">
// import useSettingsStore from '@/store/modules/settings'
// import { handleThemeStyle } from '@/utils/theme'
import { getToken } from '@/utils/auth';
import useAppStore from '@/store/modules/app';
import { addPageStatistics } from '@/api/marketManage/marketManage'
import { getDicts } from '@/api/system/dict/data';
const appStore = useAppStore();
onMounted(async() => {
  let res = await getDicts('system_param');
  if(res.code === 200){
    if(res.data && res.data.length > 0){
      for(let item of res.data){
        if(item.cssClass === "workbench_wait_time"){
          localStorage.setItem('WORKBENCH_WAIT_TIME',item.dictValue)
        }else if(item.cssClass === "report_per_page"){
          localStorage.setItem('REPORT_PER_PAGE',item.dictValue)
        }else if(item.cssClass === "tingyun_switch"){
          if(item.dictValue === 'true'){
            dynamicallyAddJs()
          }
        }else if(item.cssClass === 'file_wait_time'){
          localStorage.setItem('FILE_WAIT_TIME',item.dictValue)
        }else if(item.cssClass === 'file_auto_save_time'){
          localStorage.setItem('FILE_AUTO_SAVE_TIME',item.dictValue)
        }else if(item.cssClass === 'workbench_batch_size') {
          localStorage.setItem('WORKBENCH_BATCH_SIZE',item.dictValue)
        }
      }
    }
  }
})
const dynamicallyAddJs = () => {
  const script = document.createElement('script');
  script.src = import.meta.env.VITE_APP_CONTEXT_PATH + '/tingyun-origin-17.js';
  script.async = true; // 可选，默认 true
  script.type = 'text/javascript';
  script.onload = () => {};
  document.head.appendChild(script);
}
/**心跳埋点 */
setInterval(() => {
  if(getToken()){
    addPageStatistics({
    url:'heart'
  })
  }
},3000)
</script>
