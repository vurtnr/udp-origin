<template>
  <!-- 主容器 -->
  <div class="index-page-data add-content" v-loading="pageLoading">
    <!-- 顶部标题区域 -->
    <div class="top">
      <h1>{{ pageTitle }}</h1>
    </div>
    <!-- 内容表单 -->
    <el-form ref="activityFormRef" :model="form" :rules="rules" label-width="125px">
      <!-- 栏目选择 -->
      <el-form-item label="栏目：" prop="activityType" required>
        <el-select v-model="form.activityType" placeholder="请选择" style="width: 600px">
          <el-option v-for="dict in assetsClassesData" :key="dict.id" :label="dict.columnName" :value="dict.id" />
        </el-select>
      </el-form-item>
      <!-- 标题输入 -->
      <el-form-item label="标题：" prop="activityTitle" required>
        <el-input v-model="form.activityTitle" style="width: 600px" placeholder="请输入文章标题" />
      </el-form-item>
      <!-- 副标题输入 -->
      <el-form-item label="副标题：" prop="activitySubtitle">
        <el-input v-model="form.activitySubtitle" style="width: 600px" placeholder="请输入副标题" :maxlength="50" show-word-limit />
      </el-form-item>
      <!-- 摘要输入 -->
      <el-form-item label="摘要：" prop="activityDesc" class="full-width">
        <el-input v-model="form.activityDesc" type="textarea" :rows="3" maxlength="500" show-word-limit placeholder="请输入摘要内容,最长500个字符" style="width: 600px"></el-input>
      </el-form-item>
      <!-- 封面上传（PC端和移动端） -->
      <el-form-item label="封面：" class="full-width" required>
        <div class="upload">
          <!-- PC端封面上传提示 -->
          <span class="upload-tip-text">PC端 建议尺寸：440X250px</span>
          <div class="upload-box">
            <!-- PC端封面上传组件 -->
            <el-upload action="#" list-type="picture-card" accept=".jpg,.JPG,.png,.PNG,.JPEG,.jpeg" :auto-upload="false" :limit="1" :on-preview="handlePictureCardPreview" :on-change="imgPcHandleChange" :on-remove="handleRemovePc" :file-list="fileListPc" :class="{ 'hide': hideUploadBtnPc }">
              <p>
                <el-icon>
                  <Plus />
                </el-icon>
              </p>
              <p>点击上传PC端封面</p>
            </el-upload>
            <!-- 移动端封面上传组件 -->
            <el-upload action="#" list-type="picture-card" accept=".jpg,.JPG,.png,.PNG,.JPEG,.jpeg" :auto-upload="false" :limit="1"
              :on-preview="handlePictureCardPreview" :on-change="imgAppHandleChange" :on-remove="handleRemoveApp"
              :file-list="fileListApp" :class="{ 'hide': hideUploadBtnApp }">
              <p>
                <el-icon>
                  <Plus />
                </el-icon>
              </p>
              <p>点击上传手机端封面</p>
            </el-upload>
          </div>
          <div class="upload-tip">
            <i class="iconfont icon-xinxi-quan"></i>
            <div class="tip-text">
              <p>1、支持上传jpg、png格式图片，大小不可超过2M</p>
              <p>2、移动端不上传时默认按PC端封面展示</p>
            </div>
          </div>
        </div>
        <el-dialog title="预览" v-model="dialogVisible">
          <img w-full :src="dialogImageUrl" alt="" style="width: 100%;height: 400px;" />
        </el-dialog>
      </el-form-item>
      <el-form-item label="选择关联数据：" v-if="form.activityType == '1'" required>
        <el-button type="primary" @click="openChoose" style="width: 76px;">选择</el-button>
        <template v-if="chooseConfirm == true">
          <el-descriptions title="" class="form-body" :column="1">
            <el-descriptions-item label="名称：">{{ form.selectRow.title }}</el-descriptions-item>
            <el-descriptions-item label="介绍：">{{ form.selectRow.description }}</el-descriptions-item>
            <el-descriptions-item label="团队：">{{ form.selectRow.originCreateName }}</el-descriptions-item>
            <!-- <el-descriptions-item label="访问报表链接：">{{form.selectRow.originLink}}</el-descriptions-item> -->
          </el-descriptions>
        </template>
      </el-form-item>
      <el-form-item v-show="false">
        <el-input v-model="form.reportId" hidden="hidden" />
      </el-form-item>
      <!-- 内容编辑 -->
      <el-form-item label="内容编辑：" class="full-width">
        <!-- 富文本编辑器组件 -->
        <Tinymce v-model:content="form.activityContent" ref="TinymceRef"></Tinymce>
      </el-form-item>
    </el-form>
    <!-- 操作按钮区域 -->
    <div class="oper-footer">
      <el-button @click="cancel" v-loading="loading">取 消</el-button>
      <el-button type="primary" v-loading="loading" @click="submitForm">确 定</el-button>
    </div>
    <!-- 选择关联数据弹窗 -->
    <el-dialog title="选择报表" class="choose-report-dialog" v-model="chooseVisible" @close="chooseCancel" width="900px"
      append-to-body>
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane v-for="dict in typeOptions" :key="dict.value" :label="dict.label" :name="dict.value"></el-tab-pane>
      </el-tabs>
      <div class="content">
        <div class="content-left" v-if="activeName == '1'">
          <!-- <el-input v-model="filterText" style="width: 260px" placeholder="请输入关键字" /> -->
          <el-radio-group v-model="tagId" size="small" @change="handleTagClick">
            <el-radio-button label="经营组织" value="1" />
            <el-radio-button label="业务域" value="0" />
          </el-radio-group>
          <el-tree ref="treeRef" class="filter-tree" :expand-on-click-node="false" :show-checkbox="false"
            :data="treeData" :props="{ label: 'title', children: 'children' }" node-key="id" default-expand-all
            :filter-node-method="filterNode" @node-click="handleTreeNodeClick" />
        </div>
        <div class="content-right" :class="activeName !== '1' ? 'right-new' : ''">
          <el-input v-model.trim="reportName" style="width: 240px;margin-bottom: 10px;" placeholder="请输入关键字" />
          <el-table ref="table" :data="reportData" row-key="id" :total="total" :height="360" v-loading="tableLoading"
            @row-click="getCurrentRow">
            <el-table-column label="" width="60" align="center">
              <template v-slot="scope">
                <el-radio label="" :value="scope.row.id" v-model="radio" @change="getCurrentRow(scope.row)"
                  style="color: #fff;"></el-radio>
              </template>
            </el-table-column>
            <el-table-column prop="title" label="报表名称" show-overflow-tooltip></el-table-column>
          </el-table>
          <pagination v-if="total > 0" v-model:total="total" v-model:page="pageNum" v-model:limit="pageSize"
            @pagination="changePager" />
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="chooseCancel">取 消</el-button>
          <el-button type="primary" @click="chooseOk">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="AddContent" lang="ts">
