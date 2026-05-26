import { defineStore } from 'pinia';
import defaultSettings from '@/settings';
import { SettingTypeEnum } from '@/enums/SettingTypeEnum';
import { useDynamicTitle } from '@/utils/dynamicTitle';
import { Ref } from 'vue';

export const useSettingsStore = defineStore('setting', () => {
  const storageSetting = JSON.parse(localStorage.getItem('layout-setting') || '{}');
  const storageSettingLangCon = JSON.parse(localStorage.getItem('userLangCon') || '{}');

  const prop: { [key: string]: Ref<any> } = {
    title: ref<string>(''),
    langCon: ref<object>(storageSettingLangCon),
    theme: ref<string>(''),
    tagsView: ref<boolean>(storageSetting.tagsView || defaultSettings.tagsView),
    dynamicTitle: ref<boolean>(storageSetting.dynamicTitle || defaultSettings.dynamicTitle),
    animationEnable: ref<boolean>(storageSetting.animationEnable || defaultSettings.animationEnable)
  };

  const { title, theme, tagsView, dynamicTitle, animationEnable, dark, langCon } = prop;

  // actions（暂不弃用）
  const changeSetting = (param: { key: SettingTypeEnum; value: any }) => {
    const { key, value } = param;
    if (key in prop) {
      prop[key].value = value;
    }
  };
  const setTitle = (value: string) => {
    title.value = value;
    useDynamicTitle(title.value);
  };

  const setUserLangCon = (value: any) => {
    console.log('进进来赋值了吗--', value);
    langCon.value = value;
    //useDynamicTitle(title.value);
  };

  const setTheme = (value: any) => {
    console.log('进进来赋值了吗--', value);
    theme.value = value;
  };

  return {
    title,
    theme,
    tagsView,
    dynamicTitle,
    animationEnable,
    changeSetting,
    setTitle,
    setUserLangCon,
    setTheme
  };
});

export default useSettingsStore;
