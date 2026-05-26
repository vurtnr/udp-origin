<template>
  <div class="condition-set" v-if="!!item">
    <span class="data-title">标题</span>
  <el-input placeholder="请输入标题"  v-model="item.title"></el-input>
  <div>
    <span class="data-title">选择数据集</span>
    <el-select v-model="item.info.dataSetId" placeholder="请选择" @change="changeDataSet">
      <el-option v-for="i in dataSetList" :label="i.datasetName" :value="i.id" :key="i.id"></el-option>
    </el-select>
  </div>
  <div class="dataSetDim dataSetCon">
    <span class="data-title">选择维度</span>
    <div class="choose-item">
      <el-select v-model="item.info.dimId" placeholder="请选择" clearable @change="(val)=>changeDim(val)">
        <el-option v-for="i in  dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
      </el-select>
    </div>
  </div>
  <div class="dataSetDim dataMeasureIndex">
    <div class="data-title">选择度量<Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="添加度量"><span class="icon iconfont icon-addPlus" @click="addDataSetMeasure" /></Tooltip></div>
    <div class="dataMeasureIndex-list"  v-if="item.info.kpi.length>0">
      <div v-for="(measureItem,measureIndex) in item.info.kpi" class="choose-item"  :key="measureItem.value">
        <el-select v-model="item.info.kpi[measureIndex].value" placeholder="请选择" @change="changeMeasure(measureItem.value,measureIndex,measureItem)" :key="measureItem.value">
          <el-option v-for="i in  dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode" :disabled="kpiIds().includes(i.fieldCode)"></el-option>
        </el-select>
        <el-select class="color-set" popper-class="color-select" v-model="measureItem.color" placeholder="请选择">
          <el-option v-for="i in  predefineColors" :label="i.label" :value="i.value" :key="i.value">
            <el-tag :color="i.value" style="width:160%" size="small"/>
          </el-option>
          <template #label="{ label, value }">
            <el-tag :color="value"/>
          </template>
        </el-select>
       <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="删除度量"> <span class="icon iconfont icon-del" @click="delMeasureItem(measureIndex)" /></Tooltip>
    </div>
    </div>
  </div>
    <div class="dataSetDim dataMeasureIndex">
      <div class="data-title">数据标签</div>
      <div class="dataMeasureIndex-list">
        <div class="hor-list">
          <div class="data-title">是否显示</div>
          <el-switch
            v-model="item.info.isTags"
            style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
          />
        </div>

      </div>
    </div>
    <div class="dataSetDim dataMeasureIndex">
      <div class="data-title">x坐标轴</div>
      <div class="dataMeasureIndex-list">
        <div class="hor-list">
          <div class="data-title">是否倾斜</div>
          <el-switch
            v-model="item.info.isRotate"
            style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
          />
        </div>
        <div class="hor-list">
          <div class="data-title">显示字符数</div>
          <el-input-number v-model="item.info.xAixsTextNum" :min="1" @change="handleChange" />
        </div>

      </div>
    </div>
    <div class="yAxisIndexList">
      <div class="data-title">
        y坐标轴
        <div class="axis-btn-group">
          <span class="num">数量<i>[{{item.info.yAxisIndexList.length}}]</i></span>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="添加坐标轴">
            <span  v-if="item.info.yAxisIndexList.length===2" class="icon iconfont icon-addPlusGray" />
            <span  v-else class="icon iconfont icon-addPlusBlue"  @click="addYAxisIndex" />
          </Tooltip>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="删除坐标轴"><span class="icon iconfont icon-delPlus"  @click="delYAxisIndex" /></Tooltip>
        </div>
      </div>
      <div class="dataMeasureIndex-list" v-if="item.info.kpi.length>0">
        <div v-for="(measureItem,measureIndex) in item.info.kpi" class="choose-item choose-item-yxis">

          <el-tooltip
            effect="dark"
            :content="measureItem.label"
            placement="top"
          >
            <span class="dataMeasure-name">{{measureItem.label}}：</span>
          </el-tooltip>
          <el-select v-model="measureItem.yAxisIndex" placeholder="请选择" @change="changeYAxisIndex">
            <el-option v-for="(i,k) in  item.info.yAxisIndexList" :label="i.label+(k+1)" :value="i.value" :key="i.value"></el-option>
          </el-select>
        </div>
      </div>
    </div>
    <div class="yAxisIndexList yAxisIndexList-unit">
      <div class="data-title">单位</div>
      <div class="dataMeasureIndex-list">
      <div v-for="(item,k) in item.info.yAxisIndexList" class="choose-item">
        <span>{{item.label+(k+1)}}</span>
        <el-input type="text" v-model="item.unit" style="width:90%"/>
      </div>
      </div>
    </div>
    <div class="condition-con">
      <div class="data-title">关联查询条件</div>
        <el-select
          v-model="item.info.condition"
          multiple
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="3"
          placeholder="请选择"
        >
          <el-option
            v-for="item in condition"
            :key="item.dim"
            :label="item.dimName"
            :value="item.dim"
          />
        </el-select>

    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * 脚本部分 - 导入依赖模块
 */