import { ComponentInternalInstance } from 'vue';
import { updateActivity, addActivity, getDetailById, getShowServiceList } from '@/api/content/manage';
import { getColumnList } from '@/api/column/index';
import { ElTree, ElForm, ElFormItem, ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue'
import type { UploadFile } from 'element-plus'
import Tinymce from '../../components/Tinymce/index.vue';
import { getDgCategoryList, uploadFile } from "@/api/marketManage/marketManage";

interface Tree {
  [key: string]: any
}

const route = useRoute();
const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const activityFormRef = ref(ElForm);
const pageTitle = ref('新建资讯');
const tagId = ref<any>('1'); // any - 标签ID，用于筛选树节点
const pageLoading = ref(true);
const assetsClassesData = ref();
const loading = ref(false);
const fileListPc = ref<any>([]) // any[] - PC端封面文件列表，存储上传的图片文件
const fileListApp = ref<any>([]) // any[] - 移动端封面文件列表，存储上传的图片文件
const dialogImageUrl = ref('')
const hideUploadBtnPc = ref(false)
const hideUploadBtnApp = ref(false)
const dialogVisible = ref(false)
const chooseVisible = ref(false)
const chooseConfirm = ref(false)
const reportName = ref('')
const typeOptions = [
  {
    value: '1',
    label: '天玑报表',
  }
]
const radio = ref('')
const selectRow = ref<any>({}) /**any 为对象 */
const reportData = ref<any>([]) /**any 为对象 */
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)


