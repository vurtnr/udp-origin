<template>
  <div>
    <div class="chart-list">
      <span class="com-title">图表组件</span>
      <ul>
        <li v-for="item in chartsList">
          <!--      {{ item.title }}-->
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="item.title">
            <svg class="icon svg-icon" aria-hidden="true" @click="addCompToCanvas(item)">
              <use :xlink:href="`#icon-${item.name}`"></use>
            </svg>
          </Tooltip>
        </li>
      </ul>
    </div>
    <div class="chart-list assist-com-list">
      <span class="com-title">辅助组件</span>
      <ul>
        <li v-for="item in comOtherList">
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="item.title">
            <svg class="icon svg-icon" aria-hidden="true" @click="addCompToCanvas(item)">
              <use :xlink:href="`#icon-${item.name}`"></use>
            </svg>
          </Tooltip>
        </li>
      </ul>
    </div>
  </div>

</template>
<script setup>

import {ref} from "vue";

const emits = defineEmits(['addCompToCanvas']);

const chartsList = ref([
  {
    id: '1', name: 'EColumn', title: '基础柱状图',
    x: 0, y: 0, w: 12, h: 10, i: '1', static: false, minW: 2, minH: 2, isOne: false,
    info: {
      title: '基础柱状图',
      dataSetId:null,
      dimId:[],
      dimName:"",
      kpi: [{label:"",value:"",yAxisIndex:0}],
      yAxisIndexList:[{"label":"轴",value:0,unit:""}],
      isRotate:false,
      xAixsTextNum:10,
      isTags:false,
      compare:[],
      condition: []
    },
  },
  // {
  //   id: '2', name: 'EStackColumn', title: '堆积柱图',
  //   x: 0, y: 0, w: 6, h: 5, i: '2', static: false, minW: 4, minH: 2, isOne: false,
  //   info: {},
  // },
  {
    id: '2', name: 'EColumnLine', title: '柱线图',
    x: 0, y: 0, w: 12, h: 10, i: '3', static: false, minW: 2, minH: 2, isOne: false,
    info: {
      title: '基础柱状图',
      dataSetId:null,
      dim:[],
      kpi: [{label:"",value:"",yAxisIndex:0,type:'bar'}],
      dimName:"",
      yAxisIndexList:[{"label":"轴",value:0,unit:""}],
      isRotate:false,
      xAixsTextNum:10,
      isTags:false,
      compare:[],
      condition: []
    },
  },
  {
    id: '3', name: 'ETable', title: '表格',
    x: 0, y: 0, w: 12, h: 10, i: '4', static: false, minW: 2, minH: 2, isOne: false,
    info: {title: '表格',dataSetId:null,columnName:[],columnList:[],condition: []},
  },
  {
    id: '4', name: 'Ebar', title: '条形图',
    x: 0, y: 0, w: 12, h: 10, i: '4', static: false, minW: 2, minH: 2, isOne: false,
    info: {title: '条形图',dataSetId:null,dim:[], dimName:"",kpi: [{label:"",value:"",isTags:false,yAxisIndex:0}],unit:"",compare:[], condition: []},
  },
  {
    id: '5', name: 'ELine', title: '折线图',
    x: 0, y: 0, w: 12, h: 10, i: '5', static: false, minW: 2, minH: 2, isOne: false,
    info: {title: '折线图',dataSetId:null,dim:[], dimName:"",kpi: [{label:"",value:"",yAxisIndex:0}],isTags:false, yAxisIndexList:[{"label":"轴",value:0,unit:""}],isRotate:false,xAixsTextNum:10,compare:[], condition: []},
  },
  {
    id: '6', name: 'ELineArea', title: '面积图',
    x: 0, y: 0, w: 12, h: 10, i: '6', static: false, minW: 2, minH: 2, isOne: false,
    info: {title: '面积图',dataSetId:null,dim:[], dimName:"",kpi: [{label:"",value:"",yAxisIndex:0}],isTags:false,yAxisIndexList:[{"label":"轴",value:0,unit:""}],isRotate:false,xAixsTextNum:10,compare:[], condition: []},
  },
  {
    id: '7', name: 'EPie', title: '饼图',
    x: 0, y: 0, w: 12, h: 10, i: '7', static: false, minW: 2, minH: 2, isOne: false,
    info: {title: '饼图',dataSetId:null,sectorGroupField:'',sectorGroupName:'',sectorValueField:'',sectorValueName:'',isTags:false,unit:"",condition: []},
  },
  {
    id: '8', name: 'ECircular', title: '环形图',
    x: 0, y: 0, w: 12, h: 10, i: '8', static: false, minW: 2, minH: 2, isOne: false,
    info: {title: '环形图',dataSetId:null,sectorGroupField:'',sectorValueField:'',isTags:false,unit:"",condition: []},
  },
  {
    id: '9', name: 'TopRank', title: '排行榜',
    x: 0, y: 0, w: 5, h: 4, i: '8', static: false, minW: 2, minH: 2, isOne: false,
    info: {title: '排行榜',dataSetId:null,rankFiled:'',rankFiledName:'',measureFiled:'',measureFiledName:'',arrowFiled:'',arrowFiledName:'',unit:'',rankNum:5,rankNumName:'',rateName:'',condition: []},
  },
  {
    id: '10', name: 'Card', title: '数值卡',
    x: 0, y: 0, w: 3, h: 3, i: '8', static: false, minW: 2, minH: 2, isOne: false,
    info: {title: '数组卡',dataSetId:null,mainFiled:null,mainFiledName:"",referenceFiled:null,referenceFiledName:"",referenceTitle:'',unit:"",condition: [],isReference:'1'},
  },
  {
    id: '11', name: 'CardWithPie', title: '数值饼图组合卡片',
    x: 0, y: 0, w: 4, h: 4, i: '8', static: false, minW: 2, minH: 2, isOne: false,
    info: {
      title: '数值饼图组合卡片',dataSetId:null,mainFiled:null,mainFiledName:"",referenceFiled:null,referenceFiledName:"",referenceTitle:'',unit:"",condition: [],isReference:'1',
      dataSetChartId:null,sectorGroupField:'',sectorValueField:'',sectorGroupName:'',sectorValueName:''
    },
  },
  {
    id: '12', name: 'CardWithBar', title: '数值柱图组合卡片',
    x: 0, y: 0, w: 4, h: 3, i: '8', static: false, minW: 2, minH: 2, isOne: false,
    info: {
      title: '数值柱图组合卡片',dataSetId:null,mainFiled:null,mainFiledName:"",referenceFiled:null,referenceFiledName:"",referenceTitle:'',unit:"",condition: [],isReference:'1',
      dataSetChartId:null,kpi: {label:'',value:''},chartDimId:'',chartDimName:null}
  },
  {
    id: '13', name: 'CardWithLine', title: '数值线图组合卡片',
    x: 0, y: 0, w: 4, h: 3, i: '8', static: false, minW: 2, minH: 2, isOne: false,
    info: {
      title: '数值线图组合卡片',dataSetId:null,mainFiled:null,mainFiledName:"",referenceFiled:null,referenceFiledName:"",referenceTitle:'',unit:"",condition: [],isReference:'1',
      dataSetChartId:null,kpi: {label:'',value:''},chartDimId:'',chartDimName:null}
  },
  {
    id: '14', name: 'Progress', title: '进度条',
    x: 0, y: 0, w: 8, h: 3, i: '8', static: false, minW: 2, minH: 1, isOne: false,
    info: {title: '进度条',dataSetId:'', dimName:"",targetField:null,targetFieldName:null,achieveField:null,achieveFieldName:null,achieveRateField:null,achieveRateFieldName:null,unit:"",condition: []},
  },
])

const comOtherList = ref([
  {
    id: '1', name: 'Text', title: '文本',
    x: 0, y: 0, w: 12, h: 1, i: '1', static: false, minW: 1, minH: 1, isOne: false,
    info: { title: '文字' },
  }
])


const addCompToCanvas = (comp) => {
  emits('addCompToCanvas', comp);
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/variables.module.scss';
.chart-list{
  &.assist-com-list{
    svg{
     padding: 10px;
    }
  }
  ul{
    display: flex;
    flex-wrap: wrap;
    margin: 10px 0;
  }
  .com-title{
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #869399;
    &:before{
      content: "";
      display: inline-block;
      width: 6px;
      height: 6px;
      border-radius: 8px;
      background: var(--el-color-primary);
      margin-right: 5px;
    }
  }
  svg{
    width: 3.5em;
    height: 3.5em;
    border:1px solid #ddd;
    border-radius: 5px;
    cursor:pointer;
    outline: none;
    &:focus,&:hover{
      border: 1px solid var(--el-color-primary);
    }
  }
  li{
    width: 25%;
    padding:5px;
    text-align: center;
  }
}
</style>
