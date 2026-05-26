<template>
  <div class="content">
    <div class="content-body">
      <div class="content-body__search" :class="lang == 'en' && 'lang-en'">
        <p style="border-bottom: 1px solid #EFF0F4;padding-bottom: 10px;margin-bottom: 10px;display: flex;align-items: center;justify-content: flex-end;">
          <el-input v-model="queryParams.name" placeholder="请输入应用名称" style="width: 220px;margin-right: 10px;" @input="debounceSearchTableList" clearable />
          <div>{{ getLangLabel('DATA-MARKET-0001') }}：</div>
          <el-select v-model="queryParams.btnStatus" placeholder="请选择" style="width: 160px" @change="searchTableList">
            <el-option v-for="dict in btnStatusValue" :key="dict.value" :label="dict.name" :value="dict.value" />
          </el-select>
        </p>
        <p>
          <span>{{ getLangLabel('DATA-MARKET-0004') }}：</span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel11List"
              :key="item.id"
              :class="tagId1.includes(item.id) || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id,'1',item.path)"
            >{{ item.name }}{{ item.id ? ('(' +  (tag_num_list[item.name] || 0) + ')') : '' }}</el-tag
            >
          </span>
        </p>
        <p>
          <span>{{ getLangLabel('DATA-MARKET-0005') }}：</span>
          <span v-if="tagId == '0'">

            <el-tag
              v-for="item in categoryLevel20List"
              :class="tagId2.includes(item.id) || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2',item.path)"
            >{{ item.name }}{{ item.id ? ('(' +  (tag_num_list[item.name] || 0) + ')') : '' }}</el-tag
            >
          </span>
        </p>
        <p v-if="tagId == '0' || tagId == '2'">
          <span>{{ getLangLabel('DATA-MARKET-0006') }}：</span>
          <span v-if="tagId == '0'"><el-tag
            v-for="item in categoryLevel30List"
            :class="tagId3.includes(item.id) || (item.id == '' && level3All) ? 'selected':''"
            :key="item.id"
            @click="handleSelect(item.id, '3')"
          >{{ item.name }}{{ item.id ? ('(' +  (tag_num_list[item.name] || 0) + ')') : '' }}</el-tag>
          </span>
        </p>
        <p class="total" v-if="total != 0">{{getLangLabel('GG0002-1')}} {{total}} {{getLangLabel('GG0001-1')}}</p>
      </div>
      <div
        class="content-body__list"
        :class="[reportList.length == 0 ? 'empty' : '']"
        v-loading="reportListLoading"
      >
        <div
          v-infinite-scroll="handleCurrentChange"
          :infinite-scroll-immediate="false"
          :infinite-scroll-disabled="pageDisabled"
          infinite-scroll-distance="20"
          class="card-index-list"
          v-if="reportList.length > 0"
        >
          <combination-card-list-item v-for="(item, index) in reportList" :data-source="item" :key="index" type="5" />
        </div>
        <template v-if="reportList.length == 0 && !reportListLoading">
          <p><img src="../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" /></p>
          <p>{{ getLangLabel('DATA-MARKET-0007') }}</p>
        </template>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
// 导入组件
import combinationCardListItem from './combinationCardListItem.vue';

// 导入API
import {
  getIndexRootCategory,
  getIndexCategoryByLevel,
  getMarketCombinationList,
  listMarketCategoryLang,
  listMarketCombinationCategoryTag,
  listMarketCombinationTagNum
} from '@/api/dataIndex/index';

// 导入语言工具
import useLanguage from "@/configs/language";

// 导入工具库
import _ from 'lodash'
import { debounce } from 'lodash' // 防抖函数
// 导入Vue核心API
import { ref, reactive, onMounted } from 'vue';

// 导入API
import { listCategoryLang } from "@/api/classes";

// 使用语言工具
const { getLangLabel } = useLanguage();
// 定义响应式数据
const total = ref<any>(0); // 数据总数
const lang = localStorage.getItem('userLang') || 'zh-cn'; // 当前语言
let dgCategoryLangMap: any = null; // 分类语言映射对象
const classTypeList = ref<any>([]); // 分类类型列表

