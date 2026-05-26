import { to } from 'await-to-js';
import defAva1 from '@/assets/images/tianhe/u686.png';
import defAva2 from '@/assets/images/theme-green/u2166.png';
import defAva3 from '@/assets/images/theme-orange/u2562.png';
import defAva4 from '@/assets/images/theme-red/u2978.png';
import store from '@/store';
import { getToken, removeToken, setToken } from '@/utils/auth';
import { login as loginApi, logout as logoutApi, getInfo as getUserInfo, getLangCon } from '@/api/login';
import { getMsgList } from '@/api/system/message';
import { getMessageList } from '@/api/message/index';
import { MessageVO } from '@/api/system/message/types';
import { LoginData } from '@/api/types';
import useSettingsStore from '@/store/modules/settings';
import { handleThemeStyle } from '@/utils/theme';

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken());
  const user = ref<any>({});
  const name = ref('');
  const tourTip = ref(false);
  const nickname = ref('');
  const userId = ref<string | number>('');
  const avatar = ref('');
  const roles = ref<Array<string>>([]); // 用户角色编码集合 → 判断路由权限
  const permissions = ref<Array<string>>([]); // 用户权限编码集合 → 判断按钮权限
  const msglist = ref<Array<string>>([]); // 消息列表
  const setTourTip = (type) => {
    tourTip.value = type
  }
  /**
   * 登录
   * @param userInfo
   * @returns
   */
  const login = async (userInfo: LoginData): Promise<void> => {
    const [err, res] = await to(loginApi(userInfo));
    if (res) {
      const data = res.data;
      setToken(data.token);
      token.value = data.token;
      return Promise.resolve();
    }
    return Promise.reject(err);
  };

  // 获取默认语言内容
  const getLangConList = async (val: string) => {
    const res = await getLangCon({ langType: val });
    if (res.code === 200) {
      const userLangCon = res.data;

      localStorage.setItem('userLangCon', JSON.stringify(userLangCon as any));
      console.log('获取语言内容了吗--', res);
    }
  };

  // 获取用户信息
  const getInfo = async (): Promise<void> => {
    const [err, res] = await to(getUserInfo());
    if (res) {
      const data = res.data;
      // const user = data.user;
      const userLang = data.user.userLang;
      let defAva = '';
      switch (data.user.theme) {
        case 'blue':
          defAva = defAva1;
          break;
        case 'black':
          defAva = defAva1;
          break;
        case 'green':
          defAva = defAva2;
          break;
        case 'orange':
          defAva = defAva3;
          break;
        case 'red':
          defAva = defAva4;
          break;
      }
      const profile = data.user.avatar == '' || data.user.avatar == null ? defAva : data.user.avatar;

      if (data.roles && data.roles.length > 0) {
        // 验证返回的roles是否是一个非空数组
        roles.value = data.roles;
        permissions.value = data.permissions;
      } else {
        roles.value = ['ROLE_DEFAULT'];
      }
      user.value = data.user;
      name.value = data.user.userName;
      nickname.value = data.user.nickName;
      getLangConList(userLang);
      //把用户名放入内存中，用于埋点使用
      localStorage.setItem('TY_USER_ID', nickname.value);
      localStorage.setItem('userLang', userLang);
      localStorage.setItem('email',data.user.email)
      localStorage.setItem('rolesList',JSON.stringify(data.roles))
      // 提取并存储roleId数组
      const roleIds = data.user.roles ? data.user.roles.map((role: any) => role.roleId) : [];
      localStorage.setItem('userRoleIds', JSON.stringify(roleIds));
      console.log('nickname.value=======' + nickname.value);
      console.log('localStorage.nickname.value=======' + localStorage.getItem('TY_USER_ID'));
      avatar.value = profile;
      userId.value = data.user.userId;
      useSettingsStore().setTheme(data.user.theme);
      // 初始化主题样式
      handleThemeStyle(useSettingsStore().theme);
      const app = document.getElementsByTagName('html')[0];
      app.className = 'theme-' + useSettingsStore().theme;
      return Promise.resolve();
    }
    return Promise.reject(err);
  };

  // 注销
  const logout = async (): Promise<void> => {
    await logoutApi();
    token.value = '';
    roles.value = [];
    permissions.value = [];
    removeToken();
  };

  // 获取消息列表
  const initMsgList = async (): Promise<void> => {
    const params = { msgStatus: '0', pageSize: '10', pageNum: '1' };
    const res: any = await getMessageList(params);
    //判断res 返回的数据集如果为空
    if (res.rows.length === 0) {
      msglist.value = [];
      return;
    }
    res.rows?.forEach((item: any) => {
      msglist.value.push(item);
    });
  };

  const getMsgListTop3 = (): string[] => {
    const unReadArr = msglist.value.filter((msg: any) => msg.msgStatus === '1');
    const unReadTop3Arr = unReadArr.slice(0, 3);
    return unReadTop3Arr;
  };
  return {
    tourTip,
    setTourTip,
    userId,
    token,
    nickname,
    avatar,
    roles,
    permissions,
    user,
    login,
    getInfo,
    logout,
    msglist,
    initMsgList,
    getMsgListTop3
  };
});

export default useUserStore;
// 非setup
export function useUserStoreHook() {
  return useUserStore(store);
}
