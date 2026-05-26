<template>
  <!-- 数据指标选择组件 -->
  <div class="content">
    <!-- 分类标签和搜索区域 -->
    <div class="content-class">
      <el-radio-group v-model="tagId" size="large" @change="handleCheckClasses">
        <el-radio-button v-for="item in classTypeList" :key="item.id" :label="item.name" :value="item.id" />
      </el-radio-group>
      <el-input
        v-model.trim="queryParams.indexName"
        placeholder="请输入关键字"
        class="input-with-query"
        @keyup.enter="searchTableList"
        style="width: 180px;margin-left:auto"
      >
        <template #append>
          <el-button :icon="Search" @click="searchTableList" />
        </template>
      </el-input>
    </div>
    
    <!-- 内容主体区域 -->
    <div class="content-body">
      <!-- 标签搜索区域 -->
      <div class="content-body__search">
        <!-- 一级标签 -->
        <p>
          <span>一级标签：</span>
          <span v-if="tagId == '1'">
            <el-tag
              v-for="item in categoryLevel1List"
              :key="item.id"
              :class="(tagId1 === item.id && tagId1 !== '') || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id, '1')"
              >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel11List"
              :key="item.id"
              :class="(tagId1 === item.id && tagId1 !== '') || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id, '1')"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
        
        <!-- 二级标签 -->
        <p>
          <span>二级标签：</span>
          <span v-if="tagId == '1'">
            <el-tag
              v-for="item in categoryLevel2List"
              :class="(tagId2 === item.id && tagId2 !== '') || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2')"
              >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel12List"
              :class="(tagId2 === item.id && tagId2 !== '') || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2')"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
        
        <!-- 三级标签 -->
        <p v-if="tagId == '0'">
          <span>三级标签：</span>
          <span
            ><el-tag
              v-for="item in categoryLevel3List"
              :class="(tagId3 === item.id && tagId3 !== '') || (item.id == '' && level3All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '3')"
              >{{ item.name }}</el-tag
            ></span
          >
        </p>
      </div>
      
      <!-- 指标列表区域 -->
      <div
        class="content-body__list"
        :class="[reportList.length == 0 ? 'empty' : '',tagId == '0' ? 'height2':'height1']"
        v-loading="reportListLoading"
      >
        <!-- 指标卡片列表 -->
        <ul class="card-index-list" v-infinite-scroll="load" :infinite-scroll-distance="20" v-if="reportList.length > 0">
          <li v-for="(item,index) in reportList" @click="chooseCardType(item)" :key="index">
            <div class="card-wrap-bg">
              <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="item.indexName">
                <p class="mar-bom-0">{{ item.indexName.slice(0, 10) + '...' }}</p>
              </Tooltip>
              <div>
                <div class="scalc-card  card-index-info">
                  <div class="index-card-name">
                    {{ 
                      item.indexCardName.length > 10 ? `${item.indexCardName.substring(0, 10)}...` : item.indexCardName
                    }}
                  </div>
                  <img class="default-chart-img" :src="item.indexImg" v-if="item.indexType=='0' || item.indexType=='1'" />
                  <cardImage
                    v-if="item.dataItemList.length>0"
                    :showType="item.indexCardType"
                    :title="item.indexCardName"
                    :dataItemList="item.dataItemList"
                  />
                </div>
              </div>
            </div>
          </li>
        </ul>
        
        <!-- 无数据显示 -->
        <template v-if="reportList.length == 0 && !reportListLoading">
          <p><img src="../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" /></p>
          <p>暂无数据</p>
        </template>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, reactive, onMounted,defineEmits } from "vue";
import { useRoute } from "vue-router";
/*
 * 数据指标选择组件
 * 用于选择数据指标卡片，支持分类标签筛选和搜索功能
 */
const emit =  defineEmits(['chooseCard'])
import {Bottom, Search} from '@element-plus/icons-vue';
import cardListItem from './reportListItem.vue';
import cardImage from '@/components/dataIndex/components/cardImage.vue';
import {
  getIndexCategoryByLevelReport,
  getDataIndexReport,
  getIndexRootCategoryReport, getIndexCategoryNoAuthByLevelReport, getDataIndexNoAuth
} from '@/api/dataIndex';

const route = useRoute();

/**
 * 页面类型
 */
const type = route.params.type ??= '1';

/**
 * 分类类型列表
 */
const classTypeList = ref<any>([]);

/**
 * 查询参数
 */
const queryParams = ref<any>({
  labelId: '',
  indexName: '',
  pageSize: 9,
  pageNum: 1,
});

/**
 * 选中的分类标签ID
 */
const tagId = ref('');

/**
 * 一级标签ID
 */
