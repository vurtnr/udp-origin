<template>
  <!-- ========== 数据运营设置容器区域 ========== -->
  <div class="swipper-setting-container sys-dialog">
    <!-- ========== 标题区域 ========== -->
    <span class="swipper-set-title">数据运营设置</span>
    <el-divider style="margin:10px 0" />
    
    <!-- ========== 标签管理表单区域 ========== -->
    <el-form :model="tagsInfo" ref="tagForm">
      <div class="form-cont">
        <!-- ========== 动态标签卡片区域 ========== -->
        <el-card class="box-card" v-for="(item, idx) in tagsInfo" :key="idx">
          <!-- ========== 卡片头部区域 ========== -->
          <template #header>
            <div class="card-header">
              <span>tab{{ idx + 1 }}</span>
              <div class="operate" style="cursor:pointer" v-if="idx !== 0">
                <!-- ========== 删除标签按钮 ========== -->
                <el-icon @click="operateTags('del', idx)">
                  <CloseBold />
                </el-icon>
              </div>
            </div>
          </template>
          
          <!-- ========== 标签名称输入框 ========== -->
          <el-input 
            v-model="item.signName" 
            placeholder="请输入" 
            maxlength="10" 
            show-word-limit 
            clearable
            style="width: 100%" 
            @blur="onBlurOutput(idx)" 
          />
        </el-card>
      </div>
    </el-form>
    
    <!-- ========== 添加标签按钮 ========== -->
    <el-button type="primary" plain style="width: 94%;margin: 0 3%;" @click="operateTags('add')">
      + 增加Tab标签
    </el-button>
    
    <!-- ========== 标签内容展示区域 ========== -->
    <el-tabs v-model="activeName" @tab-change="tabChange">
      <el-tab-pane v-for="el in tagsInfo" :label="el.signName" :name="el.id">
        <!-- ========== 关联配置按钮 ========== -->
        <el-button type="primary" @click="dialogOpenRelaConfig" style="margin-left:10px">
          关联配置
        </el-button>
        
        <!-- ========== 关联数据表格区域 ========== -->
        <div class="form-cont no-select">
          <el-table ref="tagsInfoTable" :data="el.actRptList" style="width: 100%">
            <!-- ========== 拖拽列 ========== -->
            <el-table-column label="" width="50">
              <template #default="{}">
                <i-ep-fold style="cursor: move" />
              </template>
            </el-table-column>
            
            <!-- ========== 序号列 ========== -->
            <el-table-column label="序号" width="55" type="index"></el-table-column>
            
            <!-- ========== 文章标题列 ========== -->
            <el-table-column prop="busActiveName" label="文章标题" show-overflow-tooltip />
            
            <!-- ========== 操作列 ========== -->
            <el-table-column label="操作" width="120px" class-name="small-padding fixed-width">
              <template #default="scope">
                <!-- ========== 图片配置操作 ========== -->
                <el-tooltip content="图片配置" placement="top">
                  <span style="color:blue;margin-right:10px;cursor:pointer"
                    @click="handlePicConfi(scope.row, scope.$index)">图片编辑</span>
                </el-tooltip>
                
                <!-- ========== 删除操作 ========== -->
                <el-tooltip content="删除" placement="top">
                  <span style="color:red;cursor:pointer" @click="handleDelete(scope.row, scope.$index)">删除</span>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- ========== 图片编辑弹窗 ========== -->
    <el-dialog 
      title="图片编辑" 
      v-model="dialogVisiblePic" 
      width="492px" 
      height="326px" 
      top="5vh" 
      append-to-body
      @close="dialogVisiblePic = false"
    >
      <!-- ========== 图片上传内容区域 ========== -->
      <div class="upload-content">
        <el-upload 
          ref="uploadRef" 
          class="upload-demo" 
          :headers="upload.headers" 
          :action="upload.url"
          :auto-upload="false" 
          :on-change="handlePictureCardPreview" 
          :on-success="handlePicUploadSuccess"
        >
          <!-- ========== 上传触发区域 ========== -->
          <template #trigger>
            <!-- ========== 无图片时显示上传提示 ========== -->
            <div v-if="relateConfig.data[currentRelateRowIdx]['actImgUrl'] === ''">
              <el-icon class="el-icon--upload">
                <Plus />
              </el-icon>
              <div class="el-upload__text">点击或拖拽文件到此处上传</div>
              <div class="el-upload__text">支持jpg、png</div>
            </div>
            
            <!-- ========== 有图片时显示图片预览 ========== -->
            <div v-else class="img-pos">
              <el-button type="primary">替换图片</el-button>
              <img 
                v-if="imgPreview === ''" 
                :src="relateConfig.data[currentRelateRowIdx]['actImgUrl'] || ''"
                style="width:440px;height:248px" 
              />
              <img v-else :src="imgPreview" style="width:440px;height:248px" />
            </div>
          </template>

          <!-- ========== 上传提示区域 ========== -->
          <template #tip>
            <div class="el-upload__tip">
              <span style="color:red">*</span>
              支持上传10M以下png/jpg格式的本地图片快捷上传，建议尺寸440:248
            </div>
          </template>
        </el-upload>
      </div>
      
      <!-- ========== 弹窗底部按钮区域 ========== -->
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisiblePic = false">取 消</el-button>
          <el-button @click="submitUpload" type="primary" v-loading="loadingImg">确认替换</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- ========== 关联配置弹窗 ========== -->
    <el-dialog 
      title="关联设置" 
      v-model="relateConfig.visible" 
      width="65%" 
      top="5vh" 
      :append-to-body="true"
      @close="dialogCloseRelaConfig"
    >
      <!-- ========== 表格传输组件区域 ========== -->
      <div v-if="relateConfig.visible">
        <table-transfer ref="tableTransferRef" :noShowData="relateConfig.data"></table-transfer>
      </div>
      
      <!-- ========== 弹窗底部按钮区域 ========== -->
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogCloseRelaConfig">取 消</el-button>
          <el-button @click="dialogRelaConfigSubmit" type="primary">提 交</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
