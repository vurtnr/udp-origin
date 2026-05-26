<template>
  <div class="content data-report-list">
<!--    <div class="content-class">-->
<!--      <el-radio-group v-model="tagId" size="large" @change="handleChangeClass">-->
<!--        <el-radio-button v-for="item in classTypeList" :key="item.id" :label="item.name" :value="item.id" />-->
<!--      </el-radio-group>-->
<!--      <div class="content-class__search">-->
<!--        <span>是否有权限：</span>-->
<!--        <el-select v-model="queryParams.authFlag" placeholder="请选择" style="width: 100px" @change="authFlagChange">-->
<!--          <el-option v-for="dict in authFlagValue" :key="dict.value" :label="dict.name" :value="dict.value" />-->
<!--        </el-select>-->
<!--        <el-input v-model="queryParams.title" placeholder="请输入关键字" class="input-with-query" @keyup.enter="searchTableList">-->
<!--          <template #append>-->
<!--            <el-button :icon="Search" @click="searchTableList" />-->
<!--          </template>-->
<!--        </el-input>-->
<!--      </div>-->
<!--    </div>-->
    <div class="content-body">
      <div class="content-body__search">
        <p>
          <span>{{ getLangLabel('DATA-MARKET-0004') }}：</span>
          <span v-if="tagId == '1'">
            <el-tag
              v-for="item in categoryLevel1List"
              :key="item.id"
              :class="(tagId1 === item.id && tagId1 !== '') || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id, '1',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel11List"
              :key="item.id"
              :class="(tagId1 === item.id && tagId1 !== '') || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id,'1',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
        <p>
          <span>{{ getLangLabel('DATA-MARKET-0005') }}：</span>
          <span v-if="tagId == '1'">
            <el-tag
              v-for="item in categoryLevel21List"
              :class="(tagId2 === item.id && tagId2 !== '') || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel20List"
              :class="(tagId2 === item.id && tagId2 !== '') || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
        <p v-if="tagId == '0'">
          <span>{{ getLangLabel('DATA-MARKET-0006') }}：</span>
          <span
            ><el-tag
              v-for="item in categoryLevel30List"
              :class="(tagId3 === item.id && tagId3 !== '') || (item.id == '' && level3All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '3')"
              >{{ item.name }}</el-tag
            ></span
          >
        </p>
<!--        <p>-->
<!--          <span>类型：</span>-->
<!--          <span>-->
<!--            <el-tag-->
<!--              v-for="item in busiTypeValue"-->
<!--              :key="item.dictValue"-->
<!--              :class="queryParams.busiType == item.dictValue ||  (item.dictValue === '' && queryParams.busiType === '')  ? 'selected':''"-->
<!--              @click="reportTypeClickHandle(item.dictValue)"-->
<!--              >{{ item.dictLabel }}</el-tag>-->
<!--            &lt;!&ndash; <el-tooltip class="item" effect="dark" content="点击后会清空报表类型所选的值且自动刷新！" placement="top-start">-->
<!--              <el-icon @click="clearReport" style="vertical-align: middle;color: #1E62FF;cursor: pointer;"><Refresh /></el-icon>-->
<!--            </el-tooltip> &ndash;&gt;-->
<!--          </span>-->
<!--        </p>-->
        <div>
          <span>{{ getLangLabel('DATA-MARKET-0001') }}：</span>
          <el-select v-model="queryParams.authFlag" :placeholder="getLangLabel('DATA-MARKET-0002')" style="width: 100px" @change="authFlagChange">
            <el-option v-for="dict in authFlagValue" :key="dict.value" :label="dict.name" :value="dict.value" />
          </el-select>
        </div>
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
          <card-list-item v-for="(item, index) in reportList" :data-source="item" :key="index" type="1" @refresh="searchTableList" />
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
import cardListItem from './cardListItem.vue';
// 导入API
import {
  getTagList,
  getCategoryLevelList,
  getShowServiceList,
  saveMarketVisitLog,
  getMarketVisitLog,
  listMarketCategoryNew
} from '@/api/dataMarket/dataMarket';
// 导入字典API
import { getDictList } from "@/api/marketManage/marketManage";
// 导入路由
import { useRoute } from 'vue-router';
const route = useRoute();
// 导入语言工具
import useLanguage from "@/configs/language";
// 导入分类语言API
import { listCategoryLang } from "@/api/classes";
// 获取语言标签函数
const { getLangLabel } = useLanguage();

