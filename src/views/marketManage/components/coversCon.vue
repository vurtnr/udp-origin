
<template>
  <!-- 封面表单项，设置为必填项 -->
  <el-form-item label="封面" class="full-width upload" required>
    <!-- 封装的上传组件，支持PC和移动端图片上传 -->
    <upload-component 
      ref="upLoadRef" 
      @updatePcImgId="handPcImgIdValue2" 
      @updateAppImgId="handAppImgIdValue2"
    ></upload-component>
  </el-form-item>
</template>

<script setup lang="ts">

// 导入上传组件，支持PC和移动端图片上传功能
import UploadComponent from '@/components/PcMobileImageUpload/index.vue';

// 导入服务标签列表API，用于获取标签数据
import { queryServiceTagList} from '@/api/dataReport/report';

// 导入Element Plus组件库，用于UI界面构建
import { ElForm, ElMessage } from 'element-plus';

// 导入市场管理相关API服务
import {
  getDetailById,          // 根据ID获取详情数据
  uploadFile,             // 文件上传服务
  getDictList,            // 获取字典列表数据
  getDgCategoryList,      // 获取数据治理分类列表
  getRefGroups,           // 获取参考组数据
  generateServiceVersion, // 生成服务版本
  listUpdateRecord,       // 列出更新记录
  getDimList             // 获取维度列表
} from '@/api/marketManage/marketManage';

// 导入多语言内容API，支持多语言配置
import { getAllLangCon } from '@/api/login';

// 导入Vue核心API和工具函数
import {ComponentInternalInstance, ref} from 'vue';
import { openWindowInBrowser } from '@/utils';
import {getListUser} from "@/api/dataIndex";

const langList=ref( []);        // 语言选项列表，存储可选择的语言
const langVal=ref('');          // 当前选中的语言值
const langCheckList=ref([]);    // 语言复选框选中列表

// ============================== 组件属性定义 ==============================
/**
 * 组件接收的Props参数
 * 功能：定义组件的属性接口，用于父子组件间的数据传递
 */
const props =defineProps({
  // 表单数据对象，包含指标卡的详细信息
  formData: {
    type: Object,             // 数据类型为对象
    default: () => {          // 默认值为空对象
      return {}
    }
  },
  // 语言设置，支持多语言切换
  lang: {
    type: String,             // 数据类型为字符串
    default: ''              // 默认值为空字符串
  },
  // 表单数据键值，用于标识不同的表单实例
  formDataKey: {
    type: Number,             // 数据类型为数字
    default: null            // 默认值为null
  },
  // 子表单验证规则，定义表单字段的验证逻辑
  childFormRules:{
    type: Object,             // 数据类型为对象
    default: () => {          // 默认值为空对象
      return {}
    }
  },
});

// ============================== 加载和实例状态 ==============================
/**
 * 加载状态和组件实例管理
 * 功能：管理组件的加载状态和获取Vue组件实例
 */

// 加载状态标识，用于控制loading动画显示
const loading = ref(false);

// 获取当前组件的Vue实例，用于访问组件内部方法和属性
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 获取路由和路由器实例，用于页面导航
const route = useRoute();
const router = useRouter();

// ============================== 表单和UI引用 ==============================
/**
 * 表单和UI组件引用
 * 功能：管理表单和UI组件的引用对象
 */

// 表单引用对象，用于调用表单相关方法
const addFormRef = ref(ElForm);

// BI工具列表数据，存储BI开发工具选项
const BIList = ref<any>([]); // BI开发工具选项列表

// 预览禁用状态，控制预览功能的可用性
const isDisabledPreview = ref(true);

// ============================== 文件上传相关数据 ==============================
/**
 * 文件上传相关状态管理
 * 功能：管理文件上传的状态和文件列表
 */

// 文件列表数组，存储已上传的文件信息
const fileListDsz = ref<any>([]);        
// 是否隐藏上传按钮，根据文件数量控制上传按钮显示
const hideUploadBtnDsz = ref(false);     

// ============================== 树形数据结构 ==============================
/**
 * 树形数据结构
 * 功能：存储和管理树形组件的数据
 */

