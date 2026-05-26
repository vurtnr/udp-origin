<template>
  <div class="card-item" :class="`theme-${theme} ${activeElementIdList.includes(cardInfo.id)?'selected':''}`" v-loading="cardDataLoading">
<!--    {{(canvasScalePercentage.slice(0,-1)/100)*16}}-->
<!--    {{screening}}-->
    <div class="card-title " :class="`card-title-${showType}`" :style="{'fontSize':cardTitleFontSize}">
      <el-tooltip
        class="box-item"
        effect="dark"
        :content="title"
        placement="top-end"
        v-if="$route.params.type == 'edit'"
      >
        {{title.length>14?title.slice(0, 14) + '...':title}}
      </el-tooltip>
      <span v-else>{{title}}</span>
    </div>
    <div class="no-card-data" :class="`card-noData-${showType}`" v-if="indexValue.length===0">
      <p v-if="showType==='1'" class="subTitle" :style="{'fontSize':cardSubTitleFontSize}">{{indexSubDesc}}</p>
      <span :style="{'fontSize':cardValFontSize}">--</span>
    </div>
    <div v-else class="index-min-con"  :class="`index-min-con-${showType}`">
      <ul v-if="(indexValue[0] && indexValue[0].value && indexValue[0].value !== '该指标卡已下架' && indexValue[0].value !== '有多个符合条件的查询结果数据，无法正常显示')
               || (indexValue[0][0] && indexValue[0][0].value && indexValue[0][0].value !== '有多个符合条件的查询结果数据，无法正常显示' && indexValue[0][0].value !== '该指标卡已下架')">
        <template v-if="showType=='0'">
          <li v-for="item in indexValue" :key="item">
            <span class="index-value" :class="item.value == '该指标卡已下架' && 'drop'" :style="{'fontSize':cardValFontSize}"> {{item.value}}</span>
          </li>
        </template>
        <li v-if="showType=='1'">
          <p class="subTitle" :style="{'fontSize':cardSubTitleFontSize}">{{indexSubDesc}}</p>
          <span v-for="(item,index) in indexValue" :key="`card-type-1${index}`" class="index-value" :style="{'fontSize':cardValFontSize}"> {{item.value}}</span>
        </li>
        <li v-if="showType=='2'">
          <div class="card-type-2">
            <p class="index-value" :style="{'fontSize':cardValFontSize}">{{indexValue[0].label==='COMPAREVALUE'?indexValue[1].value:indexValue[0].value}}</p>
            <p class="compart-value">
              <span :style="{'fontSize':compareValFontSize}">{{compareQueryLabel()}}：</span>
<!--              <span class="text-blod">{{indexValue[0].label==='COMPAREVALUE'?indexValue[0].value:indexValue[1].value}}</span>-->
              <span class="text-blod" v-if="indexValue[0].label==='COMPAREVALUE'" :class="{'dataDown':(indexValue[0].value).includes('-')}" :style="{'fontSize':cardValFontSize}">{{indexValue[0].value}}</span>
              <span class="text-blod"  :style="{'fontSize':compareValFontSize,'backgroundSize':`${backgroundSizeVal} ${backgroundSizeVal}`}" :class="{'dataDown':(indexValue[1]?.value)?.includes('-')}" v-else >{{indexValue[1]?.value}}</span>
            </p>
          </div>
        </li>
        <li v-if="showType=='3'" class="card-type-3">
          <div v-for="item in indexValue" class="card-type-item-3">
            <div v-for="sitem in item"><span class="indexLabel3"  :style="{'fontSize':cardTitleFontSize}">{{sitem.label}}</span><p class="index-value" :style="{'fontSize':cardValFontSize}">{{sitem.value}}</p></div>
          </div>
        </li>
        <li v-if="showType=='4'" class="card-type-4">
          <div v-for="item in indexValue" :style="{width:100/(indexValue.length)+'%'}" :class="{'itemNum1':indexValue.length===1,'itemNum2':indexValue.length===2,'itemNum3':indexValue.length===3}">
            <div>
              <div v-for="sitem in item">
                <div v-if="sitem.label!=='COMPAREVALUE'">
                   <span class="compareLabel" :style="{'fontSize':cardTitleFontSize}">{{sitem.label}}</span>
                   <p class="index-value" :style="{'fontSize':cardValFontSize}">{{sitem.value}}</p>
                </div>
              </div>
              <div class="compareQueryLabel"  :style="{'fontSize':compareValFontSize}">
                {{compareQueryLabel()}}：
                <span class="text-blod" :style="{'backgroundSize':`${backgroundSizeVal} ${backgroundSizeVal}`}"  v-if="item[0].label==='COMPAREVALUE'" :class="{'dataDown':(item[0].value).includes('-'),'noArrow':item[0].value==='--'||item[0].value==='0'||item[0].value===0}"><span>{{item[0].value}}</span></span>
                <span class="text-blod"  :style="{'backgroundSize':`${backgroundSizeVal} ${backgroundSizeVal}`}" :class="{'dataDown':(item[1].value).includes('-'),'noArrow':item[1].value==='--'||item[1].value==='0'||item[0].value===0}" v-else >{{item[1].value}}</span>
              </div>
            </div>
            </div>
        </li>
      </ul>
      <ul v-else>
        <li>
          <span class="index-value drop" :style="{'fontSize':cardValFontSize}"> {{ indexValue[0].value ? indexValue[0].value : indexValue[0][0].value}}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
