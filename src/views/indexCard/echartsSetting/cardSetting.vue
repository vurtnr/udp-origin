<template>
  <div class="config-con" v-if="!!currentItem">
    <span class="data-title">标题</span>
    <el-input placeholder="请输入标题"  v-model="currentItem.title"></el-input>
    <div class="dataSetDim top-20">
      <span class="data-title">选择数据集</span>
      <el-select v-model="currentItem.info.dataSetId" placeholder="请选择" @change="changeDataSet">
        <el-option v-for="i in dataSetList" :label="i.datasetName" :value="i.id" :key="i.id"></el-option>
      </el-select>
    </div>
    <div class="dataSetDim">
      <span class="data-title">选择主指标</span>
      <el-select v-model="currentItem.info.mainFiled" placeholder="请选择" @change="(val)=>changeFiled(val,'mainFiled')">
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
          <el-select v-model="currentItem.info.referenceFiled" placeholder="请选择" @change="(val)=>changeFiled(val,'referenceFiled')" style="margin: 10px 0;">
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
    <div class="dataSetDim">
      <span class="data-title">单位</span>
      <el-input placeholder="请输入单位" v-model="currentItem.info.unit" clearable></el-input>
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
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const store = indexCardSettingStore();
const route = useRoute();
import { ElLoading } from 'element-plus'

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
})

//指标卡id
const indexId=computed(()=>{return store.getIndexId||route.query.id})

//数据集
const dataSetId=computed(()=>{return currentItem.value?.info?.dataSetId})
const dataSetList=ref([])

const dimField=ref(props.itemInfo.dataSetDimList[0].value)
const benchmark=ref<any>({
  title:'',
  field:'',
  search:'',
  type:'1'
});
//选择下拉的主指标数据
const mainFiledOptions=ref<any>([])

//获取数据集接口信息
const  getDataSetListInfo=async()=>{
  const loadingInstance = ElLoading.service({ fullscreen: true })
  const params={
    "indexId":indexId.value,
  }
  if(!!indexId.value){
    await getDataSetList(params).then((res: any) => {
      if(res.code == 200) {
        dataSetList.value=res.data;
      }
    }).catch((err) => {
      loadingInstance.close();
      console.log(err)
    })
  }
  else{
    proxy?.$modal.msgError('指标卡id不能为空！');
    return
  }

  console.log('dataSet.value---',props.itemInfo,dataSetId.value)
  //获取维度
  await getDataDimListInfo(dataSetId.value);
  loadingInstance.close();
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
          mainFiledOptions.value=res.data;
          restKpiItem(mainFiledOptions.value)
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
  else{
    return
  }
}

const resetField = () => {
  (currentItem.value).info.dataSetId='';
  (currentItem.value).info.mainFiled='';
  (currentItem.value).info.referenceFiled='';
}

//选择数据集获取维度列表
const changeDataSet=(val:string)=>{
  resetField();
  (currentItem.value).info.dataSetId=val;
  getDataDimListInfo(val)
}

//选择的主指标的名称
const getDimName=(id:string,type:string)=>{
  if(!!mainFiledOptions.value){
    mainFiledOptions.value.forEach((data:any)=>{
      if(data.fieldCode===id){
        if(type==='mainFiled'){
          currentItem.value.info.mainFiledName=data.fieldName
        }
        if(type==='referenceFiled'){
          currentItem.value.info.referenceFiledName=data.fieldName
        }

      }
    })
  }
}

//选择数据集获取维度列表
const changeFiled=(val:string,type:string)=>{
  getDimName(val,type)
}

//当前右侧属性配置模块
const currentTab=computed(()=>{return store.getCurrentTab})

eventBus.on('changeDataSet',(id) => {
  if((currentItem.value).info.dataSetId == id) {
    (currentItem.value).info.dataSetId='';
    (currentItem.value).info.mainFiled='';
    (currentItem.value).info.referenceFiled='';
  }
});


//修改数据集后找不到对应select值重置为空
const restKpiItem=(options:any)=>{
  if(options.length>0){
    console.log('饼图获取的内容--',options)
    if(!options.some(sitem => sitem.fieldCode === (currentItem.value).info.mainFiled)){
      (currentItem.value).info.mainFiled=''
    }
    if(!options.some(sitem => sitem.fieldCode === (currentItem.value).info.referenceFiled)){
      (currentItem.value).info.referenceFiled=''
    }

  }
}

watch(currentItem,(val)=>{
  getDataSetListInfo();
  getDataDimListInfo(dataSetId.value)
})

//修改和增加数据集切换到图表配置更新数据集
watch(currentTab,(newVal)=>{
  if(newVal){
    getDataSetListInfo();
  }
})

watch(()=>currentItem.value.i,(newVal)=>{
  if(newVal){
    getDataSetListInfo();
  }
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
:deep(.el-radio-group) {
  width: 100%;
  .el-radio-button {
    width: 50%;
    .el-radio-button__inner {
      width: 100%;
    }
  }
}
.condition-con{
  margin-bottom:10px;
  :deep(.el-select){ width: 100% }
}
</style>