const tagId1 = ref('');

/**
 * 二级标签ID
 */
const tagId2 = ref('');

/**
 * 三级标签ID
 */
const tagId3 = ref('');

/**
 * 一级标签是否全选
 */
const level1All = ref(true);

/**
 * 二级标签是否全选
 */
const level2All = ref(true);

/**
 * 三级标签是否全选
 */
const level3All = ref(true);

/**
 * 分页是否禁用
 */
const pageDisabled = ref()

/**
 * 一级标签列表（分类1）
 */
const categoryLevel1List = ref<any>([]);

/**
 * 一级标签列表（分类0）
 */
const categoryLevel11List = ref<any>([]);

/**
 * 二级标签列表（分类0）
 */
const categoryLevel12List = ref<any>([]);

/**
 * 二级标签列表（分类1）
 */
const categoryLevel2List = ref<any>([]);

/**
 * 三级标签列表
 */
const categoryLevel3List = ref<any>([]);

/**
 * 指标列表
 */
const reportList = ref<any>([]);

/**
 * 指标列表加载状态
 */
const reportListLoading = ref(true);
// 排序相关代码（注释掉）
// const sortActionCode = reactive(['ascending', 'descending']);
// const sortParams = reactive<any>({
//   pvNumber: {
//     loop: 0,
//     order: ''
//   },
//   publishTime: {
//     loop: 0,
//     order: ''
//   }
// });

// 页面大小变更处理（注释掉）
// const handleSizeChange = async (val: number) => {
//   queryParams.value.pageSize = val;
//   await getDataMarketIndexApi(queryParams.value);
// };

/**
 * 初始化数据源
 */
const initDataSource = ()=>{
  reportList.value = [];
  pageDisabled.value =false;
  queryParams.value.pageNum = 1;
}
/**
 * 处理当前页变更
 */
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  await getDataMarketIndexApi(queryParams.value);
};

/**
 * 加载更多数据
 */
const load = () => {
  if (pageDisabled.value) {
    handleCurrentChange();
  }
};
/**
 * 获取数据市场指标API
 * @param {any} params - 查询参数
 */
const getDataMarketIndexApi = async (params?: any) => {
  reportListLoading.value = true;
  params = { ...params, ...queryParams.value };
  const result = type === '0' ? await getDataIndexNoAuth(params) : await getDataIndexReport(params);
  reportListLoading.value = false;
  if (result.code == 200) {
    reportList.value = reportList.value.concat(result.rows);
    pageDisabled.value = !!result.total && reportList.value.length < result.total;
  }
};

/**
 * 查询标签列表API
 */
const queryTagListApi = async () => {
  const res = await getIndexRootCategoryReport();
  if (res.code == 200) {
    classTypeList.value = res.data;
    //如果classTypeList 长度大于0，取第一个对象
    if (classTypeList.value?.length > 0) {
      tagId.value = classTypeList.value[0].id;
      queryParams.value.labelId = classTypeList.value[0].id;
      //queryParams.value.categoryIds = [tagId.value,tagId1.value,tagId2.value].filter(item => {return item != ''}).toString();
      searchTableList();
    }
  }
};

/**
 * 查询一级分类列表API
 * @param {any} params - 查询参数
 */
const queryCategoryLevel1ListApi = async (params?: any) => {
  const res = type === '0' ? await getIndexCategoryNoAuthByLevelReport({...params, level: '0'})
    : await getIndexCategoryByLevelReport(params);
  if (res.code == 200) {
    if(params?.parentId == '1') {
      categoryLevel1List.value = [{id:'',name:'全部'},...res.data];
    } else {
      categoryLevel11List.value = [{id:'',name:'全部'},...res.data];
    }
  }
};

/**
 * 查询二级分类列表API
 * @param {any} params - 查询参数
 */
const queryCategoryLevel2ListApi = async (params?: any) => {
  const res = type === '0' ? await getIndexCategoryNoAuthByLevelReport({...params, level: '1'})
    : await getIndexCategoryByLevelReport(params);
  if (res.code == 200) {
    if(params?.parentId == '1') {
      categoryLevel2List.value = [{id:'',name:'全部'},...res.data];
    } else {
      categoryLevel12List.value = [{id:'',name:'全部'},...res.data];
    }
  }
};

/**
 * 查询三级分类列表API
 * @param {any} params - 查询参数
 */
const queryCategoryLevel3ListApi = async (params?: any) => {
  const res = type === '0' ? await getIndexCategoryNoAuthByLevelReport({...params, level: '2'})
    : await getIndexCategoryByLevelReport(params);
  if (res.code == 200) {
    categoryLevel3List.value = [{id:'',name:'全部'},...res.data];
  }
};

