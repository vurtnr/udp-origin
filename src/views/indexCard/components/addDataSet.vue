<template>
  <!-- 添加数据集组件 -->
  <div class="add-data-set" v-loading="loadingDataSet">
    <!-- 数据源选择和数据集添加区域 -->
    <div class="choose-item">
      <!-- 数据源选择器 -->
      <div class="choose-top">
        <span>选择数据源：</span>
        <el-select v-model="dataSourceId" placeholder="请选择" @change="changeDataSource" :teleported="false">
          <el-option v-for="i in dataSourceList" :label="i.name" :value="i.id" :key="i.id"></el-option>
        </el-select>
      </div>
      <!-- 添加数据集按钮 -->
      <el-button type="primary" @click="addDataSetItem" class="addDataSetItem">+添加数据集</el-button>
    </div>
    
    <!-- 数据集列表容器 -->
    <div class="data-set-con" ref="scrollContainer">
      <!-- 数据集组列表 -->
      <div class="data-set-group" v-for="(item,key) in dataSetList">
        <!-- 数据集头部操作区 -->
        <div class="head-con">
          <!-- 数据集名称编辑区 -->
          <div class="edit-name">
            <!-- 显示数据集名称 -->
            <div v-if="item.isEditSql">{{item.datasetName}}</div>
            <!-- 编辑数据集名称输入框 -->
            <el-input v-if="!item.isEditSql" v-model="item.datasetName"
                       type="text"
                       ref="inputRef"
                       autofocus
            >
            </el-input>
          </div>
          <!-- 删除数据集按钮 -->
          <span class="icon iconfont icon-del" @click="delDataSetcon(item,key)" />
        </div>
        
        <!-- SQL编辑区域 -->
        <div class="edit-sql">
          <el-input type="textarea" :disabled="item.isEditSql" :autosize="{ minRows: 8 }" v-model="item.datasetSql" placeholder="请输入">{{item.sql}}</el-input>
        </div>
        
        <!-- 错误提示信息 -->
        <p class="error-tip" v-if="!!item.errorText">
          {{item.errorText}}
        </p>
        
        <!-- 操作按钮组 -->
        <div class="opt-btn">
          <el-button plain @click="cancleEditSql(item)" v-if="!item.isEditSql">取消</el-button>
          <el-button type="primary" @click="saveSql(item)" v-if="!item.isEditSql">提交</el-button>
          <el-button type="primary" @click="editSql(item)" v-if="item.isEditSql">编辑</el-button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * 添加数据集组件
 * 用于创建和管理数据集，包括数据源选择、SQL编辑、数据集增删改查等操作
 */

// import SqlEditor from "../../../components/SqlEditer/SQLEditor"

// 导入Vue和组件相关API
import {ComponentInternalInstance, ref,nextTick} from "vue";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 导入API接口
import {delDataSet, getDataSetList, getDataSourceList, saveIndexDataset,updateIndexDatasetList,checkIndexSql} from '@/api/dataIndex/index';

// 导入状态管理和路由
import indexCardSettingStore from "@/store/modules/indexCardSetting";
const route = useRoute();
const store = indexCardSettingStore();

// 导入事件总线
import bus from "@/utils/eventBus"

// 导入Element Plus组件类型
import { ElInput } from 'element-plus'; 

// ==================== 响应式数据定义 ====================

// 数据源ID
const dataSourceId = ref("")
// 数据源列表
const dataSourceList = ref([]);
// 加载状态
const loadingDataSet = ref(false)
// 滚动容器引用
const scrollContainer = ref(null);
// SQL查询内容
const sqlQuery = ref('');
// 数据集列表
const dataSetList = ref([])
// SQL编辑器内容
const sqlCon = ref("select * from")
// 禁用状态
const disabled = ref(false)
// 是否处于编辑状态
const isEditing = ref(false);
// 输入框引用
const inputRef = ref(null);

// 定义属性
const props = defineProps({
  // 布局基础信息
  layoutBaseInfo: {
    type: Object,
    default: () => {
    }
  }
});

// ==================== 计算属性 ====================

// 指标卡ID计算属性
const indexId = computed(() => {return store.getIndexId || route.query.id})

// ==================== 事件处理函数 ====================

/**
 * 选择数据源事件处理
 * @param {string} val - 选中的数据源ID
 */
const changeDataSource = (val: string) => {
  dataSourceId.value = val;
}

/**
 * 添加数据集项
 */