// 报表类型列表
const reportTypeList = ref<any>([]);
// 分类类型列表
const classTypeList = ref<any>([]);
// 查询参数对象
const queryParams = ref<any>({
  //categoryIds: '',
  categoryIdLevel0: '',
/*  categoryIdLevel1: '',
  categoryIdLevel2: '',
  categoryIdLevel3: '',*/
  labelId: '',
  title: '',
  reportType: '',
  pageSize: 10,
  pageNum: 1,
  searchContent: '',
  authFlag:'0', // 权限标识，0表示全部
  busiType: ''
});
// 标签ID
const tagId = ref('');
// 一级标签路径
const tagId1Path = ref('');
// 一级标签ID
const tagId1 = ref('');
// 二级标签ID
const tagId2 = ref('');
// 三级标签ID
const tagId3 = ref('');
// 一级分类全选状态
const level1All = ref(true);
// 二级分类全选状态
const level2All = ref(true);
// 三级分类全选状态
const level3All = ref(true);
// 分页是否禁用
const pageDisabled = ref(false);
// 一级分类列表（特定条件下使用）
const categoryLevel1List = ref<any>([]);
// 一级分类列表（标签ID为0时使用）
const categoryLevel11List = ref<any>([]);
// 一级分类列表（其他条件下使用）
const categoryLevel12List = ref<any>([]);
// 二级分类列表
const categoryLevel2List = ref<any>([]);
// 三级分类列表
const categoryLevel3List = ref<any>([]);
// 二级分类列表（标签ID为1时使用）
const categoryLevel21List = ref<any>([]);
// 二级分类列表（标签ID为0时使用）
const categoryLevel20List = ref<any>([]);
// 三级分类列表（标签ID为0时使用）
const categoryLevel30List = ref<any>([]);
// 报告列表
const reportList = ref<any>([]);
// 报告列表加载状态
const reportListLoading = ref(false);
// 分类语言映射对象
let dgCategoryLangMap: any = null;
// 当前语言
const lang = localStorage.getItem('userLang') || 'zh-cn';
// 权限标识选项
const authFlagValue = ref([
  { "value": "0", "name": `${getLangLabel('DATA-MARKET-0008')}` }, // 全部
  { "value": "1", "name": `${getLangLabel('DATA-MARKET-0009')}` }  // 有权限
]);

// 业务类型选项
const busiTypeValue = ref([
  { "dictValue": '', "dictLabel": `${getLangLabel('DATA-MARKET-0008')}` }, // 全部
  { "dictValue": "1", "dictLabel": `${getLangLabel('DATA-MARKET-0010')}` }, // 类型1
  { "dictValue": "2", "dictLabel": `${getLangLabel('DATA-MARKET-0011')}` }  // 类型2
]);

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
//   await getShowServiceListApi(queryParams.value);
// };

/**
 * 初始化数据源
 * 重置报告列表、分页状态和页码
 */
const initDataSource = () => {
  reportList.value = [];
  pageDisabled.value = false;
  queryParams.value.pageNum = 1;
};
/**
 * 处理当前页码变更，实现无限滚动加载
 */
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  await getShowServiceListApi();
};

/**
 * 获取服务列表数据
 * @param params 查询参数
 */
