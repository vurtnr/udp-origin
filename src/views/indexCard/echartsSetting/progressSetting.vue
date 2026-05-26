<template>
  <div class="config-con" v-if="!!currentItem">
    <span class="data-title">标题</span>
    <el-input placeholder="请输入标题" v-model="currentItem.title"></el-input>
    <div class="dataSetDim top-20">
      <span class="data-title">选择数据集</span>
      <el-select v-model="currentItem.info.dataSetId" placeholder="请选择" @change="changeDataSet">
        <el-option v-for="i in dataSetList" :label="i.datasetName" :value="i.id" :key="i.id"></el-option>
      </el-select>
    </div>
    <div class="dataSetDim">
      <span class="data-title">选择目标字段</span>
      <el-select v-model="currentItem.info.targetField" placeholder="请选择" @change="(val)=>changeField(val,'targetFieldName')">
        <el-option v-for="i in  dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
      </el-select>
    </div>
    <div class="dataSetDim">
      <span class="data-title">选择完成值字段</span>
      <el-select v-model="currentItem.info.achieveField" placeholder="请选择" @change="(val)=>changeField(val,'achieveFieldName')">
        <el-option v-for="i in  dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
      </el-select>
    </div>
    <div class="dataSetDim">
      <span class="data-title">选择完成率字段</span>
      <el-select v-model="currentItem.info.achieveRateField" placeholder="请选择" @change="(val)=>changeField(val,'achieveRateFieldName')">
        <el-option v-for="i in  dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
      </el-select>
    </div>
    <div class="dataSetDim">
      <span class="data-title">单位</span>
      <el-input placeholder="请输入单位" v-model="currentItem.info.unit"></el-input>
    </div>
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
  </div>
</template>
<script setup lang="ts">
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {ComponentInternalInstance, ref} from "vue";
import {getDataSetList,getDataDimList} from '@/api/dataIndex/index';
import eventBus from "@/utils/eventBus";
import { ElLoading } from 'element-plus'

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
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

//当前tab内容
const current = computed({
  get() {
    return store.getCurrentTab;
  },
  set(value) {
    store.setCurrentTab(value);
  }
});

const store = indexCardSettingStore();
const currentItem = computed<any>(() => {
  return store.getCurrentComp;
})

//指标卡id
const indexId=computed(()=>{return store.getIndexId||route.query.id})

//数据集
const dataSetId=computed(()=>{return currentItem.value?.info?.dataSetId});
const dataSetList=ref<any>([])
const dimField=ref(props.itemInfo.dataSetDimList[0].value)

//选择下拉的维度数据
const dimListOptions=ref<any>([])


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

//数据集切换清空下面内容
const resetField=()=>{
  currentItem.value.info.targetField=null;
  currentItem.value.info.targetFieldName="";

  currentItem.value.info.achieveField=null;
  currentItem.value.info.achieveFieldName="";

  currentItem.value.info.achieveRateField=null;
  currentItem.value.info.achieveRateFieldName="";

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
}
//选择数据集获取维度列表
const changeDataSet=(val:string)=>{
  resetField();
  getDataDimListInfo(val);
}

//选择的字段名称
const getDimName=(id:string,type:string)=>{
  if(!!dimListOptions.value){
    dimListOptions.value.forEach((data:any)=>{
      if(data.fieldCode===id){
        currentItem.value.info[type]=data.fieldName;
      }
    })
  }
}


//选择数据集获取维度列表
const changeField=(val:string,type:string)=>{
  getDimName(val,type)
}

//修改数据集后找不到对应select值重置为空
const restKpiItem=(options:any)=>{
  if(options.length>0){
    if(!options.some(sitem => sitem.fieldCode === (currentItem.value).info.targetField)){
      (currentItem.value).info.targetField=null
    }
    if(!options.some(sitem => sitem.fieldName === (currentItem.value).info.targetFieldName)){
      (currentItem.value).info.targetFieldName=''
    }

    if(!options.some(sitem => sitem.fieldCode === (currentItem.value).info.achieveField)){
      (currentItem.value).info.achieveField=''
    }
    if(!options.some(sitem => sitem.fieldName === (currentItem.value).info.achieveFieldName)){
      (currentItem.value).info.achieveFieldName=''
    }

    if(!options.some(sitem => sitem.fieldCode === (currentItem.value).info.achieveRateField)){
      (currentItem.value).info.achieveRateField=''
    }
    if(!options.some(sitem => sitem.fieldName === (currentItem.value).info.achieveRateFieldName)){
      (currentItem.value).info.achieveRateFieldName=''
    }
  }
}


watch(currentItem,(val)=>{
  getDataSetListInfo();
  getDataDimListInfo(dataSetId.value)
})


eventBus.on('changeDataSet',(id) => {
  if((currentItem.value).info.dataSetId == id) {
    (currentItem.value).info.dataSetId='';
    (currentItem.value).info.dimName='';

    (currentItem.value).info.targetField=null;
    (currentItem.value).info.targetFieldName=null;

    (currentItem.value).info.achieveField=null;
    (currentItem.value).info.achieveFieldName=null;

    (currentItem.value).info.achieveRateField=null;
    (currentItem.value).info.achieveRateFieldName=null;
  }
});

watch(current,(val)=>{
  getDataSetListInfo();
})

onMounted(()=>{
  getDataSetListInfo();
})

</script>

<style scoped lang="scss">
.config-con {
  padding: 0 10px;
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
.condition-con{
  margin-bottom:10px;
  :deep(.el-select){ width: 100%; margin-bottom: 5px;}
}
</style>