/**
 * 搜索表格列表
 */
const searchTableList = () => {
  initDataSource();
  getDataMarketIndexApi();
};

/**
 * 处理分类标签切换
 * @param {any} val - 选中的分类标签值
 */
const handleCheckClasses = async(val:any) => {
  tagId.value = val;
  tagId1.value = '';
  tagId2.value = '';
  tagId3.value = '';
  queryParams.value.labelId = tagId.value;
  queryParams.value.reportType = '';
  queryParams.value.pageNum = 1;
  level1All.value = true;
  level2All.value = true;
  level3All.value = true;
  // await queryCategoryLevel1ListApi({ parentId: val, level: '0',queryType:'1' });
  // await queryCategoryLevel2ListApi({ parentId: val, level: '1',queryType:'1' });
  // await queryCategoryLevel3ListApi({ parentId: val, level: '2',queryType:'1' });
  searchTableList();
}

/**
 * 处理标签选择（一级/二级/三级标签切换）
 * @param {any} id - 选中的标签ID
 * @param {any} level - 标签级别（1/2/3）
 */
const handleSelect = async(id:any, level:any) => {
  if(level == '1'){
    tagId1.value = id;
    tagId2.value = '';
    tagId3.value = '';
    level1All.value = id == '' ? true : false;
    level2All.value = true;
    level3All.value = true;
    queryParams.value.labelId = id || tagId.value;
    // await queryCategoryLevel2ListApi({ parentId: tagId1.value || tagId.value, level: '1' });//根据一级标签切换二级标签
    // await queryCategoryLevel3ListApi({ parentId: tagId1.value || tagId.value, level: '2' });
    searchTableList();
  }else if(level == '2'){
    tagId2.value = id;
    tagId3.value = '';
    //level1All.value = id == '' ? true : false;
    level2All.value = id == '' ? true : false;
    level3All.value = true;
    queryParams.value.labelId = id || tagId1.value || tagId.value;
    //await queryCategoryLevel3ListApi({ parentId: tagId2.value || tagId1.value || tagId.value, level: '2' });
    searchTableList();
  }else {
    tagId3.value = id;
    // level1All.value = id == '' ? true : false;
    // level2All.value = id == '' ? true : false;
    level3All.value = id == '' ? true : false;
    queryParams.value.labelId = id || tagId2.value || tagId1.value || tagId.value;
    searchTableList();
  }
}

/**
 * 重置筛选条件
 */
const reset = () => {
  tagId.value = '';
  tagId1.value = '';
  tagId2.value = '';
  tagId3.value = '';
  queryParams.value.labelId = '';
  queryParams.value.reportType = '';
  queryParams.value.reportName = '';
  queryParams.value.pageNum = 1;
}

/**
 * 选择卡片类型
 * @param {object} item - 选中的卡片对象
 */
const chooseCardType=(item:object)=>{
  console.log('选择的卡片类型是什么--',item)
  emit("chooseCard", item)
}

/**
 * 组件挂载时的生命周期钩子
 */
onMounted(async () => {
  //查询分类标签,在标签查询返回里面初始化数据
  reset();
  await queryTagListApi();
  //初始化一级分类
  await queryCategoryLevel1ListApi({ parentId: '0',level: '0',queryType:'1' });
  await queryCategoryLevel1ListApi({ parentId: '1',level: '0',queryType:'1' });
  //初始化二级分类
  await queryCategoryLevel2ListApi({ parentId: '0',level: '1',queryType:'1' });
  await queryCategoryLevel2ListApi({ parentId: '1',level: '1',queryType:'1' });
  //初始化三级分类
  await queryCategoryLevel3ListApi({ parentId: '0',level: '2',queryType:'1' });
});
</script>
<style lang="scss" scoped>
/* 变量导入 */
@import '@/assets/styles/variables.module.scss';

/* 搜索框样式 */
.input-with-query {
  position: absolute;
  right: 0;
  margin-top: 14px;
}