const getShowServiceListApi = async (params?: any) => {
  reportListLoading.value = true;
  params = { ...params, ...queryParams.value };
  const result = await getShowServiceList(params);
  if (result.code == 200) {
    // 处理标签名称翻译
    result.rows.map((item: any) => {
      let busiTagIds = item.busiLabelIds ? item.busiLabelIds.split(",") : [];
      let orgTagIds = item.orgLabelIds ? item.orgLabelIds.split(",") : [];
      let allTagIds = busiTagIds.concat(orgTagIds);
      let busOrgName: string[] = [];
      allTagIds.map((tagId: any) => {
        busOrgName.push(translateTagName(tagId));
      });
      item.busOrgName = busOrgName;
    });
    // 合并数据列表
    reportList.value = reportList.value.concat(result.rows);
    // 判断是否已加载全部数据
    if (reportList.value.length >= result.total) {
      pageDisabled.value = true;
    }
    reportListLoading.value = false;
  }
};
/**
 * 翻译标签名称
 * @param tagId 标签ID
 * @returns 翻译后的标签名称
 */
const translateTagName = (tagId: any) => {
  if (dgCategoryLangMap['report_' + tagId] && dgCategoryLangMap['report_' + tagId][lang]) {
    return dgCategoryLangMap['report_' + tagId][lang];
  }
  return tagId;
};
/**
 * 查询标签列表
 */
const queryTagListApi = async () => {
  const res = await getTagList();
  if (res.code == 200) {
    // 翻译标签名称
    res.data.map((tag: any) => {
      tag.name = translateTagName(tag.id);
    });
    // 调整数组顺序
    classTypeList.value = res.data.sort((a: any, b: any) => {
      return a.id - b.id;
    });
    // 如果有标签，默认选择第一个
    if (classTypeList.value?.length > 0) {
      tagId.value = classTypeList.value[0].id;
      //queryParams.value.categoryIdLevel0 = classTypeList.value[0].id;
      //queryParams.value.labelId = classTypeList.value[0].id;
      //queryParams.value.categoryIds = [tagId.value,tagId1.value,tagId2.value].filter(item => {return item != ''}).toString();
      searchTableList();
    }
  }
};

/**
 * 查询一级分类列表
 * @param params 查询参数
 */