/**
 * 数据运营设置组件
 * @description 管理数据运营相关的标签配置、关联配置和图片管理的综合性组件
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 标签管理：支持动态添加、删除、重命名标签页
 * 2. 关联配置：管理标签内容与活动报表的关联关系
 * 3. 图片管理：支持为关联项配置图片，支持上传、替换、预览
 * 4. 拖拽排序：支持通过拖拽重新排列表格数据顺序
 * 5. 表单验证：提供标签名称有效性验证和重复性检查
 * 6. 弹窗管理：管理图片编辑和关联配置弹窗的显示状态
 * 
 * 数据流向：
 * - 父组件传入：initTagsInfo (初始标签数据)、changeActiveName (激活标签ID)
 * - 子组件传出：updateTags (标签更新)、upDateContent (内容更新)、update (整体更新)
 */

// ====================================================================
// 导入依赖库 (Import Dependencies)
// ====================================================================
import Sortable, { SortableEvent } from 'sortablejs'; // 拖拽功能库，实现表格行拖拽排序
import { ElForm, ElTable, ElMessage } from 'element-plus'; // Element Plus 组件库，提供UI组件
import type { FormInstance } from 'element-plus'; // 表单实例类型，用于表单验证
import _ from 'lodash'; // Lodash 工具库，提供深拷贝等工具函数
import type { UploadProps } from 'element-plus'; // 上传组件属性类型定义
import { getToken } from '@/utils/auth'; // 获取认证令牌工具
import { saveActFileData, deleteActFileData } from '@/api/system/defaultConfig'; // 默认配置API接口
import TableTransfer from './TableTransfer.vue'; // 表格传输组件，用于关联配置
import { defineProps, defineEmits, defineExpose, ComponentInternalInstance, onMounted, nextTick } from 'vue'; // Vue 组合式API
import type { UploadInstance } from 'element-plus'; // 上传实例类型，用于文件上传控制