// 组织标签树数据，用于显示组织层级结构
const treeOrgData = ref<any>([]);   
// 业务标签树数据，用于显示业务分类结构
const treeBusiData = ref<any>([]);  

// ============================== 引用对象管理 ==============================
/**
 * 组件引用对象
 * 功能：管理子组件的引用，便于父组件调用子组件方法
 */

// 组织标签组件引用
const orgRef = ref();   
// 业务标签组件引用
const busiRef = ref();  

// ============================== 标签数据管理 ==============================
/**
 * 标签数据管理
 * 功能：存储和管理各种标签数据
 */

// 标签名称存储
const tag1 = ref('');   // 第一个标签名称
const tag2 = ref('');   // 第二个标签名称

// ============================== 更新记录相关数据 ==============================
/**
 * 更新记录管理
 * 功能：管理版本更新和历史记录相关数据
 */

// 更新记录列表，存储历史更新信息
const updateRecordList = ref<any>([]);  
// 查询记录总数，用于分页显示
const queryRecordTotal = ref(0);        
// 查询记录参数对象，控制查询条件
const queryRecordParams = ref<any>({    
  pageNum: 1,    // 当前页码
  pageSize: 10   // 每页显示数量
});

// ============================== 标签数据列表 ==============================
/**
 * 标签数据列表
 * 功能：存储不同类型的标签数据
 */

// 指标标签列表，用于指标相关标签选择
const indexTags = ref<any>([]);  
// 报告标签列表，用于报告相关标签选择
const reportTags = ref<any>([]); 

// ============================== 上传组件引用 ==============================
/**
 * 上传组件引用管理
 * 功能：管理上传组件的引用，便于调用上传组件方法
 */

// 上传组件引用对象
let upLoadRef = ref<any>(null); 

// ============================== 对话框状态管理 ==============================
/**
 * 对话框状态管理
 * 功能：管理各种弹窗对话框的显示状态
 */

// 对话框显示状态
const dialogVisible = ref(false);
// 当前预览图片的URL地址
const dialogImageUrl = ref('')
// 对话框标题文本
const title = ref('');

// 将props转换为响应式引用，使属性变化时自动更新依赖
const {formData,childFormRules}=toRefs(props);

// ============================== 事件处理函数 ==============================
/**
 * PC端图片ID更新处理函数
 * @param {any} value - 上传成功后的图片ID
 * @param {any} list - 图片列表数据
 * 功能：更新表单中的PC端图片ID和文件列表，处理图片上传成功后的数据同步
 */
const handPcImgIdValue2 = (value: any,list: any) => { 
  console.log(list, 'value');
  // 更新PC端图片ID
  formData.value.dszImgId = value;
  // 更新PC端文件列表
  formData.value.fileDszListPc = list;
};

/**
 * 移动端图片ID更新处理函数
 * @param {any} value - 上传成功后的图片ID
 * @param {any} list - 图片列表数据
 * 功能：更新表单中的移动端图片ID和文件列表，处理移动端图片上传后的数据同步
 */
const handAppImgIdValue2 = (value: any,list:any) => { 
  // 更新移动端图片ID
  formData.value.appDszImgId = value;
  // 更新移动端文件列表
  formData.value.fileDszListApp = list;
};

/**
 * 图片上传变化处理函数
 * @param {any} file - 当前上传的文件对象
 * @param {void[]} fileList - 文件列表数组
 * @returns {boolean} 是否继续上传
 * 功能：处理文件上传的验证和提交逻辑，包括文件格式和大小验证
 */
const imgTMHandleChange = async(file: any, fileList: void[]) => { 
  // 验证文件格式：只允许jpg、png、jpeg格式
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info('请上传png/jpg格式的图片！');
    fileList.pop(); // 移除不符合格式的文件
    return false;
  } 
  // 验证文件大小：不超过5MB
  else if (file.size / 1024 / 1024 > 5) {
    ElMessage.info('图片大小不能超过5M！')
    fileList.pop(); // 移除超过大小的文件
    return false;
  }

  console.log(file, 'file');
  // 更新文件列表状态
  fileListDsz.value = [...fileList];
  hideUploadBtnDsz.value = fileListDsz.value.length >= 1;
  
  // 创建FormData对象用于文件上传
  let formData1 = new FormData();
  formData1.append('file', file.raw);
  
  // 执行文件上传
  await uploadFile(formData1).then((res) => {
    console.log(res, 'res');
    if (res.code == 200) {
      // 上传成功，更新表单数据
      formData.value.dszImgId = res.data.fileId;
      formData.value.fileListDsz = [{...res.data}];
    }
  });
};

