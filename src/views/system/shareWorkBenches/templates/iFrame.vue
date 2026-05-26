<template>
  <div v-loading="loading" style="width: 100%;height: 100%">
    <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" style="position: absolute;right: 20px;top: 24px;">
      <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item>
          <el-dropdown-item @click.stop="showUpload"><el-button link type="primary">{{getLangLabel('WB-INDEX-0090')}}</el-button></el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <iframe :src="url" frameborder="no" style="width: 100%; height: 100%;border-radius: 12px;" scrolling="auto" class="iframe3"/>
    <el-dialog v-model="dialogVisible" v-if="dialogVisible" :title="`${getLangLabel('WB-INDEX-0091')}`" width="500px" append-to-body>
      <div style="display: flex;align-items: center;">
        <p :style="{width: lang == 'en' ? '130px':'90px',marginBottom: 0}">{{getLangLabel('WB-INDEX-0083')}}：</p>
        <el-input v-model="linkUrl" :placeholder="`${getLangLabel('WB-INDEX-RP-0084')}`"></el-input>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="linkUrl = '';dialogVisible = false">{{getLangLabel('WB-INDEX-0085')}}</el-button>
          <el-button type="primary" @click="submit">{{getLangLabel('WB-INDEX-0055')}}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
const emit = defineEmits(['delete','change']);
const props = defineProps({
  info: {
    type: Object,
  }
})
const lang = localStorage.getItem('userLang')||'zh-cn';
const dialogVisible = ref(false);
const linkUrl = ref('');
//const height = ref(document.documentElement.clientHeight - 94.5 + "px;")
const loading = ref(true)
const url = ref('')


const showUpload = () => {
  exitFullscreen();
  dialogVisible.value = true
}

const submit = () => {
  props.info.info.linkUrl = linkUrl.value;
  emit('change',props.info.info);
  dialogVisible.value = false;
}
const handleDelete = () => {
  emit('delete',props.info.i);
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

watch(() => props.info.info.linkUrl, (val) => {
  if(val) {
    url.value = val;
    linkUrl.value = val;
  }
})

onMounted(() => {
  setTimeout(() => {
    loading.value = false;
  }, 300);
  if(props.info.info.linkUrl) {
    url.value = props.info.info.linkUrl;
    linkUrl.value = props.info.info.linkUrl;
  }
  // window.onresize = function temp() {
  //   height.value = document.documentElement.clientHeight - 94.5 + "px;";
  // };
})
</script>
<style lang="scss" scoped>
.el-dropdown {
  >img {
    outline: none;
  }
}
</style>
