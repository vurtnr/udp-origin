<template>
  <!-- 关联配置弹窗 - 用于数据传输的模态框 -->
  <!-- 对话框组件 -->
  <el-dialog title="分享给" v-model="relateConfig.visible" width="65%" top="5vh" :append-to-body="true">
    <div>
      <!-- 表格传输组件 -->
      <table-transfer ref="tableTransferRef" :noShowData="userListData"></table-transfer>
    </div>
    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogCloseRelaConfig">取 消</el-button>
          <el-button @click="dialogRelaConfigSubmit" type="primary">确 定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup name="TableTransfer">
// 导入必要的依赖
import { Search } from '@element-plus/icons-vue'; // 搜索图标
import { getBusRptRefDataByCdn, typeByCdn } from '@/api/system/defaultConfig'; // API调用函数
import { defineProps, defineExpose, ref } from 'vue';

// 定义组件属性
const props = defineProps({
  // 用户列表数据（已选数据）
  userListData: {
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

/**
 * 关闭对话框的方法
 */
const dialogCloseRelaConfig = () => {
  tableTransferRef.value?.resetTable(); // 重置表格数据

};

/**
 * 提交配置的方法
 */
const dialogRelaConfigSubmit = () => {
  console.log('点击关联配置提交', tableTransferRef.value); // 打印提交信息


};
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