/**
 * 文件预览处理函数
 * @param {any} file - 要预览的文件对象
 * 功能：打开文件预览对话框
 */
const handlePreview = (file: any) => { 
  console.log(file,'file====')
  // 设置预览图片URL
  dialogImageUrl.value = file.url;
  // 显示预览对话框
  dialogVisible.value = true;
};

/**
 * 文件删除处理函数
 * @param {any} file - 要删除的文件对象
 * @param {any} fileList - 删除后的文件列表
 * 功能：移除文件并重置相关状态
 */
const handleRemove = (file:any, fileList:any) => { 
  // 清空文件列表
  fileListDsz.value = [];
  // 重置图片ID
  formData.value.dszImgId = '';
  // 清空文件列表
  formData.value.fileListDsz = [];
  // 更新上传按钮显示状态
  hideUploadBtnDsz.value = fileList.length >= 1;
};

/**
 * 组织标签选择处理函数
 * 功能：限制组织标签选择数量不超过2个
 */
const handleSelectOrg = () => {
  // 检查组织标签数量是否超过限制
  if(formData.value.orgLabelIds.length > 2) {
    proxy?.$modal.msgError('最多选择两个组织标签！');
    // 截取前两个标签
    formData.value.orgLabelIds = formData.value.orgLabelIds.slice(0,2);
  }
};

/**
 * 预览详情功能
 * 功能：打开新窗口查看订阅详情
 */
const previewDetail = () => {
  // 检查路由参数中是否有ID
  if (route.params.id) {
    // 构建预览URL并在新窗口打开
    openWindowInBrowser('/subscription/detail?id=' + route.params.id + '&pageType=marketManage'+'&opType=1');
  }
};

// ============================== 响应式监听 ==============================
/**
 * 监听表单数据变化
 * 当formData发生变化时，重置预览按钮状态
 */
watch(formData, ()=>{
  isDisabledPreview.value = true;
}, { immediate: true, deep: true });

// ============================== 数据初始化函数 ==============================
/**
 * 初始化标签名称
 * 功能：获取服务标签列表并设置标签名称
 */
const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    // 设置标签名称（通常第一个和第二个标签）
    tag1.value = res.data[1].title;
    tag2.value = res.data[0].title;
  }
};

/**
 * 初始化BI工具列表
 * 功能：获取开发工具类型的字典数据
 */
const initBIList = async () => {
  const dict_type = 'developBI'; // 开发工具类型
  const res = await getDictList({ dictType: dict_type });
  if (res.code == 200) BIList.value = res.rows;
};

/**
 * 查询版本信息
 * 功能：生成并设置服务版本号
 */
const queryVersion = async () => {
  const res = await generateServiceVersion();
  if (res.code == 200) {
    formData.value.serviceVersion = res.data;
  }
};

// ============================== 生命周期钩子 ==============================
/**
 * 组件挂载后执行
 * 功能：进行组件初始化操作
 */
onMounted(() => {
  // 此处可以添加组件挂载后的初始化逻辑
});

</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/**
 * 隐藏上传按钮样式
 * 功能：在指定条件下隐藏上传卡片按钮
 */
:deep(.hide .el-upload--picture-card) {
  display: none;
}

/**
 * 图片上传列表样式
 * 功能：设置图片上传列表的容器宽度，设置为100%占满父容器
 */
:deep(.el-upload-list--picture-card) {
  width: 100%;
}

/**
 * 上传列表项样式
 * 功能：设置单个上传项的尺寸（宽度100%，高度400px），确保列表项布局一致
 */
:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 100%;
  height: 400px;
}

/**
 * 默认上传图标样式
 * 功能：设置上传图标的尺寸和背景图片，包括居中对齐和底部间距
 */
.upload-default__icon {
  width: 48px;                    // 图标宽度48px
  height: 48px;                   // 图标高度48px
  background: url(@/assets/images/upload_img.png) no-repeat center; // 背景图片
  margin: 0 auto 10px;           // 居中对齐，底部间距10px
}

