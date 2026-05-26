<template>
  <div class="content">
    <div class="content-body">
      <div class="content-body__search" :class="lang == 'en' && 'lang-en'">
        <p style="border-bottom: 1px solid #EFF0F4;padding-bottom: 10px;margin-bottom: 10px;display: flex;align-items: center;justify-content: flex-end;">
          <el-input v-model="queryParams.indexName" placeholder="请输入应用名称" style="width: 220px;margin-right: 10px;" @input="debounceSearchTableList" clearable />
          <div>{{ getLangLabel('DATA-MARKET-0001') }}：</div>
          <el-select v-model="queryParams.authFlag" placeholder="请选择" style="width: 100px" @change="searchTableList">
            <el-option v-for="dict in authFlagValue" :key="dict.value" :label="dict.name" :value="dict.value" />
          </el-select>
        </p>
        <p>
          <span>{{ getLangLabel('DATA-MARKET-0004') }}：</span>
          <span v-if="tagId == '1'">
            <el-tag
              v-for="item in categoryLevel1List"
              :key="item.id"
              :class="tagId1.includes(item.id) || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id, '1',item.path)"
            >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel11List"
              :key="item.id"
              :class="tagId1.includes(item.id) || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id,'1',item.path)"
            >{{ item.name }}{{ item.id ? ('(' +  (tag_num_list[item.name] || 0) + ')') : '' }}</el-tag
            >
          </span>
          <span v-if="tagId == '2'">
            <el-tag
              v-for="item in categoryLevel50List"
              :key="item.id"
              :class="tagId1.includes(item.id) || (item.id == '' && level1All)  ? 'selected':''"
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
              :class="tagId2.includes(item.id) || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2',item.path)"
            >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel20List"
              :class="tagId2.includes(item.id) || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2',item.path)"
            >{{ item.name }}{{ item.id ? ('(' +  (tag_num_list[item.name] || 0) + ')') : '' }}</el-tag
            >
          </span>
          <span v-if="tagId == '2'">
            <el-tag
              v-for="item in categoryLevel53List"
              :class="tagId2.includes(item.id) || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2',item.path)"
            >{{ item.name }}</el-tag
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
          <span v-if="tagId == '2'"><el-tag
            v-for="item in categoryLevel54List"
            :class="tagId3.includes(item.id) || (item.id == '' && level3All) ? 'selected':''"
            :key="item.id"
            @click="handleSelect(item.id, '3')">{{ item.name }}</el-tag>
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
          <card-list-item @refresh="searchTableList" v-for="(item, index) in reportList" :data-source="item" :key="index" type="5" />
        </div>
        <template v-if="reportList.length == 0 && !reportListLoading">
          <p><img src="../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" /></p>
          <p>{{ getLangLabel('DATA-MARKET-0007') }}</p>
        </template>
      </div>
    </div>
    <CardConfigDrawer ref="cardConfigDrawer" v-if="reportList.length > 0" @reload="searchTableList"></CardConfigDrawer>
  </div>
</template>
<script lang="ts" setup>
// 导入组件
import cardListItem from './cardListItem.vue';
import { getIndexRootCategory, getIndexCategoryByLevel, getDataMarketIndexLang, listMarketCategoryLang,listDataMarketIndexTagNum} from '@/api/dataIndex/index';
import { watch } from "vue";
import useLanguage from "@/configs/language";
import { debounce } from 'lodash' // 防抖函数
import _ from 'lodash'
const { getLangLabel } = useLanguage();
import CardConfigDrawer from '@/views/indexCard/components/cardConfigDrawer.vue'
import {listCategoryLang} from "@/api/classes";
const lang = localStorage.getItem('userLang')||'zh-cn';
let dgCategoryLangMap:any = null; // any - 分类语言映射对象
const classTypeList = ref<any>([]); // any[] - 分类类型列表，存储分类对象
const total = ref<any>(0); // any - 数据总数，数字类型
const queryParams = ref<any>({ // any - 查询参数对象
  
  labelId: '',
  indexName: '',
  pageSize: 10,
  pageNum: 1,
  authFlag: '0',
  labelIds: ''
});

// 标签ID
const tagId = ref('');

// 一级标签ID数组
const tagId1 = ref([]);

// 一级标签路径
const tagId1Path = ref('');

// 二级标签ID数组
const tagId2 = ref([]);

// 三级标签ID数组
const tagId3 = ref([]);

// 一级标签全选状态
const level1All = ref(true);

// 二级标签全选状态
const level2All = ref(true);

// 三级标签全选状态
const level3All = ref(true);

// 分页加载禁用状态
const pageDisabled = ref(false);

// 分类列表 - 指标卡组织列表
const categoryLevel1List = ref<any[]>([]);