// ====================================================================
// 组件引用 (Component References)
// ====================================================================
// 上传组件引用，用于调用上传方法
const uploadRef = ref<UploadInstance>();
// 获取组件实例代理，用于调用全局方法
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ====================================================================
// Props 定义 (Props Definitions)
// ====================================================================
/**
 * 组件属性定义
 * @description 定义从父组件接收的数据和回调函数
 */
const props = defineProps({
  // 初始化标签信息 - 从父组件传入的标签数据数组
  initTagsInfo: {
    type: Array,
    default: () => {
      return []
    }
  },
  // 当前激活的标签名称 - 用于同步父组件的激活状态
  changeActiveName: {
    type: Number,
    default: 0
  }
});

// ====================================================================
// 表单引用 (Form References)
// ====================================================================
// 表单实例引用，用于表单验证和控制
const tagForm = ref<FormInstance>();

// ====================================================================
// 响应式数据 (Reactive Data)
// ====================================================================

// 标签信息数组 - 存储所有标签的配置数据
const tagsInfo = ref<any>(_.cloneDeep(props.initTagsInfo));

// 事件发射器 - 向父组件传递数据变化
const emit = defineEmits(['updateTags', 'upDateContent', 'update']);

// 图片上传加载状态 - 控制上传时的loading显示
const loadingImg = ref(false);

// 图片预览URL - 存储待上传图片的预览地址
const imgPreview = ref<any>('');

