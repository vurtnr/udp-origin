<template>
  <!-- 指标卡片组件容器 -->
  <div class="card-item" :class="`card-item-${showType} theme-${theme} ${activeElementIdList.includes(cardInfo.id)?'selected':''}`" v-loading="cardDataLoading">
    <!-- 卡片标题 -->
    <div class="card-title" :class="`card-title-${showType}`">
      <el-tooltip class="box-item" effect="dark" :content="title" placement="top-end" v-if="$route.params.type == 'edit'">
        {{ title.length > 14 ? title.slice(0, 14) + '...' : title }}
      </el-tooltip>
      <span v-else>{{ title }}</span>
    </div>
    <!-- 无数据显示 -->
    <div class="no-card-data" :class="`card-noData-${showType}`" v-if="indexValue.length===0">
      <p v-if="showType==='1'" class="subTitle">{{ indexSubDesc }}</p>
      <span>--</span>
    </div>
    <!-- 有数据显示 -->
    <div v-else>
      <!-- 正常数据显示（非下架或错误状态） -->
      <ul
        v-if="(indexValue[0] && indexValue[0].value && indexValue[0].value !== '该指标卡已下架' && indexValue[0].value !== '有多个符合条件的查询结果数据，无法正常显示')
               || (indexValue[0][0] && indexValue[0][0].value && indexValue[0][0].value !== '有多个符合条件的查询结果数据，无法正常显示' && indexValue[0][0].value !== '该指标卡已下架')"
      >
        <!-- 类型0：基本指标显示 -->
        <template v-if="showType=='0'">
          <li v-for="item in indexValue" :key="item">
            <span class="index-value" :class="item.value == '该指标卡已下架' && 'drop'"> {{ item.value }}</span>
          </li>
        </template>
        <!-- 类型1：带副标题的指标显示 -->
        <li v-if="showType=='1'">
          <p class="subTitle">{{ indexSubDesc }}</p>
          <span v-for="(item,index) in indexValue" :key="`card-type-1${index}`" class="index-value"> {{ item.value }}</span>
        </li>
        <!-- 类型2：带比较维度的指标显示 -->
        <li v-if="showType=='2'">
          <div class="card-type-2">
            <p class="index-value">
              {{ indexValue[0].label === 'COMPAREVALUE' ? indexValue[1].value : indexValue[0].value }}
            </p>
            <p class="compart-value">
              <span>{{ compareQueryLabel() }}：</span>
              <!--              <span class="text-blod">{{indexValue[0].label==='COMPAREVALUE'?indexValue[0].value:indexValue[1].value}}</span>-->
              <span
                class="text-blod"
                v-if="indexValue[0].label==='COMPAREVALUE'"
                :class="{'dataDown':(indexValue[0].value).includes('-')}"
              >{{ indexValue[0].value }}</span
              >
              <span class="text-blod" :class="{'dataDown':(indexValue[1]?.value)?.includes('-')}" v-else>{{ indexValue[1]?.value }}</span>
            </p>
          </div>
        </li>
        <!-- 类型3：双列指标显示 -->
        <li v-if="showType=='3'" class="card-type-3">
          <div v-for="(item,index) in indexValue" :key="`card-type-3${index}`" class="card-type-item-3">
            <div v-for="(sitem,index) in item" :key="`card-type-3${index}`">
              <span class="indexLabel3">{{ sitem.label }}</span>
              <p class="index-value">{{ sitem.value }}</p>
            </div>
          </div>
        </li>
        <!-- 类型4：多列指标显示 -->
        <li v-if="showType=='4'" class="card-type-4">
          <div
            v-for="(item,index) in indexValue"
            :key="`card-type-4${index}`"
            :style="{width:100/(indexValue.length)+'%'}"
            :class="{'itemNum1':indexValue.length===1,'itemNum2':indexValue.length===2,'itemNum3':indexValue.length===3}"
          >
            <div>
              <div v-for="(sitem,index) in item" :key="`card-type-4${index}`">
                <div v-if="sitem.label!=='COMPAREVALUE'">
                  <span class="compareLabel">{{ sitem.label }}</span>
                  <p class="index-value">{{ sitem.value }}</p>
                </div>
              </div>
              <div class="compareQueryLabel" v-if="item.length>1">
                {{ compareQueryLabel() }}：
                <span
                  class="text-blod"
                  v-if="item[0].label==='COMPAREVALUE'"
                  :class="{'dataDown':(item[0].value).includes('-'),'noArrow':item[0].value==='--'||item[0].value==='0'||item[0].value===0}"
                ><span>{{ item[0].value }}</span></span
                >
                <span
                  class="text-blod"
                  :class="{'dataDown':(item[1]?.value)?.includes('-'),'noArrow':item[1]?.value==='--'||item[1]?.value==='0'||item[0].value===0}"
                  v-else
                >{{ item[1]?.value }}</span
                >
              </div>
            </div>
          </div>
        </li>
      </ul>
      <!-- 异常数据显示（下架或错误状态） -->
      <ul v-else>
        <li>
          <span class="index-value drop"> {{ indexValue[0].value ? indexValue[0].value : indexValue[0][0].value }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
<script lang="ts" setup>
// 导入Vue核心API
import {ComponentInternalInstance, defineEmits, PropType, watch, ref, computed, onMounted, getCurrentInstance, toRefs} from "vue";
import {PPTElementOutline} from "@/types/report/slides";

// 定义组件事件
const emit = defineEmits(['chooseCard', "cardResult", 'changePeriodDesc'])
// 定义组件属性
const props = defineProps({
  indexId: {
    type: String,//指标id
    require: false
  },
  showType: {
    type: String,//指标显示类型（0-4）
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
  cycle_type: {
    type: String,//周期值
    require: false
  },
  business_platform: {
    type: String,//业务平台
    require: false
  },
  compareQueryValue: {
    type: String,//比较维度
    require: false
  },
  theme: {
    type: String,//主题（blue/black/pink/green/orange）
    require: false
  },
  pageType: {
    type: String,//页面类型
    require: false,
    default: 'report'
  },
  dataItemList: {
    type: Array,  //数据项列表
    require: false
  },
  dataConditionList: {
    type: Array,  //数据条件列表
    require: false
  },
  cardInfo: {
    type: Object,//卡片信息对象
    required: true,
  },
  cardHeaderParams: {
    type: Object,//卡片头部参数
    default: () => {
      return {}
    }
  }
})

// 导入指标数据API
import {
  getCalcHomePageIndexValue,
  getCalcIndexValue,
  calcConfigIndexValue
} from '@/api/dataIndex';
// 导入工具函数
import {getTableSubThemeColor} from "@/utils/report/element";
// 导入Pinia相关API
import {storeToRefs} from "pinia";
// 导入报表相关状态管理
import {useMainStore, useSlidesStore} from "@/store/report";

// 初始化主状态管理
const mainStore = useMainStore()
// 指标值数据
const indexValue = ref<any>([])

// 获取组件实例
const {proxy} = getCurrentInstance() as ComponentInternalInstance;

// 从主状态管理获取元素处理函数
const {handleElement} = storeToRefs(useMainStore())

// 解构props
const {cardInfo, showType, business_platform} = props;

// 从主状态管理获取搜索确认和活动元素ID列表
const {confirmSearchData, activeElementIdList} = storeToRefs(mainStore)

// 计算属性：卡片信息
const computedIsCollapse = computed(() => props.cardInfo)

// 计算属性：周期值
const cycleValue = computed(() => props.cycle_type)//周期值
// 计算属性：业务平台
const businessPlatformVal = computed(() => props.business_platform)//业务平台
// 计算属性：比较维度
const compareQueryVal = computed(() => props.compareQueryValue)//比较维度

// 获取比较类型字典
const {compare_type} = toRefs<any>(proxy?.useDict("compare_type"));

// 卡片数据加载状态
const cardDataLoading = ref(false)

/**
 * 获取指标值数据
 * @param cardList 卡片信息列表
 */
const getDataIndexValue = async (cardList: any) => { /** any 为数组 */
  // 清空指标值
  indexValue.value = [];
  // 设置加载状态
  cardDataLoading.value = true

  // 构建查询参数
  let params = {
    indexId: cardList.indexId, queryList: [
      {
        "type": "0", // 周期条件类型
        "field": cardList.dataConditionList.find(item=>item.conditionType==='0').conditionField,
        "value": cardList.cycle_type,
      }]
  };

  // 遍历数据条件列表，添加额外查询条件
  cardList.dataConditionList.forEach((item: any) => { /** any 为对象 */
    if (item.conditionType === '1') { // 业务平台条件
      params.queryList.push({
        "type": item.conditionType,
        "field": item.conditionField,
        "value": item.business_platform||item.defaultValue
      });
    } else if (item.conditionType === '2') { // 比较维度条件
      params.queryList.push({
        "type": item.conditionType,
        "field": item.conditionField||item.defaultValue,
        "value": item.compareQueryValue||item.defaultValue
      });
    }
  });

  // 将对象转换为label-value格式
  const convertKeysAndValuesToLabelValue = (obj: any) => { /** any 为对象 */
    return Object.keys(obj).filter(key => key !== 'period').map(key => ({label: key, value: obj[key]}));
  }

  console.log('首页查询指标卡数据',params)
  // 调用API获取指标值
  const res = await getCalcIndexValue(params);

  // 处理API返回结果
  if (res.code == 200 && res.data.length > 0) {
    // 处理异常数据情况
    if (res.data[0].value && res.data[0].value === '有多个符合条件的查询结果数据，无法正常显示') {
      emit('cardResult', "2"); // 发送错误结果事件
    } else {
      emit('cardResult', "1"); // 发送成功结果事件
    }

    // 根据显示类型处理数据格式
    if (showType === '4' || showType === '3') {
      const cardData = res.data;
      let newData: any = [];
      if (cardData.length > 0) {
        cardData.forEach((item: any) => { /** any 为对象 */
          newData.push(convertKeysAndValuesToLabelValue(item))
        })
        indexValue.value = newData
      }
    } else {
      indexValue.value = convertKeysAndValuesToLabelValue(res.data[0]);
      // 类型2特殊处理，确保比较值在正确位置
      if (showType === '2') {
        let tempVal = [];
        const newIndxVal = indexValue.value;
        newIndxVal.forEach((item: any, index: number) => { /** any 为对象 */
          if (item.label === 'COMPAREVALUE') {
            tempVal.push(newIndxVal[index])
          } else {
            tempVal.push(item)
          }
        })
        indexValue.value = tempVal
      }
    }
  } else if (res.code == 200 && res.data.length === 0) {
    emit('cardResult', "1"); // 无数据但请求成功
  } else {
    emit('cardResult', "2"); // 请求失败
  }

  // 关闭加载状态
  cardDataLoading.value = false
}

/**
 * 获取比较查询标签
 * @returns 比较维度标签（同比/环比/同差/环差）
 */
const compareQueryLabel = () => {
  let label = "";
  // yoy 同比 mom 环比 spd 同差 ppd 环差
  switch (cardInfo.dataConditionList.find(i => i.conditionType === '2')?.defaultValue) {
    case 'yoy':
      label = '同比';
      break;
    case 'mom':
      label = '环比';
      break;
    case 'spd':
      label = '同差';
      break;
    case 'ppd':
      label = '环差';
      break;
  }
  return label
}

/**
 * 监听指标值变化
 */
watch(indexValue.value, (val) => {
  indexValue.value = val
})

/**
 * 监听周期值变化，重新获取数据
 */
watch(() => cycleValue, (val) => {
  getDataIndexValue(props.cardInfo).finally(() => {
    cardDataLoading.value = false
  })
}, {deep: true});

/**
 * 监听业务平台变化，重新获取数据
 */
watch(businessPlatformVal, (val) => {
  getDataIndexValue(props.cardInfo).finally(() => {
    cardDataLoading.value = false
  })
})

/**
 * 监听比较维度变化，重新获取数据
 */
watch(compareQueryVal, (val) => {
  getDataIndexValue(props.cardInfo).finally(() => {
    cardDataLoading.value = false
  })
})

/**
 * 组件挂载后执行
 */
onMounted(async () => {
  cardDataLoading.value = false
  // 复制卡片信息
  const cardInfoCopy = {...cardInfo};
  // 如果有卡片头部参数，使用其周期值
  if (props.cardHeaderParams) {
    cardInfoCopy.cycle_type = props.cardHeaderParams.cycleValue;
    await getDataIndexValue(cardInfoCopy);
  }

});
</script>
<style lang="scss" scoped>
// 主题样式 - 所有主题通用样式
.theme-blue, .theme-black, .theme-pink, .theme-green, .theme-orange {
  height: 100%;
  border: 1px solid #dfdfdf;
  box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
}

// 主题样式 - 蓝色主题
.theme-blue {
  border-left: 4px solid #1E62FF;

  .card-title {
    color: #1E62FF;
  }

  //background: linear-gradient(180deg, rgba(228, 237, 255, 1) 0%, rgba(228, 237, 255, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
}

// 主题样式 - 黑色主题
.theme-black {
  //background: linear-gradient(180deg, rgba(235, 235, 235, 1) 0%, rgba(235, 235, 235, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
  border-left: 4px solid #666;

  .card-title {
    color: #666;
  }
}

// 主题样式 - 粉色主题
.theme-pink {
  //background: linear-gradient(180deg, rgba(255, 231, 236, 1) 0%, rgba(255, 231, 236, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
  border-left: 4px solid #FF0000;

  .card-title {
    color: #FF0000;
  }
}

// 主题样式 - 绿色主题
.theme-green {
  border-left: 4px solid #00923F;

  .card-title {
    color: #00923F;
  }
}

// 主题样式 - 橙色主题
.theme-orange {
  border-left: 4px solid #EA9A20;

  .card-title {
    color: #EA9A20;
  }
}

// 卡片标题样式
.card-title {
  text-align: left;
  font-size: 16px;
  color: #666;
  padding: 18px 0 11% 4%;
  line-height: 22px;

  &.card-title-2, &.card-title-1, &.card-title-4, &.card-title-3 {
    padding-bottom: 20px;
  }

}

// 类型0卡片样式
.card-type-0 {
  .index-value {
    font-size: 36px;
    color: #333;
  }
}

// 指标值基础样式
.index-value {
  font-weight: 650;
  font-style: normal;
  font-size: 28px;
  text-align: center;
  width: 100%;
  display: inline-block;

  &.drop {
    margin-top: 10px;
    font-weight: 400;
    font-size: 16px !important;
  }
}

// 副标题样式
.subTitle {
  text-align: center;
  font-size: 14px;
  margin-bottom: 5px;
}

// 类型2卡片样式
.card-type-2 {
  font-size: 18px;
  color: rgba(0, 0, 0, 0.85);
  padding: 5px 0 0 16px;

  p.index-value {
    margin-bottom: 10px;
  }
}

// 类型3卡片样式
.card-type-3 {
  display: flex;
  justify-content: center;
  text-align: center;

  .card-type-item-3 {
    width: 50%;
  }
}

// 无数据显示样式
.no-card-data {
  text-align: center;
  font-size: 34px;

  &.card-noData-4 {
    padding-top: 3%;
  }
}

// 类型3卡片额外样式
.card-type-3 {
  padding-top: 2%;
}

// 比较值样式
.compart-value {
  text-align: center;

  p:nth-child(2) {
    margin: 0;
  }

  span:nth-child(1) {
    font-size: 12px;
  }

  span:nth-child(2) {
    font-size: 20px;
    // color: #333;
    font-weight: bold;
  }
}

// 类型4卡片样式
.card-type-4 {
  display: flex;
  text-align: center;

  .itemNum1 {
    //.index-value{padding:1.8% 0!important}
  }

  .itemNum2 {
    //.index-value{padding:3% 0!important}
  }

  //p{margin-bottom: 3px;}
  .index-value {
    padding: 0;
    line-height: 38px;
    margin-bottom: 0;
  }
}

// 比较查询标签样式
.compareQueryLabel {
  font-size: 12px;
}

// 文本加粗样式（带箭头）
.text-blod {
  font-size: 12px !important;
  padding-left: 22px;
  font-weight: bold;
  color: #09AD61;
  display: inline-flex;
  align-items: center;
  background: url("../../../assets/report/indicator/arrowUp.svg") left -1px no-repeat;
  background-size: 20px 20px;

  &.noArrow {
    background: none;
    padding-left: 0;
    color: #666 !important;
    position: relative;
    top: 0;

    span {
      position: relative;
      top: 1px;
      color: #666;
    }
  }

  &.dataDown {
    color: #f00;
    background: url("../../../assets/report/indicator/arrowDown.svg") left -1px no-repeat;
    background-size: 20px 20px;
  }

  &.dataDown.noArrow {
    background: none;
    padding-left: 0;
  }


}

// 文本大小13px样式
.cardText13 {
  .card-type-4 .index-value {
    padding: 1% 0 !important;
    line-height: inherit;
  }
}

// 文本大小12px样式
.cardText12 {
  .indexLabel3 {
    font-size: 12px;
  }

  .card-title {
    padding: 18px 0 6% 4%;
    //font-size: 12px;
  }

  .no-card-data {
    font-size: 24px;
  }

  .index-value {
    font-size: 16px;
  }

  .card-title.card-title-4 {
    padding-bottom: 10px
  }

  .card-title.card-title-2 {
    padding-bottom: 15px;

  }

  .card-type-4 p {
    margin-bottom: 0;
    line-height: 22px;
  }

  .card-title.card-title-0 {
    padding-bottom: 11%;
  }

  .card-title.card-title-1 {
    padding-bottom: 15px;
  }

  .text-blod {
    font-size: 14px;
  }

  .card-type-2 {
    padding-top: 0
  }

  .compart-value span {
    font-size: 12px;
  }

  .card-type-2 p.index-value {
    margin-bottom: 4px;
  }
}

// 文本大小13px类型4卡片样式
.cardText13 .card-type-4 {
  .itemNum1 .index-value {
    padding: 1% 0 !important;
  }
}

// 类型0卡片标题样式
.card-title.card-title-0 {
  padding: 18px 0 11% 16px;
}

// 卡片选中状态样式
.card-item {
  &.theme-blue.selected {
    border-top: 1px solid #1D62FF;
    border-right: 1px solid #1D62FF;
    border-bottom: 1px solid #1D62FF;
  }

  &.theme-pink.selected {
    border-top: 1px solid #FF0000;
    border-right: 1px solid #FF0000;
    border-bottom: 1px solid #FF0000;
  }

  &.theme-black.selected {
    border-top: 1px solid #666;
    border-right: 1px solid #666;
    border-bottom: 1px solid #666;
  }

  &.theme-green.selected {
    border-top: 1px solid #00923F;
    border-right: 1px solid #00923F;
    border-bottom: 1px solid #00923F;
  }

  &.theme-orange.selected {
    border-top: 1px solid #EA9A20;
    border-right: 1px solid #EA9A20;
    border-bottom: 1px solid #EA9A20;
  }
}

// 卡片标题额外样式
.card-item .card-title.card-title-1 {
  padding-bottom: 11%;
}

.card-item .card-title.card-title-2 {
  padding-bottom: 7%;
}

.card-item .card-title.card-type-4 .no-card-data, .card-item .card-title.card-type-2 .no-card-data {
  padding-top: 5%;
}

// 比较标签样式
.compareLabel {
  font-size: 16px;
  color: #666;
  //line-height: 22px;
}

// 文本大小12px比较标签样式
.cardText12 {
  .compareLabel {
    font-size: 12px;
    line-height: inherit;
  }
}

// 文本大小13px额外样式
.cardText13 {
  .card-title.card-title-4 {
    padding-bottom: 15px;
  }

  .indexLabel3 {
    font-size: 12px;
  }
}

// 文本大小15px样式
.cardText15 {
  .card-title-4 {
    .index-value {
      line-height: 16px;
    }
  }

  .card-title.card-title-4, .compareLabel, .card-title.card-title-2, .card-title.card-title-1，, .card-title.card-title-3 {
    font-size: 12px;
  }

  .index-value {
    font-size: 14px;
    line-height: inherit;
  }

  .card-title.card-title-2, .card-title.card-title-4, .card-title.card-title-3 {
    padding-top: 6px;
    padding-bottom: 6px;
  }

  .indexLabel3 {
    font-size: 12px;
  }

  .card-title.card-title-3 {
    padding-bottom: 10px;
  }
}

// 文本大小13px额外样式
.cardText13 {
  .card-title.card-title-2 {
    padding-bottom: 15px
  }

  .card-title.card-title-3 {
    padding-bottom: 15px
  }
}

// 类型3标签样式
.indexLabel3 {
  display: inline-block;
  font-size: 16px;
  color: #666;
  margin-bottom: 10px;
}
</style>
