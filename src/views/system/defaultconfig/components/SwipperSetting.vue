<template>
  <!-- ========== 轮播图设置容器区域 ========== -->
  <div class="swipper-setting-container swiper-dialog">
    <!-- ========== 设置标题区域 ========== -->
    <span class="swipper-set-title">轮播图设置</span>
    <el-divider style="margin:10px 0" />
    
    <!-- ========== 表单内容区域 ========== -->
    <div class="form-cont">
      <el-form ref="swiperFormRef" :model="form" :rules="rules">
        <!-- ========== 参数设置标题 ========== -->
        <p class="form-title">参数设置</p>
        
        <!-- ========== 间隔时长设置 ========== -->
        <el-form-item label="间隔时长" prop="timeInterval" style="display:flex" class="jiage-time">
          <el-input-number 
            class="input-num" 
            style="width: 94%;" 
            placeholder="请输入" 
            v-model="form.timeInterval" 
            :min="1"
            :max="10" 
            size="small" 
            controls-position="right">
            <template #suffix>
              <span>秒</span>
            </template>
          </el-input-number>
        </el-form-item>

        <!-- ========== 图片上传区域 ========== -->
        <p class="form-title mar-bom-15">上传图片</p>
        <div class="upload">
          <el-form-item label class="full-width" required>
            <!-- ========== 动态图片卡片列表 ========== -->
            <el-card 
              class="box-card" 
              v-for="(item, idx) in form.attachFiles" 
              :key="item.ossId">
              
              <!-- ========== 卡片头部操作区域 ========== -->
              <template #header>
                <div class="card-header">
                  <span>图片{{ idx + 1 }}</span>
                  <div class="operate" text>
                    <!-- ========== 更多操作下拉菜单 ========== -->
                    <el-dropdown>
                      <span class="el-dropdown-link">
                        <el-icon>
                          <MoreFilled />
                        </el-icon>
                      </span>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item :icon="Upload" @click="operateCards('top', idx)">置顶</el-dropdown-item>
                          <el-dropdown-item :icon="Top" @click="operateCards('up', idx)">上移</el-dropdown-item>
                          <el-dropdown-item :icon="Bottom" @click="operateCards('down', idx)">下移</el-dropdown-item>
                          <el-dropdown-item :icon="Download" @click="operateCards('bottom', idx)">置底</el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                    <!-- ========== 删除操作按钮 ========== -->
                    <el-icon style="cursor:pointer;width:32px;height:32px" @click="operateCards('del', idx)">
                      <CloseBold />
                    </el-icon>
                  </div>
                </div>
              </template>
              
              <!-- ========== 文件上传区域 ========== -->
              <el-form-item label prop="filePath">
                <el-upload 
                  :action="upload.url" 
                  :on-success="(res: any) => handleUploadSuccess(idx, res)"
                  :before-upload="handleBeforeUpload" 
                  :on-error="handleUploadError" 
                  :headers="upload.headers" 
                  :key="idx"
                  :limit="1" 
                  style="width: 100%;">
                  
                  <!-- ========== 图片预览/上传提示区域 ========== -->
                  <div class="banner-uploader">
                    <!-- 已上传图片预览 -->
                    <img 
                      v-if="form.attachFiles[idx].fileUrl !== ''" 
                      :src="form.attachFiles[idx].fileUrl"
                      class="banner" />
                    
                    <!-- 未上传时的占位提示 -->
                    <div v-else class="empty-pos">
                      <img src="../../../../assets/images/normal_u295.png" class="img-block" />
                      <div class="img-desc">点击上传轮播图片</div>
                      <div class="img-tip">支持上传10M以下png/jpg格式上传，建议尺寸为1920*400</div>
                    </div>
                  </div>
                </el-upload>
              </el-form-item>
              
              <!-- ========== 跳转链接设置 ========== -->
              <el-form-item label="添加URL" prop="redirectPath">
                <el-input 
                  v-model="item.redirectPath" 
                  placeholder="请输入" 
                  clearable />
              </el-form-item>
              
              <!-- ========== 图片描述设置 ========== -->
              <el-form-item label="图片描述" prop="remark">
                <el-input 
                  v-model="item.remark" 
                  type="textarea" 
                  placeholder="请输入图片描述" 
                  maxlength="30" 
                  show-word-limit />
              </el-form-item>
            </el-card>
          </el-form-item>
        </div>
      </el-form>
      
      <!-- ========== 添加轮播图按钮 ========== -->
      <el-button 
        type="primary" 
        plain 
        style="width: 100%;" 
        @click="operateCards('add')">
        + 增加轮播图
      </el-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
