<template>
<div v-click-outside="cancel" v-if="route.name != 'redirectReport' && route.name != 'add-workbenches' && route.name != 'edit-workbenches'">
  <div class="suggest-message" id="feedbackImgRef">
    <template v-if="showTipStatus">
      <div class="feekBack-text" :class="userLang!=='zh-cn'?'feekBack-text-en':''" @click="showFeedbackDialog">
        <span   @mousedown="onMouseDown">{{getLangLabel('FK-001')}}</span>
      </div>
      <!-- <img :src="feedBackTipImg" style="width:42px;height: 140px;cursor:pointer" @click="showFeedbackDialog" @mousedown="onMouseDown" /> -->
      <img src="@/assets/images/tianhe/feekBackBg.png" alt="" style="width:42px;height: 140px;cursor:pointer" @click="showFeedbackDialog" @mousedown="onMouseDown" v-if="theme == 'blue' || theme == 'black'" />
      <img src="@/assets/images/theme-green/feekBackGreenBg.png" alt="" style="width:42px;height: 140px;cursor:pointer" @click="showFeedbackDialog" @mousedown="onMouseDown" v-if="theme == 'green'" />
      <img src="@/assets/images/theme-orange/feekBackOrangeBg.png" alt="" style="width:42px;height: 140px;cursor:pointer" @click="showFeedbackDialog" @mousedown="onMouseDown" v-if="theme == 'orange'" />
      <img src="@/assets/images/theme-red/feekBackRedBg.png" alt="" style="width:42px;height: 140px;cursor:pointer" @click="showFeedbackDialog" @mousedown="onMouseDown" v-if="theme == 'red'" />
    </template>
    <span v-if="showTipStatus" class="tip-message-close" @click="closeTip" id="closeBtnSpan"></span>
  </div>
  <div class="feedback-dialog" v-if="dialogVisible">
    <div class="title">
      <img src="@/assets/images/tianhe/u885.png" alt="" width="80" height="73"  style="margin-top:-10px;margin-left: 20px;" v-if="theme == 'blue' || theme == 'black'" />
      <img src="@/assets/images/theme-green/u16.png" alt="" width="80" height="73"  style="margin-top:-10px;margin-left: 20px;" v-if="theme == 'green'" />
      <img src="@/assets/images/theme-orange/u85.png" alt="" width="80" height="73"  style="margin-top:-10px;margin-left: 20px;" v-if="theme == 'orange'" />
      <img src="@/assets/images/theme-red/u51.png" alt="" width="80" height="73"  style="margin-top:-10px;margin-left: 20px;" v-if="theme == 'red'" />
      <!-- <img :src="topImage" width="80" height="73"  style="margin-top:-10px;margin-left: 20px;" /> -->
      <span>{{getLangLabel('FK-001')}}</span>
      <el-icon style="color: #fff;cursor:pointer;font-weight: bold;font-size:18px;" @click="cancel"><Close /></el-icon>
    </div>
    <!-- <div class="module-list">
      <div style="font-size: 14px;">选择业务</div>
      <el-radio-group v-model="feedBackBo.moduleId" @change="moduleIdChangeHandler">
        <el-radio-button v-for="item in feedback" :value="item.value" :key="item.value" style="margin-top:10px;">{{ item.label }}</el-radio-button>
      </el-radio-group>
      <div style="font-size: 14px;color:#ff0000" v-if="moduleIdErr">请选择业务</div>
    </div> -->
    <div class="module-list">
      <div style="font-size: 14px;margin-bottom: 12px;">{{getLangLabel('FK-002')}}</div>
      <el-select v-model="feedBackBo.moduleId" :placeholder="getLangLabel('WB-INDEX-0025')" @change="moduleIdChangeHandler" :teleported="false">
        <el-option v-for="dict in feedback" :key="dict.value" :label="dict.label" :value="dict.value" />
      </el-select>
      <div style="font-size: 14px;color:#ff0000" v-if="moduleIdErr">{{getLangLabel('FK-006')}}</div>
    </div>
    <div class="feedback-area">
      <div style="font-size: 14px;margin-bottom: 12px;">{{getLangLabel('FK-003')}}</div>
      <el-input v-model="feedBackBo.feedback" type="textarea" :rows="5" :maxlength="200" show-word-limit @blur="feedbackKeyUpHandler"
                :placeholder="getLangLabel('FK-005')"/>
      <div style="font-size: 14px;color:#ff0000" v-if="feedbackErr&&feedBackBo.feedback==''">{{getLangLabel('FK-007')}}</div>
    </div>
    <div class="feedback-area">
      <div style="font-size: 14px;margin-bottom: 12px;">{{getLangLabel('FK-004')}}</div>
      <div class="upload-box">
        <el-upload action="#" list-type="picture-card" accept=".jpg,.JPG,.png,.PNG,.JPEG,.jpeg" :auto-upload="false" :limit="1"
          :on-preview="handlePictureCardPreview" :on-change="imgPcHandleChange" :on-remove="handleRemove"
          :file-list="fileList" :class="{ 'hide': hideUploadBtn }">
          <p>
            <el-icon>
              <Plus />
            </el-icon>
          </p>
        </el-upload>
      </div>
      <el-dialog :title="getLangLabel('RP0001-2')" v-model="dialogPicVisible">
        <img w-full :src="dialogImageUrl" alt="" style="width: 100%;object-fit: contain;" />
      </el-dialog>
    </div>
    <div style="margin: 16px 20px;text-align: right;">
      <el-button @click="cancel">{{getLangLabel('RP0001-36')}}</el-button>
      <el-button type="primary" style="margin-left: 12px;" @click="submit" :disabled="saving">{{getLangLabel('WB-INDEX-NEWS-0004')}}</el-button>
    </div>
  </div>
  <div id="iframeCover" style="display:none;position: absolute; z-index: 999;left: 0;top: 0;width:100%;height: 100%;"></div>
