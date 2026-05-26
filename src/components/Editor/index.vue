<template>
  <!-- 富文本编辑器组件容器 -->
  <div>
    <!-- 图片上传组件（隐藏） -->
    <!-- 用于处理富文本编辑器中的图片上传功能 -->
    <el-upload
      :action="upload.url"
      :before-upload="handleBeforeUpload"
      :on-success="handleUploadSuccess"
      :on-error="handleUploadError"
      class="editor-img-uploader"
      name="file"
      :show-file-list="false"
      :headers="upload.headers"
      style="display: none"
      v-if="type === 'url'"
    >
    </el-upload>
    
    <!-- 富文本编辑器容器 -->
    <div class="editor">
      <!-- Quill富文本编辑器组件 -->
      <!-- 配置了完整的编辑功能，支持文本格式化、图片上传等 -->
      <quill-editor
        ref="myQuillEditor"
        v-model:content="content"
        contentType="html"
        @textChange="(e: any) => $emit('update:modelValue', content)"
        :options="options"
        :style="styles"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 富文本编辑器组件
 * @description 基于Quill编辑器封装的富文本编辑组件，支持图片上传、文本格式化等功能
 */

// 导入依赖库
import { QuillEditor, Quill } from '@vueup/vue-quill'; // 富文本编辑器核心组件
import '@vueup/vue-quill/dist/vue-quill.snow.css'; // 编辑器样式
import { getToken } from "@/utils/auth"; // 认证token获取工具
import { ref, reactive, computed, watch, getCurrentInstance, toRaw,ComponentInternalInstance } from "vue"; // Vue响应式API

// 组件属性定义
const props = defineProps({
    /** 编辑器的内容 */
    modelValue: {
        type: String,
    },
    /** 编辑器高度 */
    height: {
        type: Number,
        default: null,
    },
    /** 编辑器最小高度 */
    minHeight: {
        type: Number,
        default: null,
    },
    /** 是否只读 */
    readOnly: {
        type: Boolean,
        default: false,
    },
    /** 上传文件大小限制(MB) */
    fileSize: {
        type: Number,
        default: 5,
    },
    /** 图片上传类型（base64格式、url格式） */
    type: {
        type: String,
        default: "url",
    }
});

// 获取组件内部实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 响应式变量定义
/** 上传配置 */
const upload = reactive<UploadOption>({
    headers: { Authorization: "Bearer " + getToken() },
    url: import.meta.env.VITE_APP_BASE_API + '/resource/oss/upload'
})

/** 富文本编辑器实例引用 */
const myQuillEditor = ref();

/** 编辑器配置项 */
const options = ref({
    theme: "snow", // 编辑器主题
    bounds: document.body, // 编辑器边界
    debug: "warn", // 调试级别
    modules: {
        // 工具栏配置
        toolbar: {
            container: [
                ["bold", "italic", "underline", "strike"],       // 加粗 斜体 下划线 删除线
                ["blockquote", "code-block"],                    // 引用  代码块
                [{ list: "ordered" }, { list: "bullet"} ],       // 有序、无序列表
                [{ indent: "-1" }, { indent: "+1" }],            // 缩进
                [{ size: ["small", false, "large", "huge"] }],   // 字体大小
                [{ header: [1, 2, 3, 4, 5, 6, false] }],         // 标题
                [{ color: [] }, { background: [] }],             // 字体颜色、字体背景颜色
                [{ align: [] }],                                 // 对齐方式
                ["clean"],                                       // 清除文本格式
                ["link", "image", "video"]                       // 链接、图片、视频
            ],
            handlers: {
                /**
                 * 图片上传处理函数
                 * @param {any} value - 图片上传触发值
                 */
                image: function (value: any) {
                    if (value) {
                        // 调用element图片上传
                        (document.querySelector(".editor-img-uploader>.el-upload") as HTMLDivElement)?.click();
                    } else {
                        Quill.format("image", true);
                    }
                },
            },
        }
    },
    placeholder: '请输入内容', // 占位文本
    readOnly: props.readOnly, // 是否只读
});

