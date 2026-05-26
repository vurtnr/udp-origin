const setting: DefaultSettings = {
  /**
   * 网页标题
   */
  title: import.meta.env.VITE_APP_TITLE,

  // theme: '#1e62ff',
  theme: '', // 主题 蓝 blue 绿 green 橙 orange 红 red 黑 black

  /**
   * 是否显示 tagsView
   */
  tagsView: false,

  /**
   * 是否显示动态标题
   */
  dynamicTitle: false,

  /**
   * @type {string | array} 'production' | ['production', 'development']
   * @description Need show err logs component.
   * The default is only used in the production env
   * If you want to also use it in dev, you can pass ['production', 'development']
   */
  errorLog: 'production',

  animationEnable: false,
  langCon:{}
};
export default setting;
