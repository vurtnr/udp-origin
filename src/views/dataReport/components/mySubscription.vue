<template>
  <transition
    :enter-active-class="proxy?.animate.searchAnimate.enter"
    :leave-active-class="proxy?.animate.searchAnimate.leave"
    v-loading.fullscreen.lock="reportListLoading"
  >
    <div>
      <div class="content-body__search">
<!--        <p>
          <span>标签类型：</span>
          <span
            ><el-tag
              v-for="item in classTypeList"
              :key="item.id"
              :class="tagId === item.id ? 'selected':''"
              @click="handleCheckClasses(item.id)"
              >{{ item.name }}</el-tag
            ></span
          >
        </p>-->
        <!-- <el-radio-group v-model="tagId" size="large" @change="handleCheckClasses">
          <el-radio-button v-for="item in classTypeList" :key="item.id" :label="item.name" :value="item.id" />
        </el-radio-group> -->
        <p>
          <span>{{getLangLabel('DATA-MARKET-0004')}}：</span>
          <span
            ><el-tag
              v-for="item in categoryLevel1List"
              :key="item.id"
              :class="(tagId1 === item.id && tagId1 !== '') || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id, '1')"
              >{{ item.name }}</el-tag
            ></span
          >
        </p>
        <p>
          <span>{{getLangLabel('DATA-MARKET-0005')}}：</span>
          <span
            ><el-tag
              v-for="item in categoryLevel2List"
              :class="(tagId2 === item.id && tagId2 !== '') || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2')"
              >{{ item.name }}</el-tag
            ></span
          >
        </p>
        <p v-if="tagId == '0'">
          <span>{{getLangLabel('DATA-MARKET-0006')}}：</span>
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
        <!-- <ul>
                <li @click="updateSort('pvNumber')">
                  <span>按上架时间</span>
                  <span class="content-body__search-srot">
                    <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('pvNumber', 'ascending')" />
                    <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('pvNumber', 'descending')" />
                  </span>
                </li>
                <li @click="updateSort('publishTime')">
                  <span>按访问量</span>
                  <span class="content-body__search-srot">
                    <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('publishTime', 'ascending')" />
                    <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('publishTime', 'descending')" />
                  </span>
                </li>
              </ul> -->
      </div>
      <div
        class="content-body__list"
        v-infinite-scroll="handleCurrentChange"
        :infinite-scroll-immediate="false"
        :infinite-scroll-disabled="pageDisabled"
        infinite-scroll-distance="20"
        v-if="reportList.length > 0"
      >
        <card-list-item v-for="(item, index) in reportList" :data-source="item" :key="index" type="4" />
      </div>
      <div class="content-body__list empty" v-if="reportList.length == 0 && !reportListLoading">
        <img src="../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
        <p>{{ getLangLabel('DATA-MARKET-0007') }}</p>
      </div>
    </div>
  </transition>
</template>
<script setup lang="ts">
// 导入Vue核心API
import { ComponentInternalInstance } from 'vue';
// 导入组件
import cardListItem from './cardListItem.vue';
// 导入报告相关API
import { getTagList, getMySubscribeReport, getCategoryLevelList } from '@/api/dataReport/report';
// 导入语言配置
import useLanguage from "@/configs/language";
// 获取组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 响应式数据定义
const classTypeList = ref<any>([]); // 标签类型列表数据
const queryParams = ref({
  // categoryIdLevel0: '',
  // categoryIdLevel1: '',
  // categoryIdLevel2: '',
  // categoryIdLevel3: '',
  labelId: '', // 标签ID
  reportType: '', // 报告类型
  pageSize: 10, // 每页条数
  pageNum: 1 // 当前页码
});
const { getLangLabel } = useLanguage(); // 获取语言标签函数
const initLabelId = ref(''); // 初始化标签ID
const tagId = ref(''); // 标签ID
const tagId1 = ref(''); // 一级分类ID
const tagId2 = ref(''); // 二级分类ID
const tagId3 = ref(''); // 三级分类ID
const level1All = ref(true); // 是否选择一级分类全部
const level2All = ref(true); // 是否选择二级分类全部
const level3All = ref(true); // 是否选择三级分类全部
const pageDisabled = ref(); // 是否禁用分页
const categoryLevel1List = ref<any>([]); // 一级分类列表数据
const categoryLevel2List = ref<any>([]); // 二级分类列表数据
const categoryLevel3List = ref<any>([]); // 三级分类列表数据
const reportList = ref<any>([]); // 报告列表数据，存储订阅的报告信息
const reportListLoading = ref(true); // 报告列表加载状态
// 排序相关配置（已注释）
// const sortActionCode = reactive(['ascending', 'descending'])
// const sortParams = reactive<any>({
//   pvNumber: {
//     loop: 0,
//     order: ''
//   },
//   publishTime: {
//     loop: 0,
//     order: ''
//   },
// })