<script lang="ts" setup>
import {ComponentInternalInstance, computed, defineEmits, PropType, watch} from "vue";
import {PPTElementOutline} from "@/types/report/slides";
import useScaleCanvas from '@/hooks/report/useScaleCanvas'
import useScreening from "@/hooks/report/useScreening";

const emit =  defineEmits(['chooseCard', "cardResult",'changePeriodDesc'])
const props = defineProps({
  indexId: {
    type: String,//指标id
    require: false
  },
  showType: {
    type: String,//指标类型
    require: false
  },
  title: {
    type: String,//指标名称
    require: false
  },
  indexSubDesc: {
    type: String,//指标副标题
    require: false
  },
  theme: {
    type: String,//主题
    require: false
  },
  pageType: {
    type: String,//主题
    require: false,
    default: 'report'
  },
  cycle_type: {
    type: String,//主题
    require: false,
    default: 'report'
  },
  business_platform: {
    type: String,//主题
    require: false,
    default: 'report'
  },
  compareQueryValue: {
    type: String,//主题
    require: false,
    default: 'report'
  },
  dataItemList: {
     type: Array,  //数据项
     require: false
  },
  dataConditionList: {
    type: Array,  //数据条件
    require: false
  },
  cardInfo: {
    type: Object,
    required: true,
  },
  cardHeaderParams: {
    type: Object,
    default: () => {
      return {}
    }
  }
})

import {
  getCalcHomePageIndexValue,
  getCalcIndexValue,
  calcConfigIndexValue
} from '@/api/dataIndex';
import {getTableSubThemeColor} from "@/utils/report/element";
import {storeToRefs} from "pinia";
import {useMainStore, useScreenStore, useSlidesStore} from "@/store/report";
import { dataConditionList } from "@/mocks/dataItemConfig";
const mainStore = useMainStore()
const indexValue=ref<any>([])  /** any - 指标值数组，每个元素包含label和value属性 */
const route = useRoute();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const { handleElement } = storeToRefs(useMainStore())

const {cardInfo,showType,business_platform}=props;

const { confirmSearchData,activeElementIdList } = storeToRefs(mainStore)
const {canvasScalePercentage} = useScaleCanvas()

const computedIsCollapse = computed(() => props.cardInfo)

const { screening } = storeToRefs(useScreenStore())

const cardTitleFontSize=ref((canvasScalePercentage.value.slice(0,-1)/100)*16+'px')

const cardValFontSize=ref((canvasScalePercentage.value.slice(0,-1)/100)*28+'px')

const compareValFontSize=ref((canvasScalePercentage.value.slice(0,-1)/100)*12+'px')

const  backgroundSizeVal=ref((canvasScalePercentage.value.slice(0,-1)/100)*20+'px')

const cardSubTitleFontSize=ref((canvasScalePercentage.value.slice(0,-1)/100)*14+'px')



const cycleValue=computed(() => props.cycle_type)//周期值
const businessPlatformVal=computed(() => props.business_platform)//业务平台
const compareQueryVal=computed(() => props.compareQueryValue)
const compareLabel = ref("");

const { compare_type } = toRefs<any>(proxy?.useDict("compare_type")); // any - 比较类型字典，包含label和value属性

const  isEdit=ref(route.params.type!=='see')

const cardDataLoading=ref(false)

/**
 * 获取指标值数据
 * @param cardList - 卡片信息对象，包含dataConditionList等属性
 */
