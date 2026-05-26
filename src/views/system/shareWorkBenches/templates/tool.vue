<template>
  <div style="width: 100%;height: 100%">
    <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" :teleported="true" style="position: absolute;right: 20px;top: 8px;">
      <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <div class="tool-img-container">
      <img :src="info.info.toolImgUrl" class="tool-img" :class="info.info.toolUrl && 'pointer'" @click="toLinkUrl" />
    </div>
    <p class="tool-name"><el-text line-clamp="1" truncated>{{ lang === 'zh-cn' ? info.info.toolName : info.info.toolEnName }}</el-text></p>
  </div>
</template>
<script setup>
import useLanguage from "@/configs/language";
import { getHomepageToolDetail } from '@/api/system/tool/index';
const { getLangLabel } = useLanguage();

const emit = defineEmits(['delete']);

const lang = localStorage.getItem('userLang')||'zh-cn';

const props = defineProps({
  info: {
    type: Object,
    default: () => {
      return {}
    }
  }
})
const handleDelete = () => {
  emit('delete',props.info.i);
}
const toLinkUrl = () => {
  if (props.info.info.toolUrl) {
    window.open(props.info.info.toolUrl);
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
onMounted(() => {
  console.log(props.info.info,'props.info.info')
  getHomepageToolDetail({id: props.info.info.id}).then(res => {
    props.info.info = res.data;
  })
})
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.el-dropdown {
  >img {
    outline: none;
  }
}
.tool-img-container {
  width: 100%;
  height: calc(100% - 30px);
  border-radius: 12px 12px 0 0;
  background-color: #fff;
  .tool-img {
    width: inherit;
    height: 100%;
    object-fit: scale-down;
  }
}
.tool-name {
  height: 30px;
  width: 100%;
  margin: 0;
  padding: 0 10px;
  line-height: 30px;
  text-align: center;
}
</style>
