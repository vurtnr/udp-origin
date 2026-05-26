<template>
  <div style="height: 100%; overflow: hidden">
    <editor v-model="myValue" :init="init" :enabled="enabled" :id="tinymceId"></editor>
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import tinymce from "tinymce/tinymce";
import Editor from "@tinymce/tinymce-vue";
import "tinymce/icons/default/icons";
import "tinymce/themes/silver"; // 界面UI主题
import "tinymce/plugins/image";
import "tinymce/plugins/table";
import "tinymce/plugins/lists"; // 列表插件
import "tinymce/plugins/wordcount"; // 文字计数
import "tinymce/plugins/preview"; // 预览
import "tinymce/plugins/emoticons"; // emoji表情
import "tinymce/plugins/emoticons/js/emojis.js"; //必须引入这个文件才有表情图库
import "tinymce/plugins/code"; // 编辑源码
import "tinymce/plugins/link"; // 链接插件
import "tinymce/plugins/advlist"; //高级列表
import "tinymce/plugins/codesample"; //代码示例
import "tinymce/plugins/autoresize"; // 自动调整编辑器大小
import "tinymce/plugins/quickbars"; // 光标处快捷提示
import "tinymce/plugins/nonbreaking"; //插入不间断空格
import "tinymce/plugins/searchreplace"; //查找替换
import "tinymce/plugins/autolink"; //自动链接
import "tinymce/plugins/directionality"; //文字方向
import 'tinymce/plugins/textcolor'
import "tinymce/plugins/visualblocks"; //显示元素范围
import "tinymce/plugins/visualchars"; //显示不可见字符
import "tinymce/plugins/charmap"; // 特殊符号
import "tinymce/plugins/nonbreaking"; //插入不间断空格
import "tinymce/plugins/insertdatetime"; //插入日期时间
import "tinymce/plugins/importcss"; //引入自定义样式的css文件
import "tinymce/plugins/anchor"; //锚点
import "tinymce/plugins/fullscreen"; //全屏
import "tinymce/plugins/paste"; //粘贴
import 'tinymce/plugins/media'; // 引入 media 插件

import { uploadFile } from "@/api/marketManage/marketManage";
import { set, unset } from "lodash";

