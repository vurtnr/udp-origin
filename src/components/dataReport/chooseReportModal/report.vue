<template>
  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <div class="report-wrap">
      <el-input
        v-model="queryParams.keyWords"
        :placeholder="setLangLabel('WB-INDEX-0035')"
        class="input-with-query"
        @keyup.enter="searchTableList"
        style="width: 270px;margin-left:auto"
      >
        <template #append>
          <el-button :icon="Search" @click="searchTableList" />
        </template>
      </el-input>
      <div class="content-body__search">
        <!-- <p class="tag-classification">
          <span
            ><el-tag v-for="item in classTypeList" :key="item.id" :class="tagId === item.id ? 'selected':''" @click="handleCheckClasses(item.id)"
              >{{ item.name }}
            </el-tag></span
          >
        </p> -->
        <p>
          <span class="level-title">{{setLangLabel('DATA-MARKET-0004')}}：</span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel11List"
              :key="item.id"
              :class="tagId1.includes(item.id) || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id, '1', item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
        <p>
          <span class="level-title">{{setLangLabel('DATA-MARKET-0005')}}：</span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel20List"
              :class="tagId2.includes(item.id) || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2', item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
        <p v-if="tagId == '0'">
          <span class="level-title">{{setLangLabel('DATA-MARKET-0006')}}：</span>
          <span>
            <el-tag
              v-for="item in categoryLevel30List"
              :class="tagId3.includes(item.id) || (item.id == '' && level3All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '3', item.path)"
            >
              {{ item.name }}
            </el-tag>
          </span>
        </p>
      </div>
      <div v-loading="reportListLoading">
        <div
          class="content-body__list content-body__wrap"
          v-infinite-scroll="handleCurrentChange"
          :infinite-scroll-immediate="false"
          :infinite-scroll-disabled="pageDisabled"
          infinite-scroll-distance="20"
          v-loading="reportListLoading"
          v-if="reportList.length > 0"
        >
          <reportListItem
            :reportList="reportList"
            type="1"
            @chooseReport="chooseReport"
            :ids="ids"
            :pageType="pageType"
            @handleCurrentChange="handleCurrentChange"
            :pageDisabled="pageDisabled"
          />
        </div>
        <div class="content-body__list empty" v-if="reportList.length == 0 && !reportListLoading">
          <img src="../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
          <p>{{ getLangLabel('DATA-MARKET-0007') }}</p>
        </div>
      </div>
    </div>
  </transition>
</template>
<script setup lang="ts">
import {ComponentInternalInstance, ref, watch} from 'vue';
import reportListItem from './reportListItem.vue'
import {
  getTagList,
  getApplyCategoryLevelList,
  getMySubReportListLang,
  listSubscribeDgCategoryTag
} from "@/api/mySubscription/mySubscription";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

import {useStorage } from "@/store/modules/useStorage";
import {setLangId} from "@/lang"
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

import { defineProps } from 'vue';
// 筛选条件组件
import { Search } from '@element-plus/icons-vue'
import _ from 'lodash'
import {defineEmits} from "vue";
const emit =  defineEmits(['chooseReport'])
/**
 * 分类类型列表
 */
const classTypeList = ref<any>([]);

/**
 * 查询参数
 */
const queryParams = ref({
  categoryIdLevel0: '',
  labelId: '',
  reportType: '',
  pageSize: 10,
  pageNum:1,
  keyWords:"",
  labelIds: ''
});

import {listCategoryLang} from "@/api/classes";

/**
 * 当前语言
 */
const lang = localStorage.getItem('userLang')||'zh-cn';

/**
 * 分类语言映射
 */
let dgCategoryLangMap:any = null;

/**
 * 一级标签路径
 */
const tagId1Path = ref('');

/**
 * 二级标签路径
 */
const tagId2Path = ref('');

/**
 * 选中的分类标签ID
 */
const tagId = ref('');

/**
 * 一级标签ID
 */
const tagId1 = ref([]);

/**
 * 二级标签ID
 */
const tagId2 = ref([]);

/**
 * 三级标签ID
 */
const tagId3 = ref([]);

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
 * 二级标签列表（分类0，过滤后）
 */
const categoryLevel20List = ref<any>([]);

/**
 * 三级标签列表（分类0，过滤后）
 */
const categoryLevel30List = ref<any>([]);

/**
 * 报表列表
 */
const reportList = ref<any>([]);