</div>
</template>

<script setup>
import eventBus from "@/utils/eventBus";
import request from '@/utils/request';
import { uploadFile } from "@/api/marketManage/marketManage";
import useSettingsStore from '@/store/modules/settings';

import useLanguage from "@/configs/language";
import {ref, watch} from "vue";
import {useStorage} from "@/store/modules/useStorage";
const { getLangLabel } = useLanguage();
const userLang = ref(localStorage.getItem('userLang'));
//监听缓存变化
watch(useStorage('userLang'), (newValue, oldValue) => {
  userLang.value = newValue;
});
const route = useRoute();
const theme = computed(() => { return useSettingsStore().theme });
const { proxy } = getCurrentInstance()
const { feedback } = toRefs(proxy?.useDict('feedback'));
const dialogVisible = ref(false);
const moduleIdErr = ref(false);
const feedbackErr = ref(false);
const saving = ref(false);
const feedBackBo = ref({
  moduleId: '',
  feedback: '',
  imgUrl: '',
  busiId: '',
  type: ''
})
const fileList = ref([])
const dialogImageUrl = ref('')
const hideUploadBtn = ref(false)
const dialogPicVisible = ref(false);
const showTipStatus=ref(true);
const isDragging = ref(false);
const offsetX = ref(0);
const offsetY = ref(0);
const feedBackTipImg = ref('');
const topImage = ref('');

const showFeedbackDialog = ()=>{
  dialogVisible.value = true;
  feedbackErr.value = false;
  moduleIdErr.value = false;
}

const imgPcHandleChange = (file, fileList) => {
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info(getLangLabel('WB-INDEX-0086'));
    fileList.pop();
    return false
  } else if (file.size / 1024 / 1024 > 2) {
    ElMessage.info(getLangLabel('FK-009'))
    fileList.pop();
    return false
  }

  fileList.value = [...fileList];
  let formData = new FormData();
  formData.append('file', file.raw);
  //上传图片
  uploadFile(formData).then(res => {
    console.log(res, 'res');
    if (res.code == 200) {
      feedBackBo.value.imgUrl = res.data.fileUrl;
      proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-0089'));
    }
  })
  hideUploadBtn.value = fileList.value.length >= 1;
}