const tableLoading = ref(true);
const filterText = ref('')
const treeRef = ref<InstanceType<typeof ElTree>>()
const treeData = ref([])
const initForm = reactive<any>({  /**any 为对象 */
  id: undefined,
  activityTitle: '',
  activitySubtitle: '',
  activityType: '',
  createStartTime: '',
  createEndTime: '',
  onShelfStartTime: '',
  onShelfEndTime: '',
  activityContent: '',
  activityDesc: '',
  pcCoverId: '',
  appCoverId: '',
  reportId: '',
  selectRow: {}
});

// 树节点默认属性映射
const defaultProps = { value: 'id', label: 'title', children: 'children' };

// 响应式数据对象
const data = reactive<any>({ /**any 为对象 */
  form: { ...initForm }, // 表单数据，初始化为initForm的副本
  rules: { // 表单验证规则
    activityType: [{ required: true, message: '栏目不能为空' }],
    activityTitle: [{ required: true, message: '文章标题不能为空', trigger: 'blur' }]
  }
});

// 从data中解构出可响应式的form和rules
const { form, rules } = toRefs(data);

// 当前激活的标签页名称
const activeName = ref('1');
// 选中的树节点数组
const selectTree = ref<any>([]);  /**any 为对象 */
// 当前选中的树节点
const selectTreeNode = ref<any>();  /**any 为对象 */
// 富文本编辑器引用
const TinymceRef = ref();

// 监听报表名称变化，重新初始化服务列表
watch(reportName, (val) => {
  initShowServiceList(val, selectTree.value);
})

// 监听筛选文本变化，筛选树节点
watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

// 树节点筛选函数
const filterNode = (vls: string, data: Tree) => {
  if (!vls) return true
  return data[defaultProps.label].indexOf(vls) !== -1;
}
// 标签点击事件
const handleTagClick = async (tab: any) => {
  tagId.value = tab;
  await initCateList(tagId.value);
  initShowServiceList('', tagId.value);
}

// 树节点点击事件
const handleTreeNodeClick = (data: any, node: any, nodeAttr: any) => { 
  // data: any - 树节点数据；node: any - 树节点对象；nodeAttr: any - 树节点属性
  console.log("======================================")
  if (data) {
    selectTreeNode.value = data.id
  }
  initShowServiceList('', selectTreeNode.value);
};

// 递归获取树节点的所有主键ID
const getSelectTreeAttr = (_arr: any, dataObj: any) => { 
  // _arr: any[] - 用于存储树节点id的数组；dataObj: any - 树节点对象，包含children属性
  if (dataObj.children != null) {
    dataObj.children.forEach((vol: any) => {
      _arr.push(vol.id)
      if (vol) {
        getSelectTreeAttr(_arr, vol);
      }
    })
  }
};

// 打开选择关联数据弹窗
const openChoose = () => {
  tagId.value = '1';
  initCateList(tagId.value);
  initShowServiceList('', tagId.value);
  chooseVisible.value = true;
}
// 初始化服务列表
const initShowServiceList = async (title: string, selectKeys: Array<string | number>) => {
  const res = await getShowServiceList({ 
    pageNum: pageNum.value, 
    pageSize: pageSize.value, 
    title: title, 
    labelId: (selectKeys ? selectKeys : "") 
  });
  console.log(res, 'res');
  if (res.code == 200) {
    reportData.value = res.rows;
    total.value = res.total;
    tableLoading.value = false;
  };
}

// 分页变化事件
const changePager = (pager: any) => { 
  // pager: any - 分页参数对象，包含page和limit属性
  console.log(pager, 'pager----')
  pageNum.value = pager.page;
  pageSize.value = pager.limit;
  initShowServiceList(reportName.value, selectTree.value);
}

// 初始化分类列表
const initCateList = async (id: any) => { 
  // id: any - 分类ID，用于获取分类列表
  let params = { id: id }
  const res = await getDgCategoryList(params);
  console.log(res, 'res');
  if (res.code == 200) treeData.value = res.data;
}
// 获取当前选中的行
const getCurrentRow = (row: any) => { 
  // row: any - 报表行数据对象，用于设置选中的报表
  //console.log(row,'row======')
  radio.value = row.id;
  selectRow.value = row;
}

// 标签页点击事件
const handleClick = (tab: any) => { 
  // tab: any - 标签页对象，包含标签页的属性
  console.log(tab.props)
  activeName.value = tab.props.name;
}

/** 选择关联数据提交 */
const chooseOk = () => {
  form.value.selectRow = { ...selectRow.value };
  form.value.reportId = selectRow.value.id;
  chooseConfirm.value = true;
  chooseCancel();
};

