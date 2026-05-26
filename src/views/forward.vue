<script setup lang="ts">
import { ssoLogin } from '@/api/login';
import router from '@/router';
import { setToken } from '@/utils/auth';
const route = useRoute();

const goSsoLogin = async () => {
  sessionStorage.clear()
  location.href = import.meta.env.VITE_OAUTH_LOGOUT_URL
}
// https://phegda-test.trinasolar.com/udp-platform-web/forward?code=23VJNYyKY2w0VdzRK6whdU1WResRFH
const doSsoLogin = async () => {
  try { 
    const { code, data, msg } = await ssoLogin({ code: route.query.code, fullPath: route.query.fullPath });
    if (code !== 200) {
      goSsoLogin()
      return ElMessage({ message: msg, type: 'error' });
    }
    setToken(data);
    let nextPageUrl = localStorage.getItem("nextPageUrl") || "/";
    localStorage.removeItem("nextPageUrl");
    if (nextPageUrl.lastIndexOf('http') > -1) {
      window.location.href = nextPageUrl;
    } else {
      router.push(nextPageUrl);
    }
  } catch (error) {
    goSsoLogin()
  }

/*  if(route.query.fullPath){
    //对地址fullPath进行urlbase64解码
    console.log('forward--fullPath=='+atob(route.query.fullPath));
    router.push(atob(route.query.fullPath));
  }else {
    router.push("/");
  }*/

}


onMounted(() => {
  console.log('3333==' + route.query.fullPath);
  doSsoLogin();
})
</script>

<template>
  <div></div>
</template>
