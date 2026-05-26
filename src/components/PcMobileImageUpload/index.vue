<!-- PC和移动端图片上传组件 -->
<template>
  <div class="component-upload-image">
    <div class="upload">
      <!-- 标签区域：显示PC端和移动端提示 -->
      <div class="label-outer">
        <div class="pc-label">PC端<span style="margin-left: 10px;">建议尺寸：880X500px</span></div>
        <div class="mobile-label">移动端</div>
      </div>
      
      <!-- 上传区域：包含PC端和移动端两个上传组件 -->
      <div class="upload-box">
        <!-- PC端图片上传组件 -->
        <el-upload
          action="#"
          list-type="picture-card"
          accept=".jpg,.JPG,.png,.PNG,.JPEG,.jpeg"
          :auto-upload="false"
          :limit="1"
          :on-preview="handlePictureCardPreview"
          :on-change="imgPcHandleChange"
          :on-remove="handleRemovePc"
          :file-list="fileListPc"
          :class="{ 'hide': hideUploadBtnPc }"
        >
          <p>
            <el-icon><Plus /></el-icon>
          </p>
          <p>点击上传PC端脱敏样例</p>
        </el-upload>
        
        <!-- 移动端图片上传组件 -->
        <el-upload
          action="#"
          list-type="picture-card"
          accept=".jpg,.JPG,.png,.PNG,.JPEG,.jpeg"
          :auto-upload="false"
          :limit="1"
          :on-preview="handlePictureCardPreview"
          :on-change="imgAppHandleChange"
          :on-remove="handleRemoveApp"
          :file-list="fileListApp"
          :class="{ 'hide': hideUploadBtnApp }"
        >
          <p>
            <el-icon><Plus /></el-icon>
          </p>
          <p>点击上传手机端脱敏样例</p>
        </el-upload>
      </div>
      
      <!-- 上传提示信息 -->
      <div class="upload-tip">
        <i class="iconfont icon-xinxi-quan"></i>
        <div class="tip-text">
          <p>支持上传jpg、png格式图片，大小不可超过2M</p>
          <!-- <p>2、移动端不上传时默认按PC端脱敏样例展示</p> -->
        </div>
      </div>
    </div>
    
    <!-- 图片预览对话框 -->
    <el-dialog title="预览" v-model="dialogVisible">
      <img w-full :src="dialogImageUrl" alt="" style="width: 100%;height: 400px;object-fit: contain;" />
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="UploadComponent">
// 导入Vue相关API
import { defineEmits, defineExpose, ref, getCurrentInstance } from "vue";
// 导入Element Plus组件和消息提示
import { ElUpload, ElMessage } from "element-plus";
// 导入Element Plus图标
import { Plus } from "@element-plus/icons-vue";
// 导入Vue组件内部实例类型
import { ComponentInternalInstance } from 'vue';
// 导入文件上传API
import { uploadFile } from "@/api/marketManage/marketManage";

// PC端图片ID
const pcImgId = ref('');
// 移动端图片ID
const mobileImgId = ref('');

// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// PC端文件列表
const fileListPc = ref<any>([]) /** any 为对象 */
// 移动端文件列表
const fileListApp = ref<any>([]) /** any 为对象 */
// 预览图片URL
const dialogImageUrl = ref('')
// 是否隐藏PC端上传按钮
const hideUploadBtnPc = ref(false)
// 是否隐藏移动端上传按钮
const hideUploadBtnApp = ref(false)
// 预览对话框显示状态
const dialogVisible = ref(false)

// 定义组件事件
const emit = defineEmits(["updatePcImgId","updateAppImgId"])
// 预览
/**
 * 图片预览处理函数
 * @param {Object} file - 要预览的文件对象
 */
const handlePictureCardPreview = (file: any) => { /** any 为对象 */
    dialogImageUrl.value = file.url;
    dialogVisible.value = true;
}
/**
 * PC端图片上传变化处理函数
 * @param {Object} file - 上传的文件对象
 * @param {Array} fileList - 文件列表
 */
const imgPcHandleChange = (file:any,fileList:any) =>{ /** any 为数组 */
  // 验证图片格式
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info('请上传png/jpg格式的图片！');
    fileList.pop();
    return false
  } 
  // 验证图片大小
  else if (file.size / 1024 / 1024 > 2) {
    ElMessage.info('图片大小不能超过2M！')
    fileList.pop();
    return false
  }
  
  // 更新PC端文件列表
  fileListPc.value = [...fileList];
  
  // 准备上传数据
  let formData = new FormData();
  formData.append('file', file.raw);
  
  // 上传图片
  uploadFile(formData).then(res => {
    console.log(res,'res');
    if(res.code == 200) {
      // 保存PC端图片ID
      pcImgId.value = res.data.fileId
      console.log(pcImgId.value,'pcImgId.value');
      // 触发PC端图片ID更新事件
      emit("updatePcImgId",{ pcImgId: pcImgId.value, smallFileId: res.data.smallFileId },[{...res.data}])
    }
  })
  
  // 根据文件列表长度控制上传按钮显示
  hideUploadBtnPc.value = fileListPc.value.length >= 1;
}