const addDataSetItem = () => {
  dataSetList.value.push({'datasetName':`数据集名称`,'datasetSql':'',isEditName:false,isEditSql:false,errorText:null})
  nextTick(() => {
    if (scrollContainer.value) {
      scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight + 40;
    }
  });
}

/**
 * 确认删除数据集对话框
 * @param {Object} item - 数据集项
 * @param {number} key - 数据集索引
 */
const delDataSetcon = (item: any, key: any) => {
  proxy?.$modal.confirm(`您确定要删除【${item.datasetName}】吗?`).then(() => {
    delDataSetItem(item, key)
  });
}

/**
 * 删除数据集项
 * @param {Object} item - 数据集项
 * @param {number} key - 数据集索引
 */
const delDataSetItem = async (item: any, key: any) => {
  loadingDataSet.value = true;
  if (!!indexId.value) {
    if (!!item.id) {
      await delDataSet({datasetId: item.id}).then((res: any) => {
        if (res.code == 200) {
          getDataSetListInfo()
          proxy?.$modal.msgSuccess('删除成功！');
          loadingDataSet.value = false;
          bus.emit('delDataSet', item.id);
          bus.emit('changeDataSet', item.id);
        }
      }).catch((err) => {
        loadingDataSet.value = false;
        console.log(err)
      })
    } else {
      dataSetList.value.splice(key, 1)
      loadingDataSet.value = false;
    }
  } else {
    dataSetList.value.splice(key, 1)
    loadingDataSet.value = false;
  }
}

/**
 * 开始编辑数据集名称
 * @param {Object} data - 数据集项
 */
const startEditing = (data: any) => {
  data.isEditName = true; // 切换回显示状态
  handleFocus()
}

/**
 * 获取输入框焦点
 */
const handleFocus = () => {
  nextTick(() => {
    nextTick(() => { // 使用 nextTick 确保组件已渲染完成
      setTimeout(() => {
        if (inputRef.value) {
          inputRef.value[0].focus()
        }
      }, 100)
    });
  })
};

/**
 * 完成数据集名称编辑
 * @param {Object} data - 数据集项
 */
const finishEditing = (data: any) => {
  data.isEditName = false; // 切换回显示状态
  if (data.datasetSql !== '') {
    const params = {
      "indexId": indexId.value,
      'dataSourceId': dataSourceId.value,
      'datasetSql': data.datasetSql,
      'datasetName': data.datasetName,
      "datasetId": !!data.id ? data.id : ""
    }
    comfirmSaveSql(data, params)
  }
}

/**
 * 取消编辑SQL
 * @param {Object} item - 数据集项
 */
const cancleEditSql = (item: any) => {
  item.isEditSql = true;
}

/**
 * 编辑SQL
 * @param {Object} item - 数据集项
 */
const editSql = (item: any) => {
  item.isEditSql = false;
}

// ==================== 数据获取函数 ====================

/**
 * 获取数据源列表
 */
const getDataSourceListInfo = async () => {
  let res = await getDataSourceList();
  if (res && res.code === 200 && res.data) {
    dataSourceList.value = res.data
  }
}

/**
 * 确认保存SQL
 * @param {Object} data - 数据集项
 * @param {Object} params - 保存参数
 */
const comfirmSaveSql = async (data: any, params: any) => {
  loadingDataSet.value = true;
  if (!!data.id) {
    await updateIndexDatasetList(params).then((res: any) => {
      if (res.code == 200) {
        getDataSetListInfo()
        proxy?.$modal.msgSuccess('保存成功！');
        if (res.data === '1') {
          bus.emit('changeDataSet', data.id);
        }
      } else {
        data.errorText = res.msg;
        loadingDataSet.value = false;
        console.log('err--', res)
      }
    }).catch((err) => {
      loadingDataSet.value = false;
      console.log(err)
    })
  } else {
    await saveIndexDataset(params).then((res: any) => {
      if (res.code == 200) {
        getDataSetListInfo()
        proxy?.$modal.msgSuccess('提交成功！');
        bus.emit('changeDataSet2Condition'); // 查询条件专用
      } else {
        data.errorText = res.msg;
        loadingDataSet.value = false;
        console.log('错误res--', res)
      }
    }).catch((err) => {
      loadingDataSet.value = false;
      console.log('err---', err)
    })
  }
}

/**
 * 保存数据集的SQL
 * @param {Object} data - 数据集项
 */
