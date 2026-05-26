import axios, { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { useUserStore } from '@/store/modules/user';
import { getToken } from '@/utils/auth';
import { tansParams, blobValidate } from '@/utils/ruoyi';
import cache from '@/plugins/cache';
import { HttpStatus } from '@/enums/RespEnum';
import { errorCode } from '@/utils/errorCode';
import { LoadingInstance } from 'element-plus/es/components/loading/src/loading';
import FileSaver from 'file-saver';
import { getLanguage } from '@/lang';
// import { ssoLoginUrl } from "@/api/login";
import { ElMessage } from "element-plus";

let downloadLoadingInstance: LoadingInstance;
// 是否显示重新登录
export const isRelogin = { show: false };

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8';
// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 500000,
  withCredentials: true
});

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 对应国际化资源文件后缀

    config.headers['Content-Language'] = getLanguage();

    const isToken = (config.headers || {}).isToken === false;
    // 是否需要防止数据重复提交
    const isRepeatSubmit = (config.headers || {}).repeatSubmit === false;
    if (getToken() && !isToken) {
      config.headers['Authorization'] = 'Bearer ' + getToken(); // 让每个请求携带自定义token 请根据实际情况自行修改
    }
    // get请求映射params参数
    if (config.method === 'get' && config.params) {
      let url = config.url + '?' + tansParams(config.params);
      url = url.slice(0, -1);
      config.params = {};
      config.url = url;
    }

    if (!isRepeatSubmit && (config.method === 'post' || config.method === 'put')) {

      // console.log(config,config.url,'aaaaa');
      const requestObj = {
        url: config.url,
        data: typeof config.data === 'object' ? JSON.stringify(config.data) : config.data,
        time: new Date().getTime()
      };
      const sessionObj = cache.session.getJSON('sessionObj');
      if (sessionObj === undefined || sessionObj === null || sessionObj === '') {
        cache.session.setJSON('sessionObj', requestObj);
      } else {
        // const s_url = sessionObj.url; // 请求地址
        // const s_data = sessionObj.data; // 请求数据
        // const s_time = sessionObj.time; // 请求时间
        // const interval = 500; // 间隔时间(ms)，小于此时间视为重复提交
        // if (s_data === requestObj.data && requestObj.time - s_time < interval && s_url === requestObj.url) {
        //   const message = '数据正在处理，请勿重复提交';
        //   console.warn(`[${s_url}]: ` + message);
        //   return Promise.reject(new Error(message));
        // } else {
        //   cache.session.setJSON('sessionObj', requestObj);
        // }
      }
    }
    // FormData数据去请求头Content-Type
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error: any) => { // any - 请求错误对象 (object)
    console.log(error);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (res: AxiosResponse) => {

    // 未设置状态码则默认成功状态
    const code = res.data.code || HttpStatus.SUCCESS;
    // 获取错误信息
    const msg = errorCode[code] || res.data.msg || errorCode['default'];
    // 二进制数据则直接返回
    if (res.request.responseType === 'blob' || res.request.responseType === 'arraybuffer') {
      return res.data;
    }
    if (res.config.url?.includes('saveHomePage')) {

      let homeType = JSON.parse(res.config.data).homeType
      let isCancelQc = JSON.parse(res.config.data).isCancelQc       //新增天玑工作台页面保存请求参数多一个u）（重复名称需要提醒）  区分工作台发布内容
      console.log('----------->进入拦截器', res, homeType);
      if (res.data.msg == '存在相同名称的工作台' && homeType == '0' && isCancelQc) {
        ElMessage({ message: msg, type: 'info' });
        return Promise.reject(new Error(msg));
      } else if (code === HttpStatus.SERVER_ERROR) {
        console.log(msg);
        ElMessage({ message: msg, type: 'info' });
        return Promise.reject(new Error(msg));
      }
      // console.log(res,'assssssssssssssssss');
      
      return Promise.resolve(res.data);
    } else if (code === 401) {
      // prettier-ignore
      if (!isRelogin.show) {
        isRelogin.show = false;
        useUserStore().logout().then(() => {
            localStorage.setItem('nextPageUrl', location.href);
            location.href = import.meta.env.VITE_OAUTH_LOGOUT_URL
        })
      }
      return Promise.reject('');
    } else if (code === HttpStatus.SERVER_ERROR) {
      console.log(msg);
      ElMessage({ message: msg, type: 'info' });
      return Promise.reject(new Error(msg));
    } else if (code === HttpStatus.GATEWAY_TIMEOUT) {
      console.log(msg);
      ElMessage({ message: '网络状态异常，请检查网络情况', type: 'error' });
      return Promise.reject(new Error(msg));
    } else if (code === HttpStatus.WARN) {
      ElMessage({ message: msg, type: 'warning' });
      return Promise.reject(new Error(msg));
    } else if (code !== HttpStatus.SUCCESS) {
      ElNotification.error({ title: msg });
      return Promise.reject('error');
    } else {
      return Promise.resolve(res.data);
    }
  },
  (error: any) => { // any - 响应错误对象 (object)
    let { message } = error;
    if (message == 'Network Error') {
      message = '网络状态异常，请检查网络情况';
    } else if (message.includes('timeout')) {
      message = '系统接口请求超时';
    } else if (message.includes('Request failed with status code')) {
      message = '系统接口' + message.substr(message.length - 3) + '异常';
    } else if (message === 'canceled') {
      return Promise.reject(error);
    }
    ElMessage({ message: message, type: 'info', duration: 3 * 1000 });
    return Promise.reject(error);
  }
);
// 通用下载方法
export function download(url: string, params: any, fileName: string) { // any - 下载参数 (object)
  downloadLoadingInstance = ElLoading.service({ text: '正在下载数据，请稍候', background: 'rgba(0, 0, 0, 0.7)' });
  // prettier-ignore
  return service.post(url, params, {
    transformRequest: [
      (params: any) => { // any - 下载参数 (object)
        return tansParams(params);
      }
    ],
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    responseType: 'blob'
  }).then(async (resp: any) => { // any - 响应数据 (blob)
    const isLogin = blobValidate(resp);
    if (isLogin) {
      const blob = new Blob([resp]);
      FileSaver.saveAs(blob, fileName);
    } else {
      const resText = await resp.data.text();
      const rspObj = JSON.parse(resText);
      const errMsg = errorCode[rspObj.code] || rspObj.msg || errorCode['default'];
      ElMessage.info(errMsg);
    }
    downloadLoadingInstance.close();
  }).catch((r: any) => { // any - 错误对象 (object)
    console.error(r);
    ElMessage.info('下载文件出现错误，请联系管理员！');
    downloadLoadingInstance.close();
  });
}
// 导出 axios 实例
export default service;
