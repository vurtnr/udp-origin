<template>
  <div style="width: 100%;height: 100%">
    <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" style="position: absolute;right: 20px;top: 8px;">
      <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item>
          <el-dropdown-item @click.stop="showUpload"><el-button link type="primary">{{getLangLabel('WB-INDEX-0080')}}</el-button></el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <div class="upload-box" v-if="!info.info.fileUrl">
      <el-button type="primary" plain @click="showUpload">{{getLangLabel('WB-INDEX-0080')}}</el-button>
    </div>
    <div v-else :style="{width: '100%', height: '100%', backgroundImage: `url(${info.info.fileUrl})`,
          backgroundSize: '100% 100%',backgroundRepeat: 'no-repeat',borderRadius: '12px',cursor: info.info.linkUrl ? 'pointer' : 'default'}"
         @click="toLinkUrl"></div>
    <el-dialog v-model="dialogVisible" v-if="dialogVisible" :title="`${getLangLabel('WB-INDEX-0080')}`" width="500px" append-to-body>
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
      <div style="display: flex;align-items: center;">
        <p :style="{width: lang == 'en' ? '130px':'90px',marginBottom: 0}">{{getLangLabel('WB-INDEX-0083')}}：</p>
        <el-input v-model="linkUrl" :placeholder="`${getLangLabel('WB-INDEX-RP-0016')}`"></el-input>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">{{getLangLabel('WB-INDEX-0085')}}</el-button>
          <el-button type="primary" @click="submit">{{getLangLabel('WB-INDEX-0055')}}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import {ElMessage} from "element-plus";
import {uploadFile} from "@/api/marketManage/marketManage";
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

const {proxy} = getCurrentInstance();
const emit = defineEmits(['delete','change']);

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
const lang = localStorage.getItem('userLang')||'zh-cn';
const dialogVisible = ref(false);
const fileList = ref([]);
const linkUrl = ref(props.info.info.linkUrl);
const showUpload = () => {
  exitFullscreen();
  init();
  dialogVisible.value = true
}
// 在组件挂载时初始化 fileList
onMounted(() => {
  init();
});
const init = async () => {
  if (props.info.info.fileUrl) {
    // Fetch图像
    const response = await fetch(props.info.info.fileUrl);
    // 将响应转换为Blob对象
    const blob = await response.blob();
    // 创建文件对象
    const file = new File([blob], props.info.info.fileName, { type: blob.type, raw: blob });
    fileList.value=[{name:props.info.info.fileName,raw:file, size: blob.size}];
  }
};
const removeImage = () => {
  fileList.value = [];
}
const imgPcHandleChange = (_file, _fileList) => {
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(_file.name)) {
    ElMessage.warning(`${getLangLabel('WB-INDEX-0086')}！`);
    _fileList.pop();
    return false
  } else if (_file.size / 1024 / 1024 > 6) {
    ElMessage.warning(`${getLangLabel('WB-INDEX-0087')}！`)
    _fileList.pop();
    return false
  }else {
    fileList.value = [_file];
  }
}
const submit = () => {
  if (fileList.value.length === 0) {
    ElMessage.warning(`${getLangLabel('WB-INDEX-0088')}！`);
    return false
  }
  const formData = new FormData();
  formData.append('file', fileList.value[0].raw);
  //上传图片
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
const handleDelete = () => {
  emit('delete',props.info.i);
}
const toLinkUrl = () => {
  if (props.info.info.linkUrl) {
    window.open(props.info.info.linkUrl);
  }
}

const handleVisible = (visible) => {
  if (visible) {
    exitFullscreen();
  }
};

const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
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
.el-dropdown {
  >img {
    outline: none;
  }
}
</style>
