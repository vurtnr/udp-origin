<template>
  <!-- 图片上传组件容器 -->
  <div class="component-upload-image">
    <!-- 图片上传核心组件 -->
    <!-- 配置了多图片上传、图片预览、上传前校验、上传成功/失败处理等功能 -->
    <el-upload
      multiple
      :action="uploadImgUrl"
      list-type="picture-card"
      :on-success="handleUploadSuccess"
      :before-upload="handleBeforeUpload"
      :limit="limit"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      ref="imageUpload"
      :before-remove="handleDelete"
      :show-file-list="true"
      :headers="headers"
      :file-list="fileList"
      :on-preview="handlePictureCardPreview"
      :class="{ hide: fileList.length >= limit }"
    >
      <!-- 上传按钮 -->
      <el-icon class="avatar-uploader-icon"><plus /></el-icon>
    </el-upload>
    
    <!-- 上传提示信息 -->
    <!-- 显示图片大小限制和图片类型要求 -->
    <div class="el-upload__tip" v-if="showTip">
      请上传
      <template v-if="fileSize">
        大小不超过 <b style="color: #f56c6c">{{ fileSize }}MB</b>
      </template>
      <template v-if="fileType">
        格式为 <b style="color: #f56c6c">{{ fileType.join("/") }}</b>
      </template>
      的文件
    </div>

    <!-- 图片预览对话框 -->
    <!-- 用于放大预览已上传的图片 -->
    <el-dialog v-model="dialogVisible" title="预览" width="800px" append-to-body>
      <img :src="dialogImageUrl" style="display: block; max-width: 100%; margin: 0 auto" />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 图片上传组件
 * @description 基于Element Plus Upload组件封装的图片上传组件，支持多图片上传、图片预览、图片大小和类型限制等功能
 */

// 导入依赖库
import { getToken } from "@/utils/auth";
import { listByIds, delOss } from "@/api/system/oss";
import { ComponentInternalInstance, PropType, ref, computed, watch, getCurrentInstance } from "vue";
import { OssVO } from "@/api/system/oss/types";
import { ElUpload, UploadFile } from "element-plus";

// 组件属性定义
const props = defineProps({
    /** 绑定值，支持字符串、对象或数组格式 */
    modelValue: [String, Object, Array],
    /** 图片数量限制 */
    limit: {
        type: Number,
        default: 5,
    },
    /** 图片大小限制(MB) */
    fileSize: {
        type: Number,
        default: 5,
    },
    /** 允许上传的图片类型，例如['png', 'jpg', 'jpeg'] */
    fileType: {
        type: Array as PropType<string[]>,
        default: () => ["png", "jpg", "jpeg"],
    },
    /** 是否显示上传提示信息 */
    isShowTip: {
        type: Boolean,
        default: true
    },
});

// 获取组件内部实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
// 定义事件
const emit = defineEmits(['update:modelValue']);

// 响应式变量定义
/** 上传图片数量计数器 */
const number = ref(0);
/** 上传中的图片列表 */
const uploadList = ref<any[]>([]);
/** 预览图片的URL */
const dialogImageUrl = ref("");
/** 预览对话框的显示状态 */
const dialogVisible = ref(false);

/** 基础API地址 */
const baseUrl = import.meta.env.VITE_APP_BASE_API;
/** 上传图片服务器地址 */
const uploadImgUrl = ref(baseUrl + "/resource/oss/upload");
/** 上传请求头，包含认证信息 */
const headers = ref({ Authorization: "Bearer " + getToken() });

/** 已上传图片列表 */
const fileList = ref<any[]>([]);
/** 是否显示上传提示 */
const showTip = computed( 
    () => props.isShowTip && (props.fileType || props.fileSize)
);

/** 图片上传组件引用 */
const imageUploadRef = ref(ElUpload);

/**
 * 监听props.modelValue变化，同步到本地fileList
 * @param {any} val - 传入的模型值
 */
watch(() => props.modelValue, async val => {
    if (val) {
        // 首先将值转为数组
        let list:OssVO[] = [];
        if (Array.isArray(val)) {
            list = val as OssVO[];
        } else {
            const res = await listByIds(val as string)
            list = res.data
        }
        // 然后将数组转为对象数组
        fileList.value = list.map(item => {
            // 字符串回显处理 如果此处存的是url可直接回显 如果存的是id需要调用接口查出来
            let itemData;
            if (typeof item === "string") {
                itemData = { name: item, url: item };
            } else {
                // 此处name使用ossId 防止删除出现重名
                itemData = { name: item.ossId, url: item.url, ossId: item.ossId };
            }
            return itemData;
        });
    } else {
        fileList.value = [];
        return [];
    }
},{ deep: true, immediate: true });