const getDataIndexValue=async(cardList:any)=>{
  indexValue.value=[];
  compareLabel.value = "";
  cardDataLoading.value=true;
  let valueList = [];
  cardList.dataConditionList.forEach((item:any) => { // any - 数据条件项，包含field、operator、value等属性 /** any 为对象 */
     let value = {};
     if(item.conditionType === '0') {
       value = {"type": item.conditionType, "field": item.conditionField, "value": item.cycle_condition_type};
     } else if(item.conditionType === '1') {
      value = {"type": item.conditionType, "field": item.conditionField, "value": item.business_platform};
     } else if(item.conditionType === '2') {
      value = {"type": item.conditionType, "field": item.conditionField, "value": item.compareQueryValue};
      compareLabel.value = item.compareQueryValue;
     }
     valueList.push(value);
  });

  let params={};
  const params1={
    indexId:cardList.indexId,
    queryList: valueList
  }

  const params2 = {
     'indexCardType': cardList.showType,
     queryList: valueList,
     'dataItemList': cardList.dataItemList,
     'dataConditionList': cardList.dataConditionList
  }

  if(props.pageType !== 'config') {
    params=params1;
  } else {
    params=params2;
  }

 //将对象转换成label value格式
  /**
   * 将键值对转换为label-value格式
   * @param obj - 输入的键值对对象
   * @returns 转换后的label-value数组
   */
  const  convertKeysAndValuesToLabelValue=(obj:any)=> {
    return Object.keys(obj).filter(key => key!=='period').map(key => ({ label: key, value: obj[key] }));
  }


  const res = props.pageType==='index'?
       await getCalcHomePageIndexValue(params) : props.pageType==='config'?
       await calcConfigIndexValue(params) : await getCalcIndexValue(params);

  if (res.code == 200 && res.data.length>0) {
    if(res.data[0].value && res.data[0].value === '有多个符合条件的查询结果数据，无法正常显示') {
       emit('cardResult', "2");
    } else {
       emit('cardResult', "1");
    }
    let periodDesc = res.data.length > 0 ? `周期：${res.data[0].period}` : null;

    if(showType==='4'||showType==='3'){
      const cardData=res.data;
      console.log(showType,'--cardData---',cardData)
      let newData:any=[]; // any - 新数据数组，用于存储转换后的数据
      if(cardData.length>0){
        cardData.forEach((item:any)=>{ // any - 卡片数据项，包含多个键值对
          newData.push(convertKeysAndValuesToLabelValue(item))
        })
        indexValue.value=newData
        console.log(showType,'--indexValue.value---',indexValue.value)
      }
    }
    else{
      indexValue.value.push(...convertKeysAndValuesToLabelValue(res.data[0]));
      if(showType==='2'){
      let tempVal=[];
      const newIndxVal=indexValue.value;
        newIndxVal.forEach((item:any,index:number)=>{ // any - 指标值项，包含label和value属性
           if(item.label==='COMPAREVALUE'){
            tempVal.push(newIndxVal[index])
           }
           else{
             tempVal.push(item)
         }
        })
        indexValue.value=tempVal
        console.log('showType2---',indexValue.value,'tempVal===',tempVal)
      }
    }
    emit('changePeriodDesc', {periodDesc, cardi: cardInfo.i})
  } else if(res.code == 200 && res.data.length === 0) {
    emit('cardResult', "1");
  }
  else {
    emit('cardResult', "2");
  }
  cardDataLoading.value=false
}

const compareQueryLabel=()=>{
  let label="";
  if(compare_type.value.length>0){
    compare_type.value.forEach((item:any)=>{ // any - 比较类型项，包含label和value属性

       if(item.value===compareLabel.value){
        label=item.label
       }
    })
  }
  return label
}

watch(()=>canvasScalePercentage.value, (val) => {
  cardTitleFontSize.value= (val.slice(0,-1)/100)*16+'px';
  cardValFontSize.value= (val.slice(0,-1)/100)*28+'px';
  compareValFontSize.value= (val.slice(0,-1)/100)*12+'px';
  backgroundSizeVal.value= (val.slice(0,-1)/100)*20+'px';
  cardSubTitleFontSize.value= (val.slice(0,-1)/100)*14+'px';

},{deep:true})

watch(()=>indexValue.value, (val) => {
  indexValue.value=val
},{deep:true})

const getDataIndexValueExpose = ()=>{
  getDataIndexValue(cardInfo)
}

defineExpose({getDataIndexValueExpose})

watch(props.cardInfo.dataConditionList, async (val) => {
  if(props.pageType !== 'config') {
      await getDataIndexValue(props.cardInfo)
      cardDataLoading.value=false;
  }
},{deep:true});