// 分类列表 - 指标卡流程域列表
const categoryLevel11List = ref<any[]>([]);

// 分类列表 - 指标卡业务主题列表
const categoryLevel12List = ref<any[]>([]);

// 分类列表 - 报表组织列表
const categoryLevel2List = ref<any[]>([]);

// 分类列表 - 三级分类列表
const categoryLevel3List = ref<any[]>([]);

// 分类列表 - 报表组织二级分类列表
const categoryLevel21List = ref<any[]>([]);

// 分类列表 - 报表流程域二级分类列表
const categoryLevel20List = ref<any[]>([]);

// 分类列表 - 报表业务主题三级分类列表
const categoryLevel30List = ref<any[]>([]);

// 分类列表 - 其他分类列表
const categoryLevel50List = ref<any[]>([]);
const categoryLevel51List = ref<any[]>([]);
const categoryLevel52List = ref<any[]>([]);
const categoryLevel53List = ref<any[]>([]);
const categoryLevel54List = ref<any[]>([]);
const categoryLevel55List = ref<any[]>([]);

// 报表列表数据
const reportList = ref<any[]>([]);

// 报表列表加载状态
const reportListLoading = ref(true);

// 定义组件属性
const props = defineProps({
  isReflesh: {
    default: true,       // 默认值为true
    type: Boolean        // 类型为布尔值
  }
});

// 监听isReflesh属性变化，用于刷新数据
watch(
  () => props.isReflesh,
  (newVal) => {
    if (newVal) {
      // 设置默认标签ID为第一个分类的ID
      tagId.value = classTypeList.value[0].id;
      // 清空各级标签选择
      tagId1.value = [];
      tagId2.value = [];
      tagId3.value = [];
      // 重置查询参数
      queryParams.value.labelId = '';
      queryParams.value.reportType = '';
      queryParams.value.reportName = '';
      queryParams.value.pageNum = 1;
      // 重置全选状态
      level1All.value = true;
      level2All.value = true;
      level3All.value = true;
      // 重新加载数据
      searchTableList();
    }
  }
);

// 权限标记下拉选项值
const authFlagValue = ref([
  { "value": "0", "name": `${getLangLabel('DATA-MARKET-0008')}` }, // 公开
  { "value": "1", "name": `${getLangLabel('DATA-MARKET-0009')}` }, // 私有
  { "value": "2", "name": `${getLangLabel('DATA-COMMON-0033')}`  }  // 否
]);
const reload = () => {
  window.location.reload()
}
// 初始化数据源
const initDataSource = () => {
  // 清空报表列表数据
  reportList.value = [];
  // 启用分页加载
  pageDisabled.value = false;
  // 重置页码为第一页
  queryParams.value.pageNum = 1;
};
// 分页加载更多数据
const handleCurrentChange = async () => {
  // 增加页码
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  // 调用数据获取API
  await getDataMarketIndexApi(queryParams.value);
};

// 标签数量列表，用于显示各标签下的数据数量
const tag_num_list = ref({});

// 获取标签数量统计
const listDataMarketIndexTagNumFun = () => {
  // 复制查询参数
  let params = { ...queryParams.value };
  // 合并所有标签ID，用逗号分隔
  params.labelIds = [...tagId1.value, ...tagId2.value, ...tagId3.value].join(',');
  // 调用API获取标签数量统计
  listDataMarketIndexTagNum(params).then(res => {
    tag_num_list.value = res.data;
  });
};

// 获取数据市场指标数据
const getDataMarketIndexApi = async (params?: any) => {
  // 设置加载状态为true
  reportListLoading.value = true;
  // 合并传入的参数和当前查询参数
  params = { ...params, ...queryParams.value };
  // 合并所有标签ID，用逗号分隔
  params.labelIds = [...tagId1.value, ...tagId2.value, ...tagId3.value].join(',');
  // 调用API获取数据
  const result = await getDataMarketIndexLang(params);
  if (result.code == 200) {
    // 处理返回的数据，为每个项目添加业务标签名称
    result.rows.map((item: any) => {
      // 获取业务标签ID数组
      let busiTagIds = item.busiLabelIds ? item.busiLabelIds.split(',') : [];
      // 获取组织标签ID数组
      let orgTagIds = item.orgLabelIds ? item.orgLabelIds.split(',') : [];
      // 合并所有标签ID
      let allTagIds = busiTagIds.concat(orgTagIds);
      // 存储标签名称的数组
      let busOrgName: string[] = [];
      // 翻译每个标签ID为标签名称
      allTagIds.map((tagId: any) => {
        busOrgName.push(translateTagName(tagId));
      });
      // 将标签名称用逗号分隔，赋值给项目
      item.busiLabelNameNoPath = busOrgName.join(',');
    });

    // 将新数据添加到报表列表中
    reportList.value = reportList.value.concat(result.rows);
    // 更新总数据量
    total.value = result.total;
    // 如果数据已加载完，禁用分页加载
    if (reportList.value.length >= result.total) {
      pageDisabled.value = true;
    }
    // 设置加载状态为false
    reportListLoading.value = false;
  }
};
// 翻译标签名称
const translateTagName = (tagId: any) => {
  // 检查是否有对应的翻译
  if (dgCategoryLangMap['report_' + tagId] && dgCategoryLangMap['report_' + tagId][lang]) {
    // 返回翻译后的名称
    return dgCategoryLangMap['report_' + tagId][lang];
  }
  // 如果没有翻译，返回原始标签ID
  return tagId;
};