/**
 * 上传操作提示样式
 * 功能：设置上传提示文本的字体、大小、颜色和对齐方式
 */
.el-upload__oprtip {
  font-family: 'PingFangSC-Regular', 'PingFang SC'; // 字体系列
  font-weight: 400;                                   // 字体粗细
  font-style: normal;                                 // 字体样式
  font-size: 16px;                                    // 字体大小
  color: #171a1d;                                     // 文字颜色
  text-align: center;                                 // 文字居中对齐
  line-height: 24px;                                  // 行高
}

/**
 * 图片描述样式
 * 功能：设置图片描述文本的内边距、字体和颜色
 */
.img-desc {
  p {
    padding: 0;                                        // 去除内边距
    margin: 0;                                         // 去除外边距
    font-weight: 400;                                  // 字体粗细
    font-size: 12px;                                   // 字体大小
    color: rgba(23, 26, 29, 0.8);                      // 文字颜色（带透明度）
    text-align: left;                                  // 文字左对齐
    line-height: 25px;                                 // 行高
  }
  
  /**
   * 图标样式
   * 功能：设置描述内图标的垂直对齐和边距
   */
  .el-icon {
    vertical-align: middle;                            // 垂直居中对齐
    margin-top: -1px;                                  // 顶部微调边距
    margin-right: 2px;                                 // 右侧边距
  }
}

/**
 * 标题卡片样式
 * 功能：设置标题卡片容器的高度和背景，隐藏背景图片
 */
.title-card {
  height: 80px;                                        // 高度80px
  background-image: none !important;                   // 移除背景图片
  
  /**
   * 标题样式
   * 功能：设置卡片内标题的边距
   */
  :deep(h5) {
    margin: 0;                                         // 去除外边距
  }
}

/**
 * 市场管理页面布局样式
 * 功能：设置主容器的负边距和内边距，用于居中布局
 */
.add-market {
  margin: 0 -260px;                                    // 负左右边距
  padding: 0 260px;                                    // 正左右内边距
  display: flex;                                       // 弹性布局
  justify-content: center;                             // 水平居中对齐
  align-items: flex-start;                             // 顶部对齐
}

/**
 * 市场管理内容容器样式
 * 功能：设置内容区域的最大宽度为1400px
 */
.add-market-cont {
  width: 80%;                                          // 宽度80%
  width: 1400px;                                       // 最大宽度1400px
}

/**
 * 市场管理内部容器样式
 * 功能：设置白色背景、圆角边框和阴影效果
 */
.add-market-continner {
  background-color: #fff;                              // 白色背景
  border-radius: 3px;                                  // 圆角3px
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.15);            // 阴影效果
}

/**
 * 页面头部样式
 * 功能：设置头部容器的高度、布局和定位
 */
.add-market-head {
  width: 100%;                                         // 宽度100%
  height: 60px;                                        // 高度60px
  display: flex;                                       // 弹性布局
  justify-content: center;                             // 水平居中对齐
  align-items: center;                                 // 垂直居中对齐
  position: relative;                                  // 相对定位
  padding-top: 15px;                                   // 顶部内边距
  margin-bottom: -20px;                                // 底部负外边距
  
  /**
   * 头部按钮样式
   * 功能：设置头部操作按钮的定位和尺寸
   */
  .el-button {
    position: absolute;                                // 绝对定位
    right: 10px;                                       // 距离右边10px
    top: 15px;                                         // 距离顶部15px
    width: 70px;                                       // 按钮宽度70px
  }
}

/**
 * 页面内容区域样式
 * 功能：设置内容区域的内边距
 */
.add-market-content {
  padding: 20px 10% 80px;                              // 内边距：顶部20px，水平10%，底部80px
}

/**
 * 操作按钮组样式
 * 功能：设置固定在底部的操作按钮区域
 */
