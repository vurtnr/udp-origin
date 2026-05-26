<template>
  <div class="user-info-head" @click="editCropper()">
    <img :src="options.img as string" title="点击上传头像" class="img-circle img-lg" />
    <el-dialog :title="title" v-model="open" width="800px" append-to-body @opened="modalOpened" @close="closeDialog">
      <el-row>
        <el-col :xs="24" :md="12" :style="{ height: '350px' }">
          <vue-cropper
            ref="cropper"
            :img="options.img"
            :info="true"
            :autoCrop="options.autoCrop"
            :autoCropWidth="options.autoCropWidth"
            :autoCropHeight="options.autoCropHeight"
            :fixedBox="options.fixedBox"
            :outputType="options.outputType"
            @realTime="realTime"
            v-if="visible"
          />
        </el-col>
        <el-col :xs="24" :md="12" :style="{ height: '350px' }">
          <div class="avatar-upload-preview">
            <img :src="options.previews.url" :style="options.previews.img" />
          </div>
        </el-col>
      </el-row>
      <br />
      <el-row>
        <el-col :lg="2" :md="2">
          <el-upload action="#" :http-request="requestUpload" :show-file-list="false" :before-upload="beforeUpload">
            <el-button>
              选择
              <el-icon class="el-icon--right"><Upload /></el-icon>
            </el-button>
          </el-upload>
        </el-col>
        <el-col :lg="{ span: 1, offset: 2 }" :md="2">
          <el-button icon="Plus" @click="changeScale(1)"></el-button>
        </el-col>
        <el-col :lg="{ span: 1, offset: 1 }" :md="2">
          <el-button icon="Minus" @click="changeScale(-1)"></el-button>
        </el-col>
        <el-col :lg="{ span: 1, offset: 1 }" :md="2">
          <el-button icon="RefreshLeft" @click="rotateLeft()"></el-button>
        </el-col>
        <el-col :lg="{ span: 1, offset: 1 }" :md="2">
          <el-button icon="RefreshRight" @click="rotateRight()"></el-button>
        </el-col>
        <el-col :lg="{ span: 2, offset: 6 }" :md="2">
          <el-button type="primary" @click="uploadImg()">提 交</el-button>
        </el-col>
      </el-row>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import "vue-cropper/dist/index.css";
import { VueCropper } from "vue-cropper";
import { uploadAvatar } from "@/api/system/user";
import useUserStore from "@/store/modules/user";
import { ComponentInternalInstance } from "vue";

// 头像上传裁剪组件
// 功能：用户头像上传与裁剪编辑

// ============ 接口定义 ============

/**
 * VueCropper裁剪配置选项接口
 */
interface Options {
    img: string | ArrayBuffer | null  // 裁剪图片的地址/源数据
    autoCrop: boolean                 // 是否默认生成截图框
    autoCropWidth: number            // 默认生成截图框宽度
    autoCropHeight: number           // 默认生成截图框高度
    fixedBox: boolean                // 固定截图框大小，不允许改变
    fileName: string                 // 上传文件名
    previews: any                    // 预览数据对象
    outputType: string               // 输出图片类型
    visible: boolean                 // 裁剪器可见性状态
}

// ============ 响应式数据定义 ============

/** 对话框显示状态 */
const userStore = useUserStore();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const open = ref(false);

/** 裁剪器可见性状态 */
const visible = ref(false);

/** 对话框标题文本 */
const title = ref("修改头像");

/** VueCropper组件实例引用 */
const cropper = ref<any>({});

/** 裁剪配置选项对象 */
const options = reactive<Options>({
    // 初始化为用户当前头像
    img: userStore.avatar,
    // 自动生成裁剪框
    autoCrop: true,
    // 裁剪框尺寸：200x200像素
    autoCropWidth: 200,
    autoCropHeight: 200,
    // 固定裁剪框大小
    fixedBox: true,
    // 输出PNG格式
    outputType: "png",
    // 其他属性初始化
    fileName: '',
    previews: {},
    visible: false
});