/**
 * 初始化数据源
 */
const initDataSource = () => {
  reportList.value = []; // 清空报告列表
  pageDisabled.value = false; // 启用分页
  queryParams.value.pageNum = 1; // 重置页码为1
};
/**
 * 处理页码变更，实现无限滚动加载
 */
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1; // 页码加1
  await queryMySubReportApi(queryParams.value); // 调用API加载更多数据
};
/**
 * 处理标签类型选择
 * @param val 选中的标签ID
 */
const handleCheckClasses = async (val: any) => {
  //queryParams.value.categoryIds = '';
  tagId.value = val; // 设置选中标签ID
  tagId1.value = ''; // 清空一级分类ID
  tagId2.value = ''; // 清空二级分类ID
  tagId3.value = ''; // 清空三级分类ID
  queryParams.value.labelId = tagId.value; // 设置查询参数
  queryParams.value.reportType = ''; // 清空报告类型
  queryParams.value.pageNum = 1; // 重置页码
  level1All.value = true; // 选中一级分类全部
  level2All.value = true; // 选中二级分类全部
  level3All.value = true; // 选中三级分类全部
  
  // 查询各级分类列表
  await queryCategoryLevel1ListApi({ parentId: val, level: '0', queryType: '1' });
  await queryCategoryLevel2ListApi({ parentId: val, level: '1', queryType: '1' });
  await queryCategoryLevel3ListApi({ parentId: val, level: '2', queryType: '1' });
  
  // 搜索报告列表
  searchTableList();
};

/**
 * 处理分类选择
 * @param id 选中的分类ID
 * @param level 分类级别（1,2,3）
 */
const handleSelect = async (id: any, level: any) => {
  if (level == '1') {
    // 一级分类选择
    tagId1.value = id;
    tagId2.value = ''; // 清空二级分类
    tagId3.value = ''; // 清空三级分类
    level1All.value = id == '' ? true : false; // 判断是否选择全部
    level2All.value = true; // 重置二级分类全部状态
    level3All.value = true; // 重置三级分类全部状态
    queryParams.value.labelId = id || tagId.value; // 设置查询参数
    
    // 根据一级主题切换二级主题
    await queryCategoryLevel2ListApi({ parentId: tagId1.value || tagId.value, level: '1', queryType: '1' });
    await queryCategoryLevel3ListApi({ parentId: tagId1.value || tagId.value, level: '2', queryType: '1' });
    
    // 搜索报告列表
    searchTableList();
  } else if (level == '2') {
    // 二级分类选择
    tagId2.value = id;
    tagId3.value = ''; // 清空三级分类
    //level1All.value = id == '' ? true : false;
    level2All.value = id == '' ? true : false; // 判断是否选择全部
    level3All.value = true; // 重置三级分类全部状态
    queryParams.value.labelId = id || tagId1.value || tagId.value; // 设置查询参数
    
    // 根据二级主题切换三级主题
    await queryCategoryLevel3ListApi({ parentId: tagId2.value || tagId1.value || tagId.value, level: '2', queryType: '1' });
    
    // 搜索报告列表
    searchTableList();
  } else {
    // 三级分类选择
    tagId3.value = id;
    // level1All.value = id == '' ? true : false;
    // level2All.value = id == '' ? true : false;
    level3All.value = id == '' ? true : false; // 判断是否选择全部
    queryParams.value.labelId = id || tagId2.value || tagId1.value || tagId.value; // 设置查询参数
    
    // 搜索报告列表
    searchTableList();
  }
};