/** 选择关联数据取消 */
const chooseCancel = () => {
  radio.value = '';
  filterText.value = '';
  reportName.value = '';
  chooseVisible.value = false;
};

const imgPcHandleChange = (file: any, fileList: any) => { // file: any - 上传的PC端封面文件对象；fileList: any[] - PC端封面文件列表
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) { 
    ElMessage.info('请上传png/jpg格式的图片！');
    fileList.pop();
    return false
  } else if (file.size / 1024 / 1024 > 2) {
    ElMessage.info('图片大小不能超过2M！')
    fileList.pop();
    return false
  }

  fileListPc.value = [...fileList];
  let formData = new FormData();
  formData.append('file', file.raw);
  //上传图片
  uploadFile(formData).then(res => {
    console.log(res, 'res');
    if (res.code == 200) {
      form.value.pcCoverId = res.data.fileId;
      proxy?.$modal.msgSuccess("上传成功");
    }
  })
  hideUploadBtnPc.value = fileListPc.value.length >= 1;
}

const handleRemovePc = (file: any, fileList: any) => { // file: any - 要删除的PC端封面文件对象；fileList: any[] - 删除后的PC端封面文件列表
  form.value.pcCoverId = '';
  fileListPc.value = [...fileList];
  form.value.fileUrlPc = '';
  hideUploadBtnPc.value = fileList.length >= 1;
}

const handleRemoveApp = (file: any, fileList: any) => { // file: any - 要删除的移动端封面文件对象；fileList: any[] - 删除后的移动端封面文件列表
  form.value.appCoverId = '';
  fileListApp.value = [...fileList];
  form.value.fileUrlApp = '';
  hideUploadBtnApp.value = fileList.length >= 1;
}

const imgAppHandleChange = (file: any, fileList: any) => { // file: any - 上传的移动端封面文件对象；fileList: any[] - 移动端封面文件列表
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info('请上传png/jpg格式的图片！');
    fileList.pop();
    return false
  } else if (file.size / 1024 / 1024 > 2) {
    ElMessage.info('图片大小不能超过2M！')
    fileList.pop();
    return false
  }

  fileListApp.value = [...fileList]
  let formData = new FormData();
  formData.append('file', file.raw);
  //上传图片
  uploadFile(formData).then(res => {
    console.log(res, 'res');
    if (res.code == 200) {
      form.value.appCoverId = res.data.fileId;
      proxy?.$modal.msgSuccess("上传成功");
    }
  })
  hideUploadBtnApp.value = fileListApp.value.length >= 1;
}
const handlePictureCardPreview = (file: UploadFile) => {
  dialogImageUrl.value = file.url || ''
  dialogVisible.value = true
}

