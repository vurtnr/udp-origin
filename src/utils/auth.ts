import { RouteOption } from 'vue-router';

const TokenKey = 'Admin-Token';

const tokenStorage = useSessionStorage<null | string>(TokenKey, null);

export const getToken = () => tokenStorage.value;

export const setToken = (token: string) => (tokenStorage.value = token);

export const removeToken = () => (tokenStorage.value = null);

// 是否是禁用的菜单（判断动态路由）
export const isDisabledMenu = (menuPath: string) => {
  const dynamicRoutes = localStorage.getItem('Dynamic-Routes');
  const decodeDynamicRoutes = JSON.parse(dynamicRoutes as any); // any - 动态路由字符串 (string)
  const filterArr = decodeDynamicRoutes.filter((item: RouteOption) => item.path.indexOf(menuPath) !== -1);
  return filterArr.length > 0 ? false : true; // true 没有菜单权限， false 有菜单权限
};
