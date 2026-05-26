<template>
  <!-- 数据报告列表组件容器 -->
  <div class="content data-report-list">
    <!-- 分类和搜索区域 -->
    <div class="content-class">
      <!-- 报告分类标签组 -->
      <el-radio-group v-model="tagId" size="large" @change="handleCheckClasses">
        <el-radio-button v-for="item in classTypeList" :key="item.id" :label="item.name" :value="item.id" />
      </el-radio-group>
      <!-- 报告名称搜索框 -->
      <el-input v-model="queryParams.reportName" :placeholder="setLangLabel('WB-INDEX-0035')" class="input-with-query" @keyup.enter="searchTableList" style="width: 280px;margin-left:auto">
        <template #append>
          <el-button :icon="Search" @click="searchTableList" />
        </template>
      </el-input>
    </div>
    
    <!-- 报告内容区域 -->
    <div class="content-body">
      <!-- 分类搜索筛选区域 -->
      <div class="content-body__search">
        <!-- 一级分类筛选 -->
        <p>
          <span>{{ getLangLabel('DATA-MARKET-0004') }}：</span>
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
        <!-- 二级分类筛选 -->
        <p>
          <span>{{ getLangLabel('DATA-MARKET-0005') }}：</span>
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
        <!-- 三级分类筛选 -->
        <p v-if="tagId == '0'">
          <span>{{ getLangLabel('DATA-MARKET-0006') }}：</span>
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
      
      <!-- 报告列表展示区域 -->
      <div
        class="content-body__list"
        :class="[reportList.length == 0 ? 'empty' : '']"
        v-loading="reportListLoading"
      >
        <!-- 无限滚动列表 -->
        <div
          v-infinite-scroll="handleCurrentChange"
          :infinite-scroll-immediate="false"
          :infinite-scroll-disabled="pageDisabled"
          infinite-scroll-distance="20"
          class="card-index-list"
          v-if="reportList.length > 0"
        >
          <!-- 报告卡片项 -->
          <card-list-item v-for="(item, index) in reportList" :data-source="item" :key="index" type="4" @refresh="searchTableList" class="data-report-card-list"/>
        </div>
        <!-- 空数据提示 -->
        <template v-if="reportList.length == 0 && !reportListLoading">
          <p><img src="../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" /></p>
          <p>{{ getLangLabel('DATA-MARKET-0007') }}</p>
        </template>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
/**
 * 数据报告列表组件
 * @description 用于展示和筛选数据报告列表，支持分类筛选、搜索和无限滚动加载
 */
// 导入图标
import { Search } from '@element-plus/icons-vue';
// 导入组件
import cardListItem from './cardListItem.vue';
// 导入API
import { getTagList, getCategoryLevelList, getOnlineReport } from '@/api/dataReport/report';
import {getDictList} from "@/api/marketManage/marketManage";
// 导入Vue核心API
import {ref, watch, onMounted} from "vue";
// 导入国际化工具
import {setLangId} from "@/lang";
// 导入存储工具
import {useStorage} from "@/store/modules/useStorage";
// 导入语言工具
import useLanguage from "@/configs/language";

//import { ComponentInternalInstance } from 'vue';
//const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 报表类型列表
const reportTypeList = ref<any>([]); // 存储报表类型对象

// 分类类型列表
const classTypeList = ref<any>([]); // 存储分类对象

// 查询参数对象
const queryParams = ref<any>({ 
  reportName: '', // 报告名称
  labelId: '', // 标签ID
  reportType: '', // 报告类型
  pageSize: 20, // 每页数量
  pageNum: 1, // 当前页码
});

// 国际化语言工具
const { getLangLabel } = useLanguage();

// 标签ID相关变量
const tagId = ref(''); // 主标签ID
const tagId1 = ref(''); // 一级标签ID
const tagId2 = ref(''); // 二级标签ID
const tagId3 = ref(''); // 三级标签ID

// 级别全选状态
const level1All = ref(true); // 一级分类全选状态
const level2All = ref(true); // 二级分类全选状态
const level3All = ref(true); // 三级分类全选状态

// 分页相关变量
const pageDisabled = ref(false); // 是否禁用分页加载

// 分类列表相关变量
const categoryLevel1List = ref<any>([]); // 标签ID为'1'时的一级分类列表
const categoryLevel11List = ref<any>([]); // 标签ID为'0'时的一级分类列表
const categoryLevel12List = ref<any>([]); // 标签ID为'0'时的二级分类列表
const categoryLevel2List = ref<any>([]); // 标签ID为'1'时的二级分类列表
const categoryLevel3List = ref<any>([]); // 标签ID为'0'时的三级分类列表

// 报告列表相关变量
const reportList = ref<any>([]); // 报告列表数据
const reportListLoading = ref(true); // 报告列表加载状态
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

// const handleSizeChange = async (val: number) => {
//   queryParams.value.pageSize = val;
//   await getOnlineReportApi(queryParams.value);
// };

/**
 * 初始化数据源
 * @description 清空报告列表、重置分页和加载状态
 */
const initDataSource = ()=>{
  reportList.value = [];
  pageDisabled.value =false;
  queryParams.value.pageNum = 1;
};

/**
 * 处理当前页码变化
 * @description 增加页码并加载更多数据
 */
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  await getOnlineReportApi(queryParams.value);
};

/**
 * 获取在线报告API
 * @param params 请求参数
 * @returns Promise<void>
 * @description 获取在线报告数据并更新列表
 */
const getOnlineReportApi = async (params?: any) => {
  reportListLoading.value = true;
  params = { ...params, ...queryParams.value };
  const result = await getOnlineReport(params);
  if (result.code == 200) {
    reportList.value = reportList.value.concat(result.rows);
    if(reportList.value.length >= result.total){
      pageDisabled.value= true;
    }
    reportListLoading.value = false;
  }
};

