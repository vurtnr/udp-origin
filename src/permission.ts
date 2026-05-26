import { to as tos } from 'await-to-js';
import router from './router';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
import { getToken } from '@/utils/auth';
import { isHttp } from '@/utils/validate';
import { isRelogin } from '@/utils/request';
import useUserStore from '@/store/modules/user';
import useSettingsStore from '@/store/modules/settings';
import usePermissionStore from '@/store/modules/permission';
import useAppStore from './store/modules/app';
import { getLanguage } from './lang';
import { ssoLoginUrl } from '@/api/login';
import { ElMessage } from 'element-plus';

NProgress.configure({ showSpinner: false });
const whiteList = ['/login', '/register', '/ssoLogin.html', '/forward'];
const lang = getLanguage();
/**
 * any:路由类型
 */
const oauthLogin = async (next: any, to: any) => {
  const { code, data, msg } = await ssoLoginUrl();
  if (code != 200) {
    ElMessage({ message: msg, type: 'error' });
    // next(`/login?redirect=${to.fullPath}`);
    location.href = import.meta.env.VITE_OAUTH_LOGOUT_URL
  }
  localStorage.setItem('nextPageUrl', to.fullPath);
  sessionStorage.clear();
  //对地址fullPath进行base64编码
  const fullPath = btoa(to.fullPath);
  location.href = data + '?fullPath=' + fullPath;
};
let startTime = Date.now();
let currentTime;
router.beforeEach(async (to, from, next) => {
  NProgress.start();
  const tokenStr = localStorage.getItem('Admin-Token');
  // if(from.name!==undefined){
  //   localStorage.setItem('jumpPage',to.fullPath)
  //
  // }
  // else{
  //   localStorage.removeItem('jumpPage')
  //
  // }
  if (getToken()) {
    to.meta.title && useSettingsStore().setTitle(to.meta.title as string);
    /* has token*/
    if (to.path === '/login') {
      currentTime = Date.now();
      startTime = Date.now();
      next({ path: '/' });
      NProgress.done();
    } else {
      if (useUserStore().roles.length === 0) {
        isRelogin.show = true;
        // 判断当前用户是否已拉取完user_info信息
        const [err] = await tos(useUserStore().getInfo());
        const [err2] = await tos(useAppStore().changeLanguage(lang));
        if (err || err2) {
          await useUserStore().logout();
          ElMessage.info((err ?? '') || (err2 ?? ''));
          currentTime = Date.now();
          startTime = Date.now();
          next({ path: '/' });
        } else {
          isRelogin.show = false;
          const accessRoutes = await usePermissionStore().generateRoutes();
          // 根据roles权限生成可访问的路由表
          accessRoutes.forEach((route) => {
            if (!isHttp(route.path)) {
              router.addRoute(route); // 动态添加可访问路由表
            }
          });
          currentTime = Date.now();
          startTime = Date.now();
          // next();
          next({ ...to, replace: true }); // hack方法 确保addRoutes已完成
        }
      } else {
        currentTime = Date.now();
        startTime = Date.now();
        next();
      }
    }
  } else {
    // 没有token
    if (whiteList.indexOf(to.path) !== -1) {
      // 在免登录白名单，直接进入
      currentTime = Date.now();
      startTime = Date.now();
      next();
    } else {
        await oauthLogin(next, to);
        // next(`/login?redirect=${to.fullPath}`);
        NProgress.done();
    }
  }
});

router.onError((error) => {
  if (error.message.includes('Failed to fetch dynamically imported module')) {
    // window.location.reload();
  }
});

router.afterEach(() => {
  NProgress.done();
});
