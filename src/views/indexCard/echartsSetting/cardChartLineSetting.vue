<template>
  <div class="config-con" v-if="!!currentItem">
    <span class="data-title">标题</span>
    <el-input placeholder="请输入标题" v-model="currentItem.title"></el-input>
    <el-collapse v-model="activeNames">
      <el-collapse-item title="数值卡" name="1">
        <div class="dataSetDim">
          <span class="data-title">选择数据集</span>
          <el-select v-model="currentItem.info.dataSetId" placeholder="请选择" @change="(val)=>changeDataSet(val,'num')">
            <el-option v-for="i in dataSetList" :label="i.datasetName" :value="i.id" :key="i.id"></el-option>
          </el-select>
        </div>
        <div class="dataSetDim">
          <span class="data-title">选择主指标</span>
          <el-select v-model="currentItem.info.mainFiled" placeholder="请选择" @change="(val)=>changeFiled(val,'mainFiledName')">
            <el-option v-for="i in mainFiledOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode">
              <el-tooltip placement="top" :content="i.fieldName" v-if="i.fieldName.length>10">
                <span>{{ i.fieldName.substring(0,10) }}...</span>
              </el-tooltip>
              <span v-else>{{ i.fieldName }}</span>
            </el-option>
          </el-select>
        </div>
        <div class="dataSetDim">
          <span class="data-title">选择参考指标</span>
          <div>
            <el-radio-group v-model="currentItem.info.isReference">
              <el-radio-button label="1" value="1">基于指定字段</el-radio-button>
              <el-radio-button label="2" value="2">不显示</el-radio-button>
            </el-radio-group>
            <template v-if="currentItem.info.isReference==='1'">
              <el-select v-model="currentItem.info.referenceFiled" placeholder="请选择" @change="(val)=>changeFiled(val,'referenceFiledName')" style="margin: 10px 0;">
                <el-option v-for="i in mainFiledOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode">
                  <el-tooltip placement="top" :content="i.fieldName" v-if="i.fieldName.length>10">
                    <span>{{ i.fieldName.substring(0,10) }}...</span>
                  </el-tooltip>
                  <span v-else>{{ i.fieldName }}</span>
                </el-option>
              </el-select>
              <el-input v-model="currentItem.info.referenceTitle" placeholder="请输入参考指标标题"></el-input>
            </template>
          </div>
        </div>
      </el-collapse-item>
      <el-collapse-item title="折线图" name="2">
        <div class="dataSetDim">
          <span class="data-title">选择数据集</span>
          <el-select v-model="currentItem.info.dataSetChartId" placeholder="请选择" @change="(val)=>changeDataSet(val,'chart')">
            <el-option v-for="i in dataSetList" :label="i.datasetName" :value="i.id" :key="i.id"></el-option>
          </el-select>
        </div>
        <div class="dataSetDim dataSetCon">
          <span class="data-title">选择维度</span>
          <div class="choose-item">
            <el-select v-model="currentItem.info.chartDimId" placeholder="请选择" clearable @change="changeDim">
              <el-option v-for="i in  chartFiledOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
            </el-select>
          </div>
        </div>
        <div class="dataSetDim dataMeasureIndex">
          <div class="data-title">选择度量</div>
          <div class="dataMeasureIndex-list">
            <div class="choose-item">
              <el-select v-model="currentItem.info.kpi.value" placeholder="请选择" @change="changeMeasure">
                <el-option v-for="i in  chartFiledOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
              </el-select>
            </div>
          </div>
        </div>

      </el-collapse-item>
      <div class="condition-con">
        <div class="data-title">关联查询条件</div>
        <el-select
          v-model="currentItem.info.condition"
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
    </el-collapse>
  </div>
</template>
<script setup lang="ts">
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {ComponentInternalInstance, ref} from "vue";
import {getDataSetList,getDataDimList} from '@/api/dataIndex/index';
import eventBus from "@/utils/eventBus";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const store = indexCardSettingStore();
const route = useRoute();
import { ElLoading } from 'element-plus'

const activeNames = ref<string[]>(['1','2']);