// 查询参数
const queryParams = ref<any>({
  labelId: '', // 标签ID
  name: '', // 索引名称
  pageSize: 10, // 每页大小
  pageNum: 1, // 当前页码
  labelIds: '', // 标签ID列表
  btnStatus: ' ' // 按钮状态
});

// 标签ID
const tagId = ref(''); // 主标签ID
const tagId1 = ref([]); // 一级标签ID列表
const tagId2 = ref([]); // 二级标签ID列表
const tagId3 = ref([]); // 三级标签ID列表

// 标签路径
const tagId1Path = ref(''); // 一级标签路径
const tagId2Path = ref(''); // 二级标签路径

// 是否全选
const level1All = ref(true); // 一级标签是否全选
const level2All = ref(true); // 二级标签是否全选
const level3All = ref(true); // 三级标签是否全选

// 分页控制
const pageDisabled = ref(false); // 是否禁用分页加载

// 分类列表
const categoryLevel11List = ref<any>([]); // 一级分类列表
const categoryLevel12List = ref<any>([]); // 一级分类列表
const categoryLevel2List = ref<any>([]); // 二级分类列表
const categoryLevel3List = ref<any>([]); // 三级分类列表
const categoryLevel20List = ref<any>([]); // 二级分类列表
const categoryLevel30List = ref<any>([]); // 三级分类列表

// 报告列表
const reportList = ref<any>([]); // 报告列表
const reportListLoading = ref(true); // 报告列表加载状态

// 权限标识
const btnStatusValue = ref([
  {"value":" ", "name":`所有报表`},
  {"value":"0", "name":`全部权限`},
  {"value":"2", "name":`部分权限`},
  {"value":"1", "name":`没有权限`},
])

// 初始化数据源
const initDataSource = () => {
  reportList.value = [];
  pageDisabled.value = false;
  queryParams.value.pageNum = 1;
}

// 分页加载
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  await getDataMarketIndexApi(queryParams.value);
};

// 获取数据市场索引数据
const getDataMarketIndexApi = async (params?: any) => {
  reportListLoading.value = true;
  params = { ...params, ...queryParams.value };
  params.labelIds = [...tagId1.value, ...tagId2.value, ...tagId3.value].join(',');
  
  const result = await getMarketCombinationList(params);
  if (result.code == 200) {
    reportList.value = reportList.value.concat(result.rows);
    total.value = result.total;
    
    // 如果数据已加载完，禁用分页加载
    if (reportList.value.length >= result.total) {
      pageDisabled.value = true;
    }
    
    reportListLoading.value = false;
  }
};
// 翻译标签名称
const translateTagName = (tagId: any) => {
  if (dgCategoryLangMap['report_' + tagId] && dgCategoryLangMap['report_' + tagId][lang]) {
    return dgCategoryLangMap['report_' + tagId][lang];
  }
  return tagId;
}

// 查询标签列表
const queryTagListApi = async () => {
  const res = await getIndexRootCategory();
  
  if (res.code == 200) {
    // 翻译标签名称
    res.data.map((tag: any) => {
      tag.name = translateTagName(tag.id);
    })
    
    // 调整数组顺序
    classTypeList.value = res.data.sort((a: any, b: any) => {
      return a.id - b.id;
    });
    
    // 如果分类列表长度大于0，取第一个对象
    if (classTypeList.value?.length > 0) {
      tagId.value = classTypeList.value[0].id;
      queryParams.value.labelId = classTypeList.value[0].id;
      searchTableList(); // 搜索列表
    }
  }
};

// 查询一级分类列表
const queryCategoryLevel1ListApi = async (params?: any) => {
  const res = await getIndexCategoryByLevel(params);
  if (res.code == 200) {
    if (params?.parentId == '1') {
      // categoryLevel1List.value = [{id:'',name:`${getLangLabel('DATA-MARKET-0008')}`},...res.data];
    } else {
      categoryLevel11List.value = [{id:'', name: `${getLangLabel('DATA-MARKET-0008')}`}, ...res.data];
    }
  }
};

// 查询二级分类列表
const queryCategoryLevel2ListApi = async (params?: any) => {
  const res = await getIndexCategoryByLevel(params);
  if (res.code == 200) {
    if (params?.parentId == '1') {
      categoryLevel2List.value = [{id:'', name: `${getLangLabel('DATA-MARKET-0008')}`}, ...res.data];
    } else {
      categoryLevel12List.value = [{id:'', name: `${getLangLabel('DATA-MARKET-0008')}`}, ...res.data];
    }
  }
};