.oper-btns {
  position: fixed;                                     // 固定定位
  bottom: 0;                                           // 距离底部0
  left: 0;                                             // 距离左边0
  width: 100%;                                         // 宽度100%
  height: 60px;                                        // 高度60px
  line-height: 60px;                                   // 行高60px
  box-shadow: 0px -4px 10px rgba(0, 0, 0, 0.07);      // 顶部阴影
  background-color: #fff;                              // 白色背景
  text-align: center;                                  // 文字居中对齐
  
  /**
   * 操作按钮样式
   * 功能：设置操作按钮的宽度
   */
  .el-button {
    width: 76px;                                       // 按钮宽度76px
  }
}

/**
 * 第三步标题样式
 * 功能：设置步骤标题的字体、大小、颜色和左边框
 */
.title-step3 {
  padding-left: 10px;                                  // 左侧内边距
  margin-bottom: 20px;                                 // 底部外边距
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC'; // 字体系列
  font-weight: 650;                                    // 字体粗细
  font-size: 18px;                                     // 字体大小
  color: #171a1d;                                      // 文字颜色
  line-height: 25px;                                   // 行高
  border-left: 3px solid var(--el-color-primary);      // 左边框（主色调）
}

/**
 * 表单样式重置
 * 功能：设置表单标签和输入框的样式
 */
.el-form {
  /**
   * 表单标签样式
   * 功能：设置标签的字体大小
   */
  :deep(.el-form-item__label) {
    font-size: 14px;                                   // 字体大小14px
  }
  
  /**
   * 数字输入框样式
   * 功能：设置数字输入框内文字左对齐
   */
  :deep(.el-input-number .el-input__inner) {
    text-align: left;                                  // 文字左对齐
  }
  
  /**
   * 表单主体样式
   * 功能：设置表单内容区域的背景色、边框和圆角
   */
  .form-body {
    padding: 12px;                                     // 内边距12px
    margin-top: 16px;                                  // 顶部外边距
    border: none;                                      // 去除边框
    border-radius: 4px;                                // 圆角4px
    background-color: #f8f8fa;                         // 浅灰色背景
    
    /**
     * 描述列表主体样式
     * 功能：设置描述列表的透明背景
     */
    :deep(.el-descriptions__body) {
      background-color: transparent;                   // 透明背景
    }
    
    /**
     * 描述列表单元格样式
     * 功能：设置描述项的显示方式为弹性布局
     */
    :deep(.el-descriptions__cell) {
      display: inline-flex;                            // 内联弹性布局
      padding-bottom: 5px;                             // 底部内边距
    }
    
    /**
     * 描述列表标签样式
     * 功能：设置描述项标签的宽度、对齐和颜色
     */
    :deep(.el-descriptions__label) {
      display: inline-block;                           // 内联块级元素
      width: 110px;                                    // 宽度110px
      margin-right: 10px;                              // 右侧外边距
      text-align: right;                               // 文字右对齐
      color: #171a1d;                                  // 文字颜色
    }
    
    /**
     * 描述列表内容样式
     * 功能：设置描述项内容的宽度和文字换行
     */
    :deep(.el-descriptions__content) {
      display: inline-block;                           // 内联块级元素
      width: calc(100% - 120px);                       // 宽度：100%减去120px
      word-break: break-word;                          // 文字换行
      color: rgba(23, 26, 29, 0.8);                    // 文字颜色（带透明度）
    }
  }
}

/**
 * 表单容器样式
 * 功能：设置表单的左缩进
 */
.form-dom {
  margin-left: 10%;                                    // 左侧外边距10%
}

/**
 * 图片封面容器样式
 * 功能：设置图片封面的尺寸和布局方式
 */
.img-cover {
  width: 600px;                                        // 宽度600px
  display: flex;                                       // 弹性布局
  justify-content: flex-start;                         // 水平左对齐
  align-items: center;                                 // 垂直居中对齐
  margin-bottom: 10px;                                 // 底部外边距
}

/**
 * 图片块容器样式
 * 功能：设置图片容器的背景色和内边距
 */
.img-block {
  background-color: rgba(248, 248, 250, 1);           // 浅灰色背景
  border-radius: 5px;                                  // 圆角5px
  padding: 18px;                                       // 内边距18px
}

/**
 * 图片上传卡片样式
 * 功能：设置图片上传卡片的背景、尺寸和边框
 */
:deep(.el-upload--picture-card) {
  position: relative;                                  // 相对定位
  background-color: #fff;                              // 白色背景
  width: 100%;                                         // 宽度100%
  margin-right: 8px;                                   // 右侧外边距
  border: none;                                        // 去除边框
}