const props = defineProps({
  itemInfo: {
    type: Object,
    default: () => {
      return{
        title:"",
        dataSet:"数据集1",
        dataSetId:"",
        dataSetDimList:[{label:"字段1",value:"0"}]
      }
    }
  },
  condition:{
    type: Array,
    default: () => {
      return [];
    }
  }
})

const currentItem = computed<any>(() => {
  return store.getCurrentComp;
}) // any - 组件配置对象

//指标卡id
const indexId=computed(()=>{return store.getIndexId||route.query.id})

//数据集
const dataSetId=computed(()=>{return currentItem.value?.info?.dataSetId})
const dataSetChartId=computed(()=>{return currentItem.value?.info?.dataSetChartId})
const dataSetList=ref([])

const dimField=ref(props.itemInfo.dataSetDimList[0].value)
const benchmark=ref<any>({
  title:'',
  field:'',
  search:'',
  type:'1'
}); // any - 基准比较对象
//选择下拉的主指标数据
const mainFiledOptions=ref<any>([]) // any - 主指标选项数组
const chartFiledOptions=ref<any>([]) // any - 图表字段选项数组

//获取数据集接口信息
const  getDataSetListInfo=async()=>{
  const loadingInstance = ElLoading.service({fullscreen: true});
  const params={
    "indexId":indexId.value,
  }
  if(!!indexId.value){
    await getDataSetList(params).then((res: any) => { // any - API响应结果
      if(res.code == 200) {
        dataSetList.value=res.data;
      }
    }).catch((err) => {
      loadingInstance.close();
      console.log(err)
    })
  }
  else{
    loadingInstance.close();
    proxy?.$modal.msgError('指标卡id不能为空！');
    return
  }

  //获取维度
  await getDataDimListInfo(dataSetId.value,'num')
  await getDataDimListInfo(dataSetChartId.value,'chart')
  loadingInstance.close();
}

//获取维度列表
const getDataDimListInfo=async (dataSetId:string,type:string)=>{

  if(!!dataSetId){
    const params={
      "datasetId":dataSetId,
    }
    if(!!indexId.value){
      await getDataDimList(params).then((res: any) => { // any - API响应结果
        if(res.code == 200) {

          if(type==='num'){
            mainFiledOptions.value=res.data;
            restKpiItem(mainFiledOptions.value,'num')
          }
          if(type==='chart'){
            chartFiledOptions.value=res.data;
            restKpiItem(chartFiledOptions.value,'chart')
          }

        }

      }).catch((err) => {
        console.log('1111safsdfawsdf',dataSetId)
        resetDada()
        console.log(err)
      })

    }
    else{
      proxy?.$modal.msgError('指标卡id不能为空！');
      return
    }
  }
  else{
    return
  }
}

const resetField = (type:any) => { // any - 字段类型参数
  if(type==='num'){
    (currentItem.value).info.mainFiled='';
    (currentItem.value).info.referenceFiled='';
  }
 else{
    (currentItem.value).info.kpi= {value: null, label: null};
    (currentItem.value).info.chartDimId='';
  }
}

//选择数据集获取维度列表
const changeDataSet=(val:string,type:string)=>{
  resetField(type);
  getDataDimListInfo(val,type)
}

//选择的主指标的名称
const getMainDimName=(id:string,type:string)=>{
  if(!!mainFiledOptions.value){
    mainFiledOptions.value.forEach((data:any)=>{ // any - 字段选项对象
      if(data.fieldCode===id){
        currentItem.value.info[type]=data.fieldName
      }
    })
  }
  if(!!chartFiledOptions.value){
    chartFiledOptions.value.forEach((data:any)=>{ // any - 字段选项对象
      if(data.fieldCode===id){
        currentItem.value.info[type]=data.fieldName
      }
    })
  }

}


//选择度量
const changeMeasure=(val:string)=>{

  chartFiledOptions.value.forEach((data:any)=>{
    if(data.fieldCode===val){
      currentItem.value.info.kpi.label=data.fieldName
    }
  })
}

//选择数据集获取维度列表
const changeFiled=(val:string,type:string)=>{
  getMainDimName(val,type)
}