const queryCategoryLevel1ListApi = async (params?: any) => {
  const res = await getCategoryLevelList(params);
  if (res.code == 200) {
    if (params?.id == '1') {
      categoryLevel1List.value = [{ id: '', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data];
    } else {
      categoryLevel11List.value = [{ id: '', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data];
    }
  }
};
/**
 * 查询二级分类列表
 * @param params 查询参数
 */
const queryCategoryLevel2ListApi = async (params?: any) => {
  const res = await getCategoryLevelList(params);
  if (res.code == 200) {
    if (params?.id == '1') {
      categoryLevel2List.value = [{ id: '', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data];
    } else {
      categoryLevel12List.value = [{ id: '', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data];
    }
  }
};
/**
 * 查询三级分类列表
 * @param params 查询参数
 */
const queryCategoryLevel3ListApi = async (params?: any) => {
  const res = await getCategoryLevelList(params);
  if (res.code == 200) {
    categoryLevel3List.value = [{ id: '', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data];
  }
};

/**
 * 查询市场分类
 * @param params 查询参数
 */
const queryMarketCategory = async (params?: any) => {
  const res = await listMarketCategoryNew(params);
  if (res.code == 200) {
    // 解析标签名称
    parseTagName([res.data.categoryLevel1List, res.data.categoryLevel2List, res.data.categoryLevel3List]);
    // 设置各级分类列表，添加"全部"选项
    categoryLevel11List.value = [{ id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data.categoryLevel1List];
    categoryLevel1List.value = [{ id: '', path: '1/', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data.categoryLevel1List];

    categoryLevel12List.value = [{ id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data.categoryLevel2List];
    categoryLevel2List.value = [{ id: '', path: '1/', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data.categoryLevel2List];

    categoryLevel3List.value = [{ id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data.categoryLevel3List];

    // 设置特定条件下的分类列表
    categoryLevel20List.value = categoryLevel12List.value;
    categoryLevel21List.value = categoryLevel2List.value;
    categoryLevel30List.value = categoryLevel3List.value;
  }
};
/**
 * 解析标签名称并翻译
 * @param levelList 各级分类列表
 */
const parseTagName = async (levelList: any) => {
  for (let i = 0; i < levelList.length; i++) {
    let tagList = levelList[i];
    tagList.map((tag: any) => {
      tag.name = translateTagName(tag.id);
    });
  }
}
/**
 * 初始化报表类型
 */
const initReportType = async () => {
  const dict_type = 'report_type';
  const res = await getDictList({ "dictType": dict_type });
  console.log(res, 'res');
  if (res.code == 200) {
    reportTypeList.value = [{ dictValue: '', dictLabel: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.rows];
  }
};


/**
 * 获取用户访问日志
 */
const getLog = async () => {
  const res = await getMarketVisitLog({ "type": "1" });
  if (res.code == 200 && !!res.data) {
    var obj = JSON.parse(res.data.logValue);
    queryParams.value.authFlag = obj.authFlag;
  }
};

/**
 * 报表类型点击处理
 * @param params 报表类型值
 */
const reportTypeClickHandle = async (params: string) => {
  queryParams.value.busiType = params;
  searchTableList();
};


/**
 * 权限标识变更处理
 */
const authFlagChange = () => {
  // saveLog();
  searchTableList();
};


/**
 * 搜索表格列表
 */
const searchTableList = () => {
  initDataSource();
  getShowServiceListApi();
};

/**
 * 保存用户访问日志
 */
const saveLog = async () => {
  let authFlag = { authFlag: queryParams.value.authFlag };
  let params = {
    "type": "1",
    "logValue": JSON.stringify(authFlag)
  };
  const result = await saveMarketVisitLog(params);
};


/**
 * 切换大类标签
 * @param val 选中的大类标签ID
 */
const handleChangeClass = async(val: any) => {
  console.log(val);
  // 重置分类ID参数
  queryParams.value.categoryIdLevel0 = val;
  queryParams.value.categoryIdLevel1 = '';
  queryParams.value.categoryIdLevel2 = '';
  queryParams.value.categoryIdLevel3 = '';
  // 更新标签ID状态
  tagId.value = val;
  tagId1.value = '';
  tagId2.value = '';
  tagId3.value = '';
  // 更新查询参数
  queryParams.value.labelId = tagId.value;
  queryParams.value.reportType = '';
  queryParams.value.pageNum = 1;
  // 重置全选状态
  level1All.value = true;
  level2All.value = true;
  level3All.value = true;
  // 执行搜索
  searchTableList();
}

/**
 * 一级标签二级标签切换处理
 * @param id 选中的标签ID
 * @param level 标签级别
 * @param path 标签路径（可选）
 */
const handleSelect = async(id: any, level: any, path?: any) => {
  if(level == '1'){
    // 更新一级标签状态
    tagId1.value = id;
    tagId1Path.value = path;
    tagId2.value = '';
    tagId3.value = '';
    // 更新全选状态
    level1All.value = id == '' ? true : false;
    level2All.value = true;
    level3All.value = true;
    // 更新查询参数
    queryParams.value.categoryIdLevel1 = id;
    queryParams.value.categoryIdLevel2 = '';
    queryParams.value.categoryIdLevel3 = '';
    queryParams.value.labelId = id || tagId.value;
    
    if(path) {
      if(tagId.value == '1') {
        categoryLevel21List.value = [];
        categoryLevel21List.value = categoryLevel2List.value.filter((item:any) => {
          return item.path !== '1/' && item.path?.indexOf(path) !== -1;
        });
        categoryLevel21List.value.unshift({id:'',path: '1/',name:`${getLangLabel('DATA-MARKET-0008')}`});
        //console.log(categoryLevel21List.value,'categoryLevel21List.value=======================&&&&');
      } else {
        categoryLevel21List.value = [];
        categoryLevel20List.value = categoryLevel12List.value.filter((item:any) => {
          return item.path !== '0/' && item.path?.indexOf(path) !== -1;
        });
        categoryLevel20List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`});
        //console.log(categoryLevel20List.value,'categoryLevel20List.value=======================&&&&');
        if(categoryLevel20List.value.length == 1) {
          categoryLevel30List.value = [];
          categoryLevel30List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`});
        } else {
          categoryLevel30List.value = [];
          categoryLevel20List.value?.forEach((el:any) => {
            if(el.path !== '0/' && categoryLevel3List.value.findIndex((item:any) => item.path.indexOf(el.path) !== -1) !== -1) {
              let obj = categoryLevel3List.value.find((item:any) => item.path.indexOf(el.path) !== -1);
              categoryLevel30List.value.push(obj);
            }
          })
        }

        if(categoryLevel30List.value.length == 0) categoryLevel30List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`});
        if(id == '') categoryLevel30List.value = categoryLevel3List.value;

        //console.log(categoryLevel30List.value,'categoryLevel30List.value=======================&&&&');
        if(categoryLevel20List.value.findIndex((item:any) => item.id =='') == -1){
          categoryLevel20List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`})
        }
        if(categoryLevel30List.value.findIndex((item:any) => item.id =='') == -1){
          categoryLevel30List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`})
        }
      }
    }
    searchTableList();
  }else if(level == '2'){
    // 处理二级标签选择
    tagId2.value = id;
    tagId3.value = '';
    level2All.value = id == '' ? true : false;
    level3All.value = true;
    // 更新查询参数
    queryParams.value.labelId = id || tagId1.value || tagId.value;
    queryParams.value.categoryIdLevel2 = id;
    queryParams.value.categoryIdLevel3 = '';
    
    if(path) {
      // 过滤三级分类列表
      categoryLevel30List.value = [];
      if(tagId.value == '0') {
        if(path==='0/'){
          categoryLevel30List.value = categoryLevel3List.value.filter((item:any) => {
            return item.path?.indexOf(tagId1Path.value) !== -1;
          });
        }
        else{
          categoryLevel30List.value = categoryLevel3List.value.filter((item:any) => {
            return item.path?.indexOf(path) !== -1;
          });
        }
      }
      // 添加"全部"选项
      categoryLevel30List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`});
    }
    // 执行搜索
    searchTableList();
  }else {
    // 处理三级标签选择
    tagId3.value = id;
    level3All.value = id == '' ? true : false;
    queryParams.value.labelId = id || tagId2.value || tagId1.value || tagId.value;
    // 执行搜索
    searchTableList();
  }
}

/**
 * 重置所有查询参数和标签状态
 */
const reset = () => {
  // 重置标签ID
  tagId.value = '';
  tagId1.value = '';
  tagId2.value = '';
  tagId3.value = '';
  // 重置查询参数
  queryParams.value.labelId = '';
  queryParams.value.categoryIdLevel0 = '';
  queryParams.value.categoryIdLevel1 = '';
  queryParams.value.categoryIdLevel2 = '';
  queryParams.value.categoryIdLevel3 = '';
  queryParams.value.reportType = '';
  queryParams.value.searchContent = '';
  queryParams.value.title = '';
  queryParams.value.pageNum = 1;
  queryParams.value.authFlag = '0';
}

/**
 * 组件挂载后初始化数据
 */
onMounted(async () => {
  // 获取分类语言映射
  const res = await listCategoryLang();
  dgCategoryLangMap = res.data;
  // 重置参数
  reset();
  // 如果有路由参数，设置业务类型
  if(route.query.busiType) {
     queryParams.value.busiType = route.query.busiType;
  }
  // 查询标签列表
  await queryTagListApi();
  // 查询市场分类
  await queryMarketCategory();
});
</script>
<style lang="scss" scoped>
.content-class__search {
  position: absolute;
  right: 10px;
  top: 0;
  display: flex;
  align-items: center;
  margin-top: 14px;
  .input-with-query {
    width: 180px;
    margin-left: 10px;
  }
}
:deep(.el-tag){
  cursor: pointer;
}
.selected{
  background-color:var(--el-tag-text-color);
}
.content {
  margin-top: 20px;
}
.data-report-list{
  :deep(.img-box){
    height: 225px;
    img{
      object-fit: contain;
    }
  }
}
</style>