/**
 * 报表列表加载状态
 */
const reportListLoading = ref(true);
/**
 * 组件属性
 */
const props = defineProps({
  /**
   * 页面类型
   */
  pageType: {
    type: String,
    default: ''
  },
  /**
   * ID列表
   */
  ids: {
    type: Array,
    required: false,
    default: () => []
  }
})
/**
 * 初始化数据源
 */
const initDataSource = ()=>{
  reportList.value = [];
  pageDisabled.value =false;
  queryParams.value.pageNum = 1;
};
/**
 * 处理当前页变更
 */
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  await queryMySubReportApi(queryParams.value);
};
/**
 * 处理分类标签切换
 * @param {any} val - 选中的分类标签值
 */
const handleCheckClasses = async(val:any) => {
  tagId.value = val;
  tagId1.value = [];
  tagId2.value = [];
  tagId3.value = [];
  queryParams.value.labelId = tagId.value;
  //queryParams.value.categoryIds = [tagId.value,tagId1.value,tagId2.value].filter(item => {return item != ''}).toString();
  queryParams.value.reportType = '';
  queryParams.value.pageNum = 1;
  level1All.value = true;
  level2All.value = true;
  level3All.value = true;
  // await queryCategoryLevel1ListApi({ id: val,level: '0' });
  // await queryCategoryLevel2ListApi({ id: val ,level: '1'});
  // await queryCategoryLevel3ListApi({ id: val ,level: '2'});
  searchTableList();
}

/**
 * 处理标签选择（一级/二级/三级标签切换）
 * @param {any} id - 选中的标签ID
 * @param {any} level - 标签级别（1/2/3）
 * @param {any} path - 标签路径
 */
const handleSelect = async(id:any, level:any, path?:any) => {
  if (level == '1') {
    // 一级标签选择
    if (id) {
      const index = tagId1.value.indexOf(id);
      if (index > -1) {
        tagId1.value.splice(index, 1); // 取消选择
      } else {
        tagId1.value.push(id); // 添加选择
      }
    } else {
      tagId1.value = []; // 选择全部
    }
    
    // 更新全选状态
    level1All.value = id == '' ? true : false;
    if (tagId1.value.length === 0) {
      level1All.value = true;
    }
    
    searchTableList(); // 搜索列表
  }
  else if (level == '2') {
    // 二级标签选择
    if (id) {
      const index = tagId2.value.indexOf(id);
      if (index > -1) {
        tagId2.value.splice(index, 1); // 取消选择
      } else {
        tagId2.value.push(id); // 添加选择
      }
    } else {
      tagId2.value = []; // 选择全部
    }
    
    // 更新全选状态
    level2All.value = id == '' ? true : false;
    if (tagId2.value.length === 0) {
      level2All.value = true;
    }
    
    searchTableList(); // 搜索列表
  } else {
    // 三级标签选择
    if (id) {
      const index = tagId3.value.indexOf(id);
      if (index > -1) {
        tagId3.value.splice(index, 1); // 取消选择
      } else {
        tagId3.value.push(id); // 添加选择
      }
    } else {
      tagId3.value = []; // 选择全部
    }
    
    // 更新全选状态
    level3All.value = id == '' ? true : false;
    if (tagId3.value.length === 0) {
      level3All.value = true;
    }
    
    searchTableList(); // 搜索列表
  }
  if(categoryLevel20List.value.findIndex((item:any) => item.id =='') == -1){
    categoryLevel20List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`})
  }
  if(categoryLevel30List.value.findIndex((item:any) => item.id =='') == -1){
    categoryLevel30List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`})
  }
}

/**
 * 选择报表
 * @param {object} item - 选中的报表对象
 */
const chooseReport=(item:object)=>{
  emit("chooseReport", item)
}

/**
 * 查询我的订阅报表API
 * @param {any} params - 查询参数
 */
const queryMySubReportApi = async (params?: any) => {
  reportListLoading.value = true;
  params = { ...params, ...queryParams.value };
  params.labelIds = [...tagId1.value,...tagId2.value,...tagId3.value].join(',');
  const result =  await getMySubReportListLang(params);
  if (result.code == 200) {
    reportList.value = reportList.value.concat(result.rows);
    if(reportList.value.length >= result.total){
      pageDisabled.value= true;
    }
    reportListLoading.value = false;
  }
};

/**
 * 查询一级分类列表API
 * @param {any} params - 查询参数
 */