// 上传配置 - 设置文件上传的请求头和URL
const upload = reactive<UploadOption>({
  headers: { Authorization: 'Bearer ' + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + '/system/minio/upload'
});

// 表格传输组件引用
const tableTransferRef = ref();

// 当前关联配置行索引 - 记录当前编辑的图片所属行
const currentRelateRowIdx = ref(0);

// 关联配置对象 - 管理关联配置弹窗的状态和数据
const relateConfig = ref<any>({
  visible: false,
  data: []
});

// 图片编辑弹窗显示状态 - 控制图片编辑弹窗的显示
const dialogVisiblePic = ref(false);

// 当前激活的标签名称 - 当前选中的标签页ID
const activeName = ref(tagsInfo.value[0]?.id);

// ====================================================================
// 监听器 (Watchers)
// ====================================================================

/**
 * 监听活动标签变化
 * @description 同步父组件传入的激活标签状态
 */
watch(() => props.changeActiveName, () => {
  activeName.value = props.changeActiveName;
});

/**
 * 监听标签信息变化，向上级组件发送更新事件
 * @description 深度监听标签数据变化，通知父组件更新
 */
watch(() => tagsInfo.value, (newVal) => {
  emit('update', _.cloneDeep({
    tagsInfo: tagsInfo.value,
    activeName: activeName.value,
    activeItem: 0,
    dictValue: 'dataBus'
  }));
}, { deep: true });

// ====================================================================
// 标签校验方法 (Tag Validation Methods)
// ====================================================================

/**
 * 标签内容失焦校验处理
 * @param idx 标签索引
 * @description 校验标签内容的有效性
 * 
 * 校验规则：
 * 1. 单个标签时，名称可以为空
 * 2. 多个标签时，任一标签名称不可为空
 * 3. 标签间内容不可重复
 */
const onBlurOutput = (idx: number) => {
  // 多标签时校验名称不能为空
  if (tagsInfo.value.length > 1) {
    if (tagsInfo.value.some((item: any) => item.signName === "")) {
      proxy?.$modal.msgError('标签内容不能为空！');
      return;
    }
  }
  
  // 校验不能有重复的标签名称
  let otherTags = tagsInfo.value.filter((item: any, i: number) => { return i !== idx });
  if (otherTags.some((item: any) => item.signName === (tagsInfo.value[idx] as any).signName)) {
    proxy?.$modal.msgError('标签内容不能相同！');
    return;
  }
};

// ====================================================================
// 标签操作方法 (Tag Operation Methods)
// ====================================================================

/**
 * 标签操作方法 - 添加或删除标签
 * @param sign 操作标识 ('add' 添加, 'del' 删除)
 * @param idx 删除时的标签索引
 * @description 处理标签的增删操作，包括验证和状态管理
 */
const operateTags = (sign: string, idx?: number) => {
  let activeItem: number = 0;
  
  // 添加标签操作
  if (sign === 'add') {
    // 限制最多3个标签
    if (tagsInfo.value.length === 3) {
      proxy?.$modal.msgError('最多添加3个tab');
      return;
    }
    
    // 生成新的标签ID（使用时间戳确保唯一性）
    let id = new Date().getTime();
    
    // 添加新标签
    tagsInfo.value.push({
      id: id,
      carouselId: null, // 轮播图定义表ID
      signName: '未命名Tab', // 页签名称
      init: '',
      actRptList: []
    });
    
    // 设置新标签为激活状态
    activeName.value = id;
  }
  
  // 删除标签操作
  if (sign === 'del' && idx != undefined) {
    // 如果标签有内容，显示确认对话框
    if ((tagsInfo.value[idx] as any).signName !== "") {
      proxy?.$modal.confirm(`确定要删除吗,删除后将删除挂载在tag下的数据`).then(() => {
        if (tagsInfo.value.length > 1) {
          tagsInfo.value.splice(idx, 1);
          activeName.value = tagsInfo.value[0].id;
          emit('updateTags', tagsInfo.value, idx, 'del');
        }
      });
    }
  }
};

/**
 * 标签切换处理方法
 * @param tab 标签ID
 * @description 处理标签页切换逻辑，更新当前激活标签并通知父组件
 */
const tabChange = (tab: any) => {
  activeName.value = tab;
  emit('update', { 
    tagsInfo: tagsInfo.value, 
    activeName: activeName.value, 
    activeItem: 0, 
    dictValue: 'dataBus' 
  });
};

// ====================================================================
// 拖拽功能方法 (Drag and Drop Methods)
// ====================================================================

/**
 * 表格行拖拽功能初始化
 * @description 实现标签内数据的拖拽排序功能，使用Sortable.js库
 * 
 * 功能说明：
 * - 允许用户通过拖拽重新排序表格中的数据行
 * - 支持多个标签页的独立拖拽排序
 * - 拖拽过程中提供视觉反馈
 * - 排序完成后更新数据结构
 */
const rowDrag = function () {
  setTimeout(() => {
    // 获取所有表格tbody元素
    const tbody = document.querySelectorAll(
      '.no-select .el-table__body-wrapper tbody'
    );
    if (!tbody) return;
    
    console.log('初始化数据运营拖拽');
    
    // 为每个表格初始化拖拽功能
    tbody.forEach((item: HTMLElement) => {
      Sortable.create(item as HTMLElement, {
        // 可被拖拽的子元素
        draggable: '.no-select .el-table__row',
        animation: 600,
        // 拖拽结束事件处理
        onEnd(event: SortableEvent) {
          if (event.oldIndex !== undefined && event.newIndex !== undefined) {
            // 获取当前激活标签
            let currentTab = tagsInfo.value.find(i => i.id === activeName.value);
            
            // 重新排序数据
            const currRow = currentTab.actRptList.splice(event.oldIndex, 1)[0];
            currentTab.actRptList.splice(event.newIndex, 0, currRow);
            
            // 刷新表格布局
            let tagsInfoTable = ref(null);
            tagsInfoTable.value?.doLayout();
          }
        }
      });
    });
  }, 300);
};

// ====================================================================
// 图片上传方法 (Image Upload Methods)
// ====================================================================

/**
 * 提交图片上传
 * @description 触发文件上传操作，显示加载状态
 */
const submitUpload = () => {
  loadingImg.value = true;
  uploadRef.value?.submit();
};

/**
 * 图片上传成功回调处理
 * @param response 上传响应数据
 * @description 处理图片上传成功后的业务逻辑，包括保存关联关系和更新UI
 */
const handlePicUploadSuccess: UploadProps['onSuccess'] = async (response) => {
  const { code, data } = response;
  
  if (code === 200) {
    // 保存活动附件关系
    await saveActFileData({
      activityId: (relateConfig.value.data[currentRelateRowIdx.value] as any).busActiveId,
      fileId: data.fileId
    }).then((res) => {
      if (res.code == 200) {
        console.log("更新图片前：" + JSON.stringify(relateConfig.value.data));
        
        // 更新图片URL和文件ID
        relateConfig.value.data[currentRelateRowIdx.value] = {
          ...relateConfig.value.data[currentRelateRowIdx.value],
          actImgUrl: data.fileUrl,
          fileId: data.fileId
        };
      }
      imgPreview.value = '';
    });
  } else {
    proxy?.$modal.msgError('图片上传失败！');
    imgPreview.value = null;
  }
  
  loadingImg.value = false;
  dialogVisiblePic.value = false;
};

/**
 * 图片预览处理
 * @param file 上传文件对象
 * @description 验证文件格式和大小，并生成预览URL
 * 
 * 验证规则：
 * 1. 仅支持jpg、png、JPEG格式
 * 2. 文件大小不能超过10MB
 * 
 * @returns {boolean} 验证通过返回true，否则返回false
 */
const handlePictureCardPreview = (file: any) => {
  // 验证文件格式
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info('请上传png/jpg格式的图片！');
    return false;
  }
  // 验证文件大小
  else if (file.size / 1024 / 1024 > 10) {
    ElMessage.info('图片大小不能超过10M！');
    return false;
  }
  
  // 生成预览URL
  imgPreview.value = URL.createObjectURL(file?.raw);
};