/**
 * 查询我的订阅报告API
 * @param params 查询参数对象，包含页码、每页条数等
 */
const queryMySubReportApi = async (params?: any) => {
  reportListLoading.value = true; // 显示加载状态
  params = { ...params, ...queryParams.value }; // 合并参数
  
  const result = await getMySubscribeReport(params); // 调用API
  
  if (result.code == 200) {
    reportList.value = reportList.value.concat(result.rows); // 合并新数据到报告列表
    
    // 如果已加载全部数据，禁用分页
    if (reportList.value.length >= result.total) {
      pageDisabled.value = true;
    }
    
    reportListLoading.value = false; // 隐藏加载状态
  }
};

/**
 * 查询一级分类列表API
 * @param params 一级分类查询参数，包含 parentId、level 等
 */
const queryCategoryLevel1ListApi = async (params?: any) => {
  const res = await getCategoryLevelList(params); // 调用API
  
  if (res.code == 200) {
    // 添加"全部"选项并合并数据
    categoryLevel1List.value = [{ id: '', name: '全部' }, ...res.data];
  }
};

/**
 * 查询二级分类列表API
 * @param params 二级分类查询参数，包含 parentId、level 等
 */
const queryCategoryLevel2ListApi = async (params?: any) => {
  const res = await getCategoryLevelList(params); // 调用API
  
  if (res.code == 200) {
    // 添加"全部"选项并合并数据
    categoryLevel2List.value = [{ id: '', name: '全部' }, ...res.data];
  }
};

/**
 * 查询三级分类列表API
 * @param params 三级分类查询参数，包含 parentId、level 等
 */
const queryCategoryLevel3ListApi = async (params?: any) => {
  const res = await getCategoryLevelList(params); // 调用API
  
  if (res.code == 200) {
    // 添加"全部"选项并合并数据
    categoryLevel3List.value = [{ id: '', name: '全部' }, ...res.data];
  }
};
/**
 * 查询标签列表API
 */
const queryTagListApi = async () => {
  const res = await getTagList(); // 调用API
  
  if (res.code == 200) {
    // 对标签列表按ID排序
    classTypeList.value = res.data.sort((a: any, b: any) => {
      return a.id - b.id;
    });
    
    // 如果classTypeList 长度大于0，取第一个对象
    if (classTypeList.value.length > 0) {
      tagId.value = classTypeList.value[0].id;
      initLabelId.value = classTypeList.value[0].id;
      //queryParams.value.labelId = classTypeList.value[0].id;
      //queryParams.value.categoryIds = [tagId.value,tagId1.value,tagId2.value].filter(item => {return item != ''}).toString();
    }
  }
};

/**
 * 搜索报告列表
 */
const searchTableList = () => {
  initDataSource(); // 初始化数据源
  queryMySubReportApi(); // 调用API查询报告列表
};

/**
 * 重置查询条件
 */
const reset = () => {
  tagId.value = ''; // 重置标签ID
  tagId1.value = ''; // 重置一级分类ID
  tagId2.value = ''; // 重置二级分类ID
  tagId3.value = ''; // 重置三级分类ID
  queryParams.value.labelId = ''; // 重置查询参数
  queryParams.value.reportType = ''; // 重置报告类型
  queryParams.value.pageNum = 1; // 重置页码
};

/**
 * 组件挂载后初始化
 */
onMounted(async () => {
  reset(); // 重置查询条件
  searchTableList(); // 搜索报告列表

  // 查询分类标签，在标签查询返回里面初始化数据
  await queryTagListApi();
  // 初始化一级分类
  await queryCategoryLevel1ListApi({ parentId: initLabelId.value, level: '0', queryType: '1' });
  // 初始化二级分类
  await queryCategoryLevel2ListApi({ parentId: initLabelId.value, level: '1', queryType: '1' });
  // 初始化三级分类
  await queryCategoryLevel3ListApi({ parentId: initLabelId.value, level: '2', queryType: '1' });
})
</script>
<style lang="scss" scoped></style>
