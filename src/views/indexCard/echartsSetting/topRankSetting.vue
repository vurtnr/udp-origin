<template>
  <div class="config-con" v-if="!!item">
    <span class="data-title">标题</span>
    <el-input placeholder="请输入标题" v-model="item.title"></el-input>
    <div class="dataSetDim top-20">
      <span class="data-title">选择数据集</span>
      <el-select v-model="item.info.dataSetId" placeholder="请选择" @change="changeDataSet">
        <el-option v-for="i in dataSetList" :label="i.datasetName" :value="i.id" :key="i.id"></el-option>
      </el-select>
    </div>
    <div class="dataSetDim">
      <span class="data-title">选择字段</span>
      <div class="choose-fields">
        <div class="dataSetDim">
          <span class="data-title">排名对象</span>
          <el-select v-model="item.info.rankFiled" placeholder="请选择" @change="(val)=>changeDim(val,'rankFiledName')">
            <el-option v-for="i in dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
          </el-select>
        </div>
        <div class="dataSetDim">
          <span class="data-title">度量</span>
          <el-select v-model="item.info.measureFiled" placeholder="请选择" @change="(val)=>changeDim(val,'measureFiledName')">
            <el-option v-for="i in dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
          </el-select>
        </div>
        <div class="dataSetDim">
          <span class="data-title">完成率</span>
          <el-select v-model="item.info.rateName" placeholder="请选择" @change="(val)=>changeDim(val,'rateName')">
            <el-option v-for="i in dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
          </el-select>
        </div>
        <div class="dataSetDim">
          <span class="data-title">排名变化方向</span>
          <el-select v-model="item.info.arrowFiled" placeholder="请选择"  @change="(val)=>changeDim(val,'arrowFiledName')">
            <el-option v-for="i in dimListOptions" :label="i.fieldName" :value="i.fieldCode" :key="i.fieldCode"></el-option>
          </el-select>
          <span class="data-title tip"><i class="iconfont icon-u1642"></i>说明：0代表不变，1代表上升，-1代表下降</span>
        </div>
        <div class="dataSetDim">
          <span class="data-title">排名数量</span>
          <el-select v-model="item.info.rankNum" placeholder="请选择" @change="(val)=>changeDim(val,'rankNumName')">
            <el-option v-for="i in arrowList" :label="i.label" :value="i.value" :key="i.value"></el-option>
          </el-select>
        </div>
      </div>
    </div>
    <div class="dataSetDim">
      <span class="data-title">单位<span class="unit-tip">（对应度量单位）</span></span>
      <el-input placeholder="请输入单位" v-model="item.info.unit"></el-input>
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
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {ComponentInternalInstance, ref} from "vue";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import {getDataSetList,getDataDimList} from '@/api/dataIndex/index';
import eventBus from "@/utils/eventBus";
import { ElLoading } from 'element-plus'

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

const store = indexCardSettingStore();
const item = computed<any>(() => {
  return store.getCurrentComp;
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

//数据集
const dataSet=ref(props.itemInfo.dataSetId)
const dataSetId=computed(()=>{return item.value?.info?.dataSetId});
const dataSetList=ref<any>([])
const dimField=ref(props.itemInfo.dataSetDimList[0].value)
const arrowList=ref([{label:'5',value:5},{label:'10',value:10}])
//指标卡id
const indexId=computed(()=>{return store.getIndexId||route.query.id})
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

const resetField =()=> {
  (item.value).info.dataSetId='';
  (item.value).info.rankFiled='';
  (item.value).info.measureFiled='';
  (item.value).info.arrowFiled='';
  (item.value).info.rateName='';
}

//选择数据集获取维度列表
const changeDataSet=(val:string)=>{
  resetField();
  (item.value).info.dataSetId=val;
  getDataDimListInfo(val)
}

//选择的选择扇区分组
const getDimName=(id:string,type:string)=>{
  if(!!dimListOptions.value){
    dimListOptions.value.forEach((data)=>{
      if(data.fieldCode===id){
        item.value.info[type]=data.fieldName;
        console.log('item.value.info[type]---',type)
      }
    })
  }
}

//选择数据集获取维度列表
const changeDim=(val:string,type:string)=>{
  getDimName(val,type)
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
      return;
    }
  }
}

eventBus.on('changeDataSet',(id) => {
  if((item.value).info.dataSetId == id) {
    (item.value).info.dataSetId='';
    (item.value).info.rankFiled='';
    (item.value).info.measureFiled='';
    (item.value).info.arrowFiled='';
    (item.value).info.rankFiledName='';
    (item.value).info.rateName='';
  }
});


//修改数据集后找不到对应select值重置为空
const restKpiItem=(options:any)=>{
  if(options.length>0){
    if(!options.some(sitem => sitem.fieldCode === (item.value).info.rankFiled)){
      (item.value).info.rankFiled=''
    }
    if(!options.some(sitem => sitem.fieldCode === (item.value).info.measureFiled)){
      (item.value).info.measureFiled=''
    }
    if(!options.some(sitem => sitem.fieldCode === (item.value).info.arrowFiled)){
      (item.value).info.arrowFiled=''
    }
    if(!options.some(sitem => sitem.fieldName === (item.value).info.rateName)){
      (item.value).info.rateName=''
    }
  }
}

watch(item,(val)=>{
  getDataSetListInfo();
  getDataDimListInfo(dataSetId.value)
})

watch(current,(val)=>{
  getDataSetListInfo();
})

onMounted(()=>{
  getDataSetListInfo();
})

</script>

<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';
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
  .unit-tip {
    font-size: 12px;
    color: #333;
  }
}
.dataSetDim {
  margin-bottom: 20px;
  &.top-20 {
    margin-top: 20px;
  }
  >p {
    display: flex;
    >span {
      display: block;
      width: 120px;
      padding-right: 12px;
      text-align: right;
    }
    >.el-select {
      width: calc(100% - 86px);
    }
  }
}
.choose-fields {
  padding: 16px 10px 0;
  border: 1px solid #ebeef3;
  border-radius: 0px;
  box-shadow: 0px 3px 5px rgba(238, 241, 249, 0.45);
  border-left: 2px solid var(--el-color-primary);
  .data-title {
    margin-bottom: 5px;
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    &.tip {
      display: flex;
      align-items: center;
      gap: 3px;
      margin: 6px 0 0;
      line-height: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      font-weight: 400;
      font-size: 12px;
      color: var(--el-color-primary);
    }
  }
  .dataSetDim {
    margin-bottom: 16px;
  }
}
.condition-con{
  :deep(.el-select){ width: 100%; margin-bottom: 10px; }
}
</style>