// ====================================================================
// 表格操作方法 (Table Operation Methods)
// ====================================================================

/**
 * 图片配置处理
 * @param row 活动报表行数据
 * @param index 行索引
 * @description 打开图片编辑弹窗，准备进行图片上传或替换
 */
const handlePicConfi = (row: any, index: number) => {
  // 设置当前关联配置数据
  relateConfig.value.data = tagsInfo.value.find(i => i.id === activeName.value).actRptList;
  
  // 显示图片编辑弹窗
  dialogVisiblePic.value = true;
  currentRelateRowIdx.value = index;
};

/**
 * 删除操作处理
 * @param row 活动报表行数据
 * @param index 行索引
 * @description 删除关联配置项并清理相关资源（文件和数据库记录）
 */
const handleDelete = async (row: any, index: number) => {
  let actRptList = tagsInfo.value.find(i => i.id === activeName.value).actRptList;
  
  // 如果存在关联的图片文件，先清理文件资源
  if (actRptList[index].fileId && actRptList[index].fileId !== '') {
    await deleteActFileData(actRptList[index].fileId).then((res) => {
      if (res.code == 200) {
        actRptList.splice(index, 1);
      } else {
        proxy?.$modal.msgError('删除活动关系附件失败！');
      }
    });
  } else {
    // 直接删除数据项
    actRptList.splice(index, 1);
  }
};

// ====================================================================
// 弹窗管理方法 (Dialog Management Methods)
// ====================================================================

/**
 * 打开关联配置弹窗
 * @description 初始化关联配置数据传输组件，准备进行数据关联设置
 */
const dialogOpenRelaConfig = () => {
  // 设置当前标签的关联数据
  relateConfig.value.data = tagsInfo.value.find(i => i.id === activeName.value).actRptList;
  relateConfig.value.visible = true;
  
  // 延迟初始化传输组件，确保DOM元素已渲染
  nextTick(() => {
    tableTransferRef.value?.init();
  });
};

