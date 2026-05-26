<template>
  <div class="table-transfer-container">
    <div class="left-container cont-container">
      <p class="title">待选内容</p>
      <div class="transfer-body">
        <el-form :inline="true" style="margin-top:18px">
          <el-form-item prop="actType" label="分类：">
            <el-select v-model="queryParams.actType" filterable placeholder="请选择" style="width: 160px" @change="searchTableList">
              <el-option v-for="item in activitySelect" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item prop="searchContent">
            <el-input v-model="queryParams.searchContent" placeholder="请输入" class="input-with-select" @keyup.enter="searchTableList" @blur="searchTableList" style="width: 160px">
              <template #append>
                <el-button :icon="Search" @click="searchTableList" />
              </template>
            </el-input>
          </el-form-item>
        </el-form>

        <el-table
          :data="tableData"
          style="width: 100%; height: 420px;overflow-y: auto;"
          @selection-change="handleSelectionChange"
          ref="leftTableRef"
          v-loading="loading"
        >
          <el-table-column type="selection" width="60" />
          <el-table-column property="busActiveName" label="专题报告文章标题" show-overflow-tooltip>
            <template #default="scope">{{ scope.row.busActiveName }}</template>
          </el-table-column>
          <el-table-column property="dataRptName" label="关联数据报表" show-overflow-tooltip />
        </el-table>
      </div>
    </div>
    <div class="transfer-button">
      <el-button plain :disabled="tableData && tableData.length ==0" @click="toRightTable" type="primary">&gt;</el-button>
      <el-button plain :disabled="rightTableData && rightTableData.length ==0" @click="toLeftTable" style="margin-left:0;margin-top:10px"
        >&lt;</el-button
      >
    </div>
    <div class="right-container cont-container">
      <p class="title">已选内容</p>
      <div class="transfer-body">
        <p class="tip-select">
          已选文章
          <span>{{rightTableData?.length}}</span>
          篇
        </p>
        <el-table :data="rightTableData" style="width: 100%;height: 420px;overflow-y: auto;" @selection-change="handleSelection">
          <el-table-column type="selection" width="60" />
          <el-table-column property="busActiveName" label="专题报告文章标题" show-overflow-tooltip>
            <template #default="scope">{{ scope.row.busActiveName }}</template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup name="TableTransfer">
import { Search } from '@element-plus/icons-vue';
import { getBusRptRefDataByCdn, typeByCdn } from '@/api/system/defaultConfig';
import { defineProps, defineExpose } from 'vue';

const props = defineProps({
  noShowData: {
    type: Array,
    default: () => { return [] }
  }
});

const loading = ref(false);
const activitySelect = ref<any>([]);
const queryParams = ref({
  actType: '1',
  searchContent: ''
});

const leftTableRef = ref();
const leftCurentSlection = ref<any>([]);
const rightCurentSlection = ref<any>([]);
const tableData = ref<any>([]);

const rightTableData = ref<any>([]);
// const emit = defineEmits(['updateResult'])

const toRightTable = () => {
  let selectIds = leftCurentSlection.value.map((item: any) => {
    return item.busActiveId;
  });
  tableData.value = tableData.value.filter((item: any) => {
    return !selectIds.includes(item.busActiveId);
  });
  rightTableData.value = [...rightTableData.value,...leftCurentSlection.value];
  console.log(rightTableData.value,'rightTableData.value========111')
  //rightCurentSlection.value = [...rightTableData.value];
};

const toLeftTable = () => {
 let selectIds = rightCurentSlection.value.map((item: any) => {
    return item.busActiveId;
  });
  tableData.value =  [...tableData.value, ...rightCurentSlection.value]
  rightTableData.value = rightTableData.value.filter((item: any) => {
    return !selectIds.includes(item.busActiveId);
  });
};

const handleSelectionChange = (val: any[]) => {
  leftCurentSlection.value = [...val];
};

const handleSelection= (val: any[]) => {
  rightCurentSlection.value = [...val];
};

const searchTableList = async () => {
  loading.value = true;
  const res = await getBusRptRefDataByCdn({ ...queryParams.value });
  if (res.code == 200) {
    let result = [];
    if(props.noShowData) {
      for (let i = 0; i < res.data.length; i++) {
        if (props.noShowData.findIndex((item:any) => item.busActiveName == res.data[i].busActiveName) === -1) {
          result.push(res.data[i]);
        }
      }
    }
    tableData.value = !result ? res.data : result;
    loading.value = false;
  }
};

//获取分类
const getTypeByCdnApi = async () => {
  const { data } = await typeByCdn('activity_type');
  activitySelect.value.push(data[0]);
};

//删除指定行
const resetRightTable = async (rows: any) => {
  leftCurentSlection.value = [...rows];
  rightTableData.value = leftCurentSlection.value;
  //rightCurentSlection.value = [...rightTableData.value];
  leftTableRef.value?.clearSelection();
};

const resetTable = () => {
  // 清空右侧所选，清空左侧选中状态
  rightTableData.value = [];
  leftTableRef.value?.clearSelection();
}

const init = () => {
  getTypeByCdnApi();
  searchTableList();
  console.log(props.noShowData,'props.noShowData-==========')
  if(props.noShowData) {
    rightTableData.value = props.noShowData;
  }
}

onMounted(() => {});

defineExpose({
  leftCurentSlection,
  rightCurentSlection,
  rightTableData,
  init,
  resetRightTable,
  resetTable
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.tip-select {
  margin-top: 18px;
  font-size: 12px;
  padding-left: 5px;
}
.table-transfer-container {
  width: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
}
.cont-container {
  width: 540px;
  min-height: 524px;
  border-radius: 6px;
  border: 1px solid #d9d9d9;
  border-top: none;
  background-color: #ffffff;
  box-sizing: border-box;
}
.transfer-body {
  padding: 0 10px;
}
.transfer-button {
  width: 53px;
  margin-top: 80px;
  margin: 80px 20px;
}
.title {
  width: 100%;
  height: 40px;
  display: inline-block;
  padding: 10px;
  margin: 0;
  color: var(--el-color-primary);
  border-radius: 2px;
  background-color: rgba(30, 98, 255, 0.1);
  box-sizing: border-box;
  box-shadow: 0px 6px 16px -8px rgba(0, 0, 0, 0.08);
}
.transfer-button {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;

  button {
    width: 32px;
    height: 32px;
  }
}
</style>