// 查询标签列表
const queryTagListApi = async () => {
  // 调用API获取根分类
  const res = await getIndexRootCategory();
  if (res.code == 200) {
    // 为每个标签翻译名称
    res.data.map((tag: any) => {
      tag.name = translateTagName(tag.id);
    });
    // 对标签列表进行排序
    classTypeList.value = res.data.sort((a: any, b: any) => {
      return a.id - b.id;
    });
    // 如果标签列表有数据，默认选择第一个标签
    if (classTypeList.value?.length > 0) {
      tagId.value = classTypeList.value[0].id;
      queryParams.value.labelId = classTypeList.value[0].id;
      // 加载数据
      searchTableList();
    }
  }
};

// 查询一级分类列表
const queryCategoryLevel1ListApi = async (params?: any) => {
  // 调用API获取一级分类
  const res = await getIndexCategoryByLevel(params);
  if (res.code == 200) {
    if (params?.parentId == '1') {
      // 报表组织列表
      // categoryLevel1List.value = [{id:'',name:`${getLangLabel('DATA-MARKET-0008')}`},...res.data];
    } else {
      // 指标卡流程域列表，添加"全部"选项
      categoryLevel11List.value = [{ id: '', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data];
    }
  }
};

// 查询二级分类列表
const queryCategoryLevel2ListApi = async (params?: any) => {
  // 调用API获取二级分类
  const res = await getIndexCategoryByLevel(params);
  if (res.code == 200) {
    if (params?.parentId == '1') {
      // 报表组织列表，添加"全部"选项
      categoryLevel2List.value = [{ id: '', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data];
    } else {
      // 指标卡业务主题列表，添加"全部"选项
      categoryLevel12List.value = [{ id: '', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data];
    }
  }
};

// 查询三级分类列表
const queryCategoryLevel3ListApi = async (params?: any) => {
  // 调用API获取三级分类
  const res = await getIndexCategoryByLevel(params);
  if (res.code == 200) {
    // 三级分类列表，添加"全部"选项
    categoryLevel3List.value = [{ id: '', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data];
  }
};

// 搜索表格列表
const searchTableList = () => {
  console.log(3333333333)
  // 初始化数据源
  initDataSource();
  // 获取标签数量统计
  listDataMarketIndexTagNumFun();
  // 获取数据市场指标数据
  getDataMarketIndexApi();
}

const debounceSearchTableList = debounce(searchTableList, 500, { trailing: true });

// 处理分类选择
const handleCheckClasses = async (val: any) => {
  // 设置当前标签ID
  tagId.value = val;
  // 清空各级标签选择
  tagId1.value = [];
  tagId2.value = [];
  tagId3.value = [];
  // 更新查询参数
  queryParams.value.labelId = tagId.value;
  queryParams.value.reportType = '';
  queryParams.value.pageNum = 1;
  // 重置全选状态
  level1All.value = true;
  level2All.value = true;
  level3All.value = true;
  // 重新加载数据
  searchTableList();
};

// 处理标签选择（一级、二级、三级标签切换）
const handleSelect = async (id: any, level: any, path?: any) => {
  // 一级标签处理
  if (level == '1') {
    if (id) {
      // 检查标签是否已选中
      const index = tagId1.value.indexOf(id);
      if (index > -1) {
        // 如果已选中，移除标签
        tagId1.value.splice(index, 1);
      } else {
        // 如果未选中，添加标签
        tagId1.value.push(id);
      }
    } else {
      // 如果点击的是"全部"，清空所有标签
      tagId1.value = [];
    }
    // 更新全选状态
    level1All.value = id == '' ? true : false;
    // 如果标签列表为空，设置全选为true
    if (tagId1.value.length === 0) {
      level1All.value = true;
    }
    // 重新加载数据
    searchTableList();
  }
  // 二级标签处理
  else if (level == '2') {
    if (id) {
      // 检查标签是否已选中
      const index = tagId2.value.indexOf(id);
      if (index > -1) {
        // 如果已选中，移除标签
        tagId2.value.splice(index, 1);
      } else {
        // 如果未选中，添加标签
        tagId2.value.push(id);
      }
    } else {
      // 如果点击的是"全部"，清空所有标签
      tagId2.value = [];
    }
    // 更新全选状态
    level2All.value = id == '' ? true : false;
    // 如果标签列表为空，设置全选为true
    if (tagId2.value.length === 0) {
      level2All.value = true;
    }
    // 重新加载数据
    searchTableList();
  }
  // 三级标签处理
  else {
    if (id) {
      // 检查标签是否已选中
      const index = tagId3.value.indexOf(id);
      if (index > -1) {
        // 如果已选中，移除标签
        tagId3.value.splice(index, 1);
      } else {
        // 如果未选中，添加标签
        tagId3.value.push(id);
      }
    } else {
      // 如果点击的是"全部"，清空所有标签
      tagId3.value = [];
    }
    // 更新全选状态
    level3All.value = id == '' ? true : false;
    // 如果标签列表为空，设置全选为true
    if (tagId3.value.length === 0) {
      level3All.value = true;
    }
    // 重新加载数据
    searchTableList();
  }

  // 确保二级分类列表有"全部"选项
  if (categoryLevel20List.value.findIndex((item: any) => item.id == '') == -1) {
    categoryLevel20List.value.unshift({ id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}` });
  }

  // 确保三级分类列表有"全部"选项
  if (categoryLevel30List.value.findIndex((item: any) => item.id == '') == -1) {
    categoryLevel30List.value.unshift({ id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}` });
  }
};

// 查询市场分类
const queryMarketCategory = async (params?: any) => {
  // 调用API获取市场分类
  const res = await listMarketCategoryLang(params);
  if (res.code == 200) {
    // 解析并翻译标签名称
    parseTagName([res.data.categoryLevel11List, res.data.categoryLevel12List, res.data.categoryLevel3List]);

    // 处理一级分类列表
    categoryLevel11List.value = [{ id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data.categoryLevel11List];
    // categoryLevel1List.value = [{id:'',path: '1/',name:`${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel1List];

    // 处理二级分类列表
    categoryLevel12List.value = [{ id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data.categoryLevel12List];
    // categoryLevel2List.value = [{id:'',path: '1/',name:`${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel2List];

    // 处理三级分类列表
    categoryLevel3List.value = [{ id: '', path: '0/', name: `${getLangLabel('DATA-MARKET-0008')}` }, ...res.data.categoryLevel3List];

    // 其他分类列表（已注释）
    // categoryLevel50List.value = [{id:'',path: '2/',name:`${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel50List];
    // categoryLevel51List.value = [{id:'',path: '2/',name:`${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel51List];
    // categoryLevel52List.value = [{id:'',path: '2/',name:`${getLangLabel('DATA-MARKET-0008')}`}, ...res.data.categoryLevel52List];

    // 输出调试信息
    console.log('categoryLevel12List.value---', categoryLevel12List.value);

    // 处理流程域分类列表，去重
    categoryLevel20List.value = categoryLevel12List.value;
    categoryLevel20List.value = _.uniqBy(categoryLevel20List.value, 'name');

    // 处理业务主题分类列表，去重
    // categoryLevel21List.value = categoryLevel2List.value;
    categoryLevel30List.value = categoryLevel3List.value;
    categoryLevel30List.value = _.uniqBy(categoryLevel30List.value, 'name');

    // 其他分类列表（已注释）
    // categoryLevel53List.value = categoryLevel51List.value;
    // categoryLevel54List.value = categoryLevel52List.value;
  }
};

// 解析标签名称并翻译
const parseTagName = async (levelList: any) => {
  // 遍历所有分类级别列表
  for (let i = 0; i < levelList.length; i++) {
    let tagList = levelList[i];
    // 为每个标签翻译名称
    tagList.map((tag: any) => {
      tag.name = translateTagName(tag.id);
    });
  }
};

// 重置函数
const reset = () => {
  // 重置标签ID和标签选择
  tagId.value = '';
  tagId1.value = [];
  tagId2.value = [];
  tagId3.value = [];

  // 重置查询参数
  queryParams.value.labelId = '';
  queryParams.value.reportType = '';
  queryParams.value.reportName = '';
  queryParams.value.pageNum = 1;
};

// 组件挂载时执行
onMounted(async () => {
  // 获取分类语言映射
  const res = await listCategoryLang();
  dgCategoryLangMap = res.data;

  // 重置状态
  reset();

  // 查询标签列表并初始化数据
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
