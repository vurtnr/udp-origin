<template>
  <!-- 图片组件容器区域 -->
  <div style="width: 100%;height: 100%">
    <!-- 下拉操作菜单区域：在访问页面隐藏 -->
    <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" style="position: absolute;right: 20px;top: 8px;" v-if="!isRedirectReport">
      <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
      <template #dropdown>
        <el-dropdown-menu>
          <!-- 删除选项 -->
          <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item>
          <!-- 图片上传选项 -->
          <el-dropdown-item @click.stop="showUpload"><el-button link type="primary">{{getLangLabel('WB-INDEX-0080')}}</el-button></el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <!-- 图片上传区域（无图片时显示，在访问页面隐藏） -->
    <div class="upload-box" v-if="!info.info.fileUrl && !isRedirectReport">
      <el-button type="primary" plain @click="showUpload">{{getLangLabel('WB-INDEX-0080')}}</el-button>
    </div>
    <!-- 图片展示区域（有图片时显示） -->
    <div v-else :style="{width: '100%', height: '100%', backgroundImage: `url(${info.info.fileUrl})`,
          backgroundSize: '100% 100%',backgroundRepeat: 'no-repeat',borderRadius: '12px',cursor: info.info.linkUrl ? 'pointer' : 'default'}"
         @click="toLinkUrl"></div>
    <!-- 图片上传对话框 -->
    <el-dialog v-model="dialogVisible" v-if="dialogVisible" :title="`${getLangLabel('WB-INDEX-0080')}`" width="500px" append-to-body>
      <!-- 文件上传组件 -->
      <el-upload
        class="upload-demo"
        drag
        action="#"
        :auto-upload="false"
        :file-list="fileList"
        :on-change="imgPcHandleChange"
        :on-remove="removeImage"
        :limit="2"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          <em>{{getLangLabel('WB-INDEX-0081')}}</em>{{getLangLabel('WB-INDEX-0082')}}
        </div>
      </el-upload>
      <!-- 链接地址输入区域 -->
      <div style="display: flex;align-items: center;">
        <p :style="{width: lang == 'en' ? '130px':'90px',marginBottom: 0}">{{getLangLabel('WB-INDEX-0083')}}：</p>
        <el-input v-model="linkUrl" :placeholder="`${getLangLabel('WB-INDEX-RP-0016')}`"></el-input>
      </div>
      <template #footer>
        <!-- 对话框底部按钮 -->
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">{{getLangLabel('WB-INDEX-0085')}}</el-button>
          <el-button type="primary" @click="submit">{{getLangLabel('WB-INDEX-0055')}}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 导入依赖和工具函数
import {ElMessage} from "element-plus"; // Element Plus消息提示
import {uploadFile} from "@/api/marketManage/marketManage"; // 文件上传API
import useLanguage from "@/configs/language"; // 国际化语言配置
const { getLangLabel } = useLanguage();
const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex'; //报表详情页路由（只读模式）

// 实例和上下文获取
const {proxy} = getCurrentInstance();

// 事件定义
const emit = defineEmits(['delete','change']);

// 组件属性定义
const props = defineProps({
  info: {
    type: Object,
    default: () => {
      return {
        fileUrl: null,
        linkUrl: null,
        fileName: null
      }
    }
  }
})

// 响应式数据定义
const lang = localStorage.getItem('userLang')||'zh-cn'; // 获取语言
const dialogVisible = ref(false); // 配置图片弹窗可见性
const fileList = ref([]); // 文件列表
const linkUrl = ref(props.info.info.linkUrl); // 反显图片地址

// 初始化和配置方法
/** 配置图片 */
const showUpload = () => {
  exitFullscreen(); // 退出全屏模式
  init(); // 初始化文件列表
  dialogVisible.value = true
}

// 组件挂载时初始化
// 在组件挂载时初始化 fileList
onMounted(() => {
  init();
});

// 初始化方法：处理已存在的图片文件
const init = async () => {
  if (props.info.info.fileUrl) {
    // Fetch图像
    const response = await fetch(props.info.info.fileUrl);
    // 将响应转换为Blob对象
    const blob = await response.blob();
    // 创建文件对象
    const file = new File([blob], props.info.info.fileName, { type: blob.type, raw: blob });
    fileList.value=[{name:props,raw:file.info.info.fileName, size: blob.size}];
  }
};

// 图片处理方法
// 移除图片
const removeImage = () => {
  fileList.value = [];
}

/** 图片格式校验 */
const imgPcHandleChange = (_file, _fileList) => {
  // 校验图片格式
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(_file.name)) {
    ElMessage.warning(`${getLangLabel('WB-INDEX-0086')}！`);
    _fileList.pop();
    return false
  }
  // 校验图片大小（不超过6MB）
  else if (_file.size / 1024 / 1024 > 6) {
    ElMessage.warning(`${getLangLabel('WB-INDEX-0087')}！`)
    _fileList.pop();
    return false
  }else {
    fileList.value = [_file];
  }
}

// 文件上传方法
/** 图片保存提交 */
const submit = () => {
  // 校验是否选择了图片
  if (fileList.value.length === 0) {
    ElMessage.warning(`${getLangLabel('WB-INDEX-0088')}！`);
    return false
  }
  const formData = new FormData();
  formData.append('file', fileList.value[0].raw);
  // 上传图片
  uploadFile(formData).then(res => {
    if (res.code == 200) {
      const { fileId, fileName, fileUrl, filePath } = res.data;
      props.info.info.fileUrl = fileUrl;
      props.info.info.linkUrl = linkUrl.value;
      props.info.info.fileName = fileName;
      proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0089')}`);
      emit('change',props.info.info);
    }
  })
  dialogVisible.value = false;
}

// 交互操作方法
/** 删除图片 */
const handleDelete = () => {
  emit('delete',props.info.i);
}

/** 跳转链接 */
const toLinkUrl = () => {
  if (props.info.info.linkUrl) {
    window.open(props.info.info.linkUrl);
  }
}

// 下拉菜单显示状态变化处理
const handleVisible = (visible) => {
  if (visible) {
    exitFullscreen();
  }
};

// 全屏操作方法
// 退出全屏模式
const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// 上传框样式
.upload-box {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  .el-button--primary.is-plain {
    background-color: var(--el-color-bg-light);
    border: 1px solid var(--el-color-primary);
    border-radius: 4px;
  }
}

// 下拉菜单样式
.el-dropdown {
  >img {
    outline: none;
  }
}
</style>
