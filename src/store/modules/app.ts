import zhCN from 'element-plus/es/locale/lang/zh-cn';
import enUS from 'element-plus/es/locale/lang/en';
import enUSLocale from '@/lang/en_US'; // 本地语言包
import zhCNLocale from '@/lang/zh_CN';
import { getLangMessage } from '@/api/system/language';
import i18n from '@/lang';
export const useAppStore = defineStore('app', () => {
  // 语言
  const language = useStorage('language', 'zh_CN');
  const languageObj: any = {
    en_US: {
      ...enUS,
      ...enUSLocale
    },
    zh_CN: {
      ...zhCN,
      ...zhCNLocale
    }
  };
  const locale = computed(() => {
    return languageObj[language.value];
  });

  const changeLanguage = async (val: string): Promise<void> => {
    await getLangMessage({ lang: val })
      .then((res: any) => {
        const langObj = {
          ...languageObj[val],
          ...res.data
        };
        // console.log('langObj>>>', val, langObj);
        i18n.global.setLocaleMessage(val, langObj);
        language.value = val;
        return Promise.resolve();
      })
      .catch((err: any) => {
        // 来源OA,token失效，刷新浏览器时跳转到OA登录
        if (import.meta.env.VITE_APP_FROM_OA === 'true') {
          location.href = import.meta.env.VITE_APP_CONTEXT_PATH + 'ssoLogout.html';
        }
        console.log('err>>>', err);
        return Promise.reject(err);
      });
  };

  return {
    language,
    locale,
    changeLanguage
  };
});

export default useAppStore;