import indexCardSettingStore from "@/store/modules/indexCardSetting";  // 导入指标卡设置状态管理
import {getDataSetList,getDataDimList} from '@/api/dataIndex/index';  // 导入数据集和维度API
import {ComponentInternalInstance, ref, computed, watch, onMounted} from "vue";  // 导入Vue 3核心API
import { ElLoading } from 'element-plus';  // 导入Element Plus加载组件
import eventBus from "@/utils/eventBus";  // 导入事件总线
import colors from '@/views/indexCard/echartsSetting/Colors.js';  // 导入颜色配置

const { proxy } = getCurrentInstance() as ComponentInternalInstance;  // 获取当前组件实例
const route = useRoute();  // 获取当前路由信息

/**
 * 脚本部分 - 属性定义
 */
const props = defineProps({
  // 组件属性：配置项信息
  itemInfo: {
    type: Object,
    default: () => {
      return{
        title: "",  // 默认标题
        dataSet: "数据集1",  // 默认数据集名称
        dataSetId: "",  // 默认数据集ID
        dataSetDimList: [{label:"维度1",value:"0"}],  // 默认维度列表
        dataSetMeasureList: [{label:"度量1",value:"0",yAxisIndex:0,unit:""}]  // 默认度量列表
      }
    }
  },
  // 组件属性：查询条件列表
  condition:{
    type: Array,
    default: () => {
      return [];
    }
  }
})

/**
 * 脚本部分 - 状态管理
 */
const store = indexCardSettingStore();  // 获取指标卡设置store实例

// 计算属性：获取当前组件配置项
const item = computed(() => {
  return store.getCurrentComp;
})

// 预定义颜色配置
const predefineColors = ref(colors);

// 监听度量配置项变更，确保每个度量都有默认颜色
watch(() => item.value?.info?.kpi, (val) => {
  !!val && val.forEach((item: any) => {
    item.color ??= colors[0].value;
  });
},  {deep: true, immediate: true})

/**
 * 脚本部分 - 当前标签页管理
 */
const current = computed({
  get() {
    return store.getCurrentTab;  // 获取当前标签页
  },
  set(value) {
    store.setCurrentTab(value);  // 设置当前标签页
  }
});

/**
 * 脚本部分 - 响应式数据定义
 */
// 指标卡ID
const indexId=computed(()=>{return store.getIndexId||route.query.id})

// 数据集相关
const dataSetId=computed(()=>{return item.value?.info?.dataSetId})
const dataSetList=ref([])

// 维度相关
const dimId=computed(()=>{return item.value.info.dimId})
const dimListOptions=ref([])

// 选择下拉的维度数据
const dataSetDimList=ref(props.itemInfo.dataSetDimList)

// 选择度量相关
const dataSetMeasureList=ref(props.itemInfo.dataSetMeasureList)
const measureListOptions=ref([])

/**
 * 脚本部分 - 核心功能函数
 */

/**
 * 获取数据集列表信息
 * 功能：根据指标卡ID获取可用的数据集列表
 * 流程：显示加载状态 → 调用API获取数据集 → 获取维度列表 → 关闭加载状态
 */
const getDataSetListInfo=async()=>{
  const loadingInstance = ElLoading.service({ fullscreen: true })  // 创建全屏加载实例
  const params={
    "indexId":indexId.value,  // 设置指标卡ID参数
  }
  
  // 检查指标卡ID是否存在
  if(!!indexId.value){
    try {
      // 调用获取数据集列表API
      const res: any = await getDataSetList(params);
      if(res.code == 200) {
        console.log('获取数据集--res--',res);  // 调试日志
        dataSetList.value=res.data;  // 设置数据集列表数据
      }
    } catch (err) {
      loadingInstance.close();  // 发生错误时关闭加载状态
      console.log(err);  // 输出错误信息
    }
  }
  else{
    loadingInstance.close();  // 指标卡ID为空时关闭加载状态
    proxy?.$modal.msgError('指标卡id不能为空！');  // 显示错误提示
    return
  }

  // 获取维度列表
  await getDataDimListInfo(dataSetId.value)
  loadingInstance.close();  // 关闭加载状态
}

/**
 * 获取已选择的度量ID列表
 * 功能：提取当前配置中所有已选择的度量ID，用于禁用重复选择
 * @returns 已选择的度量ID数组
 */