/**
 * 轮播图设置组件
 * @description 用于配置轮播图的参数、上传图片文件、设置跳转链接等
 * @description 支持多张图片的添加、删除、移动排序等操作
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 参数设置：配置轮播图切换时间间隔
 * 2. 图片上传：支持多张轮播图片上传，支持格式和大小验证
 * 3. 图片管理：支持图片的置顶、上移、下移、置底、删除操作
 * 4. 链接配置：为每张图片设置跳转URL
 * 5. 描述配置：为每张图片添加描述信息
 * 6. 表单验证：提供文件格式和大小验证
 * 
 * 数据流向：
 * - 父组件传入：initForm (初始配置数据)、limitFileSize (文件大小限制)
 * - 子组件传出：changSetting (配置变更事件)
 */

// ====================================================================
// 导入依赖库 (Import Dependencies)
// ====================================================================
import type { UploadProps } from 'element-plus'; // 上传组件属性类型定义
import { ElForm, ElUpload } from 'element-plus'; // Element Plus 组件库，提供UI组件和消息提示
import { defineProps, defineEmits } from 'vue'; // Vue 组合式API，定义props和emits
import { getToken } from '@/utils/auth'; // 获取认证令牌工具
import { Upload, Download, Top, Bottom } from '@element-plus/icons-vue'; // Element Plus 图标组件
import { ComponentInternalInstance } from 'vue'; // Vue组件内部实例类型

// ====================================================================
// Vue实例代理 (Vue Instance Proxy)
// ====================================================================
/**
 * Vue实例代理对象
 * @description 用于访问Vue实例的属性和方法，特别是全局方法如消息提示
 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance; 

// ====================================================================
// Props 定义 (Props Definitions)
// ====================================================================
/**
 * 组件属性定义
 * @description 定义从父组件接收的配置数据
 */
const props = defineProps({
  // 初始轮播图配置表单数据
  initForm: {
    type: Object,
    default: () => {
      return {
        carouselType: '',    // 轮播图类型（1-点选，2-箭头）
        timeInterval: '',    // 切换时间间隔（秒）
        attachFiles: []      // 附件文件列表
      }
    }
  },
  // 文件大小限制
  limitFileSize: {
    type: String,
    description: '限制文件大小（XX MB）'
  }
});

// ====================================================================
// 事件定义 (Event Definitions)
// ====================================================================
/**
 * 组件事件定义
 * @description 向父组件传递配置变更事件
 */
let emits = defineEmits(['changSetting']);

// ====================================================================
// 文件上传配置 (File Upload Configuration)
// ====================================================================
/**
 * 文件上传配置对象
 * @description 定义上传接口地址、请求头等上传相关配置
 */
const upload = reactive<UploadOption>({
  headers: { 
    Authorization: 'Bearer ' + getToken()  // 认证token，用于接口权限验证
  },
  url: import.meta.env.VITE_APP_BASE_API + '/system/minio/upload'  // 文件上传接口地址
});

// ====================================================================
// 表单引用 (Form References)
// ====================================================================
/**
 * 表单引用对象
 * @description 用于表单验证和重置等操作
 */
const swiperFormRef = ref(ElForm);

// ====================================================================
// 响应式数据 (Reactive Data)
// ====================================================================

/**
 * 轮播图配置表单数据
 * @description 响应式数据，存储轮播图的所有配置参数
 */
const form = ref({
  carouselType: props.initForm.carouselType || '',  // 轮播图类型（1-点选，2-箭头）
  timeInterval: Number(props.initForm.timeInterval) || '',  // 时间间隔（秒）
  attachFiles: props.initForm.attachFiles || []  // 附件文件列表
});

