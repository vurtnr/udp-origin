import 'tinymce/themes/silver/theme.min.js';

import 'tinymce/plugins/lists'; // 列表插件
import 'tinymce/plugins/code'; // 源代码插件
import 'tinymce/plugins/pagebreak'; // 分页符插件
import 'tinymce/plugins/charmap'; // 特殊符号插件
// import 'tinymce/plugins/save' // 保存插件
import 'tinymce/plugins/preview'; // 预览插件
import 'tinymce/plugins/print'; // 打印
import 'tinymce/plugins/image'; // 上传图片插件
import 'tinymce/plugins/imagetools'; // 图片工具
// import 'tinymce/plugins/media'// 视频插件
import 'tinymce/plugins/link'; // 链接插件
// import 'tinymce/plugins/anchor' // 锚点插件
import 'tinymce/plugins/codesample'; // 代码插件
import 'tinymce/plugins/table'; // 表格插件
import 'tinymce/plugins/searchreplace'; // 查找、替换插件
import 'tinymce/plugins/hr'; // 水平分割线插件
import 'tinymce/plugins/insertdatetime'; // 时间日期插件
import 'tinymce/plugins/paste'; // 粘体插件
// import 'tinymce/plugins/wordcount'// 字数统计插件
import 'tinymce/plugins/fullscreen'; // 全屏插件
// import 'tinymce/plugins/help' // 帮助插件

import 'tinymce/plugins/advlist'; // 有序无序列等
// import 'tinymce/plugins/autolink';
// import 'tinymce/plugins/autoresize'; // 动态高度
// import 'tinymce/plugins/autosave';
// import 'tinymce/plugins/bbcode';
// import 'tinymce/plugins/colorpicker';
// import 'tinymce/plugins/contextmenu';
// import 'tinymce/plugins/directionality';
// import 'tinymce/plugins/fullpage';
// import 'tinymce/plugins/importcss';
// import 'tinymce/plugins/legacyoutput';
// import 'tinymce/plugins/nonbreaking';
// import 'tinymce/plugins/noneditable';
// import 'tinymce/plugins/quickbars'; // 光标处快捷操作
// import 'tinymce/plugins/spellchecker';
// import 'tinymce/plugins/tabfocus';
// import 'tinymce/plugins/template';
// import 'tinymce/plugins/textcolor';
// import 'tinymce/plugins/textpattern';
// import 'tinymce/plugins/toc';
// import 'tinymce/plugins/visualblocks';
// import 'tinymce/plugins/visualchars';

import './plugins/indent2em'; // 首行缩进插件
import './plugins/lineheight'; // 行高插件

import request from '../../../utils/request';