const kpiIds=()=>{
  let kpiIdsArray=[];
  item.value.info.kpi.forEach((kpiItem:any)=>{
    kpiIdsArray.push(kpiItem.value)
  })
  return kpiIdsArray;
}

/**
 * 获取维度列表信息
 * 功能：根据数据集ID获取维度字段列表
 * @param dataSetId 数据集ID
 */
const getDataDimListInfo=async (dataSetId:string)=>{
  if(!!dataSetId){
    const params={
      "datasetId":dataSetId,  // 设置数据集ID参数
    }
    if(!!indexId.value){
      try {
        // 调用获取维度列表API
        const res: any = await getDataDimList(params);
        if(res.code == 200) {
          console.log('获取数据集--res--',res);  // 调试日志
          dimListOptions.value=res.data;  // 设置维度选项列表
          restKpiItem(dimListOptions.value);  // 重置无效的配置项
        }
      } catch (err) {
        console.log(err);  // 输出错误信息
      }
    }
    else{
      proxy?.$modal.msgError('指标卡id不能为空！');  // 显示错误提示
      return
    }
  }
}

/**
 * 重置字段配置
 * 功能：清空当前配置项中的所有字段选择
 */
const resetField = () => {
  // 清空各项字段配置
  (item.value).info.dataSetId='';
  (item.value).info.dimId='';
  // 重置度量列表为默认值
  (item.value).info.kpi=[{label:"",value:"",yAxisIndex:0,unit:"", color: colors[0].value}];
}

/**
 * 选择数据集处理
 * 功能：用户选择数据集时触发，重置字段并获取新的维度列表
 * @param val 选中的数据集ID
 */
const changeDataSet=(val:string)=>{
  resetField();  // 重置字段配置
  (item.value).info.dataSetId=val;  // 设置选中的数据集ID
  getDataDimListInfo(val)  // 获取新数据集的维度列表
}

/**
 * 选择度量处理
 * 功能：用户选择度量字段时触发，获取显示名称
 * @param val 选中的度量字段ID
 * @param index 度量项在数组中的索引
 * @param measureItem 度量项对象
 */
const changeMeasure=(val:string,index:number,measureItem:object)=>{
  // 根据选中的字段ID设置显示名称
  dimListOptions.value.forEach((data)=>{
    if(data.fieldCode===val){
      item.value.info.kpi[index].label=data.fieldName  // 设置度量显示名称
    }
  })
}

/**
 * 获取维度字段显示名称
 * 功能：根据字段ID获取对应的显示名称
 * @param id 字段ID
 */
const getDimName=(id:string)=>{
  if(!!dimListOptions.value){
    dimListOptions.value.forEach((data)=>{
      if(data.fieldCode===id){
        item.value.info.dimName=data.fieldName  // 设置维度显示名称
      }
    })
  }
}

/**
 * 选择维度字段处理
 * 功能：用户选择维度字段时触发，获取显示名称
 * @param val 选中的字段ID
 */
const changeDim=(val:string)=>{
  getDimName(val)  // 获取并设置字段显示名称
}

/**
 * 选择Y轴坐标处理
 * 功能：用户选择Y轴坐标时触发（用于多度量场景）
 * @param val 选中的Y轴坐标类型
 */
const changeYAxisIndex=(val:string)=>{
  console.log('val===选择的y轴坐标',val)  // 调试日志
}

/**
 * 获取度量列表
 * 功能：初始化度量选择列表
 */
const getDataMeasureList=()=>{
  measureListOptions.value=[
    {label:'度量1',yAxisIndex:0,value:'0',unit:""},
    {label:'度量2',yAxisIndex:0,value:'1',unit:""}
  ]
}

/**
 * 添加度量项
 * 功能：向配置中添加新的度量项
 */
const addDataSetMeasure=()=>{
  (item.value).info.kpi.push({label:"",value:"",yAxisIndex:0,unit:"", color: colors[0].value})
}

/**
 * 删除维度项
 * 功能：删除指定索引的维度项（当前未使用）
 * @param index 要删除的维度项索引
 */
const delDimItem=(index:number)=>{
  dataSetDimList.value.splice(index,1)
}

/**
 * 删除度量项
 * 功能：删除指定索引的度量项
 * @param index 要删除的度量项索引
 */
const delMeasureItem=(index:number)=>{
  item.value.info.kpi.splice(index,1)
}

/**
 * 脚本部分 - 事件监听器
 */
// 监听数据集变更事件
eventBus.on('changeDataSet',(id) => {
  // 如果当前配置的数据集ID与变更的ID相同，则清空相关配置
  if((item.value).info.dataSetId == id) {
    (item.value).info.dataSetId='';
    (item.value).info.dimId='';
    (item.value).info.kpi=[{label:"",value:"",yAxisIndex:0,unit:"", color: colors[0].value}];
  }
});

/**
 * 脚本部分 - 监听器定义
 */
