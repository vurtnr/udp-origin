<template>
  <!-- 工作台表格对话框主容器 -->
  <el-dialog v-model="applyVisible" @close="closeModel" :title="`${getLangLabel('DATA-WGY-WORKBENCH-023')}`"
    :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="1000px">
    <!-- 工作台类型选择标签页 -->
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane :label="getLangLabel('DATA-WGY-WORKBENCH-024')" :name="1"></el-tab-pane>
      <el-tab-pane :label="getLangLabel('DATA-WGY-WORKBENCH-025')" :name="0"></el-tab-pane>
    </el-tabs>
    <!-- 搜索表单 -->
    <el-form-item :label="`${getLangLabel('MC0001-7')}`" class="mar-r-0">
      <el-input v-model="keyword" @input="getHomePageListByHomeTypeFn" :placeholder="`${getLangLabel('DATA-APP-021')}`"
        style="width: 200px;" clearable />
    </el-form-item>
    <!-- 工作台列表数据表格 -->
    <el-table ref="contentFormRef" v-loading="loading" :data="dataSourceList" row-key="busiId"
      :empty-text="getLangLabel('DATA-MARKET-0007')" :height="440">
      <!-- 工作台名称列 -->
      <el-table-column :label="`${getLangLabel('MC0001-7')}`" prop="homeName" min-width="300">
        <template #default="scope">
          {{ scope.row.homeName }}
          <!-- 新工作台标识 -->
          <span class="red" v-if="scope.row.readOrNot == 0">new</span>
        </template>
      </el-table-column>
      <!-- 工作台描述列 -->
      <el-table-column :label="`${getLangLabel('MC0001-9')}`" prop="homeDesc" min-width="300"></el-table-column>
      <!-- 操作列 -->
      <el-table-column :label="`${getLangLabel('MC0001-11')}`" prop="action" :min-width="lang == 'en' ? 200 : 130">
        <template #default="scope">
          <!-- 如果是当前页，显示默认标识 -->
          <span v-if="props.pageId === scope.row.id">{{ getLangLabel('DATA-WGY-WORKBENCH-026') }}</span>
          <!-- 否则显示操作按钮 -->
          <el-button v-else type="primary" @click="submitForm(scope.row)">{{
            getLangLabel('DATA-COMMON-0021') }}</el-button>
          <el-button type="danger" v-if="props.pageId !== scope.row.id && activeName == 1 && loading == false"
            @click="deleteRow(scope.row)">{{
              getLangLabel('RP0001-47') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>
<script lang="ts" setup>
/**
 * 工作台表格对话框组件
 * 用于显示工作台列表并提供选择、删除等操作
 */

// 导入API接口
import { subIndex } from "@/api/dataMarket/dataMarket";
import { getUserGrantDetailList, getUserNickName, queryUserDimDetail, cancelUserGrant } from '@/api/userGrant/index';
import { getHomePageListByHomeType, changeHomePageReadStatus, getWorkbenchApi } from "@/api/system/home";
import { ElMessage } from 'element-plus';
import {
  delHomePage,
} from "@/api/system/home/index";
import useLanguage from "@/configs/language";

// 获取当前语言设置
const lang = localStorage.getItem('userLang') || 'zh-cn';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 组件属性定义
const props = defineProps({
  // 页面ID
  pageId: {
    type: String,
    default: ''
  },
  fromOrigin: {
    type: String,
    default: ''
  }
})

// 获取语言标签工具函数
const { getLangLabel } = useLanguage();

// 响应式数据定义
const applyVisible = ref(true); // 对话框可见性状态
const loading = ref(false) // 数据加载状态
const activeName = ref(1) // 当前激活的标签页
const keyword = ref('') // 搜索关键词

const dataSourceList = ref([]) // 工作台列表数据

// 事件定义
const emit = defineEmits(['confirm', 'onCancel']);

/**
 * 标签页点击事件处理
 * 切换工作台类型并重新加载数据
 */
const handleClick = async () => {
  loading.value = true
  setTimeout(() => {
    getHomePageListByHomeTypeFn()
  }, 100);
}

/**
 * 根据工作台类型获取工作台列表
 * 支持按关键词搜索和更新阅读状态
 */
const getHomePageListByHomeTypeFn = async () => {

  // if (activeName.value == 0) {//系统预置
  //   let queryParams = {
  //     pageNum: 1,
  //     pageSize: 10000,
  //     userEmail: localStorage.getItem('email'),
  //     serviceType: 3
  //   };
  //   //获取登录用户有权限的工作台
  //   let res = await getUserGrantDetailList(queryParams)
  //   if (!res.rows.filter(v => v.systemType != '1').length) return
  //   let busiIdList = res.rows.filter(v => v.systemType != '1').map(v => v.busiId)
  //   // console.log(busiIdList, res, 'assssssss');

  //   let res2 = await getWorkbenchApi({ buIds: busiIdList.join(',') })
  //   if (res2.data.filter(item => item.readOrNot == 0).length > 0) {
  //     changeHomePageReadStatus({
  //       homeIdList: res2.data.filter(item => item.readOrNot == 0).map(e => e.id)
  //     })
  //   }
  //   dataSourceList.value = res2.data
  //   loading.value = false
  //   return
  // }
  const res = await getHomePageListByHomeType({
    homeType: activeName.value,
    keyword: keyword.value,
  })
  // 如果有新工作台，更新阅读状态
  if (res.data.filter(item => item.readOrNot == 0).length > 0) {
    changeHomePageReadStatus({
      homeIdList: res.data.filter(item => item.readOrNot == 0).map(e => e.id)
    })
  }
  dataSourceList.value = res.data
  loading.value = false
}

/**
 * 关闭对话框事件
 */
const closeModel = () => {
  emit('cancel');
}

/**
 * 提交表单事件
 * 确认选择工作台
 */
const submitForm = async (row) => {
  emit('confirm', row);
}

/**
 * 删除工作台事件
 * 显示确认对话框并执行删除操作
 */
const deleteRow = async (row) => {
  await ElMessageBox.confirm(`${getLangLabel('DATA-WGY-WORKBENCH-060')}`, getLangLabel('RP0001-131'), {
    confirmButtonText: getLangLabel('RP0001-92'),
    cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),
    type: 'warning'
  })
  await delHomePage({ id: row.id, homeType: '1' });
  ElMessage.success(`${getLangLabel('DATA-APP-019')}`);
  getHomePageListByHomeTypeFn()
}

/**
 * 组件挂载时的初始化操作
 * 根据来源设置默认标签页并加载数据
 */
onMounted(() => {
  if (props.fromOrigin === 'chat') {
    activeName.value = 0;
  } else {
    activeName.value = 1;
  }
  getHomePageListByHomeTypeFn()
})
</script>
<style lang="scss">
// 对话框样式定义
.basic-info-dialog {
  .el-dialog__body {
    // height: 630px;
    min-height: 300px;
  }
}

// 查看对话框样式定义
.view-dialog {
  .el-dialog__body {
    height: 650px;
  }
}

// 新工作台标识样式
.red {
  color: var(--el-color-danger);
}
</style>