/**
 * 内部描述样式
 * 功能：设置描述文字在卡片内的垂直居中定位
 */
.inner-desc {
  position: absolute;                                  // 绝对定位
  top: 50%;                                            // 距离顶部50%
}

/**
 * 图片示例样式
 * 功能：设置图片的尺寸和自适应显示
 */
.img-sample {
  display: block;                                      // 块级元素
  width: 100%;                                         // 宽度100%
  height: auto;                                        // 高度自适应
}

/**
 * 半宽容器样式
 * 功能：设置容器宽度为35%，并调整右侧边距
 */
.half-width {
  width: 35%;                                          // 宽度35%
  margin-right: -12px;                                 // 右侧负外边距
}

/**
 * 添加相关报告按钮样式
 * 功能：设置添加报告按钮的颜色和边框
 */
.add-relatedReports{
  margin-bottom: 10px;                                 // 底部外边距
  background-color: var(--el-color-primary);           // 主色调背景
  border: 1px solid var(--el-color-primary);           // 主色调边框
}

/**
 * 相关报告标签样式
 * 功能：设置报告标签的字体、颜色和悬停效果
 */
.related-reports{
  /**
   * 标签样式
   * 功能：设置标签的外观、字体和交互效果
   */
  :deep(.el-tag){
    margin: 0 10px 10px 0;                             // 标签外边距
    font-size: 13px;                                   // 字体大小
    color: #333;                                       // 文字颜色
    height: 32px;                                      // 高度32px
    line-height: 32px;                                 // 行高32px
    background: #fff;                                  // 白色背景
    border-color: #d9d9d9;                             // 边框颜色
    
    /**
     * 悬停效果
     * 功能：设置标签悬停时的边框颜色和鼠标样式
     */
    &:hover{
      border-color: var(--el-color-primary);           // 主色调边框
      cursor: pointer;                                 // 鼠标指针样式
    }
    
    /**
     * 关闭按钮样式
     * 功能：设置标签关闭按钮的颜色和悬停效果
     */
    .el-tag__close{
      color: #fff;                                     // 白色文字
      background: #6D767E;                             // 关闭按钮背景色
      
      /**
       * 关闭按钮悬停效果
       * 功能：设置关闭按钮悬停时的背景色变化
       */
      &:hover{
        background: #848c93;                           // 悬停时背景色
      }
      
      /**
       * 关闭按钮图标缩放
       * 功能：缩放关闭按钮图标的大小
       */
      svg{
        transform: scale(0.7,0.7);                     // 缩放70%
      }
    }
  }
}

/**
 * 查询来源样式
 * 功能：设置查询条件的布局和底部边距
 */
.query-origin {
  display: flex;                                       // 弹性布局
  align-items: center;                                 // 垂直居中对齐
  margin-bottom: 10px;                                 // 底部外边距
}

/**
 * 自定义工具提示样式
 * 功能：隐藏自定义工具提示组件
 */
:deep(.myTooltips) {
  display: none;                                       // 隐藏显示
}

/**
 * 维度选择器弹窗样式
 * 功能：设置树形选择器的叶子节点和复选框样式
 */
:deep(.dim-popper) {
  /**
   * 叶子节点展开图标样式
   * 功能：隐藏叶子节点的展开图标
   */
  .el-tree-node__expand-icon.is-leaf {
    display: none;                                     // 隐藏显示
  }
  
  /**
   * 节点内容复选框样式
   * 功能：设置复选框的左侧边距
   */
  .el-tree-node__content>label.el-checkbox {
    margin-left: 12px;                                 // 左侧边距12px
  }
}

/**
 * 默认语言设置样式
 * 功能：设置语言选择器的布局和图标颜色
 */
.defalut-lang_set{
  display: flex;                                       // 弹性布局
  margin-left: 44px;                                   // 左侧外边距44px
  
  /**
   * 图标字体样式
   * 功能：设置图标颜色为项目主色调
   */
  .iconfont{
    color: var(--el-color-primary);                    // 主色调
    margin: 0 5px 0 -5px;                              // 图标外边距
  }
}
</style>