const handleRemove = (file, fileList) => {
  feedBackBo.value.imgUrl = '';
  fileList.value = [...fileList];
  hideUploadBtn.value = fileList.length >= 1;
}
const handlePictureCardPreview = (file) => {
  dialogImageUrl.value = file.url || ''
  dialogPicVisible.value = true
}

const moduleIdChangeHandler = ()=>{
  moduleIdErr.value = feedBackBo.value.moduleId=='';
}
const feedbackKeyUpHandler = ()=>{
  feedbackErr.value = feedBackBo.value.feedback=='';
}
const cancel = ()=>{
  feedBackBo.value.moduleId='';
  feedBackBo.value.feedback='';
  feedBackBo.value.imgUrl='';
  feedBackBo.value.busiId='';
  feedBackBo.value.type='';
  fileList.value=[];
  hideUploadBtn.value = false;
  dialogVisible.value = false;
}

const closeTip=()=>{
  showTipStatus.value=false;
  dialogVisible.value = false;
}

const submit = ()=>{
  if(feedBackBo.value.moduleId==''){
    moduleIdErr.value=true;
  }
  if(feedBackBo.value.feedback.trim()==''){
    feedbackErr.value=true;
  }
  if(moduleIdErr.value||feedbackErr.value){
    return;
  }
  saving.value=true;
  request({
    url: '/dataProduct/udpVisitLog/saveFeedback',
    method: 'post',
    data: feedBackBo.value
  }).then(res=>{
    if(res.code==200){
      proxy?.$modal.msgSuccess(getLangLabel('FK-008'));
      cancel();
    }
    saving.value=false;
  }).catch(()=>{
    saving.value=false;
  })
}

const onMouseDown=e=> {
  e.preventDefault();
  let feedbackImgRef=document.getElementById("feedbackImgRef");
  isDragging.value = true;
  offsetX.value = e.clientX - feedbackImgRef.offsetLeft;
  offsetY.value = e.clientY - feedbackImgRef.offsetTop;
  document.getElementById("iframeCover").style.display="block";
}

// watch(()=>theme.value, ()=>{
//   switch(theme.value) {
//     case 'blue':
//       feedBackTipImg.value = 'src/assets/images/tianhe/u838.png';
//       topImage.value = 'src/assets/images/tianhe/u885.png';
//       break;
//     case 'black':
//       feedBackTipImg.value = 'src/assets/images/tianhe/u838.png';
//       topImage.value = 'src/assets/images/tianhe/u885.png';
//       break;
//     case 'green':
//       feedBackTipImg.value = 'src/assets/images/theme-green/u1.png';
//       topImage.value = 'src/assets/images/theme-green/u16.png';
//       break;
//     case 'orange':
//       feedBackTipImg.value = 'src/assets/images/theme-orange/u2.png';
//       topImage.value = 'src/assets/images/theme-orange/u85.png';
//       break;
//     case 'red':
//       feedBackTipImg.value = 'src/assets/images/theme-red/u0.png';
//       topImage.value = 'src/assets/images/theme-red/u51.png';
//       break;
//   }
// },{immediate: true,deep: true})