/**
 * 编辑器样式计算属性
 * @returns {Object} 计算后的样式对象
 */
const styles = computed(() => {
    let style: any = {};
    if (props.minHeight) {
        style.minHeight = `${props.minHeight}px`;
    }
    if (props.height) {
        style.height = `${props.height}px`;
    }
    return style;
})

/** 编辑器内容 */
const content = ref("");

/**
 * 监听props.modelValue变化，同步到本地content
 */
watch(() => props.modelValue, (v) => {
    if (v !== content.value) {
        content.value = v === undefined ? "<p></p>" : v;
    }
}, { immediate: true });

/**
 * 图片上传成功处理函数
 * @param {any} res - 上传结果响应对象
 */
const handleUploadSuccess = (res: any) => {
    // 获取富文本实例
    let quill = toRaw(myQuillEditor.value).getQuill();
    // 如果上传成功
    if (res.code === 200) {
        // 获取光标位置
        let length = quill.selection.savedRange.index;
        // 插入图片，res为服务器返回的图片链接地址
        quill.insertEmbed(length, "image", res.data.url);
        // 调整光标到最后
        quill.setSelection(length + 1);
        proxy?.$modal.closeLoading();
    } else {
        proxy?.$modal.loading(res.msg);
        proxy?.$modal.closeLoading();
    }
}

/**
 * 图片上传前拦截函数
 * @param {any} file - 上传的文件对象
 * @returns {boolean} 是否允许上传
 */
const handleBeforeUpload = (file: any) => {
    // 校检文件大小
    if (props.fileSize) {
        const isLt = file.size / 1024 / 1024 < props.fileSize;
        if (!isLt) {
            proxy?.$modal.msgError(`上传文件大小不能超过 ${props.fileSize} MB!`);
            return false;
        }
    }
    proxy?.$modal.loading('正在上传文件，请稍候...');
    return true;
}

/**
 * 图片上传失败处理函数
 * @param {any} err - 错误对象
 */
const handleUploadError = (err: any) => {
    console.error(err);
    proxy?.$modal.msgError('上传文件失败');
}
</script>

<style>
/* 编辑器基础样式 */
.editor, .ql-toolbar {
  white-space: pre-wrap !important;
  line-height: normal !important;
}

/* 图片隐藏类 */
.quill-img {
  display: none;
}

/* 链接提示框样式 */
.ql-snow .ql-tooltip[data-mode="link"]::before {
  content: "请输入链接地址:";
}

/* 编辑状态下的操作按钮样式 */
.ql-snow .ql-tooltip.ql-editing a.ql-action::after {
  border-right: 0;
  content: "保存";
  padding-right: 0;
}

/* 视频提示框样式 */
.ql-snow .ql-tooltip[data-mode="video"]::before {
  content: "请输入视频地址:";
}

/* 字体大小选择器样式 */
.ql-snow .ql-picker.ql-size .ql-picker-label::before,
.ql-snow .ql-picker.ql-size .ql-picker-item::before {
  content: "14px";
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="small"]::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value="small"]::before {
  content: "10px";
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="large"]::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value="large"]::before {
  content: "18px";
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="huge"]::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value="huge"]::before {
  content: "32px";
}

/* 标题选择器样式 */
.ql-snow .ql-picker.ql-header .ql-picker-label::before,
.ql-snow .ql-picker.ql-header .ql-picker-item::before {
  content: "文本";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="1"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="1"]::before {
  content: "标题1";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="2"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="2"]::before {
  content: "标题2";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="3"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="3"]::before {
  content: "标题3";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="4"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="4"]::before {
  content: "标题4";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="5"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="5"]::before {
  content: "标题5";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="6"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="6"]::before {
  content: "标题6";
}

/* 字体选择器样式 */
.ql-snow .ql-picker.ql-font .ql-picker-label::before,
.ql-snow .ql-picker.ql-font .ql-picker-item::before {
  content: "标准字体";
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value="serif"]::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value="serif"]::before {
  content: "衬线字体";
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value="monospace"]::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value="monospace"]::before {
  content: "等宽字体";
}
</style>
