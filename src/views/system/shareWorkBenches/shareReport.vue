<template>
  <div class="index-page-data">
    <div class="top">
      <h1>{{ getLangLabel('WB-INDEX-0109') }}</h1>
    </div>
    <div class="user-table merge-panel">
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div class="search" v-show="showSearch">
          <el-form :model="queryParams" ref="queryFormRef" :inline="true">
            <el-form-item :label="`${getLangLabel('WB-INDEX-0110')}`" prop="userName">
              <el-input v-model="queryParams.userName" :placeholder="`${getLangLabel('WB-INDEX-0111')}`" clearable style="width: 160px;"
                        @blur="handleQuery"
                        @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="`${getLangLabel('WB-INDEX-0099')}`" prop="nickName">
              <!-- operName -->
              <el-input v-model="queryParams.nickName" :placeholder="`${getLangLabel('WB-INDEX-0112')}`" clearable style="width: 160px;"   @blur="handleQuery"
                        @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="`${getLangLabel('WB-INDEX-0100')}`" prop="deptId">
              <el-tree-select
                v-model="queryParams.deptId"
                :data="deptOptions"
                popper-class="dept-options"
                :props="{ value: 'id', label: 'label', children: 'children' }"
                value-key="id"
                :placeholder="`${getLangLabel('WB-INDEX-0113')}`"
                check-strictly
                filterable
                style="width: 160px"
                @change="handleQuery"
                clearable
              />
            </el-form-item>
          </el-form>
        </div>
      </transition>
      <el-card shadow="never">
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <el-button type="primary" @click="openSelectUser">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />{{getLangLabel('WB-INDEX-0114')}}
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button type="danger" plain :disabled="multiple" @click="cancelAuthUserAll">
                {{ getLangLabel('WB-INDEX-0115') }}
              </el-button>
            </el-col>
            <!-- <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :search="false"></right-toolbar> -->
          </el-row>
        </template>
        <el-table ref="shareTableRef" v-loading="loading" :height="440" :data="shareUserList" row-key="id"
            @selection-change="handleSelectionChange" :default-sort="defaultSort" @sort-change="handleSortChange">
          <el-table-column type="selection" :reserve-selection="true" width="55" :selectable="rowSelectable" />
          <el-table-column :label="`${getLangLabel('WB-INDEX-0110')}`" prop="userName" min-width="100" show-overflow-tooltip />
          <el-table-column :label="`${getLangLabel('WB-INDEX-0099')}`" prop="nickName" min-width="140" show-overflow-tooltip />
          <el-table-column :label="`${getLangLabel('WB-INDEX-0100')}`" prop="deptName" min-width="150"  show-overflow-tooltip />
          <el-table-column :label="`${getLangLabel('WB-INDEX-0116')}`" prop="addTime" min-width="140" sortable="custom" :sort-orders="['ascending', 'descending', null]" />
          <el-table-column prop="editable" width="200" class-name="small-padding fixed-width">
            <template #header>
              <span style="margin-right:3px;">{{ getLangLabel('DATA-MARKET-0066') }}</span>
              <!-- <el-tooltip effect="dark" placement="top">
                <template #content>
                  <span style="display:inline-block;max-width:270px;">{{ getLangLabel('DATA-MARKET-0067') }}<br />
                    {{ getLangLabel('DATA-MARKET-0069') }}</span>
                </template>
                <el-icon><InfoFilled /></el-icon>
              </el-tooltip> -->
            </template>
            <template #default="scope">
              <el-switch v-model="scope.row.editable"  active-value="1" inactive-value="0" @change="editableChangeHandler(scope.row)" :disabled="scope.row.isManager=='1'" />
              <!-- <el-radio v-model="scope.row.isManager" value="1" v-if="isManagerVisible(scope.row)" @click="setManager(scope.row)" style="margin-left: 10px;">{{ getLangLabel('DATA-MARKET-0068') }}</el-radio> -->
            </template>
          </el-table-column>
          <el-table-column :label="`${getLangLabel('WB-INDEX-0117')}`" fixed="right" width="130" class-name="small-padding fixed-width">
            <template #default="scope">
              <el-button link type="danger" @click="cancelAuthUser(scope.row)" :disabled="scope.row.isManager=='1'">{{ getLangLabel('WB-INDEX-0118') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
      </el-card>
      <select-user ref="selectRef" @ok="handleQuery" />
    </div>
  </div>
</template>

<script setup name="ShareReport" lang="ts">
import {selectReportShareUserList, cancelReportShare, updateEditable,updateReportManager} from "@/api/system/home";
import { DeptVO } from "@/api/system/dept/types";
import { ComponentInternalInstance } from 'vue';
import { ElForm, ElTable } from 'element-plus';
import { deptTreeSelect } from "@/api/system/user";
import SelectUser from "./templates/selectUser.vue";
import useLanguage from "@/configs/language";
import useUserStore from "@/store/modules/user";
const { getLangLabel } = useLanguage();
let reportManager:any = null;
const userStore = useUserStore()
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const shareUserList = ref<any>([]);
const loading = ref(true);
const showSearch = ref(true);
const deptOptions = ref<DeptVO[]>([]);
const total = ref(0);
const defaultSort = ref<any>({ prop: "addTime", order: null });

const shareTableRef = ref(ElTable);
const queryFormRef = ref(ElForm);
const selectRef = ref(SelectUser);
const multiple = ref(true);
const userIds = ref<Array<string | number>>([]);
const data = reactive<any>({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        userName: '',
        nickName: '',
        deptId: '',
        timeOrder: '',
        reportLangConfigId: route.query.reportLangConfigId
    },
    rules: {}
});


const { queryParams } = toRefs(data);
const rowSelectable = (row:any,index:number)=>{
  return row.isManager=="0";
}
const setManager = (row:any)=>{
  if(row.isManager=="1"){
    return;
  }

  ElMessageBox.confirm(
    getLangLabel('DATA-MARKET-0070'),  // message
    getLangLabel('RP0001-131'),      // title
    {
      confirmButtonText: `${getLangLabel('RP0001-YS-52')}`,
      cancelButtonText: `${getLangLabel('RP0001-36')}`,
      type: 'warning',
      customClass: 'custom-message-box'
    }
  ).then(async () => {
    shareUserList.value.forEach((item:any) => item.isManager = '0');
    row.isManager = '1';
    await updateReportManager({
      reportId: route.query.reportLangConfigId,
      userId: row.userId
    });
  }).catch(() => {
    row.isManager = '0';
  });

}
const editableChangeHandler = async (row:any)=>{
  updateEditable({
    id:row.id,
    editable:row.editable
  });
}
const isManagerVisible = (row:any)=>{
  //当前用户有编辑权限，并且当前登录用户为报告管理者
  return row.editable=='1'&&userStore.user.userName==reportManager;
}
/** 查询列表数据 */
const getList = async () => {
    loading.value = true;
    const res = await selectReportShareUserList(queryParams.value);
    shareUserList.value = res.rows;
    total.value = res.total;
    loading.value = false;
    if(reportManager==null){
      let managers = shareUserList.value.filter((item:any)=>item.isManager=='1')
      if(managers.length>0){
        reportManager = managers[0].userName;
      }
    }
}
/** 搜索按钮操作 */
const handleQuery = () => {
    shareTableRef.value?.clearSelection();
    queryParams.value.pageNum = 1;
    getList();
}
/** 重置按钮操作 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    queryParams.value.pageNum = 1;
    shareTableRef.value.sort(defaultSort.value.prop, defaultSort.value.order);
}
/** 多选框选中数据 */
const handleSelectionChange = (selection: any[]) =>{
    userIds.value = selection.map(item => item.id);
    multiple.value = !selection.length;
}
/** 取消授权按钮操作 */
const cancelAuthUser = async (row: any) => {
    const message = row.editable === '1'
      ? `${getLangLabel('DATA-MARKET-0071')}${row.nickName}${getLangLabel('DATA-MARKET-0072')}?`
      : `${getLangLabel('DATA-MARKET-0073')}${row.nickName}${getLangLabel('DATA-MARKET-0072')}?`;
    await ElMessageBox.confirm(message, getLangLabel('WB-INDEX-0117'), {
      confirmButtonText: `${getLangLabel('RP0001-YS-52')}`,
      cancelButtonText: `${getLangLabel('RP0001-36')}`,
      type: 'warning'
    });
    await cancelReportShare({ ids: [row.id] });
    getList();
    proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0121')}`);
}
/** 批量取消授权按钮操作 */
const cancelAuthUserAll = async () => {
    const uIds = userIds.value;
    let hasEditable = shareTableRef.value.getSelectionRows().filter((row:any)=>row.editable=='1');
    const message = hasEditable.length>0
      ? getLangLabel('DATA-MARKET-0074') : getLangLabel('DATA-MARKET-0075');

    // Use ElMessageBox.confirm instead of proxy.$modal.confirm
    await ElMessageBox.confirm(message, getLangLabel('WB-INDEX-0117'), {
      confirmButtonText: `${getLangLabel('RP0001-YS-52')}`,
      cancelButtonText: `${getLangLabel('RP0001-36')}`,
      type: 'warning'
    });

    await cancelReportShare({ ids: uIds });
    getList();
    proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-0121'));
}
/** 排序触发事件 */
const handleSortChange = (column: any) => {
    let value = null
    if(column.order === 'ascending') {
      value = 0
    } else if(column.order === 'descending') {
      value = 1
    }
    queryParams.value.timeOrder = value;
    getList();
}

/** 查询部门下拉树结构 */
const getTreeSelect = async () => {
  const res = await deptTreeSelect();
  deptOptions.value = res.data;
};

/** 打开授权用户表弹窗 */
const openSelectUser = () => {
  selectRef.value.show(queryParams.value.reportLangConfigId,'report');
}

onMounted(() => {
  getTreeSelect() // 初始化部门数据
  getList();
})
</script>
<style lang="scss" scoped>
:deep(.title-card){
  &.operlog-title-card{
    h5{
      line-height: 56px;
      font-size: 24px;
      color: #171A1D;
      font-weight: 600;
    }
  }
}
.right-con-group{
  display: flex;
  align-items: center;
  justify-content: end;
  width: 100%;
  .top-right-btn{
    margin-left: 10px;
  }
}
.user-table .form-btns{
  position: relative;
  right: 0;
  top: 0;
}
</style>