/**
 * 查询标签列表API
 * @description 获取分类标签数据，并初始化默认选择的标签
 */
const queryTagListApi = async () => {
  const res = await getTagList();
  if (res.code == 200) {
    //res.data 数组对象调整顺序
    classTypeList.value = res.data.sort((a: any, b: any) => {
      return a.id - b.id;
    });;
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
 * @param params 请求参数
 * @returns Promise<void>
 * @description 获取一级分类列表数据
 */
const queryCategoryLevel1ListApi = async (params?: any) => {
  const res = await getCategoryLevelList(params);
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
 * @param params 请求参数
 * @returns Promise<void>
 * @description 获取二级分类列表数据
 */
const queryCategoryLevel2ListApi = async (params?: any) => {
  const res = await getCategoryLevelList(params);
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
 * @param params 请求参数
 * @returns Promise<void>
 * @description 获取三级分类列表数据
 */
const queryCategoryLevel3ListApi = async (params?: any) => {
  const res = await getCategoryLevelList(params);
  if (res.code == 200) {
    categoryLevel3List.value = [{id:'',name:'全部'},...res.data];
  }
};

/**
 * 初始化报告类型
 * @description 获取报告类型字典数据
 */
const initReportType = async () => {
  const dict_type = 'report_type';
  const res = await getDictList({"dictType":dict_type});
  if(res.code == 200) reportTypeList.value = [{dictValue:'',dictLabel:'全部'},...res.rows];
};

/**
 * 报表类型点击处理
 * @param params 报表类型
 * @description 根据报表类型筛选报告列表
 */
const reportTypeClickHandle = async (params: string) => {
  queryParams.value.reportType = params;
  searchTableList();
};

/**
 * 搜索表格列表
 * @description 初始化数据源并获取在线报告
 */
const searchTableList = () => {
  initDataSource();
  getOnlineReportApi();
};

/**
 * 处理分类切换
 * @param val 分类ID
 * @description 切换报告分类并重置相关筛选条件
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
  // await queryCategoryLevel1ListApi({ parentId: val, level: '0',queryType: '0' });
  // await queryCategoryLevel2ListApi({ parentId: val, level: '1',queryType: '0' });
  // await queryCategoryLevel3ListApi({ parentId: val, level: '2',queryType: '0' });
  searchTableList();
};

/**
 * 处理标签选择
 * @param id 标签ID
 * @param level 标签级别
 * @description 处理一级、二级、三级标签的选择逻辑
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
    //await queryCategoryLevel2ListApi({ parentId: tagId1.value || tagId.value, level: '1',queryType: '0' });//根据一级标签切换二级标签
    //await queryCategoryLevel3ListApi({ parentId: tagId1.value || tagId.value, level: '2',queryType: '0' });
    searchTableList();
  }else if(level == '2'){
    tagId2.value = id;
    tagId3.value = '';
    //level1All.value = id == '' ? true : false;
    level2All.value = id == '' ? true : false;
    level3All.value = true;
    queryParams.value.labelId = id || tagId1.value || tagId.value;
    //await queryCategoryLevel3ListApi({ parentId: tagId2.value || tagId1.value || tagId.value, level: '2',queryType: '0' });
    searchTableList();
  }else {
    tagId3.value = id;
    // level1All.value = id == '' ? true : false;
    // level2All.value = id == '' ? true : false;
    level3All.value = id == '' ? true : false;
    queryParams.value.labelId = id || tagId2.value || tagId1.value || tagId.value;
    searchTableList();
  }
};

/**
 * 重置筛选条件
 * @description 重置所有筛选条件和查询参数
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
};

// 缓存的国际化语言
const cacheLangCon=ref(localStorage.getItem('userLangCon'));

/**
 * 设置国际化语言标签
 * @param id 语言标签ID
 * @returns 国际化文本
 * @description 根据语言标签ID获取对应的国际化文本
 */
const setLangLabel=(id:string)=>{
  let langCon=cacheLangCon.value;
  return setLangId(langCon,id);
};

/**
 * 监听缓存变化
 * @description 监听用户语言设置变化并更新缓存
 */
watch(useStorage("userLangCon"), (newValue, oldValue) => {
  cacheLangCon.value=newValue;
});

/**
 * 组件挂载时初始化
 * @description 初始化组件数据和分类列表
 */
onMounted(async () => {
  //查询分类标签,在标签查询返回里面初始化数据
  reset();
  await queryTagListApi();

  //初始化一级分类
  await queryCategoryLevel1ListApi({ parentId: '0',level: '0',queryType:'0' });
  await queryCategoryLevel1ListApi({ parentId: '1',level: '0',queryType:'0' });
  //初始化二级分类
  await queryCategoryLevel2ListApi({ parentId: '0',level: '1',queryType:'0' });
  await queryCategoryLevel2ListApi({ parentId: '1',level: '1',queryType:'0' });
  //初始化三级分类
  await queryCategoryLevel3ListApi({ parentId: '0',level: '2',queryType:'0' });
  //初始化报表类型下拉框
  initReportType();
});
</script>

<style lang="scss" scoped>
/* 数据报告列表样式 */
.data-report-list{
  :deep(.img-box){
    height: 225px;
  }
}

/* 搜索框样式 */
.input-with-query {
  position: absolute;
  right: 10px;
  margin-top: 14px;
}

/* 标签样式 */
:deep(.el-tag) {
  cursor: pointer;
}

/* 选中标签样式 */
.selected {
  background-color: var(--el-tag-text-color);
}

/* 内容区域样式 */
.content {
  margin-top: 20px;
}

</style>