// 向父组件发送初始配置变更
emits('changSetting', form.value);

// ====================================================================
// 表单验证规则 (Form Validation Rules)
// ====================================================================
/**
 * 表单验证规则
 * @description 定义各字段的验证要求（当前为空，可根据需要添加）
 */
const rules = {
  // roleName: [{ required: true, message: '名称不能为空', trigger: 'blur' }]
};

// ====================================================================
// 卡片操作方法 (Card Operation Methods)
// ====================================================================

/**
 * 卡片操作方法
 * @description 处理轮播图卡片的添加、删除、移动排序等操作
 * @param opr - 操作类型：'add'-添加, 'del'-删除, 'top'-置顶, 'bottom'-置底, 'up'-上移, 'down'-下移
 * @param idx - 操作索引位置（可选）
 */
const operateCards = (opr: string, idx?: number) => {
  // 添加新轮播图卡片
  if (opr == 'add') {
    console.log('form.value.attachFiles.length--', form.value.attachFiles.length)
    
    // 检查轮播图数量限制（最多5张）
    if (form.value.attachFiles.length > 4) {
      ElMessage.info('最多只允许添加5个！');
      return;
    }
    else {
      // 添加新的轮播图配置项
      form.value.attachFiles?.push({
        id: '',                    // 记录ID
        carouselId: '',           // 轮播图定义表ID
        ossId: '',               // 附件ID
        fileName: '',            // 附件名称
        filePath: '',            // 附件路径
        redirectPath: '',        // 跳转路径
        title: '',               // 标题
        remark: '',              // 备注
        fileUrl: ''              // 文件URL
      });
    }
  }
  
  // 处理带索引的操作（删除、移动排序）
  if (idx != undefined) {
    // 检查边界条件：置顶/上移时索引不能为0
    if ((opr == 'top' && idx === 0) || (opr == 'up' && idx === 0)) {
      return;
    }
    
    // 检查边界条件：置底/下移时索引不能为最后一个
    if ((opr == 'bottom' && idx == form.value.attachFiles.length - 1) || (opr == 'down' && idx === form.value.attachFiles.length - 1)) {
      return;
    }
    
    // 删除操作
    if (opr == 'del') {
      console.log(opr + '---------');
      form.value.attachFiles.splice(idx, 1);
      return;
    }

    // 置顶操作 - 将指定索引的元素移动到第一个位置
    if (opr == 'top') {
      const element = form.value.attachFiles.splice(idx, 1)[0];
      form.value.attachFiles.splice(0, 0, element);
      return;
    }

    // 置底操作 - 将指定索引的元素移动到最后一个位置
    if (opr == 'bottom') {
      const element = form.value.attachFiles.splice(idx, 1)[0];
      form.value.attachFiles.splice(form.value.attachFiles.length, 0, element);
      return;
    }

    // 上移操作 - 将指定索引的元素与前一个元素交换位置
    if (opr == 'up') {
      const element = form.value.attachFiles.splice(idx, 1)[0];
      form.value.attachFiles.splice(idx - 1, 0, element);
      return;
    }
    
    // 下移操作 - 将指定索引的元素与后一个元素交换位置
    if (opr == 'down') {
      const element = form.value.attachFiles.splice(idx, 1)[0];
      form.value.attachFiles.splice(idx + 1, 0, element);
      return;
    }
  }
};

// ====================================================================
// 文件上传回调方法 (File Upload Callback Methods)
// ====================================================================

/**
 * 图片上传成功回调
 * @description 处理图片上传成功后的响应，更新表单数据
 * @param idx - 轮播图卡片索引
 * @param res - 上传响应结果
 */
const handleUploadSuccess: UploadProps['onSuccess'] = (idx: number, res: any) => { 
  // 上传成功响应格式：{code: 200, data: {fileId, fileName, fileUrl, filePath}}
  if (res.code === 200) {
    const { fileId, fileName, fileUrl, filePath } = res.data;
    
    // 更新轮播图卡片数据
    form.value.attachFiles[idx].ossId = fileId;
    form.value.attachFiles[idx].filePath = filePath;
    form.value.attachFiles[idx].fileName = fileName;
    form.value.attachFiles[idx].fileUrl = fileUrl;
    
    // 注释掉的代码：备用方案，可能用于其他用途
    // form.value.attachFiles[idx].imageUrl = fileUrl;
    // form.value.attachFiles[idx].imageUrl = URL.createObjectURL(uploadFile.raw!);
  }
};