// 查询三级分类列表
const queryCategoryLevel3ListApi = async (params?: any) => {
  const res = await getIndexCategoryByLevel(params);
  if (res.code == 200) {
    categoryLevel3List.value = [{id:'', name: `${getLangLabel('DATA-MARKET-0008')}`}, ...res.data];
  }
};

// 搜索
const searchTableList = () => {
  initDataSource(); // 初始化数据源
  listMarketCombinationTagNumFun(); // 获取标签数量
  getDataMarketIndexApi(); // 获取数据
};

const debounceSearchTableList = debounce(searchTableList, 500, { trailing: true });

// 标签数量列表
let tag_num_list = reactive({});

// 获取标签数量
const listMarketCombinationTagNumFun = () => {
  let params = {...queryParams.value}
  params.labelIds = [...tagId1.value, ...tagId2.value, ...tagId3.value].join(',')
  
  listMarketCombinationTagNum(params).then(res => {
    tag_num_list = res.data;
  })
}
// 处理分类选择
const handleCheckClasses = async (val: any) => {
  tagId.value = val;
  tagId1.value = [];
  tagId2.value = [];
  tagId3.value = [];
  queryParams.value.labelId = tagId.value;
  queryParams.value.reportType = '';
  queryParams.value.pageNum = 1;
  
  // 重置全选状态
  level1All.value = true;
  level2All.value = true;
  level3All.value = true;
  
  searchTableList(); // 搜索列表
}

// 处理标签选择
const handleSelect = async (id: any, level: any, path?: any) => {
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
  
  // 确保二级分类列表有全选选项
  if (categoryLevel20List.value.findIndex((item: any) => item.id == '') == -1) {
    categoryLevel20List.value.unshift({id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}`})
  }
  
  // 确保三级分类列表有全选选项
  if (categoryLevel30List.value.findIndex((item: any) => item.id == '') == -1) {
    categoryLevel30List.value.unshift({id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}`})
  }
}

// 查询市场分类
const queryMarketCategory = async (params?: any) => {
  const res = await listMarketCombinationCategoryTag(params);
  if (res.code == 200) {
    // 解析标签名称
    parseTagName([res.data.categoryLevel11List, res.data.categoryLevel12List, res.data.categoryLevel3List]);
    
    // 设置分类列表
    categoryLevel11List.value = [{id:'', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel11List];
    categoryLevel12List.value = [{id:'', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel12List];
    categoryLevel3List.value = [{id:'', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel3List];
    
    // 去重处理
    categoryLevel20List.value = categoryLevel12List.value;
    categoryLevel20List.value = _.uniqBy(categoryLevel20List.value, 'name');
    
    categoryLevel30List.value = categoryLevel3List.value;
    categoryLevel30List.value = _.uniqBy(categoryLevel30List.value, 'name');
  }
}

// 解析标签名称
const parseTagName = async (levelList: any) => {
  for (let i = 0; i < levelList.length; i++) {
    let tagList = levelList[i];
    tagList.map((tag: any) => {
      tag.name = translateTagName(tag.id);
    })
  }
}

// 重置
const reset = () => {
  tagId.value = '';
  tagId1.value = [];
  tagId2.value = [];
  tagId3.value = [];
  queryParams.value.labelId = '';
  queryParams.value.reportType = '';
  queryParams.value.reportName = '';
  queryParams.value.pageNum = 1;
}


// 组件挂载时执行
onMounted(async () => {
  // 获取分类语言映射
  const res = await listCategoryLang();
  dgCategoryLangMap = res.data;
  
  // 重置数据
  reset();
  
  // 查询标签列表
  await queryTagListApi();
  
  // 查询市场分类
  await queryMarketCategory();
});
</script>
<style lang="scss" scoped>
.input-with-query {
  position: absolute;
  right: 10px;
  margin-top: 14px;
}
:deep(.el-tag) {
  cursor: pointer;
}
.selected {
  background-color: var(--el-tag-text-color);
}
.content {
  margin-top: 20px;
}
.total{
  padding-top: 0px;
  width: 100%;
  display: flex;
  justify-content: flex-end;
}
</style>
