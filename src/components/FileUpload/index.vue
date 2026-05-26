<template>
  <!-- 文件上传组件容器 -->
  <div class="upload-file">
    <!-- 文件上传核心组件 -->
    <!-- 配置了多文件上传、上传前校验、成功/失败处理等功能 -->
    <el-upload
      multiple
      :action="uploadFileUrl"
      :before-upload="handleBeforeUpload"
      :file-list="fileList"
      :limit="limit"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      :on-success="handleUploadSuccess"
      :show-file-list="false"
      :headers="headers"
      class="upload-file-uploader"
      ref="fileUploadRef"
    >
      <!-- 上传按钮 -->
      <el-button type="primary">选取文件</el-button>
    </el-upload>
    
    <!-- 上传提示信息 -->
    <!-- 显示文件大小限制和文件类型要求 -->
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
    
    <!-- 已上传文件列表 -->
    <!-- 使用transition-group实现平滑的列表更新动画 -->
    <transition-group class="upload-file-list el-upload-list el-upload-list--text" name="el-fade-in-linear" tag="ul">
      <li :key="file.uid" class="el-upload-list__item ele-upload-list__item-content" v-for="(file, index) in fileList">
        <!-- 文件下载链接 -->
        <el-link :href="`${file.url}`" :underline="false" target="_blank">
          <span class="el-icon-document"> {{ getFileName(file.name) }} </span>
        </el-link>
        
        <!-- 文件操作按钮 -->
        <div class="ele-upload-list__item-content-action">
          <el-link :underline="false" @click="handleDelete(index)" type="danger">删除</el-link>
        </div>
      </li>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
/**
 * 文件上传组件
 * @description 基于Element Plus Upload组件封装的文件上传组件，支持多文件上传、文件类型和大小限制、文件列表管理等功能
 */

// 导入依赖库
import { getToken } from "@/utils/auth";
import { listByIds, delOss } from "@/api/system/oss";
import { ElUpload, UploadFile } from "element-plus";
import { ref, computed, watch, getCurrentInstance,ComponentInternalInstance} from "vue";

// 组件属性定义
const props = defineProps({
    /** 绑定值，支持字符串、对象或数组格式 */
    modelValue: [String, Object, Array],
    /** 文件数量限制 */
    limit: {
        type: Number,
        default: 5,
    },
    /** 文件大小限制(MB) */
    fileSize: {
        type: Number,
        default: 5,
    },
    /** 允许上传的文件类型，例如['png', 'jpg', 'jpeg'] */
    fileType: {
        type: Array,
        default: () => ["doc", "xls", "ppt", "txt", "pdf"],
    },
    /** 是否显示上传提示信息 */
    isShowTip: {
        type: Boolean,
        default: true
    }
});

// 获取组件内部实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
// 定义事件
const emit = defineEmits(['update:modelValue']);

// 响应式变量定义
/** 上传文件数量计数器 */
const number = ref(0);
/** 上传中的文件列表 */
const uploadList = ref<any[]>([]);

/** 基础API地址 */
const baseUrl = import.meta.env.VITE_APP_BASE_API;
/** 上传文件服务器地址 */
const uploadFileUrl = ref(baseUrl + "/resource/oss/upload");
/** 上传请求头，包含认证信息 */
const headers = ref({ Authorization: "Bearer " + getToken() });

/** 已上传文件列表 */
const fileList = ref<any[]>([]);
/** 是否显示上传提示 */
const showTip = computed(
    () => props.isShowTip && (props.fileType || props.fileSize)
);

/** 文件上传组件引用 */
const fileUploadRef = ref(ElUpload);

/**
 * 监听props.modelValue变化，同步到本地fileList
 * @param {any} val - 传入的模型值
 */
watch(() => props.modelValue, async val => {
    if (val) {
        let temp = 1;
        // 首先将值转为数组
        let list = [];
        if (Array.isArray(val)) {
            list = val;
        } else {
            const res =  await listByIds(val as string)
            list = res.data.map((oss) => {
                const data = { name: oss.originalName, url: oss.url, ossId: oss.ossId };
                return data;
            });
        }
        // 然后将数组转为对象数组并添加唯一标识
        fileList.value = list.map(item => {
            item = {name: item.name, url: item.url, ossId: item.ossId};
            item.uid = item.uid || new Date().getTime() + temp++;
            return item;
        });
    } else {
        fileList.value = [];
        return [];
    }
},{ deep: true, immediate: true });