watch(cycleValue, (val) => {
  if(props.pageType !== 'config') {
    getDataIndexValue(props.cardInfo).finally(() => {
    cardDataLoading.value=false
  })
  }
})
watch(businessPlatformVal, (val) => {
  if(props.pageType !== 'config') {
    getDataIndexValue(props.cardInfo).finally(() => {
    cardDataLoading.value=false
  })
  }
})
watch(compareQueryVal, (val) => {
  if(props.pageType !== 'config') {
    getDataIndexValue(props.cardInfo).finally(() => {
    cardDataLoading.value=false
   })
  }
})


onMounted( async() => {
  if(props.pageType !== 'config') {
    cardDataLoading.value=false
    const cardInfoCopy = {...cardInfo};
    if (props.cardHeaderParams) {
      cardInfoCopy.cycle_type = props.cardHeaderParams.cycleValue;
    }
    await getDataIndexValue(cardInfoCopy);
  }

});
</script>
<style lang="scss" scoped>
.theme-blue,.theme-black,.theme-pink,.theme-green,.theme-orange{
  height: 100%;
  border: 1px solid #dfdfdf;
  box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
}
.theme-blue{
  border-left:4px solid #1E62FF;
  .card-title{
    color: #1E62FF;
  }
  //background: linear-gradient(180deg, rgba(228, 237, 255, 1) 0%, rgba(228, 237, 255, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
}
.theme-black{
  //background: linear-gradient(180deg, rgba(235, 235, 235, 1) 0%, rgba(235, 235, 235, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
  border-left:4px solid #666;
  .card-title{
    color: #666;
  }
}
.theme-pink{
  //background: linear-gradient(180deg, rgba(255, 231, 236, 1) 0%, rgba(255, 231, 236, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
  border-left:4px solid #FF0000;
  .card-title{
    color: #FF0000;
  }
}
.theme-green{
  border-left:4px solid #00923F;
  .card-title{
    color: #00923F;
  }
}
.theme-orange{
  border-left:4px solid #EA9A20;
  .card-title{
    color: #EA9A20;
  }
}
.card-title{
  text-align: left;
  font-size: 16px;
  color: #666;
  padding: 0 0 0 4%;
  height: 30%;
  display: flex;
  align-items: center;
  //&.card-title-2,&.card-title-1,&.card-title-4,&.card-title-3{padding-bottom: 20px;}

}
.card-type-0{
  .index-value{
    font-size: 36px;
    color: #333;
  }
}
.index-value{
  font-weight: 650;
  font-style: normal;
  font-size: 28px;
  text-align: center;
  width: 100%;
  display: inline-block;
  &.drop {
    margin-top: 10px;
    font-weight: 400;
    font-size: 16px;
  }
}
.subTitle{
  text-align: center;
  font-size: 14px;
  margin-bottom: 5px;
}
.card-type-2{
  font-size: 18px;
  color: rgba(0, 0, 0, 0.85);
  p.index-value{
    margin-bottom: 0;
  }
  .compart-value{
    margin-top: 10px;
    display: flex;
    justify-content: center;
  }
}
.card-type-3{
  display: flex;
  justify-content: center;
  text-align: center;
  .card-type-item-3{
    width: 50%;
  }
}
.no-card-data{
  text-align: center;
  font-size: 34px;
  &.card-noData-1{
    display: flex;
    align-items: center;
    height: 50%;
    flex-wrap: wrap;
    width: 100%;
    justify-content: center;
    .subTitle{
      margin-bottom:0!important
    }
    span{
      margin-top:-10px;
    }
    p,span{
       width:100%
    }
  }
  &.card-noData-4{padding-top:3%;}
}
.card-type-3{
  //padding-top:2%;
}
.compart-value{
  text-align: center;
  p:nth-child(2){
    margin: 0;
  }
  span:nth-child(1){
    font-size: 12px;
  }
  span:nth-child(2){
    font-size: 20px;
   // color: #333;
    font-weight: bold;
  }
}
.card-type-4{
  display: flex;
  text-align: center;
  .itemNum1{
    //.index-value{padding:1.8% 0!important}
  }
  .itemNum2{
    //.index-value{padding:3% 0!important}
  }
  //p{margin-bottom: 3px;}
  .index-value{
    padding:0;
    line-height: 38px;
    margin-bottom: 0;
  }
}