/**
 * 图片上传前验证
 * @description 在上传文件前进行格式和大小验证
 * @param file - 上传的文件对象
 * @returns boolean - 验证通过返回true，否则返回false
 */
const handleBeforeUpload = (file: any) => { 
  // 验证文件格式：只允许png/jpg/jpeg格式
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info('请上传png/jpg格式的图片！')
    return false
  } 
  // 验证文件大小：不能超过10M
  else if (file.size / 1024 / 1024 > 10) {
    ElMessage.info('图片大小不能超过10M！')
    return false
  }
  
  return true;
};

/**
 * 图片上传失败回调
 * @description 处理图片上传失败时的错误提示
 */
const handleUploadError = () => {
  proxy?.$modal.msgError('上传文件失败');
};

</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// ==================== 卡片样式 ====================
// 基础卡片容器样式 - 设置轮播图配置卡片的视觉外观
.box-card {
  margin-bottom: 12px; // 卡片底部间距
  background: none;     // 透明背景
  border: 1px solid #f9faf9; // 浅灰色边框
  border-radius: 8px;  // 圆角边框
  box-shadow: 0 2px 4px rgba(#000, 0.1); // 轻微阴影效果
}

// ==================== Element Plus 卡片头部样式重写 ====================
// 重写Element Plus卡片头部默认样式
:deep(.el-card__header) {
  padding: 8px 0 8px 15px; // 调整头部内边距
  border-bottom: unset;     // 移除底部边框
}

// ==================== 间隔时长输入框样式 ====================
// 时间间隔配置输入框的特殊样式
.jiage-time {
  margin: 10px 10px; // 设置输入框容器边距
}

// ==================== 表单标题样式 ====================
// 表单内二级标题的间距调整
.form-title.mar-bom-15 {
  margin-bottom: 15px; // 标题底部间距
}

// ==================== 轮播图设置容器样式 ====================
// 主容器样式 - 定义轮播图设置面板的整体外观
.swipper-setting-container {
  background-color: #fff;        // 白色背景
  box-shadow: 1px 1px 3px rgba(91, 90, 90, 0.5); // 深色阴影效果
  margin-left: 20px;             // 左侧外边距
  min-height: 78vh;              // 最小高度占视口的78%
  // min-width: 399px;           // 最小宽度（已注释）
  width: 350px;                  // 固定宽度
  font-size: 14px;               // 基础字体大小
}

// ==================== 轮播图设置标题样式 ====================
// 设置面板标题的字体和颜色样式
.swipper-set-title {
  padding-top: 10px;             // 顶部内边距
  padding-left: 10px;            // 左侧内边距
  display: inline-block;         // 行内块级显示
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC', sans-serif; // 苹方字体
  font-weight: 650;              // 字体粗细
  font-size: 14px;               // 字体大小
  color: #171A1D;                // 深色文字
}

// ==================== 表单内容容器样式 ====================
// 表单内容区域的容器样式
.form-cont {
  padding: 0 10px 10px 10px;     // 内容区域内边距
}

// ==================== 卡片统一样式 ====================
// 轮播图配置卡片的宽度统一样式
.box-card {
  width: 100%;                   // 占满父容器宽度
}

// ==================== 卡片头部样式 ====================
// 卡片标题栏的布局样式
.card-header {
  display: flex;                 // 使用弹性布局
  justify-content: space-between; // 两端对齐布局
}

// ==================== 操作区域样式 ====================
// 卡片右上角操作按钮组的样式
.operate {
  width: 100px;                  // 操作区域宽度
  text-align: right;             // 文字右对齐
  
  // 重写下拉菜单的垂直对齐样式
  :deep(.el-dropdown) {
    vertical-align: unset !important; // 覆盖默认垂直对齐
  }
}

// ==================== 下拉链接样式 ====================
// 下拉菜单触发按钮的样式
.el-dropdown-link {
  margin-right: 10px;            // 右侧外边距
  margin-top: 5px;               // 顶部外边距
  cursor: pointer;               // 鼠标指针样式
}

// ==================== 分割线样式重写 ====================
// 重写Element Plus分割线的默认样式
:deep(.el-divider--horizontal) {
  margin: 10px 0 10px !important; // 分割线上下边距
}

// ==================== 表单标题样式定义 ====================
// 表单内各区域标题的统一样式
.form-title {
  padding-left: 8px;             // 标题左侧内边距
  margin: 15px 0px 10px 0;       // 标题上下边距
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC'; // 苹方字体
  font-weight: 650;              // 字体粗细
  color: #171a1d;                // 深色文字
  line-height: 18px;             // 行高
  border-left: 3px solid var(--el-color-primary); // 左侧蓝色边框装饰
}

// ==================== 上传组件样式重写 ====================
// 重写Element Plus上传组件的宽度样式
:deep(.el-upload) {
  width: 100%;                   // 占满父容器宽度
}

// ==================== 轮播图上传器样式 ====================
// 轮播图上传区域的容器样式
.banner-uploader {
  width: 100%;                   // 占满父容器宽度
  height: 96px;                  // 固定高度
  border: 1px dashed var(--el-color-primary); // 蓝色虚线边框
  border-radius: 4px;            // 圆角边框
  text-align: center;            // 内容居中对齐
  
  // 已上传轮播图的样式
  .banner {
    width: 100%;                 // 占满容器宽度
    height: 94px;                // 高度比容器少2px以显示边框
  }
}

// ==================== 空状态显示区域样式 ====================
// 未上传图片时显示的占位区域样式
.empty-pos {
  width: 100%;                   // 占满父容器宽度
  height: 94px;                  // 固定高度
  display: flex;                 // 使用弹性布局
  flex-direction: column;        // 垂直排列子元素
  justify-content: flex-start;   // 垂直顶部对齐
  align-items: center;           // 水平居中对齐
  
  // 上传图标样式
  .img-block {
    width: 32px;                 // 图标宽度
    height: 32px;                // 图标高度
    margin-top: 8px;             // 顶部外边距
  }
  
  // 图片描述文字样式
  .img-desc {
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC', sans-serif; // 苹方中黑体
    font-weight: 500;            // 字体粗细
    color: #171a1d;              // 深色文字
    text-align: left;            // 文字左对齐
    line-height: 25px;           // 行高
  }
  
  // 图片提示文字样式
  .img-tip {
    font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif; // 苹方常规体
    color: rgba(23, 26, 29, 0.8); // 半透明深色文字
    text-align: left;            // 文字左对齐
    line-height: 25px;           // 行高
    font-size: 11px;             // 小号字体
  }
}

// ==================== 卡片内容区域样式重写 ====================
// 重写Element Plus卡片内容区域的样式
:deep(.el-card__body) {
  width: 100%;                   // 占满父容器宽度
  padding-top: 0 !important;     // 移除顶部内边距
}

// ==================== 表单项样式统一定义 ====================
// 所有表单输入项的统一样式
.el-form-item {
  display: block;                // 块级显示
  width: 100%;                   // 占满父容器宽度
  // margin-right: 20px;         // 右侧外边距（已注释）
  margin-bottom: 12px;           // 底部外边距
  
  // 特殊处理全宽度的上传表单项
  &.full-width {
    // width: 100%;             // 全宽度（已注释）
    
    // 上传表单项的特殊样式
    &.upload {
      .el-form-item__content {
        >div {
          margin-right: 20px;    // 子元素右侧外边距
          
          >p {
            margin: 0;            // 移除段落外边距
            font-size: 12px;      // 小号字体
            color: #333;          // 深灰色文字
          }
        }
      }
    }
  }
  
  // 表单标签的字体样式
  :deep(.el-form-item__label) {
    font-weight: 500;            // 字体粗细
  }
}

// ==================== 数字输入框样式 ====================
// 数字输入框内部文字的对齐方式
.input-num {
  :deep(.el-input__inner) {
    text-align: left;            // 文字左对齐
  }
}
</style>