/**
 * 上传前校验文件格式和大小
 * @param {any} file - 待上传的文件对象
 * @returns {boolean} 是否允许上传
 */
const handleBeforeUpload = (file: any) => {
    // 校验文件类型
    if (props.fileType.length) {
        const fileName = file.name.split('.');
        const fileExt = fileName[fileName.length - 1];
        const isTypeOk = props.fileType.indexOf(fileExt) >= 0;
        if (!isTypeOk) {
            proxy?.$modal.msgError(`文件格式不正确, 请上传${props.fileType.join("/")}格式文件!`);
            return false;
        }
    }
    
    // 校验文件大小
    if (props.fileSize) {
        const isLt = file.size / 1024 / 1024 < props.fileSize;
        if (!isLt) {
            proxy?.$modal.msgError(`上传文件大小不能超过 ${props.fileSize} MB!`);
            return false;
        }
    }
    
    // 显示上传中状态
    proxy?.$modal.loading("正在上传文件，请稍候...");
    number.value++;
    return true;
}

/**
 * 文件个数超出限制处理
 */
const handleExceed = () => {
    proxy?.$modal.msgError(`上传文件数量不能超过 ${props.limit} 个!`);
}

/**
 * 文件上传失败处理
 */
const handleUploadError = () => {
    proxy?.$modal.msgError("上传文件失败");
}

/**
 * 文件上传成功回调
 * @param {any} res - 上传结果响应对象
 * @param {UploadFile} file - 上传的文件对象
 */
const handleUploadSuccess = (res:any, file: UploadFile) => {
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
        fileUploadRef.value.handleRemove(file);
        // 处理上传完成
        uploadedSuccessfully();
    }
}

/**
 * 删除文件
 * @param {number} index - 文件在列表中的索引
 */
const handleDelete = (index: number) => {
    // 获取文件ID
    let ossId = fileList.value[index].ossId;
    // 调用API删除文件
    delOss(ossId);
    // 从列表中移除文件
    fileList.value.splice(index, 1);
    // 更新绑定值
    emit("update:modelValue", listToString(fileList.value));
}

/**
 * 上传结束处理函数
 * @description 当所有文件上传完成后，更新文件列表并触发事件
 */
const uploadedSuccessfully =() => {
    if (number.value > 0 && uploadList.value.length === number.value) {
        // 合并文件列表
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
 * 获取文件名
 * @param {string} name - 文件路径或名称
 * @returns {string} 文件名
 */
const getFileName = (name: string) => {
    // 如果是url那么取最后的名字 如果不是直接返回
    if (name.lastIndexOf("/") > -1) {
        return name.slice(name.lastIndexOf("/") + 1);
    } else {
        return name;
    }
}

/**
 * 将文件列表转换为字符串
 * @param {any[]} list - 文件列表
 * @param {string} separator - 分隔符
 * @returns {string} 转换后的字符串
 */
const listToString = (list: any[], separator?: string) => {
    let strs = "";
    separator = separator || ",";
    list.forEach(item => {
        if (item.ossId) {
            strs += item.ossId + separator;
        }
    })
    return strs != "" ? strs.substring(0, strs.length - 1) : "";
}
</script>

<style scoped lang="scss">
/* 上传按钮样式 */
.upload-file-uploader {
  margin-bottom: 5px;
}

/* 文件列表项样式 */
.upload-file-list .el-upload-list__item {
  border: 1px solid #e4e7ed;
  line-height: 2;
  margin-bottom: 10px;
  position: relative;
}

/* 文件列表项内容样式 */
.upload-file-list .ele-upload-list__item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: inherit;
}

/* 文件操作按钮样式 */
.ele-upload-list__item-content-action .el-link {
  margin-right: 10px;
}
</style>
