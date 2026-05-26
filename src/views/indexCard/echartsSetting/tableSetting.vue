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
  <div class="dataSetDim dataMeasureIndex">
    <div class="data-title">可见字段</div>
    <el-checkbox-group v-model="item.info.columnName" @change="handleChange" :class="[item.info.columnList.length>10?'show-scroll':'']" v-loading="loadingFiled">
      <Draggable
        class="thumbnail-list"
        :modelValue="item.info.columnList"
        :animation="300"
        :scroll="false"
        :scrollSensitivity="50"
        :setData="null"
        @end="handleDragEnd"
        itemKey="id"
      >
        <template #item="{ element, index }">
          <div class="thumbnail-item">
            <div class="thumbanil-text-img">
              <el-checkbox :value="element.fieldName">
                <el-tooltip placement="top" :content="element.fieldName" v-if="(element.fieldName).length>16">
                  <span>{{ (element.fieldName).substring(0,16) }}...</span>
                </el-tooltip>
                <span v-else>{{ element.fieldName }}</span>
              </el-checkbox>
              <span class="icon iconfont icon-u1702"></span>
            </div>
          </div>
        </template>
      </Draggable>
    </el-checkbox-group>
  </div>
    <div class="yAxisIndexList yAxisIndexList-unit" v-if="item.info.columnName.length>0">
      <div class="data-title">单位</div>
      <div class="dataMeasureIndex-list">
        <div v-for="(sitem,k) in item.info.columnList" class="choose-item">
          <div class="column-list-item" v-show="(item.info.columnName).includes(sitem.fieldName)">
            <el-tooltip content="Top center" placement="top" v-if="sitem.fieldName.length>4">
              <template #content>
                <span class="unitName unitFull-name">{{sitem.fieldName}}</span>
              </template>
              <span class="unitName">{{sitem.fieldName}}</span>
            </el-tooltip>
            <span class="unitName" v-else>{{sitem.fieldName}}</span>
            <el-input type="text" v-model="sitem.unit"/>
          </div>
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
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import {getDataDimList, getDataSetList} from '@/api/dataIndex/index';
import _ from "lodash";
import Draggable from 'vuedraggable'
import {ComponentInternalInstance, ref} from "vue";
import eventBus from "@/utils/eventBus";
import { ElLoading } from 'element-plus'

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const store = indexCardSettingStore();
const route = useRoute();
const emits = defineEmits(['changeData']);
const props = defineProps({
  itemInfo: {
    type: Object,
    default: () => {
      return{
        title:"",
        dataSet:"数据集1",
        dataSetId:"",
        dataSetDimList:[{label:"维度1",value:"0"}],
        dataSetMeasureList:[{label:"度量1",value:"0",yAxisIndex:0,unit:""}]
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
const item = computed({
  //return store.getCurrentComp;
  get() {
    return store.getCurrentComp;
  },
  set(value) {
    store.setCurrentComp(value);
  }
})

// 绑定选中的 value 数组
const selectedValues = ref([]);
//当前tab内容
const current = computed({
  get() {
    return store.getCurrentTab;
  },
  set(value) {
    store.setCurrentTab(value);
  }
});

//选择的数据集信息
const dataSetOptions=ref([])

//指标卡id
const indexId=computed(()=>{return store.getIndexId||route.query.id})

//数据集
const dataSet=ref(props.itemInfo.dataSetId)
const dataSetId=computed(()=>{return item.value?.info?.dataSetId})
const dataSetList=ref([])

const loadingFiled=ref(false)

const handleChange = (data:any) => {
  //console.log('选中的 value 变化：', data);
};

//数据集维度
const dataSetDimList=ref(props.itemInfo.dataSetDimList)

//获取数据集接口信息
const  getDataSetListInfo=async()=>{
  const params={
    "indexId":indexId.value,
  }
  if(!!indexId.value){
    const loadingInstance = ElLoading.service({ fullscreen: true })
    await getDataSetList(params).then((res: any) => {
      console.log('res---',res)
      if(res.code == 200) {

        dataSetList.value=res.data;
        restKpiItem(dataSetList.value)
      }
      else {
        console.log('error-ssss--')
        restSetData()
      }
    }).catch((err) => {
      console.log('error---',err)
    }).finally(() => {


      loadingInstance.close();
    })

  }
  else{
    proxy?.$modal.msgError('指标卡id不能为空！');
    return
  }

  //获取维度
  getDataDimListInfo(dataSetId.value)
}

const resetField =()=> {
  (item.value).info.dataSetId='';
  (item.value).info.columnName=[];
  (item.value).info.columnList=[];
}

//选择数据集获取维度列表
const changeDataSet=(val:string)=>{
  resetField();
  (item.value).info.dataSetId=val;
  getDataDimListInfo(val)
}

//获取维度列表
const getDataDimListInfo=async (dataSetId:string)=>{
  item.value.info.columnList=[];
  if(!!dataSetId){
    const params={
      "datasetId":dataSetId,
    }
    if(!!indexId.value){
      loadingFiled.value=true;
      await getDataDimList(params).then((res: any) => {
        if(res.code == 200) {

          item.value.info.columnList=res.data;

        }
      }).catch((err) => {
        console.log(err)
      }).finally(()=>{
        loadingFiled.value = false;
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

// 拖拽调整顺序后进行数据的同步
const handleDragEnd = (eventData: { newIndex: number; oldIndex: number }) => {
  const { newIndex, oldIndex } = eventData
  if (oldIndex === newIndex) return
  const _slides = JSON.parse(JSON.stringify(item.value.info.columnList))
  const _slide = _slides[oldIndex]
  _slides.splice(oldIndex, 1)
  _slides.splice(newIndex, 0, _slide)
  item.value.info.columnList=_.cloneDeep(_slides)

}

//修改数据集后找不到对应select值重置为空
const restKpiItem=(options:any)=>{
  if(options.length>0){

    if(!options.some(sitem => sitem.id === (item.value).info.dataSetId)){
      (item.value).info.dataSetId=''
    }
  }
  else{
    (item.value).info.dataSetId=''
  }
}


const restSetData=()=>{
    (item.value).info.dataSetId=''
}

watch(item,(val)=>{
  getDataSetListInfo();
})

eventBus.on('changeDataSet',(id) => {
  if((item.value).info.dataSetId == id) {
    (item.value).info.dataSetId='';
    (item.value).info.columnName=[];
    (item.value).info.columnList=[];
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
@import '@/assets/styles/variables.module.scss';
:deep(.app-main){
  padding: 0!important;
}
.dataMeasureIndex-list{
  padding: 10px 10px 0 10px;
  border: 1px solid #ebeef3;
  border-left:2px solid var(--el-color-primary);
  .icon-del{ color: var(--el-color-primary); cursor: pointer }
}
.condition-set{
  padding:0 10px 20px;
  background: #fff;
  .column-list-item{
    display: flex;
  }
  :deep(.el-checkbox){
    display: block;
  }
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
  width: 100%;
  .column-list-item{
    width: 100%;
    .unitName{
      width: 80px;
      text-align: right;
      margin-right: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      &.unitFull-name{
        width: auto;
      }
    }
  }

  .el-input{width:80%}
}
.dataSetCon{
 :deep(.el-select){ width: 100%; }
}
.dataMeasureIndex{
  .data-title{
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .icon-addPlus{
    cursor: pointer;
    color: var(--el-color-primary);
  }

}
.thumbanil-text-img{
  display: flex;
  justify-content: space-between;
}
</style>