export default {
  language_url: process.env.BASE_URL + '/tinymce/langs/zh_CN.js', // 语言包位置，因为放在public下所以可以省略public
  /**
   * 语言
   */
  language: 'zh_CN',

  /**
   * 主题样式路径
   */
  skin_url: process.env.BASE_URL + '/tinymce/skins/ui/oxide',

  /**
   * 文本样式路径
   */
  content_css: process.env.BASE_URL + '/tinymce/skins/content/default/content.min.css',

  /**
   * 表情路径
   */
  // emoticons_database_url: '/tinymce/emojis/emojis.min.js',

  /**
   * 宽度
   */
  width: '100%',

  /**
   * 高度
   */
  height: 450,

  // 插件
  plugins:
    'advlist charmap code codesample fullscreen hr image imagetools insertdatetime lists pagebreak paste preview searchreplace table indent2em lineheight',

  /**
   * 菜单栏
   * file 文件
   * edit 编辑
   * view 视图
   * insert 插入
   * format 格式
   * tools 工具
   * table 表格
   * help 帮助
   */
  menubar: '',
  /**
   * 工具栏
   * https://www.tiny.cloud/docs/demo/full-featured/
   * | formatselect fontselect fontsizeselect | 段落、字体、字号
   * | undo redo | 撤销、重做
   * | code bold italic underline strikethrough | 源代码、粗体、斜体、下划线、删除线
   * | alignleft aligncenter alignright alignjustify | 左对齐、中间对齐、右对齐、两端对齐
   * | outdent indent numlist bullist insertdatetime | 减少缩进、增加缩进、编号列表、项目列表、时间日期
   * | table forecolor backcolor removeformat | 表格、文字颜色、背景色、清除格式
   * | hr searchreplace pagebreak charmap emoticons | 水平分割线、查找替换、分页符、特殊符号、表情
   * | fullscreen preview save print | 全屏、预览、保存、打印
   * | image media link anchor codesample | 上传文件、上传素材、插入链接、锚点、插入代码
   */
  toolbar:
    '| undo redo' +
    '| fontselect fontsizeselect' +
    '| forecolor backcolor bold italic underline strikethrough ' +
    '| alignleft aligncenter alignright alignjustify' +
    '| outdent indent indent2em numlist bullist removeformat ' +
    '| table image charmap insertdatetime ' +
    '| searchreplace ' +
    '| code lineheight' +
    '| fullscreen preview paste',
  toolbar_mode: 'wrap', // sliding
  fontsize_formats: '11px 12px 14px 16px 18px 24px 36px 48px 56px 72px',
  font_formats:
    '微软雅黑=Microsoft YaHei,Helvetica Neue,PingFang SC,sans-serif;苹果苹方=PingFang SC,Microsoft YaHei,sans-serif;宋体=simsun,serif;仿宋体=FangSong,serif;黑体=SimHei,sans-serif;Arial=arial,helvetica,sans-serif;Arial Black=arial black,avant garde;Book Antiqua=book antiqua,palatino;Comic Sans MS=comic sans ms,sans-serif;Courier New=courier new,courier;Georgia=georgia,palatino;Helvetica=helvetica;Impact=impact,chicago;Symbol=symbol;Tahoma=tahoma,arial,helvetica,sans-serif;Terminal=terminal,monaco;Times New Roman=times new roman,times;Verdana=verdana,geneva;Webdings=webdings;Wingdings=wingdings,zapf dingbats;知乎配置=BlinkMacSystemFont, Helvetica Neue, PingFang SC, Microsoft YaHei, Source Han Sans SC, Noto Sans CJK SC, WenQuanYi Micro Hei, sans-serif;小米配置=Helvetica Neue,Helvetica,Arial,Microsoft Yahei,Hiragino Sans GB,Heiti SC,WenQuanYi Micro Hei,sans-serif',
  lineheight_formats: '1 1.1 1.2 1.3 1.4 1.5 2',
  /**
   * 是否允许拖动
   * true（仅允许改变高度）, false（完全不让你动）, 'both'（宽高都能改变，注意引号）
   */
  resize: false,

  /**
   * 底部状态栏
   */
  statusbar: false,

  /**
   * 是否显示版权信息
   */
  branding: false,

  /**
   * 是否允许黏贴图片
   */
  paste_data_images: false,

  /**
   * 时间日期格式化
   */
  insertdatetime_formats: ['%H点%M分', '%Y年%m月%d日', '%Y年%m月%d日 %H点%M分', '%Y-%m-%d %H:%M'],
  paste_word_valid_elements: 'table[width],tr,td[colspan|rowspan|width],th[colspan|rowspan|width],thead,tfoot,tbody,h1,h2,h3,h4,h5,img,p',
  paste_retain_style_properties: 'color font-size',
  paste_webkit_styles: 'color font-size',
  paste_merge_formats: false,
  paste_convert_word_fake_lists: false,
  // 自定义上传图片
  images_upload_handler: function (blobInfo, success, failure) {
    const maxSize = 20;
    const blob = blobInfo.blob();

    if (blob.size / 1024 / 1024 > maxSize) {
      failure('图片大小不能超过' + maxSize + 'MB');
      return;
    }

    const formData = new FormData();
    formData.append('file', blob, blobInfo.fileName);

    request({
      url: '/api/banner/uploadImage',
      method: 'post',
      headers: { 'Content-Type': 'applictaion/form-data' },
      data: formData
    }).then((res) => {
      const {
        data: {
          data: { filePath }
        }
      } = res;
      success(window.config.RESOURCE_URL + filePath); // 返回上传图片后的图片服务器地址
    });
  }
};
