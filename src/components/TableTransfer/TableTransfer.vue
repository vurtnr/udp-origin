<template>
  <!-- 表格数据传输组件的主容器 -->
  <div class="table-transfer-container">
    <!-- 左侧表格容器 - 显示待选内容 -->
    <div class="left-container cont-container">
      <p class="title">待选内容</p>
      <div class="transfer-body">
        <!-- 搜索表单 - 包含分类筛选和关键词搜索 -->
        <el-form :inline="true" style="margin-top:18px">
          <el-form-item prop="actType" label="分类：">
            <el-select v-model="queryParams.actType" filterable placeholder="请选择" style="width: 160px" @change="searchTableList">
              <el-option v-for="item in activitySelect" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item prop="searchContent">
            <el-input
              v-model="queryParams.searchContent"
              placeholder="请输入"
              class="input-with-select"
              @keyup.enter="searchTableList"
              style="width: 160px"
            >
              <template #append>
                <el-button :icon="Search" @click="searchTableList" />
              </template>
            </el-input>
          </el-form-item>
        </el-form>

        <!-- 左侧表格 - 显示待选数据列表 -->
        <el-table
          :data="tableData"
          style="width: 100%; height: 420px;overflow-y: auto;"
          @selection-change="handleSelectionChange"
          ref="leftTableRef"
          v-loading="loading"
        >
          <el-table-column type="selection" width="60" /> <!-- 选择列 -->
          <el-table-column property="busActiveName" label="工号" show-overflow-tooltip>
            <template #default="scope">{{ scope.row.busActiveName }}</template>
          </el-table-column>
          <el-table-column property="dataRptName" label="姓名" show-overflow-tooltip />
          <el-table-column property="dataRptName" label="组织机构" show-overflow-tooltip />
        </el-table>
      </div>
    </div>
    <!-- 中间操作按钮 - 用于数据转移 -->
    <div class="transfer-button">
      <el-button plain :disabled="tableData && tableData.length ==0" @click="toRightTable" type="primary">&gt;</el-button> <!-- 向右转移按钮 -->
      <el-button plain :disabled="rightTableData && rightTableData.length ==0" @click="toLeftTable" style="margin-left:0;margin-top:10px"
        >&lt;</el-button
      > <!-- 向左转移按钮 -->
    </div>
    <!-- 右侧表格容器 - 显示已选内容 -->
    <div class="right-container cont-container">
      <p class="title">已选内容</p>
      <div class="transfer-body">
        <!--        <p class="tip-select">-->
        <!--          已选文章-->
        <!--          <span>{{rightTableData?.length}}</span>-->
        <!--          篇-->
        <!--        </p>-->
        <!-- 右侧表格 - 显示已选数据列表 -->
        <el-table :data="rightTableData" style="width: 100%;height: 420px;overflow-y: auto;" @selection-change="handleSelection">
          <el-table-column type="selection" width="60" /> <!-- 选择列 -->
          <el-table-column property="busActiveName" label="工号" show-overflow-tooltip>
            <template #default="scope">{{ scope.row.busActiveName }}</template>
          </el-table-column>
          <el-table-column property="dataRptName" label="姓名" show-overflow-tooltip />
          <el-table-column property="dataRptName" label="组织机构" show-overflow-tooltip />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup name="TableTransfer">
// 导入必要的依赖
import { Search } from '@element-plus/icons-vue'; // 搜索图标
import { getBusRptRefDataByCdn, typeByCdn } from '@/api/system/defaultConfig'; // API调用函数
import { defineProps, defineExpose, ref, onMounted } from 'vue';

// 定义组件属性
const props = defineProps({
  // 不显示在待选列表中的数据（已选数据）
  noShowData: {
    type: Array,
    default: () => { return [] }
  }
});

// 响应式数据定义
const loading = ref(false); // 加载状态
const activitySelect = ref<any>([]); // 活动类型选择列表
const queryParams = ref({
  actType: '1', // 默认分类
  searchContent: '' // 搜索内容
});

const leftTableRef = ref(); // 左侧表格引用
const leftCurentSlection = ref<any>([]); // 左侧当前选中的数据
const rightCurentSlection = ref<any>([]); // 右侧当前选中的数据
const tableData = ref<any>([]); // 左侧表格数据

const rightTableData = ref<any>([]); // 右侧表格数据
// const emit = defineEmits(['updateResult']) // 注释掉的事件定义

/**
 * 向右转移数据 - 将左侧选中的数据移动到右侧
 */
