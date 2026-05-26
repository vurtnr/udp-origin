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
      <div class="data-title">选择度量 <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="添加度量"><span class="icon iconfont icon-addPlus" type="primary" @click="addDataSetMeasure" /></Tooltip></div>
      <div class="dataMeasureIndex-list"  v-if="item.info.kpi.length>0">
        <div v-for="(measureItem,measureIndex) in item.info.kpi" class="choose-item">
          <el-select v-model="item.info.kpi[measureIndex].value" placeholder="请选择" @change="changeMeasure(measureItem.value,measureIndex,measureItem)" :key="measureItem.value">
            <el-option v-for="i in  dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode" :disabled="kpiIds().includes(i.fieldCode)"></el-option>
          </el-select>
          <el-select style="width: 35%;" v-model="measureItem.type" placeholder="请选择" @change="(val)=>changeTypeList(val,measureIndex)">
            <el-option v-for="i in  typeList" :label="i.label" :value="i.value" :key="i.value"></el-option>
          </el-select>
          <el-select style="width: 40%;" popper-class="color-select" v-model="measureItem.color" placeholder="请选择">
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
        <div v-for="(measureItem,measureIndex) in item.info.kpi" class="choose-item  choose-item-yxis">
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
import eventBus from "@/utils/eventBus";
import { ElLoading } from 'element-plus'
import colors from "./Colors";