/** 提交按钮 */
const submitForm = () => {
  //打印
  console.log(form.value);
  if (form.value && !form.value.appCoverId && !form.value.pcCoverId) {
    ElMessage({ type: 'error', message: '请上传PC端封面或手机端封面，至少上传一种！' })
    return;
  }
  if (form.value && form.value.activityType == '1' && form.value.reportId == '') {
    ElMessage({ type: 'error', message: '栏目选择为运营类时，选择关联数据报表不能为空，请选择！' })
    return;
  }
  form.value.activityContent = TinymceRef.value.handleGetContent();
  console.log(form.value.activityContent, 'form.value.activityContent');
  activityFormRef.value.validate(async (valid: boolean) => {
    console.log(valid);
    if (valid) {
      loading.value = true;
      form.value.id ? await updateActivity(form.value) : await addActivity(form.value);
      proxy?.$modal.msgSuccess("操作成功");
      loading.value = false;
      cancel();
    }
  });
};
/** 取消按钮 */
const cancel = () => {
  reset();
  router.push({ path: '/content-manage' })
};
/** 重置新增的表单以及其他数据  */
const reset = () => {
  form.value = { ...initForm };
  activityFormRef.value.resetFields();
};
// 获取内容分类数据
const getContentClassesApi = async () => {
  const { data } = await getColumnList();
  assetsClassesData.value = data;
};
onMounted(async () => {
  await getContentClassesApi();
  if (route.params.id) {
    const res = await getDetailById(route.params.id, '1');
    if (res.code == 200) {
      document.title = route.params.id ? res.data.activityTitle + '编辑' : "新建内容";
      pageTitle.value = res.data.activityTitle + '编辑';
      form.value = res.data;
      fileListApp.value.length = 0;
      fileListPc.value.length = 0;
      res.data.fileUrlApp && fileListApp.value.push({
        url: res.data.fileUrlApp,
      });
      res.data.fileUrlPc && fileListPc.value.push({
        url: res.data.fileUrlPc,
      });
      hideUploadBtnApp.value = fileListApp.value.length >= 1;
      hideUploadBtnPc.value = fileListPc.value.length >= 1;
      if (form.value.reportId != '') {
        chooseConfirm.value = true;
        form.value.selectRow = {
          ...form.value.selectRow,
          title: res.data.reportTitle,
          description: res.data.reportDesc,
          originCreateName: res.data.originCreateName,
          originLink: res.data.originLink
        }
        // form.value.selectRow.title = res.data.reportTitle;
        // form.value.selectRow.description = res.data.reportDesc;
        // form.value.selectRow.originCreateName = res.data.originCreateName;
        // form.value.selectRow.originLink = res.data.originLink;
      }
      // TinymceRef.value.handleSetContent(res.data.activityContent);
      form.value.activityContent = res.data.activityContent;
      nextTick(() => {
        TinymceRef.value.handleSetContent(res.data.activityContent);
      });
    }

  }
  nextTick(() => {
    pageLoading.value = false;
  })
});
</script>
<style lang="scss">
@import '@/assets/styles/variables.module.scss';
.choose-report-dialog {
  .el-tabs {
    &__header {
      margin-bottom: 0;
    }

    &__nav-wrap:after {
      height: 1px;
    }

    &__item {
      font-size: 14px;

      &:nth-child(2) {
        padding-left: 20px !important;
      }

      &:last-child {
        padding-right: 20px !important;
      }
    }

    .el-tabs__item.is-active,
    .el-tabs__item:hover {
      //background-color: unset;
      //border-color: unset;
      color: var(--el-color-primary);
      background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;
      background-size: 100% 100%;
    }

    .el-tabs__active-bar {
      height: 0;
    }
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.add-content {
  position: relative;

  .el-form {
    width: 100%;
    margin-top: 20px;
    padding: 40px 12% 80px;
    background-color: #fff;
    border-radius: 4px;
  }

  .upload-tip-text {
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-weight: 400;
    font-size: 12px;
    color: rgba(23, 26, 29, 0.8);
  }

  .upload {
    width: 600px;
    padding: 20px 20px 12px;
    border: none;
    border-radius: 5px;
    background-color: #f8f8fa;

    &-box {
      display: flex;
      align-items: flex-start;
      gap: 10px;

      :deep(.el-upload--picture-card) {
        display: block;
        width: 200px;
        height: 112px;
        padding-top: 26px;
        text-align: center;
        background-color: #fff;

        >p {
          margin: 0;
          line-height: 24px;

          .el-icon {
            font-size: 24px;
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
        width: 200px;
        height: 112px;
      }
    }

    &-tip {
      display: inline-flex;
      align-items: flex-start;
      margin-top: 10px;

      >.iconfont {
        margin-right: 6px;
        margin-top: -4px;
        font-size: 16px;
        color: var(--el-color-primary);
      }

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

  .el-form {
    :deep(.el-form-item__label) {
      font-size: 14px;
    }

    .form-body {
      width: 100%;
      padding: 12px;
      margin-top: 16px;
      border: none;
      border-radius: 4px;
      background-color: #f8f8fa;

      :deep(.el-descriptions__body) {
        background-color: transparent;
      }

      :deep(.el-descriptions__cell) {
        display: inline-flex;
        padding-bottom: 5px;
      }

      :deep(.el-descriptions__label) {
        display: inline-block;
        width: 110px;
        margin-right: 10px;
        text-align: right;
        color: #171A1D;
      }

      :deep(.el-descriptions__content) {
        display: inline-block;
        width: calc(100% - 120px);
        word-break: break-word;
        color: rgba(23, 26, 29, 0.8);
      }
    }
  }

  .oper-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 60px;
    line-height: 60px;
    box-shadow: 0px -4px 10px rgba(0, 0, 0, 0.07);
    background-color: #fff;
    text-align: center;
    z-index: 1001;

    .el-button {
      width: 76px;
    }

    .el-button+.el-button {
      margin-left: 16px;
    }
  }
}
</style>