/**
 * 上传前校验图片格式和大小
 * @param {any} file - 待上传的图片文件
 * @returns {boolean} 是否允许上传
 */
const handleBeforeUpload = (file: any) => {
    let isImg = false;
    if (props.fileType.length) {
        let fileExtension = "";
        if (file.name.lastIndexOf(".") > -1) {
            fileExtension = file.name.slice(file.name.lastIndexOf(".") + 1);
        }
        isImg = props.fileType.some((type) => {
            if (file.type.indexOf(type) > -1) return true;
            if (fileExtension && fileExtension.indexOf(type) > -1) return true;
            return false;
        });
    } else {
        isImg = file.type.indexOf("image") > -1;
    }
    
    // 校验图片格式
    if (!isImg) {
        proxy?.$modal.msgError(
            `文件格式不正确, 请上传${props.fileType.join("/")}图片格式文件!`
        );
        return false;
    }
    
    // 校验图片大小
    if (props.fileSize) {
        const isLt = file.size / 1024 / 1024 < props.fileSize;
        if (!isLt) {
            proxy?.$modal.msgError(`上传头像图片大小不能超过 ${props.fileSize} MB!`);
            return false;
        }
    }
    
    // 显示上传中状态
    proxy?.$modal.loading("正在上传图片，请稍候...");
    number.value++;
}

/**
 * 图片个数超出限制处理
 */
const handleExceed = () => {
    proxy?.$modal.msgError(`上传文件数量不能超过 ${props.limit} 个!`);
}

/**
 * 图片上传成功回调
 * @param {any} res - 上传结果响应对象
 * @param {UploadFile} file - 上传的图片文件
 */
const handleUploadSuccess = (res: any, file: UploadFile) => {
    if (res.code === 200) {
        // 添加到上传成功列表
        uploadList.value.push({ name: res.data.fileName, url: res.data.url, ossId: res.data.ossId });
        // 处理上传完成
        uploadedSuccessfully();
    } else {
        // 上传失败处理
        number.value--;
        proxy?.$modal.closeLoading();
        proxy?.$modal.msgError(res.msg);
        // 移除失败的文件
        imageUploadRef.value.handleRemove(file);
        // 处理上传完成
        uploadedSuccessfully();
    }
}

/**
 * 删除图片
 * @param {UploadFile} file - 要删除的图片文件
 * @returns {boolean} 是否允许删除
 */
const handleDelete = (file: UploadFile): boolean => {
    const findex = fileList.value.map(f => f.name).indexOf(file.name);
    if (findex > -1 && uploadList.value.length === number.value) {
        // 获取图片ID
        let ossId = fileList.value[findex].ossId;
        // 调用API删除图片
        delOss(ossId);
        // 从列表中移除图片
        fileList.value.splice(findex, 1);
        // 更新绑定值
        emit("update:modelValue", listToString(fileList.value));
        return false;
    }
    return true;
}

/**
 * 上传结束处理函数
 * @description 当所有图片上传完成后，更新图片列表并触发事件
 */
const uploadedSuccessfully = () => {
    if (number.value > 0 && uploadList.value.length === number.value) {
        // 合并图片列表
        fileList.value = fileList.value.filter(f => f.url !== undefined).concat(uploadList.value);
        // 清空上传列表
        uploadList.value = [];
        // 重置计数器
        number.value = 0;
        // 更新绑定值
        emit("update:modelValue", listToString(fileList.value));
        // 关闭加载提示
        proxy?.$modal.closeLoading();
    }
}

/**
 * 图片上传失败处理
 */
const handleUploadError = () => {
    proxy?.$modal.msgError("上传图片失败");
    proxy?.$modal.closeLoading();
}

/**
 * 图片预览处理
 * @param {any} file - 要预览的图片文件
 */
const handlePictureCardPreview = (file: any) => {
    dialogImageUrl.value = file.url;
    dialogVisible.value = true;
}

/**
 * 将图片列表转换为字符串
 * @param {any[]} list - 图片列表
 * @param {string} separator - 分隔符
 * @returns {string} 转换后的字符串
 */
const listToString = (list: any[], separator?: string) => {
    let strs = "";
    separator = separator || ",";
    for (let i in list) {
        if(undefined !== list[i].ossId && list[i].url.indexOf("blob:") !== 0) {
            strs += list[i].ossId + separator;
        }
    }
    return strs != "" ? strs.substring(0, strs.length - 1) : "";
}
</script>

<style scoped lang="scss">
/* 控制上传按钮在达到限制时隐藏 */
:deep(.hide .el-upload--picture-card) {
    display: none;
}
</style>