const props = defineProps({
  itemInfo: {
    type: Object,
    default: () => {
      return{
        title:"",
        dataSet:"数据集1",
        dataSetId:"",
        dataSetDimList:[{label:"维度1",value:"0"}],
        dataSetMeasureList:[{label:"度量1",value:"0",yAxisIndex:0,unit:"",color:colors[0].value}]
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

import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {getDataDimList, getDataSetList} from '@/api/dataIndex/index';
import {ComponentInternalInstance, ref} from "vue";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const store = indexCardSettingStore();
const route = useRoute();

const item = computed(() => {
  return store.getCurrentComp;
})
const predefineColors = ref(colors);
watch(() => item.value?.info?.kpi, (val) => {
  !!val && val.forEach((item: any) => {
    item.color ??= colors[0].value;
  });
},  {deep: true, immediate: true})
const typeList=ref([{'label':"柱",value:'bar'},{'label':"线",value:'line'},{'label':"点",value:'dot'}])

//数据集
const dataSetId=computed(()=>{return item.value?.info?.dataSetId})

const dimId=computed(()=>{return item.value.info.dimId})

//当前tab内容
const current = computed({
  get() {
    return store.getCurrentTab;
  },
  set(value) {
    store.setCurrentTab(value);
  }
});

//指标卡id
const indexId=computed(()=>{return store.getIndexId||route.query.id})

//数据集
const dataSet=ref(props.itemInfo.dataSetId)
const dataSetList=ref([])

//选择的度量下拉数据
const measureListOptions=ref([])

//选择下拉的维度数据

const dimListOptions=ref([])

//数据集维度
const dataSetDimList=ref(props.itemInfo.dataSetDimList)

//选择度量
const dataSetMeasureList=ref(props.itemInfo.dataSetMeasureList)

//y轴数据内容 轴1 轴2 轴3
const yAxisIndexList=ref([{"label":"轴",value:0,unit:""}])

//获取数据集接口信息
const  getDataSetListInfo=async()=>{
  const loadingInstance = ElLoading.service({ fullscreen: true })
  const params={
    "indexId":indexId.value,
  }
  if(!!indexId.value){
    await getDataSetList(params).then((res: any) => {
      if(res.code == 200) {
        console.log('获取数据集--res--',res)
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
  await getDataDimListInfo(dataSetId.value);
  loadingInstance.close();
}

//选择的维度值
const getDimName=(id:string)=>{
  if(!!dimListOptions.value){
    dimListOptions.value.forEach((data)=>{
      if(data.fieldCode===id){
        item.value.info.dimName=data.fieldName
      }
    })
  }
}

const resetField = () => {
  (item.value).info.dataSetId='';
  (item.value).info.dimId='';
  (item.value).info.kpi=[{label:"",value:"",yAxisIndex:0,unit:"",type:"bar",color: colors[0].value}];
}

//选择数据集获取维度列表
const changeDataSet=(val:string)=>{
  resetField();
  (item.value).info.dataSetId=val;
  getDataDimListInfo(val)
}

//选择度量
const changeMeasure=(val:string,index:number,measureItem:object)=>{
  dimListOptions.value.forEach((data)=>{
    if(data.fieldCode===val){
      item.value.info.kpi[index].label=data.fieldName
    }
  })

  console.log('选择的度量呀--',item.value.info.kpi[index])
}

//选择度量中的类型 柱 线 点
const changeTypeList=(val:string,index:number)=>{
  item.value.info.kpi[index].type=val;
}

//选择数据集获取维度列表
const changeDim=(val:string)=>{
  getDimName(val)
}

//选择数据集获取维度列表
const changeYAxisIndex=(val:string)=>{
  console.log('val===选择的y轴坐标',val)
}


//获取维度列表
const getDataDimListInfo=async (dataSetId:string)=>{
  if(!!dataSetId){
    const params={
      "datasetId":dataSetId,
    }
    if(!!indexId.value){
      await getDataDimList(params).then((res: any) => {
        if(res.code == 200) {
          dimListOptions.value=res.data;
          restKpiItem(dimListOptions.value)
        }
      }).catch((err) => {
        console.log(err)
      })

    }
    else{
      proxy?.$modal.msgError('指标卡id不能为空！');
      return
    }
  }

  //dimListOptions.value=[{label:'维度1',value:'0'},{label:'维度2',value:'1'}]
  //获取度量信息
}

//添加度量
const addDataSetMeasure=()=>{
  (item.value).info.kpi.push({label:"",value:"",yAxisIndex:0,unit:"",type:"bar",color:colors[0].value})
}

//添加y轴
const addYAxisIndex=()=>{
  const key=(item.value.info.yAxisIndexList).length;
  if(key>2){
    proxy?.$modal.msgError('最多添加2个y坐标轴！');
    return
  }
  (item.value.info.yAxisIndexList).push({"label":"轴","value":key})
}
//删除y轴
const delYAxisIndex=()=>{
  let key=(item.value.info.yAxisIndexList).length-1;
  if(key===0){
    proxy?.$modal.msgError('最少保留1个y坐标轴！');
    return
  }
  (item.value.info.yAxisIndexList).splice(key,1);
  item.value.info.kpi.forEach((kpiItem:any,key)=>{
    kpiItem.yAxisIndex=0
  })
}

//删除维度
const delDimItem=(index:number)=>{
  dataSetDimList.value.splice(index,1)
}

//删除度量
const delMeasureItem=(index:number)=>{
  item.value.info.kpi.splice(index,1)
}

const kpiIds=()=>{
  let kpiIdsArray=[];
  item.value.info.kpi.forEach((kpiItem:any)=>{
    kpiIdsArray.push(kpiItem.value)
  })
  return kpiIdsArray;
}


//修改数据集后找不到对应select值重置为空
const restKpiItem=(options:any)=>{
  if(options.length>0){
    (item.value.info.kpi).forEach((kpiIem:any)=>{
      if(!options.some(item => item.fieldCode === kpiIem.value)){
        kpiIem.value=''
      }
    })
    if(!options.some(sitem => sitem.fieldCode === (item.value).info.dimId)){
      (item.value).info.dimId=''
    }
  }
}

eventBus.on('changeDataSet',(id) => {
  if((item.value).info.dataSetId == id) {
    (item.value).info.dataSetId='';
    (item.value).info.dimId='';
    (item.value).info.kpi=[{label:"",value:"",yAxisIndex:0,unit:"",type:"bar",color:colors[0].value}];
  }
});

watch(current,(val)=>{
  getDataSetListInfo();
})


watch(item,(val)=>{
  getDataSetListInfo();
  console.log('有监听吗--',item)
  getDataDimListInfo(dataSetId.value)
  getDimName(dimId.value)
})

watch(()=>dataSetMeasureList.value,(val)=>{
  console.log('监听到度量的变化了吗--',val)
})

onMounted(()=>{
  getDataSetListInfo();
})

</script>

<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';
:deep(.app-main){
  padding: 0!important;
}
.condition-set{
  padding:0 10px 20px;
  background: #fff;
}
.data-title{
  display: inline-block;
  margin:15px 0 10px 0;
}
.choose-item{
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  align-items: center;
  .dataMeasure-name{
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .el-select{width:70%}
}
.color-select{
  .el-select-dropdown__item {
    text-overflow: unset;
  }
}
.dataSetCon{
  :deep(.el-select){ width: 100%; }
}
.dataMeasureIndex-list{
  padding: 10px 10px 0 10px;
  border: 1px solid rgba(235, 238, 243, 1);
  border-left:2px solid var(--el-color-primary);
  .icon-del{ color:var(--el-color-primary); cursor: pointer ;margin-left: 5px;}
}
.dataMeasureIndex{
  .data-title{
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .choose-item .el-select:nth-child(2){width: 30%; margin: 0 10px;}
  .icon-addPlus{
    cursor: pointer;
    //color: #1BBE6B;
    color: var(--el-color-primary);
  }

}
.yAxisIndexList{
  .axis-btn-group{
    display: flex;
    align-items: center;
    .num{
      color: rgba(23, 26, 29, 0.6);
    }
  }
  .data-title{
    display: flex;
    align-items: center;
    justify-content: space-between;
    .icon-addPlusGray{color:#dedede;margin-right: 10px; }
    .icon-addPlusBlue,.icon-delPlus{color: var(--el-color-primary); cursor:pointer}
    .icon-addPlusBlue{
      margin-right: 10px;
    }
    .icon-delPlus {
      font-size: 14px;
    }
    span:nth-child(1){

      i{
        font-style:normal;
        font-weight: bold;
        color: var(--el-color-primary);
        margin:0 10px 0 2px;
      }
    }
  }
  .dataMeasure-name{
    width: 90px;
    text-align: right;
    margin-right: 4px;
  }
}
.hor-list{
  display: flex;
  align-items: center;
  .data-title{
    display: inline-block;
    width: 72px;
    text-align: right;
    margin: 0 10px 0 0;
  }
  margin-bottom: 10px;
}
</style>