// 监听当前标签页变更，重新加载数据
watch(current,(val)=>{
  getDataSetListInfo();  // 重新获取数据集列表
})

/**
 * 修改数据集后找不到对应select值重置为空
 * 功能：检查当前配置项中的字段选择是否在新的选项列表中存在，不存在的重置为空
 * @param options 新的维度选项列表
 */
const restKpiItem=(options:any)=>{
  if(options.length>0){
    (item.value.info.kpi).forEach((kpiIem:any)=>{
      if(!options.some(item => item.fieldCode === kpiIem.value)){
        kpiIem.value=''  // 重置无效的度量选择
      }
    })
  }
}

/**
 * 脚本部分 - 生命周期钩子
 */
// 组件挂载时初始化数据
onMounted(()=>{
  getDataSetListInfo();  // 获取数据集和维度列表
})

</script>

<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';

/**
 * 样式部分 - 配置容器样式
 */
:deep(.app-main){
  padding: 0!important;  // 移除默认内边距
}

.condition-set{
  padding:0 10px 20px;  // 内边距
  background: #fff;  // 背景色
}

/**
 * 样式部分 - 标题文字样式
 */
.data-title{
  display: inline-block;  // 行内块级显示
  margin:15px 0 10px 0;  // 上下边距
}

/**
 * 样式部分 - 选择项容器样式
 */
.choose-item{
  display: flex;  // 弹性布局
  justify-content: space-between;  // 两端对齐
  margin-bottom: 10px;  // 下边距
  align-items: center;  // 垂直居中
  
  // 选择器样式
  .el-select{
    width:90%  // 宽度90%
  }
}

/**
 * 样式部分 - 数据集配置样式
 */
.dataSetCon{
  :deep(.el-select){ 
    width: 100%;  // 宽度100%
  }
}

/**
 * 样式部分 - 度量列表样式
 */
.dataMeasureIndex-list{
  padding: 10px 10px 0 10px;  // 内边距
  border: 1px solid #ebeef3;  // 边框样式
  border-left:2px solid var(--el-color-primary);  // 左侧强调边框
  
  // 删除按钮样式
  .icon-del{ 
    color:var(--el-color-primary); 
    cursor: pointer;  // 鼠标指针
  }
}

/**
 * 样式部分 - 度量配置样式
 */
.dataMeasureIndex{
  // 标题样式
  .data-title{
    display: flex;  // 弹性布局
    justify-content: space-between;  // 两端对齐
    align-items: center;  // 垂直居中
  }
  
  // 添加按钮样式
  .icon-addPlus{
    cursor: pointer;  // 鼠标指针
    color: var(--el-color-primary);  // 主色调
  }
}

/**
 * 样式部分 - Y轴索引列表样式
 */
.yAxisIndexList{
  .axis-btn-group{
    display: flex;  // 弹性布局
    align-items: center;  // 垂直居中
    
    // 编号样式
    .num{
      color: rgba(23, 26, 29, 0.6);  // 文字颜色
    }
  }
  
  // 标题样式
  .data-title{
    display: flex;  // 弹性布局
    align-items: center;  // 垂直居中
    justify-content: space-between;  // 两端对齐
    
    // 图标样式
    .icon-addPlusGray{
      color:#dedede;  // 灰色
      margin-right: 10px;  // 右外边距
    }
    .icon-addPlusBlue,.icon-delPlus{
      color: var(--el-color-primary);  // 主色调
      cursor:pointer;  // 鼠标指针
    }
    .icon-addPlusBlue{
      margin-right: 10px;  // 右外边距
    }
    .icon-delPlus {
      font-size: 14px;  // 字体大小
    }
    
    // 第一个span样式
    span:nth-child(1){
      i{
        font-style:normal;  // 取消斜体
        font-weight: bold;  // 粗体
        color: var(--el-color-primary);  // 主色调
        margin:0 10px 0 2px;  // 外边距
      }
    }
  }
  
  // 度量名称样式
  .dataMeasure-name{
    min-width: 60px;  // 最小宽度
    text-align: right;  // 文字右对齐
    margin-right: 4px;  // 右外边距
  }
}

/**
 * 样式部分 - 水平列表样式
 */
.hor-list{
  display: flex;  // 弹性布局
  align-items: center;  // 垂直居中
  
  // 标题样式
  .data-title{
    display: inline-block;  // 行内块级显示
    width: 72px;  // 固定宽度
    text-align: right;  // 文字右对齐
    margin: 0 10px 0 0;  // 右外边距
  }
  margin-bottom: 10px;  // 下外边距
}

/**
 * 样式部分 - 颜色设置样式
 */
.color-set{
  width: 30%!important;  // 强制宽度30%
  margin:0 5px  // 左右外边距
}
</style>
