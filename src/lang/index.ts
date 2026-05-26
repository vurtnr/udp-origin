// 自定义国际化配置
import { createI18n } from 'vue-i18n';

// 本地语言包
import enUSLocale from './en_US';
import zhCNLocale from './zh_CN';

const messages = {
  zh_CN: {
    ...zhCNLocale
  },
  en_US: {
    ...enUSLocale
  }
};

/**
 * 获取当前语言
 * @returns zh-cn|en ...
 */
export const getLanguage = () => {
  const language = useStorage('language', 'zh_CN');
  if (language.value) {
    return language.value;
  }
  return 'zh_CN';
};

const i18n = createI18n({
  legacy: false,
  locale: getLanguage(),
  fallbackLocale: 'zh-cn', // 设置备用语言
  globalInjection: true,
  messages
});

//国际化语言赋值
export  const setLangId=(langCon:any,id:string)=>{
  let langItem=null;
  if(langCon){
    try{
      let  langConData=JSON.parse(langCon);
      if(langConData.length>0){
        langItem= langConData.filter((item:any) => item.resourceId === id);
        return langItem[0].langValue
      }
    }
    catch (error){
      return ''
    }
  }
  else{
    return ''
  }
}

export { messages };

export default i18n;
