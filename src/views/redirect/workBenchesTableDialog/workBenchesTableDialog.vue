<template>
  <el-dialog v-model="applyVisible" @close="closeModel" :title="`${getLangLabel(props.titleKey)}`"
    :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="1000px">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane :label="getLangLabel('DATA-WGY-WORKBENCH-024')" :name="1"></el-tab-pane>
      <el-tab-pane :label="getLangLabel('DATA-WGY-WORKBENCH-025')" :name="0"></el-tab-pane>
    </el-tabs>
    <el-form-item :label="`${getLangLabel('MC0001-7')}`" class="mar-r-0">
      <el-input v-model="keyword" @input="getHomePageListByHomeTypeFn" :placeholder="`${getLangLabel('DATA-APP-021')}`"
        style="width: 200px;" clearable />
    </el-form-item>
    <el-table ref="contentFormRef" v-loading="loading" :data="dataSourceList" row-key="busiId"
      :empty-text="getLangLabel('DATA-MARKET-0007')" :height="440">
      <el-table-column :label="`${getLangLabel('MC0001-7')}`" prop="homeName" min-width="300">
        <template #default="scope">
          {{ scope.row.homeName }}
          <span class="red" v-if="scope.row.readOrNot == 0">new</span>
        </template>
      </el-table-column>
      <el-table-column :label="`${getLangLabel('MC0001-9')}`" prop="homeDesc" min-width="300"></el-table-column>
      <el-table-column :label="`${getLangLabel('MC0001-11')}`" prop="action" :min-width="lang == 'en' ? 200 : 130">
        <template #default="scope">
          <span v-if="props.pageId === scope.row.id">{{ getLangLabel('DATA-WGY-WORKBENCH-026') }}</span>
          <el-button v-else type="primary" @click="submitForm(scope.row)">{{
            getLangLabel('DATA-COMMON-0021') }}</el-button>
          <!-- <el-button type="danger" v-if="props.pageId !== scope.row.id && activeName == 1" @click="deleteRow(scope.row)">{{
            getLangLabel('RP0001-47')}}</el-button> -->
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>
<script lang="ts" setup>
import { subIndex } from "@/api/dataMarket/dataMarket";
import { getUserGrantDetailList, getUserNickName, queryUserDimDetail, cancelUserGrant } from '@/api/userGrant/index';
import { getHomePageListByHomeType, changeHomePageReadStatus, getWorkbenchApi } from "@/api/system/home";
import { ElMessage } from 'element-plus';
import {
  delHomePage,
} from "@/api/system/home/index";
import useLanguage from "@/configs/language";
import { useRoute } from "vue-router";
const lang = localStorage.getItem('userLang') || 'zh-cn';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const props = defineProps({
  pageId: {
    type: String,
    default: ''
  },
  titleKey: {
    type: String,
    default: 'DATA-WGY-WORKBENCH-023'
  }
})
const router = useRouter();
const route = useRoute();
const { getLangLabel } = useLanguage();
const applyVisible = ref(true);
const loading = ref(false)
const activeName = ref(1)
const keyword = ref('')

const dataSourceList = ref([])
const emit = defineEmits(['confirm', 'onCancel']);
const handleClick = async () => {
  setTimeout(() => {
    getHomePageListByHomeTypeFn()
  }, 100);
}
const getHomePageListByHomeTypeFn = async () => {
  loading.value = true
  // if (activeName.value == 0) {//系统预置
  //   let queryParams = {
  //     pageNum: 1,
  //     pageSize: 10000,
  //     userEmail: localStorage.getItem('email'),
  //     serviceType: 3
  //   };
  //   //获取登录用户有权限的工作台
  //   let res = await getUserGrantDetailList(queryParams)
  //   let busiIdList = res.rows.map(v => v.busiId)
  //   console.log(busiIdList, res, 'assssssss');
  //   if (!res.rows.length) return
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
  if (res.data.filter(item => item.readOrNot == 0).length > 0) {
    changeHomePageReadStatus({
      homeIdList: res.data.filter(item => item.readOrNot == 0).map(e => e.id)
    })
  }
  dataSourceList.value = res.data
  loading.value = false
}
const closeModel = () => {
  emit('cancel');
}
const submitForm = async (row) => {

  console.log(row, location, 'ssss');
  localStorage.setItem('zjHomeInfo', JSON.stringify(row))
  emit('confirm', row);
  // let {p} = route.query
  // let id = JSON.parse(p).id
  // window.location.href =
  // router.push({path:'/index',query:{isZj:true}})
}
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
onMounted(() => {
  getHomePageListByHomeTypeFn()
})
</script>
<style lang="scss">
.basic-info-dialog {
  .el-dialog__body {
    // height: 630px;
    min-height: 300px;
  }
}

.view-dialog {
  .el-dialog__body {
    height: 650px;
  }
}

.red {
  color: var(--el-color-danger);
}
</style>
