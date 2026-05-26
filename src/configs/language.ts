import { setLangId } from '@/lang';
import { ref, watch } from 'vue';
import { useStorage } from '@/store/modules/useStorage';
const useLanguage = () => {
  const _cacheLangCon = ref(localStorage.getItem('userLangCon'));
  //国际化语言赋值
  const getLangLabel = (id: string) => {
    const langCon = _cacheLangCon.value;
    return setLangId(langCon, id);
  };
  //监听缓存变化
  watch(useStorage('userLangCon'), (newValue, oldValue) => {
    _cacheLangCon.value = newValue;
  });
  return {
    getLangLabel
  };
};

export default useLanguage;