.compareQueryLabel{
  font-size: 12px;
  margin-top:3px;
}
.text-blod{
  //font-size: 12px!important;
  padding-left:22px;
  font-weight: bold;
  color:#09AD61;
  display: inline-flex;
  align-items: center;
  background: url("../../../assets/report/indicator/arrowUp.svg") left -1px no-repeat;
  background-size: 20px 20px;
  &.noArrow{
    background: none;
    padding-left:0;
    color: #666!important;
    position: relative;
    top: 0;
    span{
      position: relative;
      top:1px;
      color: #666;
    }
  }
  &.dataDown{
    color: #f00;
    background: url("../../../assets/report/indicator/arrowDown.svg") left -1px no-repeat;
    background-size: 20px 20px;
  }
  &.dataDown.noArrow{
    background: none;
    padding-left:0;
  }


}
.cardText13{
  .card-type-4 .index-value{
    padding:1% 0!important;
    line-height: inherit;
  }
}
.cardText12{
  .indexLabel3{
    //font-size: 12px;
  }
  .no-card-data{
    //font-size: 24px;
  }
  .index-value{
    //font-size: 16px;
  }
  .card-title.card-title-4{
    //padding-bottom: 10px
  }
  .card-title.card-title-2{
    //padding-bottom: 15px;

  }
  .card-type-4 p{
    margin-bottom: 0;
    line-height: 22px;
  }
  .card-title.card-title-0{
    //padding-bottom: 11%;
  }
  .card-title.card-title-1{
    //padding-bottom:15px;
  }
  .text-blod{
    font-size: 14px;
  }
  .card-type-2{
    padding-top:0
  }
  .compart-value span{
    font-size: 12px;
  }
  .card-type-2 p.index-value{
    //margin-bottom: 4px;
  }
}
.cardText13 .card-type-4 {
  .itemNum1 .index-value{
    padding: 1% 0 !important;
}}
.card-title.card-title-0{
  padding: 0 0 0 4%;
}
.card-item{
  .index-min-con{
    height: 70%;
    display: flex;
    align-items: center;
    justify-content: center;
    &.index-min-con-1{
      margin-top:-5px;
      .subTitle{
        margin-bottom:5px;
      }
    }
    &.index-min-con-2{
      height: 67%;
    }
    p{
      margin-bottom: 0;
    }
  }
  &.theme-blue.selected{
    border-top:1px solid #1D62FF;
    border-right:1px solid #1D62FF;
    border-bottom:1px solid #1D62FF;
  }
  &.theme-pink.selected{
    border-top:1px solid #FF0000;
    border-right:1px solid #FF0000;
    border-bottom:1px solid #FF0000;
  }
  &.theme-black.selected{
    border-top:1px solid #666;
    border-right:1px solid #666;
    border-bottom:1px solid #666;
  }
  &.theme-green.selected{
    border-top:1px solid #00923F;
    border-right:1px solid #00923F;
    border-bottom:1px solid #00923F;
  }
  &.theme-orange.selected{
    border-top:1px solid #EA9A20;
    border-right:1px solid #EA9A20;
    border-bottom:1px solid #EA9A20;
  }
}
.card-item .card-title.card-title-1{
  //padding-bottom: 11%;
}
.card-item .card-title.card-title-2{
  //padding-bottom: 7%;
}
.card-item .card-title.card-type-4 .no-card-data,.card-item .card-title.card-type-2 .no-card-data{
  padding-top:5%;
}
.compareLabel{
  font-size: 16px;
  color: #666;
  //line-height: 22px;
}
.cardText12{
  .compareLabel {
    font-size: 12px;
    line-height:inherit;
  }
}
.cardText13{
  .card-title.card-title-4{
   // padding-bottom: 15px;
  }
  .indexLabel3{
    //font-size: 12px;
  }
}
.cardText15{
  .card-title-4{
    .index-value{
      line-height: 16px;
    }
  }
  .card-title.card-title-4,.compareLabel,.card-title.card-title-2,.card-title.card-title-1，,.card-title.card-title-3{ font-size: 12px;}
  .index-value{
    font-size: 14px;
    line-height: inherit;
  }

  .card-title.card-title-2,.card-title.card-title-4,.card-title.card-title-3{
    padding-top: 6px;
    padding-bottom: 6px;
  }
  .indexLabel3{
    //font-size: 12px;
  }
  //.card-title.card-title-3{ padding-bottom: 10px; }
}
.cardText13{
  //.card-title.card-title-2{padding-bottom: 15px}
  //.card-title.card-title-3{padding-bottom: 15px}
}

.indexLabel3{
  display:inline-block;
  //font-size: 16px;
  color: #666;
  margin-bottom: 3%;
}

</style>