/* 内容区域样式 */
.content {
  //width: 100%;
  height: 660px;
  margin: 0 -20px;
  padding: 0 16px;
  .content-class {
    position: relative;
    width: 100%;
    //height: 56px;
    //padding: 0 16px;
    border-radius: 6px 6px 0 0;
    border-bottom: 1px solid #ebeef5;
    background-color: #fff;
    :deep(.el-radio-group) {
      .el-radio-button,
      .el-radio-button__inner {
        border: none;
        font-size: 16px;
        color: #333;
      }
      .el-radio-button__inner {
        padding: 20px 30px;
      }
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        background-color: unset;
        border-color: unset;
        color: var(--el-color-primary);
        background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;
        background-size: 100% 100%;
      }
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        box-shadow: unset;
      }
    }
  }
  .content-body {
    width: 100%;
    margin: 20px 0;
    border-radius: 6px;
    background-color: #fff;
    .content-body__search {
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171a1d;
      > p {
        display: flex;
        align-items: baseline;
        padding: 12px 16px;
        margin: 0;
        &:last-of-type {
          //padding-top: 0;
          border-bottom: 1px solid #f0f1f2;
        }
        > span {
          &:first-of-type {
            width: 80px;
            font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
            font-weight: 500;
            font-size: 14px;
            color: #171a1d;
          }
          &:last-of-type {
            display: flex;
            align-items: center;
            gap: 10px;
            width: calc(100% - 100px);
            flex-wrap: wrap;
            .el-tag {
              display: inline-block;
              height: 24px;
              line-height: 24px;
              padding: 0 8px;
              border: none;
              border-radius: 3px;
              background-color: #f7f8f9;
              font-size: 14px;
              font-family: 'PingFangSC-Regular', 'PingFang SC';
              color: rgba(23, 26, 29, 0.8);
              &.selected {
                background-color: #e8f3ff;
                color: var(--el-color-primary);
                border: 1px solid rgba(151, 193, 255, 1);
              }
            }
          }
        }
      }
      ul,
      li {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      ul {
        margin-top: 16px;
        padding-right: 20px;
        text-align: right;
        li {
          display: inline-flex;
          align-items: center;
          height: 32px;
          line-height: 32px;
          margin-left: 12px;
          padding: 0 8px;
          border: 1px solid #ededed;
          border-radius: 6px;
          cursor: pointer;
          &:hover {
            border-color: var(--el-color-primary);
            color: var(--el-color-primary);
          }
        }
      }
    }
    .content-body__list {
      display: flex;
      flex-wrap: wrap;
      //overflow-y: auto;
      //justify-content: space-evenly;
      padding: 20px 10px;
      &.height1 {
        .card-index-list {
          //height: 470px;
          width: 100%;
          //overflow-y: auto;
        }
      }
      &.height2 {
        .card-index-list {
          //height: 380px;
          width: 100%;
          //overflow-y: auto;
        }
      }
      &.empty {
        //height: 425px;
        padding: 40px 0;
        justify-content: center;
        text-align: center;
        >p {
          width: 100%;
          //margin-top: -60px;
          font-size: 14px;
        }
      }
    }
  }
}

/* 指标卡片列表样式 */
.card-index-list{
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  li{
    width: calc(33.3% - 12px);
    //margin: 0 15px 15px 0;
    &:hover{
      border: 1px solid var(--el-color-primary);
      cursor: pointer;
    }
   .card-wrap-bg{

     background:  url("../../../assets/report/bgGray.png") right top no-repeat;
     background-size: 40% 40%;
   }
    background: linear-gradient(to bottom, #f3f5f8 0%,#ffffff 100%);

    border: 1px solid #E5E7EB;
    border-radius: 5px;

    p{padding: 20px 0 0 20px;}
    img{
      width:calc(100% - 40px);
      margin: 0 20px 15px 20px;
      object-fit: scale-down;
    }
  }
}

/* 指标卡片信息样式 */
.card-index-info{
  height: 170px;
  transform: scale(0.8);
  display: block!important;
  border-left: 4px solid var(--el-color-primary);
  border-top: 1px solid #dfdfdf;
  border-right: 1px solid #dfdfdf;
  border-bottom: 1px solid #dfdfdf;
  box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.15);
  border-radius: 15px;
  .item{color:var(--el-color-primary)}
  .index-card-name{
    color:var(--el-color-primary);
    font-size: 18px;
    font-weight: 600;
    margin: 20px 0 30px 20px;
  }
  :deep(.card-item){
    li{
      margin-top: 60px;
      &.card-type-0{
        margin-top: 10px;
      }
      .indexLabel3{ margin-bottom: 0 }
      &.card-type-1{
        margin-top: 30px;
      }
      &.card-type-2{
        margin-top: -10px;
        .compart-value{
          top: -10px;
          position: relative;
        }
        .index-value{
          margin-bottom: 0;
          padding-bottom: 0;
        }

      }
      &.card-type-4{
        margin-top: -15px;
      }
      &.card-type-3{
        margin-top: 15px;
        padding-top: 0;
      }
    }
  }
}
.mar-bom-0{
  margin-bottom: 0!important;
}
.default-chart-img{
  margin-top: -28px!important;
}

@import '../../assets/styles/variables.module.scss';
/* 绿色主题样式 */
.theme-green {
  .card-index-info {
    border-left: 4px solid var(--theme-green-color);
  }
}
</style>
