<template>
  <!-- 数据源管理组件 -->
  <div class="config-base">
    <!-- 指标卡最小尺寸配置 -->
    <div class="layout-con">
      <span class="title">指标卡最小尺寸</span>
      <div class="layout-size">
        <el-input placeholder="宽" readonly :value="state?.layout[0]?.w"></el-input><span class="symbol">*</span><el-input readonly placeholder="高" :value="state?.layout[0]?.h"></el-input></div>
       <p class="layout-min-size"><span class="icon iconfont icon-info-tip"/>工作台中指标卡最小可拖拽尺寸</p>
    </div>
    <!-- 数据集管理 -->
    <div class="layout-con">
      <span class="title">数据集管理</span>
      <el-button type="primary" class="data-set-manage" @click="addDataSetList">数据集管理</el-button>
    </div>
    <!-- 组件选择 -->
    <div class="layout-con">
      <span class="title">组件选择</span>
      <charts-select @addCompToCanvas = "addCompToCanvas"></charts-select>
    </div>
  </div>
  <!-- 数据集管理弹窗 -->
  <Modal v-model:visible="addDataSetVisible" title="数据集管理" :footer="null" centered :width="980" destroyOnClose :maskClosable="false">
    <add-data-set :layoutBaseInfo="layoutBaseInfo" />
  </Modal>
</template>
<script setup>
/**
 * 数据源管理组件
 * 用于管理指标卡的基础配置、数据集和组件选择
 */

// 导入相关组件
import chartsSelect from '../echartsSetting/chartsSelect';  // 图表选择组件
import addDataSet from './addDataSet';  // 添加数据集组件
import {ref} from "vue";  // Vue 响应式 API
import indexCardSettingStore from "../../../store/modules/indexCardSetting";  // 指标卡设置状态管理

// 使用指标卡设置状态管理
const store = indexCardSettingStore();

// 定义事件
const emits = defineEmits(['addCompToCanvas']);

// 定义属性
const props = defineProps({
  // 布局状态信息
  state: {
    type: Object,
    default: () => {
    },
  },
  // 布局基础信息
  layoutBaseInfo: {
    type: Object,
    default: () => {
    }
  }
});

// 计算属性：布局基础信息
const layoutBaseInfoCpu = computed(() => {
  return props.state.layoutBaseInfo;
})

// 变更基本信息
const changeLayoutBaseInfo = (data) => {
  emits('changeLayoutBaseInfo',data)
}

// 动态标签数组
const dynamicTags = ref([])

// 数据集管理弹窗可见性控制
const addDataSetVisible = ref(false)

/**
 * 打开数据集管理弹窗
 */
const addDataSetList = () => {
  addDataSetVisible.value = true
}

/**
 * 关闭数据集管理弹窗
 */
const closeDataSet = () => {
  addDataSetVisible.value = false
}

/**
 * 添加组件到画布
 * @param {Object} comp - 组件对象
 */
const addCompToCanvas = (comp) => {
  emits('addCompToCanvas',comp)
}
</script>
<style lang="scss">
.ant-modal-wrap.right-modal {
  height: 100%;
  .ant-modal{
    position: absolute;
    right: 0;
    .ant-modal-body{
      padding: 10px 24px;
    }
  }
  .ant-modal-body {
    height: calc(100% - 65px);
  }
  .ant-modal,.ant-modal-content {
    height: 100%;
  }
}
</style>
<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';
.config-base{
  padding: 0 12px;
  background: #fff;
}
.layout-con{
  margin-bottom: 20px;
  .title{
    font-weight: bold;
    margin-bottom: 10px;
    display: inline-block;
    font-size: 14px;
    color: #171A1D;
  }
  .layout-size{
    display: flex;
    align-items: center;
    :deep(.el-input__wrapper){
      border-color: rgba(217, 217, 217, 1);
      background-color: rgba(248, 248, 248, 1);
    }
    .symbol{
     margin:0 10px
    }
    .el-input{ width: 100px; }
  }
  .layout-min-size{
    margin-top: 6px;
    font-size: 12px;
    color: #869399;
    .iconfont{
      color: var(--el-color-primary);
      font-size: 14px;
      margin-right: 5px;
    }
  }
  .data-set-manage{
    display: block;
    background: var(--el-color-primary);
    border-color: var(--el-color-primary);
  }
  .add-relatedReports{
    margin-bottom: 10px;
    background-color: var(--el-color-primary);
    border: 1px solid var(--el-color-primary);
  }
}
</style>