/**
 * 关闭关联配置弹窗
 * @description 重置传输组件状态，关闭弹窗并清理数据
 */
const dialogCloseRelaConfig = () => {
  tableTransferRef.value?.resetTable();
  relateConfig.value.visible = false;
  relateConfig.value.data = [];
};

/**
 * 关联配置提交处理
 * @description 保存传输组件中的数据并关闭弹窗，重新初始化拖拽功能
 */
const dialogRelaConfigSubmit = () => {
  console.log('点击关联配置提交', tableTransferRef.value);
  
  // 获取当前激活标签
  let currentTab = tagsInfo.value.find(i => i.id === activeName.value);
  
  // 更新标签的关联数据
  currentTab.actRptList = tableTransferRef.value.getData();
  
  // 关闭弹窗
  relateConfig.value.visible = false;
  relateConfig.value.data = [];
  
  // 重新初始化拖拽功能
  rowDrag();
};

// ====================================================================
// 组件挂载 (Component Mount)
// ====================================================================
onMounted(() => {
  // 组件挂载后初始化拖拽功能
  rowDrag();
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.no-select {
  -webkit-user-select: none;
  /* Safari */
  -moz-user-select: none;
  /* Firefox */
  -ms-user-select: none;
  /* Internet Explorer/Edge */
  user-select: none;
  /* Non-prefixed version, currently supported by Chrome, Opera and Edge */
}

.box-card {
  margin-bottom: 12px;
  background: none;
  border: 1px solid #f9faf9;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(#000, 0.1);
}

:deep(.el-card__header) {
  padding: 8px 0 8px 15px;
  border-bottom: unset;
}

:deep(.el-divider--horizontal) {
  margin: 10px 0 10px !important;
}

.swipper-set-title {
  padding-top: 10px;
  padding-left: 10px;
  display: inline-block;
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC', sans-serif;
  font-weight: 650;
  font-size: 14px;
  color: #171A1D;
          }
          
.swipper-setting-container {
  background-color: #fff;
  box-shadow: 1px 1px 3px rgba(91, 90, 90, 0.5);
  margin-left: 20px;
  min-height: 78vh;
  //min-width: 399px;
  width: 350px;
}

.form-cont {
  padding: 10px;
}

.box-card {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
}

.operate {
  width: 100px;
  text-align: right;
}

.el-dropdown-link {
  margin-right: 10px;
  margin-top: 5px;
}

:deep(.el-upload-dragger) {
  padding: 0;
}

.img-pos {
  position: relative;

  button {
    position: absolute;
    top: 50%;
    left: 43%;
          }
        }
        
.upload-content {
  width: 440px;
  height: 248px;
}

.el-tabs {
  margin-top: 20px;

  :deep(.el-tabs__header) {
    margin-bottom: 0;
    //border: 2px solid #fff;
    box-shadow: none;
    //background: linear-gradient(rgb(244, 245, 248) 0%, rgb(244, 245, 248) 0%, rgb(255, 255, 255) 8%, rgb(255, 255, 255) 100%);
  }

  :deep(.el-tabs__content) {
    margin-top: 12px;
    background: #fff;
    border-radius: 6px;
  }

  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }

  :deep(.el-tabs__item) {
    height: 50px;
    margin-left: 20px;
    font-size: 14px;

    &:nth-child(2) {
      margin-left: 8px;
      padding-left: 20px !important;
    }

    &:last-child {
      padding-right: 20px !important;
      }
    }
    
  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    //background-color: unset;
    //border-color: unset;
    color: var(--el-color-primary);
    background: url(../../../../assets/images/tianhe/u266_selected.png) no-repeat;
    background-size: 100% 100%;
  }

  :deep(.el-tabs__active-bar) {
    height: 0;
  }
}
</style>