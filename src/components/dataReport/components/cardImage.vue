<template>
  <!-- 指标卡片图片展示组件容器 -->
  <div class="card-item">
    <!-- 无数据显示 -->
    <div class="no-card-data" :class="`card-noData-${showType}`" v-if="dataItemList.length===0">
      <p v-if="showType==='1'" class="subTitle">{{dataItemList[0].itemName}}</p>
      <span>--</span>
    </div>
    <!-- 有数据显示 -->
    <div v-else>
      <ul>
        <!-- 类型0：基本指标显示（已脱敏） -->
        <template v-if="showType=='0'">
          <li v-for="item in dataItemList" :key="item"  class="card-type-0">
            <span class="index-value" :class="item.value == '该指标卡已下架' && 'drop'">****</span>
          </li>
        </template>
        <!-- 类型1：带副标题的指标显示（已脱敏） -->
        <li v-if="showType=='1'" class="card-type-1">
          <p class="subTitle">{{dataItemList[0].itemName}}</p>
          <span v-for="(item,index) in dataItemList" :key="`card-type-1${index}`" class="index-value">****</span>
        </li>
        <!-- 类型2：带同比的指标显示（已脱敏） -->
        <li v-if="showType=='2'"  class="card-type-2">
          <div>
            <p class="index-value">****</p>
            <p class="compart-value">
              <span>同比</span>
              <span class="text-blod">****</span>
            </p>
          </div>
        </li>
        <!-- 类型3：双列指标显示（已脱敏） -->
        <li v-if="showType=='3'" class="card-type-3" >
          <div v-for="(item, index) in dataItemList" :key="index"><span class="indexLabel3">{{item.itemName}}</span><p class="index-value">****</p></div>
        </li>
        <!-- 类型4：多列指标显示（已脱敏） -->
        <li v-if="showType=='4'" class="card-type-4">
          <div v-for="(item, index) in dataItemList" :key="index"  :style="{width:100/(dataItemList.length)+'%'}"  :class="{'itemNum1':dataItemList.length===1,'itemNum2':dataItemList.length===2,'itemNum3':dataItemList.length===3}">
            <span class="indexLabel3">{{item.itemName}}</span>
            <p class="index-value">****</p>
            <span>同比</span>
            <span class="text-blod">****</span>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
<script lang="ts" setup>
// 导入Vue核心API
import {ComponentInternalInstance, defineEmits, PropType, watch, onMounted} from "vue";

// 定义组件属性
const props = defineProps({
  showType: {
    type: String, //指标显示类型（0-4）
    require: false
  },
  title: {
    type: String, //指标名称
    require: false
  },
  dataItemList: {
     type: Array,  //数据项
     require: false
  }
})


/**
 * 组件挂载后执行
 */
onMounted( async() => {

});

</script>
<style lang="scss" scoped>
// 主题样式 - 所有主题通用样式
.theme-blue,.theme-black,.theme-pink,.theme-green,
.theme-orange{
  height: 100%;
  border: 1px solid #dfdfdf;
  box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.15);
  border-radius: 8px;
}
// 主题样式 - 蓝色主题
.theme-blue{
  border-left:4px solid #1E62FF;
  .card-title{
    color: #1E62FF;
  }
  //background: linear-gradient(180deg, rgba(228, 237, 255, 1) 0%, rgba(228, 237, 255, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
}
// 主题样式 - 黑色主题
.theme-black{
  //background: linear-gradient(180deg, rgba(235, 235, 235, 1) 0%, rgba(235, 235, 235, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
  border-left:4px solid #666;
  .card-title{
    color: #666;
  }
}
// 主题样式 - 粉色主题
.theme-pink{
  //background: linear-gradient(180deg, rgba(255, 231, 236, 1) 0%, rgba(255, 231, 236, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
  border-left:4px solid #FF0000;
  .card-title{
    color: #FF0000;
  }
}
// 主题样式 - 绿色主题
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
  padding: 18px 0 11% 4%;
  line-height: 22px;
  &.card-title-2,&.card-title-1,&.card-title-4,&.card-title-3{padding-bottom: 20px;}

}
// 类型0卡片样式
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
// 副标题样式
.subTitle{
  text-align: center;
  font-size: 14px;
  margin-bottom: 5px;
}
// 类型2卡片样式
.card-type-2{
  font-size: 18px;
  color: rgba(0, 0, 0, 0.85);
  padding: 5px 0 0 16px;
  p.index-value{
    margin-bottom: 10px;
  }
}
// 类型3卡片样式
.card-type-3{
  display: flex;
  justify-content: center;
  text-align: center;
  .card-type-item-3{
    width: 50%;
  }
}
// 无数据显示样式
.no-card-data{
  text-align: center;
  font-size: 34px;
  &.card-noData-4{padding-top:3%;}
}
.card-type-3{
  padding-top:2%;
}
// 比较值样式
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
// 类型4卡片样式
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

// 比较查询标签样式
.compareQueryLabel{
  font-size: 12px;
}
// 文本加粗样式（带箭头）
.text-blod{
  font-size: 12px!important;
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
// 文本大小13px样式
.cardText13{
  .card-type-4 .index-value{
    padding:1% 0!important;
    line-height: inherit;
  }
}
// 文本大小12px样式
// 文本大小12px比较标签样式
.cardText12{
  // 类型3标签样式
.indexLabel3{
    font-size: 12px;
  }
  .card-title{
    padding: 18px 0 6% 4%;
    //font-size: 12px;
  }
  .no-card-data{
    font-size: 24px;
  }
  .index-value{
    font-size: 16px;
  }
  .card-title.card-title-4{
    padding-bottom: 10px
  }
  .card-title.card-title-2{
    padding-bottom: 15px;

  }
  .card-type-4 p{
    margin-bottom: 0;
    line-height: 22px;
  }
  // 类型0卡片标题样式
.card-title.card-title-0{
    padding-bottom: 11%;
  }
  .card-title.card-title-1{
    padding-bottom:15px;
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
    margin-bottom: 4px;
  }
}
// 文本大小13px类型4卡片样式
.cardText13 .card-type-4 {
  .itemNum1 .index-value{
    padding: 1% 0 !important;
}}
.card-title.card-title-0{
  padding: 18px 0 11% 16px;
}
// 卡片选中状态样式
.card-item{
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
// 卡片标题额外样式
.card-item .card-title.card-title-1{
  padding-bottom: 11%;
}
.card-item .card-title.card-title-2{
  padding-bottom: 7%;
}
.card-item .card-title.card-type-4 .no-card-data,.card-item .card-title.card-type-2 .no-card-data{
  padding-top:5%;
}
// 比较标签样式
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
    padding-bottom: 15px;
  }
  .indexLabel3{
    font-size: 12px;
  }
}
// 文本大小15px样式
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
    font-size: 12px;
  }
  .card-title.card-title-3{ padding-bottom: 10px; }
}
.cardText13{
  .card-title.card-title-2{padding-bottom: 15px}
  .card-title.card-title-3{padding-bottom: 15px}
}

.indexLabel3{
  display:inline-block;
  font-size: 16px;
  color: #666;
  margin-bottom: 10px;
}

</style>
