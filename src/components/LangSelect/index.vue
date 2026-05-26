<template>
  <!-- 语言选择下拉组件 -->
  <el-dropdown trigger="click" @command="handleLanguageChange">
    <!-- 语言选择按钮 -->
    <div class="lang-select--style">
      <svg-icon icon-class="language" /><!-- 语言图标 -->
    </div>
    <!-- 下拉菜单 -->
    <template #dropdown>
      <el-dropdown-menu>
        <!-- 中文选项 -->
        <el-dropdown-item :disabled="appStore.language === 'zh_CN'" command="zh_CN"> 中文 </el-dropdown-item>
        <!-- 英文选项 -->
        <el-dropdown-item :disabled="appStore.language === 'en_US'" command="en_US"> English </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
// 导入i18n相关功能
import { useI18n } from 'vue-i18n';
// 导入SVG图标组件
import SvgIcon from '@/components/SvgIcon/index.vue';
// 导入应用状态管理
import { useAppStore } from '@/store/modules/app';

// 获取应用状态
const appStore = useAppStore();
// 获取i18n的locale对象
const { locale } = useI18n();

// 语言切换成功提示信息
const message: any = { /** any 为对象 */
  zh_CN: '切换语言成功！',
  en_US: 'Switch Language Successful!',
}

/**
 * 处理语言切换事件
 * @param lang 语言代码
 */
const handleLanguageChange = async (lang: string) => {
  // 更新应用语言设置
  await appStore.changeLanguage(lang);
  // 更新i18n的locale
  locale.value = lang;
  // 显示切换成功提示
  ElMessage.success(message[lang] || '切换语言成功！');
  // 刷新页面以应用语言变更
  window.location.reload();
}
</script>

<style lang="scss" scoped>
/* 语言选择按钮样式 */
.lang-select--style {
  font-size: 18px;
  line-height: 50px;
}
</style>