onMounted(() => {
  let feedbackImgRef=document.getElementById("feedbackImgRef");
  document.addEventListener('mousemove', (e) => {
    // 添加空值检查，防止组件未渲染时报错
    if (isDragging.value && feedbackImgRef) {
      feedbackImgRef.style.pointerEvents='none';
      const newX = e.clientX - offsetX.value;
      let newY = e.clientY - offsetY.value;
      newY = newY<0?0:newY;
      feedbackImgRef.style.left = newX + 'px';
      feedbackImgRef.style.top = newY + 'px';
    }
  });
  document.addEventListener('mouseup', (e) => {
    isDragging.value = false;
    // 添加空值检查，防止元素不存在时访问 style 报错
    if (feedbackImgRef) {
      feedbackImgRef.style.pointerEvents=null;
    }
    const iframeCover = document.getElementById("iframeCover");
    if (iframeCover) {
      iframeCover.style.display="none";
    }
  });
  eventBus.on('showFeedbackDialog', (param) => {
    console.log('cloneDeep', param);
    feedBackBo.value.moduleId=param.moduleId;
    feedBackBo.value.busiId=param.busiId || '';
    feedBackBo.value.type=param.type || '';
    showFeedbackDialog();
  });
})

</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.feekBack-text {
  position: absolute;
  top: 42px;
  left: 0;
  width: 42px;
  z-index: 99999;
  width: 20px;
  display: flex;
  color: #fff;
  line-height: 22px;
  font-size: 15px;
  word-wrap: break-word;
  cursor: pointer;
  span{
    margin-left: 13px;
    width: 30px;
  }
  &.feekBack-text-en {
    left: 16px;
    width: 10px;
    font-size: 15px;
    transform: rotate(90deg);
    bottom: 75px;
    letter-spacing: 1px;
    span{
      width: 80px;
      margin-left: 0;
    }
  }
}
.feedback-dialog {
  position: fixed;
  width: 460px;
  //height: 480px;
  right: 80px;
  bottom: 20px;
  border-radius: 10px;
  background: url("../assets/images/tianhe/u840.png") no-repeat -17px -10px;
  background-size: 110% 120%;
  z-index:99999;

  }
  .title {
    display: inline-flex;
    align-items: center;
    >span {
      margin-top: 6px;
      margin-left: 12px;
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 650;
      font-size: 16px;
      color: #fff;
    }
    .el-icon {
      position: absolute;
      right: 20px;
      margin-top: 6px;
    }
  }
.module-list {
  width: 420px;
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  margin-left: 20px;
  box-shadow: 0 12px 32px #c1d1f266;
  .el-radio-group {
    .el-radio-button {
      margin-right: 10px;

      :deep(.el-radio-button__inner) {
        border: 1px solid var(--el-color-primary);
        border-radius: 30px;
        //font-family: 'PingFangSC-Regular', 'PingFang SC';
        font-weight: 400;
        font-size: 14px;
        color: #4684FF;
      }

      &.is-active {
        :deep(.el-radio-button__inner) {
          color: #fff;
        }
      }
    }
  }
}
.feedback-area{
  width: 420px;
  //height: 215px;
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  margin-left: 20px;
  margin-top: 16px;
  box-shadow: 0 12px 32px #c1d1f266;
}
.suggest-message {
  position: fixed;right: 5px;bottom: 20px;z-index: 10000;
  transform: scale(0.6);
  width:42px;
  img{
    position: relative;
    z-index: 11111;
  }
  .tip-message-close{
    position: absolute;
    left: 30px;
    top: -10px;
    display: inline-block;
    background: var(--el-color-primary) url("../assets/icons/closeTip.png") center center no-repeat;
    background-size: 80%;
    border-radius: 14px;
    width: 25px;
    height: 25px;
    z-index: 11112;
    cursor: pointer;
    &:hover{
      background-color: var(--el-color-primary);
    }
  }
}
:deep(.el-upload--picture-card) {
  display: block;
  width: 64px;
  height: 64px;
  padding-top: 22px;
  text-align: center;
  background-color: #fff;

  >p {
    margin: 0;
    line-height: 24px;

    .el-icon {
      font-size: 16px;
      color: var(--el-color-primary);
    }
  }
}

.hide {
  :deep(.el-upload-list--picture-card .el-upload--picture-card) {
    display: none !important;
  }

  :deep(.el-upload-list__item) {
    transition: none !important
  }
}

:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 64px;
  height: 64px;
}
</style>