// ============ 事件处理方法 ============

/**
 * 编辑头像 - 打开头像裁剪对话框
 */
const editCropper = () => {
    // 显示对话框
    open.value = true;
};

/**
 * 对话框打开完成后的回调
 * 用于延迟显示裁剪器，确保DOM元素已渲染
 */
const modalOpened = () => {
    // 显示裁剪器组件
    visible.value = true;
};

/**
 * 覆盖默认上传行为
 * 自定义文件上传处理逻辑
 * @returns 空对象，阻止默认上传
 */
const requestUpload = (): any => {};

/**
 * 向左旋转图片
 * 调用裁剪器的rotateLeft方法旋转90度
 */
const rotateLeft = () => {
    cropper.value.rotateLeft();
};

/**
 * 向右旋转图片
 * 调用裁剪器的rotateRight方法旋转90度
 */
const rotateRight = () => {
    cropper.value.rotateRight();
};

/**
 * 图片缩放操作
 * @param num 缩放比例参数（1为放大，-1为缩小）
 */
const changeScale = (num: number) => {
    // 如果没有传入参数，默认缩放比例为1
    num = num || 1;
    // 调用裁剪器的changeScale方法进行缩放
    cropper.value.changeScale(num);
};

/**
 * 文件上传预处理
 * 验证文件类型并读取文件内容
 * @param file 上传的文件对象
 */
const beforeUpload = (file: any) => {
    // 检查文件类型是否为图片格式
    if (file.type.indexOf("image/") == -1) {
        // 文件格式错误，显示错误提示
        proxy?.$modal.msgError("文件格式错误，请上传图片类型,如：JPG，PNG后缀的文件。");
    } else {
        // 创建文件读取器
        const reader = new FileReader();
        // 将文件读取为DataURL格式（base64编码）
        reader.readAsDataURL(file);
        // 文件读取完成后的回调处理
        reader.onload = () => {
            // 设置裁剪器的源图片数据
            options.img = reader.result;
            // 保存文件名
            options.fileName = file.name;
        };
    }
};

/**
 * 上传裁剪后的图片
 * 获取裁剪结果并上传到服务器
 */
const uploadImg = async () => {
    // 获取裁剪后的图片blob数据
    cropper.value.getCropBlob(async (data: any) => {
        // 创建FormData对象用于文件上传
        let formData = new FormData();
        // 添加头像文件到表单数据
        formData.append("avatarfile", data, options.fileName);
        
        // 调用API上传头像
        const res = await uploadAvatar(formData);
        
        // 关闭对话框
        open.value = false;
        
        // 更新本地图片源为服务器返回的新头像URL
        options.img = res.data.imgUrl;
        
        // 更新用户store中的头像数据
        userStore.avatar = options.img as string;
        
        // 显示成功提示消息
        proxy?.$modal.msgSuccess("修改成功");
        
        // 隐藏裁剪器
        visible.value = false;
    });
};

/**
 * 实时预览裁剪效果
 * 在右侧预览区域显示裁剪结果
 * @param data 裁剪实时数据对象
 */
const realTime = (data: any) => {
    // 更新预览数据，驱动预览区域实时更新
    options.previews = data;
};

/**
 * 关闭头像裁剪对话框
 * 恢复原始头像并清理状态
 */
const closeDialog = () => {
    // 恢复原始头像
    options.img = userStore.avatar;
    // 隐藏裁剪器
    options.visible = false;
};
</script>

<style lang="scss" scoped>
.user-info-head {
  position: relative;
  display: inline-block;
  height: 120px;
}

.user-info-head:hover:after {
  content: "+";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  color: #eee;
  background: rgba(0, 0, 0, 0.5);
  font-size: 24px;
  font-style: normal;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  cursor: pointer;
  line-height: 110px;
  border-radius: 50%;
}
</style>