const queryCategoryLevel1ListApi = async (params?: any) => {
  const res = await getApplyCategoryLevelList(params);
  if(res.code == 200) {
    if(params?.id == '1') {
      categoryLevel1List.value = [{id:'',name:`${setLangLabel('GG0053-1')}`},...res.data];
    } else {
      categoryLevel11List.value = [{id:'',name:`${setLangLabel('GG0053-1')}`},...res.data];
    }
  }
};
/**
 * 查询二级分类列表API
 * @param {any} params - 查询参数
 */
const queryCategoryLevel2ListApi = async (params?: any) => {
  const res = await getApplyCategoryLevelList(params);
  if(res.code == 200) {
    if(params?.id == '1') {
      categoryLevel2List.value = [{id:'',name:`${setLangLabel('GG0053-1')}`},...res.data];
    } else {
      categoryLevel12List.value = [{id:'',name:`${setLangLabel('GG0053-1')}`},...res.data];
    }
  }
};
/**
 * 查询三级分类列表API
 * @param {any} params - 查询参数
 */
const queryCategoryLevel3ListApi = async (params?: any) => {
  const res = await getApplyCategoryLevelList(params);
  if(res.code == 200) {
    categoryLevel3List.value = [{id:'',name:`${setLangLabel('GG0053-1')}`},...res.data];
  }
};
/**
 * 查询标签列表API
 */
const queryTagListApi = async () => {
  const res = await getTagList();
  if(res.code == 200) {
    res.data.map((tag:any)=>{
      tag.name = translateTagName(tag.id);
    });

    classTypeList.value = res.data.sort((a: any, b: any) => {
      return a.id - b.id;
    });
    //如果classTypeList 长度大于0，取第一个对象
    if (classTypeList.value.length > 0) {
      tagId.value = classTypeList.value[0].id;
      queryParams.value.categoryIdLevel0 = classTypeList.value[0].id;
      queryParams.value.labelId = classTypeList.value[0].id;
      //queryParams.value.categoryIds = [tagId.value,tagId1.value,tagId2.value].filter(item => {return item != ''}).toString();
    }
  }
}

/**
 * 查询市场分类
 * @param {any} params - 查询参数
 */