/**
 * 移动端图片上传变化处理函数
 * @param {Object} file - 上传的文件对象
 * @param {Array} fileList - 文件列表
 */
const imgAppHandleChange = (file:any,fileList:any) =>{
  // 验证图片格式
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info('请上传png/jpg格式的图片！');
    fileList.pop();
    return false
  } 
  // 验证图片大小
  else if (file.size / 1024 / 1024 > 2) {
    ElMessage.info('图片大小不能超过2M！')
    fileList.pop();
    return false
  }

  // 更新移动端文件列表
  fileListApp.value = [...fileList]
  
  // 准备上传数据
  let formData = new FormData();
  formData.append('file', file.raw);
  
  // 上传图片
  uploadFile(formData).then(res => {
    console.log(res,'res');
    if(res.code == 200) {
      // form.value.appCoverId = res.data.fileId;
      // 保存移动端图片ID
      mobileImgId.value = res.data.fileId
      // 触发移动端图片ID更新事件
      emit("updateAppImgId",mobileImgId.value,[{...res.data}])
    }
  })
  
  // 根据文件列表长度控制上传按钮显示
  hideUploadBtnApp.value = fileListApp.value.length >= 1;
}

/**
 * 移除PC端图片处理函数
 * @param {Object} file - 要移除的文件对象
 * @param {Array} fileList - 文件列表
 */
const handleRemovePc = (file:any, fileList:any) => { /** any 为对象  数组对象 */
  // 根据文件列表长度控制上传按钮显示
  hideUploadBtnPc.value = fileList.length >= 1;
  // 清空PC端图片ID
  pcImgId.value =""
  // 触发PC端图片ID更新事件
  emit("updatePcImgId","",[])
}

/**
 * 移除移动端图片处理函数
 * @param {Object} file - 要移除的文件对象
 * @param {Array} fileList - 文件列表
 */
const handleRemoveApp = (file:any, fileList:any) => { /** any 为对象  数组对象 */
  // 根据文件列表长度控制上传按钮显示
  hideUploadBtnApp.value = fileList.length >= 1;
  // 清空移动端图片ID
  mobileImgId.value = ""
  // 触发移动端图片ID更新事件
  emit("updateAppImgId","",[])
}

/**
 * 暴露组件内部属性
 */
defineExpose({
  fileListPc,fileListApp,
  mobileImgId,pcImgId,
  hideUploadBtnApp,hideUploadBtnPc
})
</script>

<style scoped lang="scss">
// 导入变量文件
@import '@/assets/styles/variables.module.scss';

// 隐藏上传按钮样式
// .el-upload--picture-card 控制加号部分
:deep(.hide .el-upload--picture-card) {
    display: none;
}
// 上传组件容器样式
.upload {
  width: 600px;
  padding: 10px 20px 12px;
  border: none;
  border-radius: 5px;
  background-color: #f8f8fa;
  
  // 上传盒子样式
  &-box {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    
    // 上传卡片样式
    :deep(.el-upload--picture-card) {
      display: block;
      width: 200px;
      height: 112px;
      padding-top: 26px;
      text-align: center;
      background-color: #fff;
      
      // 上传提示文字样式
      >p {
        margin: 0;
        line-height: 24px;
        
        // 图标样式
        .el-icon {
          font-size: 24px;
          color: var(--el-color-primary);
        }
      }
    }

    // 隐藏状态样式
    .hide {
      :deep(.el-upload-list--picture-card .el-upload--picture-card) {
        display: none !important;
      }

      :deep(.el-upload-list__item) {
        transition: none !important
      }
    }

    // 上传列表项样式
    :deep(.el-upload-list--picture-card .el-upload-list__item) {
      width: 200px;
      height: 112px;
    }
  }
  
  // 上传提示样式
  &-tip {
    display: inline-flex;
    align-items: flex-start;
    margin-top: 10px;
    
    // 提示图标样式
    >.iconfont.icon-xinxi-quan {
      margin-right: 6px;
      margin-top: -3px;
      font-size: 14px;
      color: var(--el-color-primary);
    }
    
    // 提示文字样式
    .tip-text {
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      font-weight: 400;
      font-size: 12px;
      color: rgba(23, 26, 29, 0.8);
      
      >p {
        margin: 0;
        line-height: 25px;
      }
    }
  }
}

// 标签外层容器样式
.label-outer {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap:10px;
  
  // 标签样式
  div {
    width: 210px;
    font-family: "PingFangSC-Regular", "PingFang SC";
    font-weight: 400;
    font-size: 14px;
    color: rgba(23, 26, 29, 0.8);
  }
}
</style>