//选择的维度值
const getDimName=(id:string)=>{
  if(!!chartFiledOptions.value){
    chartFiledOptions.value.forEach((data)=>{
      if(data.fieldCode===id){
        currentItem.value.info.chartDimName=data.fieldName
      }
    })
  }
}

//修改数据集后找不到对应select值重置为空
const restKpiItem=(options:any,type:any)=>{ // any - options:字段选项数组, type:类型参数
  if(options.length>0){
    if(type==='num'){
      if(!options.some(sitem => sitem.fieldCode === (currentItem.value).info.mainFiled)){
        (currentItem.value).info.mainFiled=''
      }
      if(!options.some(sitem => sitem.fieldCode === (currentItem.value).info.referenceFiled)){
        (currentItem.value).info.referenceFiled=''
      }
    }
    else{
      if(!options.some(sitem => sitem.fieldCode === (currentItem.value).info.chartDimId)){
        (currentItem.value).info.chartDimId=''
      }

      // if(!options.some(sitem => sitem.fieldName === (currentItem.value).info.kpi.label)){
      //   (currentItem.value).info.kpi={value: null, label: null};
      // }
    }


  }
}

watch(currentItem,(val)=>{
  getDataSetListInfo();
  getDataDimListInfo(dataSetId.value,'num')
  getDataDimListInfo(dataSetChartId.value,'chart')
})

//当前右侧属性配置模块
const currentTab=computed(()=>{return store.getCurrentTab})

//修改和增加数据集切换到图表配置更新数据集
watch(currentTab,(newVal)=>{
  if(newVal){
    getDataSetListInfo();
  }
})

const resetDada=()=>{
  (currentItem.value).info.dataSetId='';
  (currentItem.value).info.mainFiled='';
  (currentItem.value).info.referenceFiled='';
  (currentItem.value).info.dataSetChartId='';
  (currentItem.value).info.kpi= {value: null, label: null};
  (currentItem.value).info.chartDimId='';
}

eventBus.on('changeDataSet',(id) => {
  if((currentItem.value).info.dataSetId == id) {
    (currentItem.value).info.dataSetId='';
    (currentItem.value).info.mainFiled='';
    (currentItem.value).info.referenceFiled='';
  }
  if((currentItem.value).info.dataSetChartId == id) {
    (currentItem.value).info.dataSetChartId='';
    (currentItem.value).info.kpi= {value: null, label: null};
    (currentItem.value).info.chartDimId='';
  }

});

//选择数据集获取维度列表
const changeDim=(val:string)=>{
  getDimName(val)
}

onMounted(()=>{
  getDataSetListInfo();
})


</script>

<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';
.config-con {
  padding: 0 10px 20px;
  background: #fff;
}
.data-title {
  display: inline-block;
  margin: 0 0 10px 0;
  font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
  font-size: 14px;
  font-weight: 500;
  color: #171A1D;
}
.dataSetDim {
  margin-bottom: 20px;
  &.top-20 {
    margin-top: 20px;
  }
}
:deep(.el-radio-group) {
  width: 100%;
  .el-radio-button {
    width: 50%;
    .el-radio-button__inner {
      width: 100%;
    }
  }
}
.el-collapse {
  :deep(.el-collapse-item) {
    margin-top: 20px;
  }
  :deep(.el-collapse-item__header) {
    position: relative;
    height: 32px;
    padding-left: 24px;
    background-color: rgba(46, 124, 232, 0.098);
    box-sizing: border-box;
    border: 1px solid #d9d9d9;
    border-radius: 0px;
    font-size: 14px;
  }
  :deep(.el-collapse-item__arrow) {
    position: absolute;
    left: 5px;
    font-size: 14px;
  }
  :deep(.el-collapse-item__wrap) {
    padding: 16px 10px 0;
    border: 1px solid #d9d9d9;
    border-top: none;
  }
  :deep(.el-collapse-item__content) {
    padding: 0;
  }
}
.condition-con{
  margin:10px 0;
  :deep(.el-select){ width: 100% }
}
</style>