const queryMarketCategory =  async (params?: any) => {
  const res = await listSubscribeDgCategoryTag(params);
  if(res.code == 200) {
    parseTagName([res.data.categoryLevel11List,res.data.categoryLevel12List,res.data.categoryLevel3List]);
    categoryLevel11List.value = [{id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel11List];
    categoryLevel12List.value = [{id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel12List];
    categoryLevel3List.value = [{id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel3List];


    console.log('categoryLevel12List.value---',categoryLevel12List.value)

     categoryLevel20List.value = categoryLevel12List.value;
     categoryLevel20List.value = _.uniqBy(categoryLevel20List.value, 'name');
     categoryLevel30List.value = categoryLevel3List.value;
     categoryLevel30List.value = _.uniqBy(categoryLevel30List.value, 'name');

     console.log('默认的30---',categoryLevel30List.value)
  }
}

/**
 * 解析标签名称
 * @param {any} levelList - 标签列表
 */
const parseTagName = async (levelList:any)=>{
  for (let i = 0; i < levelList.length; i++){
    let tagList = levelList[i];
    tagList.map((tag:any)=>{
      tag.name = translateTagName(tag.id);
    })
  }
}

/**
 * 翻译标签名称
 * @param {any} tagId - 标签ID
 * @returns {string} 翻译后的标签名称
 */
const translateTagName = (tagId:any)=>{
  if(dgCategoryLangMap['report_'+tagId]&&dgCategoryLangMap['report_'+tagId][lang]){
    return dgCategoryLangMap['report_'+tagId][lang];
  }
  return tagId;
}



/**
 * 搜索表格列表
 */
const searchTableList = () => {
  initDataSource();
  queryMySubReportApi();
};

/**
 * 重置筛选条件
 */
const reset = () => {
  tagId.value = '';
  tagId1.value = [];
  tagId2.value = [];
  tagId3.value = [];
  queryParams.value.labelId = '';
  queryParams.value.categoryIdLevel0 = '';
  queryParams.value.reportType = '';
  queryParams.value.pageNum = 1;
}

/**
 * 缓存的语言配置
 */
const cacheLangCon=ref(localStorage.getItem('userLangCon'))

/**
 * 国际化语言赋值
 * @param {string} id - 语言标签ID
 * @returns {string} 翻译后的文本
 */
const setLangLabel=(id:string)=>{
  let langCon=cacheLangCon.value;
  return setLangId(langCon,id)
}

/**
 * 监听缓存变化
 */
watch(useStorage("userLangCon"), (newValue, oldValue) => {
  cacheLangCon.value=newValue;
});

/**
 * 组件挂载时的生命周期钩子
 */
onMounted(async () => {
  const res = await listCategoryLang();
  dgCategoryLangMap = res.data;

  reset();
  //查询分类标签,在标签查询返回里面初始化数据
  await queryTagListApi();
  await queryMarketCategory();
  //初始化一级分类
  //await queryCategoryLevel1ListApi({ id: '0',level: '0' });
  //await queryCategoryLevel1ListApi({ id: '1',level: '0' });
  //初始化二级分类
  //await queryCategoryLevel2ListApi({ id: '0',level: '1' });
  //await queryCategoryLevel2ListApi({ id: '1',level: '1' });
  //初始化三级分类
  //await queryCategoryLevel3ListApi({ id: '0',level: '2' });
  // //初始化一级分类
  // await queryCategoryLevel1ListApi({id: queryParams.value.categoryIdLevel0 ,level: '0'});
  // //初始化二级分类
  // await queryCategoryLevel2ListApi({id: queryParams.value.categoryIdLevel0 ,level: '1'});
  // //初始化三级分类
  // await queryCategoryLevel3ListApi({id: queryParams.value.categoryIdLevel0 ,level: '2'});
  searchTableList();
})
</script>
<style lang="scss" scoped>
/* 变量导入 */
@import '@/assets/styles/variables.module.scss';

/* 报表容器样式 */
.report-wrap {
  position: relative;
  height: 722px;
  .el-input{ position: absolute; right: 0; top:0; width: 200px;}
  .content-body__list.content-body__wrap{
    display: flex;
    justify-content: space-between;
  }
}

/* 内容主体包装样式 */
.content-body__wrap{
  display: flex;
  flex-wrap: wrap;
}

/* 标签分类样式 */
.tag-classification {
  border-bottom: 1px solid #e9eaeb;
  .el-tag {
    padding: 0 20px !important;
    margin-bottom: -2px;
    background-color: transparent !important;
    color: #171A1D;
  }
}

/* 级别标题样式 */
.level-title {
  line-height: 32px;
  font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
  font-weight: 500;
  color: #171A1D;
}

/* 内容主体列表样式 */
.content-body__list {
  padding-top: 20px;
  border-top: 1px solid #e9eaeb;
  .card-list-item {
    padding: 0;
    margin: 0;
  }
  &.empty {
    height: 500px;
    padding: 60px 0;
    justify-content: center;
    text-align: center;

    >p {
      width: 100%;
      font-size: 14px;
    }
  }
}

/* 选中的标签分类样式 */
.content-body__search > p.tag-classification > span:last-of-type .el-tag.selected{
  background: url("@/assets/report/tab_selected_bg.png") left top no-repeat;
  background-color: inherit;
  background-size: 100% 100%;
  border: 0;
  color: var(--el-color-primary);

}
/* 标签分类样式 */
.content-body__search > p.tag-classification > span:last-of-type .el-tag{
   height: 50px;
  line-height: 50px;
  font-family: PingFangSC-Medium, "PingFang SC Medium", "PingFang SC";
  font-weight: 500;
  font-size: 14px;
}

/* 选中的标签样式 */
.content-body__search > p > span:last-of-type .el-tag.selected {
  background-color: var(--el-color-bg-light);
  color: var(--el-color-primary);
  border: 1px solid var(--el-color-primary);
}
/* 标签样式 */
.content-body__search > p > span:last-of-type .el-tag {
  cursor: pointer;
  display: inline-block;
  height: 24px;
  line-height: 24px;
  padding: 0 8px;
  border: none;
  border-radius: 3px;
  background-color: #f7f8f9;
  font-size: 14px;
  font-family: "PingFangSC-Regular", "PingFang SC";
  color: rgba(23, 26, 29, 0.8);
  &+.el-tag {
    margin-left: 8px;
  }
}

/* 卡片图片样式 */
:deep(.card-list-item .img-box){
  height: 225px;
  img{
    object-fit: contain;
  }
}
/* 加载状态样式 */
.el-loading-parent--relative {
  height: 500px;
}
</style>