const saveSql = (data: any) => {
  loadingDataSet.value = true;
  data.isEditSql = false;

  const params = {
    "indexId": indexId.value,
    'dataSourceId': dataSourceId.value,
    'datasetSql': data.datasetSql,
    'datasetName': data.datasetName,
    "datasetId": !!data.id ? data.id : ""
  }

  if (!!data.datasetSql) {
    const param = {
      "dataSourceId": dataSourceId.value,
      "sql": data.datasetSql,
    };
    checkIndexSql(param).then((res: any) => {
      if (res.code === 200) {
        comfirmSaveSql(data, params);
        props.layoutBaseInfo.dataSourceId = dataSourceId.value;
      } else {
        loadingDataSet.value = false;
        console.log('sql格式不正确')
      }
    }).catch((err) => {
      loadingDataSet.value = false;
      console.log('错误信息呀---', err)
    })
  } else {
    loadingDataSet.value = false;
    proxy?.$modal.msgError('数据源或数据集不能为空！');
    return
  }
}

/**
 * 获取数据集列表信息
 */
const getDataSetListInfo = async () => {
  loadingDataSet.value = true;
  const params = {
    "indexId": indexId.value,
  }
  if (!!indexId.value) {
    await getDataSetList(params).then((res: any) => {
      if (res.code == 200) {
        dataSourceId.value = res.data[0]?.dataSourceId || '';
        dataSetList.value = res.data || [];
        if (dataSetList.value.length === 0) {
          addDataSetItem();
        } else {
          dataSetList.value.forEach((item: any, index: any) => {
            item.isEditSql = true;
          })
        }
        loadingDataSet.value = false;
      } else {
        loadingDataSet.value = false;
      }
    }).catch((err) => {
      loadingDataSet.value = false;
      console.log(err)
    })
  } else {
    proxy?.$modal.msgError('指标卡id不能为空！');
    return
  }
}

// ==================== 监听器 ====================

/**
 * 监听数据集列表变化
 */
watch(() => dataSetList, (newVal) => {
  if (dataSetList.value) {
    dataSetList.value = newVal
  }
})

/**
 * 监听数据集列表变化（调试用）
 */
watch(() => dataSetList, (newVal) => {
  console.log('dataSetList---', newVal)
})

// ==================== 生命周期钩子 ====================

/**
 * 组件挂载时执行
 */
onMounted(() => {
  if (props.layoutBaseInfo.dataSourceId) {
    dataSourceId.value = props.layoutBaseInfo.dataSourceId;
  }
  getDataSourceListInfo()
  if (!!indexId.value) {
    getDataSetListInfo()
  }
})

</script>

<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';
.add-data-set{
  margin-top: -6px;
  .data-set-con{
    max-height: 410px;
    width: 936px;
    padding-right: 3px;
    overflow-y: scroll;
    &::-webkit-scrollbar {
      width: 8px; // 滚动条宽度（垂直滚动条）
    }
  }

  .choose-item{
    margin-bottom: 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .choose-top{
      display: flex;
      align-items: center;
      width: 40%;
      .el-select{
        width: 60%;
        margin-left: 10px;
      }
    }
  }
  .data-set-group{
    position: relative;
    &:not(:last-child){
      margin-bottom: 20px;
    }

    .head-con{
      background-color: var(--el-color-bg-light);
      border:1px solid #d9d9d9;
      border-bottom:0;
      .icon-del {
        font-size: 18px;
        color: var(--el-color-primary);
        cursor: pointer;
      }
    }
    .edit-sql{
      border: 1px solid #ddd;
      :deep(.el-textarea){box-shadow:none}
      :deep(.el-textarea__inner){ border-radius: 0; border:0!important; box-shadow:none;resize: none;height: 320px !important; }
      :deep(.el-textarea__inner:focus){box-shadow:none}
    }
    .error-tip{
      position: absolute;
      bottom: 40px;
      left: 0;
      padding: 10px 10px;
      width: 100%;
      margin-bottom: 0;
      background-color: #fff0e8;
      color: #F46564;
    }

  }
  .opt-btn{
    display: flex;
    justify-content: end;
    margin-top:10px;
  }
}
.head-con{
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
}
.edit-name{
  display: flex;
  align-items: center;
}
.eidt-report-name{
  display: inline-block;
  width: 40px;
  height: 20px;
  background: url('@/assets/report/eidtTitle.svg') left top no-repeat;
  background-size: 100% 100%;
  cursor: pointer;
}
</style>