const toRightTable = () => {
  // 获取选中项的ID列表
  let selectIds = leftCurentSlection.value.map((item: any) => {
    return item.busActiveId;
  });
  // 从左侧表格中移除选中的数据
  tableData.value = tableData.value.filter((item: any) => {
    return !selectIds.includes(item.busActiveId);
  });
  // 将选中的数据添加到右侧表格
  rightTableData.value = [...rightTableData.value,...leftCurentSlection.value];
  console.log(rightTableData.value,'rightTableData.value========111')
  //rightCurentSlection.value = [...rightTableData.value];
};

/**
 * 向左转移数据 - 将右侧选中的数据移动回左侧
 */
const toLeftTable = () => {
  // 获取选中项的ID列表
 let selectIds = rightCurentSlection.value.map((item: any) => {
    return item.busActiveId;
  });
  // 将选中的数据添加回左侧表格
  tableData.value =  [...tableData.value, ...rightCurentSlection.value]
  // 从右侧表格中移除选中的数据
  rightTableData.value = rightTableData.value.filter((item: any) => {
    return !selectIds.includes(item.busActiveId);
  });
};

/**
 * 处理左侧表格的选择变化
 * @param val 选中的数据数组
 */
const handleSelectionChange = (val: any[]) => {
  leftCurentSlection.value = [...val];
};

/**
 * 处理右侧表格的选择变化
 * @param val 选中的数据数组
 */
const handleSelection= (val: any[]) => {
  rightCurentSlection.value = [...val];
};

/**
 * 搜索表格数据
 * 根据查询参数获取数据并过滤掉已选数据
 */
const searchTableList = async () => {
  loading.value = true;
  // 调用API获取数据
  const res = await getBusRptRefDataByCdn({ ...queryParams.value });
  if (res.code == 200) {
    let result = [];
    // 如果有不显示的数据，则过滤掉这些数据
    if(props.noShowData) {
      for (let i = 0; i < res.data.length; i++) {
        if (props.noShowData.findIndex((item:any) => item.busActiveName == res.data[i].busActiveName) === -1) {
          result.push(res.data[i]);
        }
      }
    }
    // 设置表格数据
    tableData.value = !result ? res.data : result;
    loading.value = false;
  }
};

//获取分类
/**
 * 获取分类数据
 * 从CDN获取活动类型数据
 */
const getTypeByCdnApi = async () => {
  const { data } = await typeByCdn('activity_type');
  activitySelect.value.push(data[0]);
};

//删除指定行
/**
 * 重置右侧表格数据
 * @param rows 要设置到右侧表格的数据
 */
const resetRightTable = async (rows: any) => {
  leftCurentSlection.value = [...rows];
  rightTableData.value = leftCurentSlection.value;
  //rightCurentSlection.value = [...rightTableData.value];
  leftTableRef.value?.clearSelection(); // 清除左侧表格的选中状态
};

/**
 * 重置所有表格数据
 * 清空右侧数据和左侧选中状态
 */
const resetTable = () => {
  // 清空右侧所选，清空左侧选中状态
  rightTableData.value = [];
  leftTableRef.value?.clearSelection();
}

/**
 * 初始化组件
 * 加载分类数据和表格数据，并设置初始已选数据
 */
const init = () => {
  getTypeByCdnApi(); // 获取分类数据
  searchTableList(); // 搜索表格数据
  console.log(props.noShowData,'props.noShowData-==========')
  // 如果有不显示数据，则设置为右侧表格数据
  if(props.noShowData) {
    rightTableData.value = props.noShowData;
  }
}

/**
 * 组件挂载后执行
 */
onMounted(() => {});

/**
 * 向父组件暴露方法和数据
 */
defineExpose({
  leftCurentSlection, // 左侧当前选中数据
  rightCurentSlection, // 右侧当前选中数据
  rightTableData, // 右侧表格数据
  init, // 初始化方法
  resetRightTable, // 重置右侧表格方法
  resetTable // 重置表格方法
});
</script>
<style lang="scss" scoped>
/* 导入样式变量 */
@import '@/assets/styles/variables.module.scss';

/* 提示选择数量样式 */
.tip-select {
  margin-top: 18px;
  font-size: 12px;
  padding-left: 5px;
}

/* 表格传输容器样式 */
.table-transfer-container {
  width: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
}

/* 内容容器样式 */
.cont-container {
  width: 540px;
  min-height: 524px;
  border-radius: 6px;
  border: 1px solid #d9d9d9;
  border-top: none;
  background-color: #ffffff;
  box-sizing: border-box;
}

/* 传输主体样式 */
.transfer-body {
  padding: 0 10px;
}

/* 传输按钮容器样式 */
.transfer-button {
  width: 53px;
  margin-top: 80px;
  margin: 80px 20px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;

  button {
    width: 32px;
    height: 32px;
  }
}

/* 标题样式 */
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
</style>