const emits = defineEmits(["update:modelValue", "setHtml"]);
const props = defineProps({
  modelValue: {
    type: String,
    default: () => {
      return "";
    },
  },
  baseUrl: {
    type: String,
    default: "",
  },
  enabled: {
    type: Boolean,
    default: true,
  },
  editable_root: {
    type: Boolean,
    default: true,
  },
  plugins: {
    type: [String, Array],
    default: "lists wordcount paste", // 简化插件，只保留必要的
  },
  knwlgId: {
    type: String,
  },
  toolbar: {
    type: [String, Array, Boolean],
    default: "bold fontsizeselect", // 只保留加粗和字号选择
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  height: {
    type: Number,
    default: 500,
  },
});

const loading = ref(false);
const tinymceId = ref(
  "vue-tinymce-" + +new Date() + ((Math.random() * 1000).toFixed(0) + "")
);

const init = reactive({
  selector: "#" + tinymceId.value, //富文本编辑器的id,
  setup: function (editor) {
    editor.on('init', function () {
      function resizeEditor() {
        // 获取视口高度并减去你希望保留给页面其他部分的空间
        var newHeight = window.innerHeight - 200; // 根据需要调整这个值

        // 设置编辑器的新高度
        editor.editorContainer.style.height = newHeight + 'px';

        // 如果你还需要确保编辑器的内容区域（iframe）也调整大小，
        // 可以通过以下方式强制刷新编辑器尺寸
        editor.execCommand('mceRepaint');
      }

      // 初始调整编辑器大小
      resizeEditor();

      // 添加窗口大小变化的监听器
      window.addEventListener('resize', resizeEditor);

      // 清理监听器（可选）
      editor.on('remove', function () {
        window.removeEventListener('resize', resizeEditor);
      });
    });
  },
  language_url: "/udp-platform-web/tinymce/langs/zh_CN.js", // 语言包的路径，具体路径看自己的项目
  language: "zh_CN",
  skin_url: "/udp-platform-web/tinymce/skins/ui/oxide", // skin路径，具体路径看自己的项目
  editable_root: props.editable_root,
  // height: window.innerHeight - 200,
  branding: false, // 是否禁用"Powered by TinyMCE"
  promotion: false, //去掉 upgrade
  menubar: false, // 菜单栏设置为false（不显示）
  paste_preprocess: function (plugin, args) {
    if (args.content.indexOf('image') !== -1) {
      return;
    }
  },
  paste_data_images: false, //允许粘贴图像
  image_dimensions: true, //去除宽高属性
  plugins: props.plugins, // 使用简化的插件列表
  toolbar: props.toolbar, // 只显示加粗和字号选择
  convert_urls: false,
  link_default_target: "_blank",
  link_context_toolbar: false, // 禁用链接上下文工具栏
  link_title: false,
  quickbars_insert_toolbar: false, // 禁用快速插入工具栏
  quickbars_image_toolbar: false, // 禁用图片工具栏
  fontsize_formats: "11px 12px 14px 16px 18px 20px 24px 28px 36px 48px 56px 72px",
  font_formats:
    "微软雅黑=Microsoft YaHei,Helvetica Neue,PingFang SC,sans-serif;苹果苹方=PingFang SC,Microsoft YaHei,sans-serif;宋体=simsun,serif;仿宋体=FangSong,serif;黑体=SimHei,sans-serif;Arial=arial,helvetica,sans-serif;Arial Black=arial black,avant garde;Book Antiqua=book antiqua,palatino;Comic Sans MS=comic sans ms,sans-serif;Courier New=courier new,courier;Georgia=georgia,palatino;Helvetica=helvetica;Impact=impact,chicago;Symbol=symbol;Tahoma=tahoma,arial,helvetica,sans-serif;Terminal=terminal,monaco;Times New Roman=times new roman,times;Verdana=verdana,geneva;Webdings=webdings;Wingdings=wingdings,zapf dingbats;知乎配置=BlinkMacSystemFont, Helvetica Neue, PingFang SC, Microsoft YaHei, Source Han Sans SC, Noto Sans CJK SC, WenQuanYi Micro Hei, sans-serif;小米配置=Helvetica Neue,Helvetica,Arial,Microsoft Yahei,Hiragino Sans GB,Heiti SC,WenQuanYi Micro Hei,sans-serif",
  image_caption: true,
  editimage_cors_hosts: ["picsum.photos"],
  noneditable_class: "mceNonEditable",
  toolbar_mode: "wrap", // 工具栏模式 floating / sliding / scrolling / wrap
  content_style:
    "body { font-family:Helvetica,Arial,sans-serif; font-size:14px;}p {margin:3px; line-height:24px;}",
  image_advtab: false, // 禁用高级图片选项
  importcss_append: true,
  paste_webkit_styles: "all",
  paste_merge_formats: true,
  nonbreaking_force_tab: false,
  paste_auto_cleanup_on_paste: false,
  automatic_uploads: false, // 禁用自动上传
  file_picker_types: "file media",
  quickbars_selection_toolbar: false, // 禁用选择工具栏
  autoresize_bottom_margin: 20,
  min_height: unset,
  content_css: "/udp-platform-web/tinymce/skins/content/default/content.css",
  media_live_embeds: false, // 禁用实时嵌入
  // 移除图片上传处理函数
  // 移除文件选择回调函数
});

const myValue = computed({
  get() {
    return props.modelValue;
  },
  set(val) {
    emits("update:modelValue", val);
  },
});

watch(
  () => myValue.value,
  () => {
    if (tinymce.activeEditor) {
      emits(
        "setHtml",
        tinymce.activeEditor.getContent({ format: "text" }),
        myValue.value
      );
    }
  }
);

watch(
  () => props.readonly,
  (newValue, oldValue) => {
    nextTick(() => {
      if (tinymce.activeEditor) {
        tinymce.activeEditor.mode.set(newValue ? "readonly" : "design");
        let iframeDom = document.querySelector("iframe");
        iframeDom &&
          (iframeDom.contentWindow.document.body.style.margin = newValue
            ? 0
            : "16px");
      }
    });
  },
  { immediate: true }
);

onMounted(() => {
  tinymce.init(init);
});

const handleSetContent = (content) => {
  if (tinymce.activeEditor) {
    tinymce.activeEditor.setContent(content);
  } else {
    console.error("TinyMCE editor is not initialized yet.");
  }
};

const handleGetContent = () => {
  return tinymce.activeEditor.getContent();
};

defineExpose({
  handleSetContent,
  handleGetContent,
});
</script>
<style lang="scss">
.tox-tinymce-aux {
  z-index: 99999 !important;
}
</style>
<style lang="scss" scoped>
:deep(.tox-tinymce) {
  border: 1px solid #dcdfe6;
  border-radius: 4px;

  .tox-statusbar {
    display: none;
  }
  
  /* 确保工具栏正常显示 */
  .tox-editor-header {
    display: block !important;
    visibility: visible !important;
  }
  
  .tox-toolbar {
    display: flex !important;
    visibility: visible !important;
    min-height: 40px !important;
  }
  
  /* 简化工具栏样式 */
  .tox-toolbar__group {
    padding: 4px 8px;
  }
}

/* 确保编辑器容器有足够的高度显示工具栏 */
:deep(.tox-tinymce) {
  min-height: 150px;
}

/* 只读模式下保持工具栏可见但禁用 */
:deep(.tox-tinymce.readonly-mode) {
  .tox-toolbar {
    opacity: 0.6;
    pointer-events: none;
  }
}
</style>