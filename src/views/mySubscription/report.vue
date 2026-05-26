<template>
  <!-- 页面切换动画容器，带有加载状态 -->
  <transition
    :enter-active-class="proxy?.animate.searchAnimate.enter"
    :leave-active-class="proxy?.animate.searchAnimate.leave"
    v-loading.fullscreen.lock="reportListLoading"
  >
    <div>
      <!-- 搜索条件区域：多级标签分类筛选 -->
      <div class="content-body__search">
        <!-- 标签类型选择区域 -->
        <p>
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
        </p>
        <!-- 一级分类选择区域 -->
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
        <!-- 二级分类选择区域 -->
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
        <!-- 三级分类选择区域：仅在标签类型为'0'时显示 -->
        <p v-if="tagId == '0'">
          <span>{{getLangLabel('DATA-MARKET-0006')}}：</span>
          <span>
            <el-tag
              v-for="item in categoryLevel3List"
              :class="(tagId3 === item.id && tagId3 !== '') || (item.id == '' && level3All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '3')"
            >
              {{ item.name }}
            </el-tag>
          </span>
        </p>
      </div>
      <!-- 无限滚动报告列表容器：当数据存在时显示 -->
      <div
        class="content-body__list"
        v-infinite-scroll="handleCurrentChange"
        :infinite-scroll-immediate="false"
        :infinite-scroll-disabled="pageDisabled"
        infinite-scroll-distance="20"
        v-if="reportList.length > 0"
      >
        <!-- 渲染报告卡片列表项组件 -->
        <card-list-item v-for="(item, index) in reportList" :data-source="item" :key="index" type="1" />
      </div>
      <!-- 空数据提示：当列表为空且未加载时显示 -->
      <div class="content-body__list empty" v-if="reportList.length == 0 && !reportListLoading">
        <img src="../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
        <p>{{ getLangLabel('DATA-MARKET-0007') }}</p>
      </div>
    </div>
  </transition>
</template>
<script setup lang="ts">
// 导入Vue组件内部实例类型
import { ComponentInternalInstance } from 'vue';
// 导入报告卡片列表项组件
import cardListItem from './components/cardListItem.vue';
// 导入API接口函数
import {
  getTagList,          // 获取标签类型列表
  getMySubReportList,  // 获取我的订阅报告列表
  getApplyCategoryLevelList  // 获取分类级别列表
} from "@/api/mySubscription/mySubscription";
// 导入语言配置
import useLanguage from "@/configs/language";

// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 标签类型列表数据
const classTypeList = ref<any>([]); // any - 标签类型列表数组

// 查询参数对象
const queryParams = ref({
  categoryIdLevel0: '',  // 顶级分类ID
  labelId: '',          // 标签ID
  reportType: '',       // 报告类型
  pageSize: 10,         // 每页数量
  pageNum: 1            // 页码
});

// 获取语言标签函数
const { getLangLabel } = useLanguage();

// 选中的标签ID
const tagId = ref('');       // 主要标签类型ID
const tagId1 = ref('');      // 一级分类ID
const tagId2 = ref('');      // 二级分类ID
const tagId3 = ref('');      // 三级分类ID

// "全部"选择状态
const level1All = ref(true); // 一级分类全部选择状态
const level2All = ref(true); // 二级分类全部选择状态
const level3All = ref(true); // 三级分类全部选择状态

// 分页禁用状态
const pageDisabled = ref()

// 分类列表数据
const categoryLevel1List = ref<any>([]); // any - 一级分类列表数组
const categoryLevel2List = ref<any>([]); // any - 二级分类列表数组
const categoryLevel3List = ref<any>([]); // any - 三级分类列表数组

// 报告列表数据
const reportList = ref<any>([]); // any - 报告列表数组
// 报告列表加载状态
const reportListLoading = ref(false);

/**
 * 初始化数据源
 * 清空列表、启用分页、重置页码
 */
const initDataSource = ()=>{
  reportList.value = [];
  pageDisabled.value =false;
  queryParams.value.pageNum = 1;
};

/**
 * 分页滚动处理函数
 * 当滚动到底部时加载下一页数据
 */
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  await queryMySubReportApi(queryParams.value);
};

/**
 * 处理标签类型切换
 * @param val - 标签ID字符串
 */
const handleCheckClasses = async(val:any) => { // any - 标签ID字符串
  // 更新选中的标签ID
  tagId.value = val;
  tagId1.value = '';
  tagId2.value = '';
  tagId3.value = '';
  // 重置查询参数
  queryParams.value.labelId = tagId.value;
  queryParams.value.reportType = '';
  queryParams.value.pageNum = 1;
  // 重置"全部"状态
  level1All.value = true;
  level2All.value = true;
  level3All.value = true;
  // 查询各级分类列表
  await queryCategoryLevel1ListApi({ id: val,level: '0' });
  await queryCategoryLevel2ListApi({ id: val ,level: '1'});
  await queryCategoryLevel3ListApi({ id: val ,level: '2'});
  // 重新搜索数据
  searchTableList();
}

/**
 * 处理分类级别选择
 * @param id - 分类ID
 * @param level - 分类级别（1-一级，2-二级，3-三级）
 */
const handleSelect = async(id:any, level:any) => { // any - 分类ID和级别字符串
  if(level == '1'){ // 处理一级分类选择
    tagId1.value = id;
    tagId2.value = '';
    tagId3.value = '';
    level1All.value = id == '' ? true : false;
    level2All.value = true;
    level3All.value = true;
    queryParams.value.labelId = id || tagId.value;
    // 根据一级主题切换二级主题
    await queryCategoryLevel2ListApi({id: tagId1.value || tagId.value,level:'1'});
    await queryCategoryLevel3ListApi({id: tagId1.value || tagId.value,level:'2'});
    searchTableList();
  }else if(level == '2'){ // 处理二级分类选择
    tagId2.value = id;
    tagId3.value = '';
    level2All.value = id == '' ? true : false;
    level3All.value = true;
    queryParams.value.labelId = id || tagId1.value || tagId.value;
    await queryCategoryLevel3ListApi({ id: tagId2.value || tagId1.value || tagId.value, level: '2' });
    searchTableList();
  }else{ // 处理三级分类选择
    tagId3.value = id;
    level3All.value = id == '' ? true : false;
    queryParams.value.labelId = id || tagId2.value || tagId1.value || tagId.value;
    searchTableList();
  }
}

/**
 * 查询我的订阅报告列表API
 * @param params - 查询参数对象（可选）
 */
const queryMySubReportApi = async (params?: any) => { // any - 查询报告参数对象
  // 设置加载状态
  reportListLoading.value = true;
  // 合并查询参数
  params = { ...params, ...queryParams.value };
  // 调用报告列表查询接口
  const result =  await getMySubReportList(params);
  if (result.code == 200) {
    // 追加新数据到现有列表（支持无限滚动加载）
    reportList.value = reportList.value.concat(result.rows);
    // 检查是否已加载全部数据，如果已加载则禁用分页
    if(reportList.value.length >= result.total){
      pageDisabled.value= true;
    }
    // 关闭加载状态
    reportListLoading.value = false;
  }
};

/**
 * 查询一级分类列表API
 * @param params - 查询参数对象（可选）
 */
const queryCategoryLevel1ListApi = async (params?: any) => { // any - 查询一级分类参数对象
  // 调用分类级别查询接口
  const res = await getApplyCategoryLevelList(params);
  if(res.code == 200) {
    // 添加"全部"选项并更新列表
    categoryLevel1List.value = [{id:'',name:'全部'},...res.data];
  }
};

/**
 * 查询二级分类列表API
 * @param params - 查询参数对象（可选）
 */
const queryCategoryLevel2ListApi = async (params?: any) => { // any - 查询二级分类参数对象
  // 调用分类级别查询接口
  const res = await getApplyCategoryLevelList(params);
  if(res.code == 200) {
    // 添加"全部"选项并更新列表
    categoryLevel2List.value = [{id:'',name:'全部'},...res.data];
  }
};

/**
 * 查询三级分类列表API
 * @param params - 查询参数对象（可选）
 */
const queryCategoryLevel3ListApi = async (params?: any) => { // any - 查询三级分类参数对象
  // 调用分类级别查询接口
  const res = await getApplyCategoryLevelList(params);
  if(res.code == 200) {
    // 添加"全部"选项并更新列表
    categoryLevel3List.value = [{id:'',name:'全部'},...res.data];
  }
};

/**
 * 查询标签类型列表API
 */
const queryTagListApi = async () => {
  // 调用标签列表查询接口
  const res = await getTagList();
  if(res.code == 200) {
    // 按ID升序排序
    classTypeList.value = res.data.sort((a: any, b: any) => { // any - 分类项对象
      return a.id - b.id;
    });
    // 如果分类列表长度大于0，取第一个对象作为默认选择
    if (classTypeList.value.length > 0) {
      tagId.value = classTypeList.value[0].id;
      queryParams.value.categoryIdLevel0 = classTypeList.value[0].id;
      queryParams.value.labelId = classTypeList.value[0].id;
      // 初始化数据搜索
      searchTableList();
    }
  }
}

/**
 * 搜索表格数据
 * 初始化数据源并调用报告列表查询接口
 */
const searchTableList = () => {
  initDataSource();
  queryMySubReportApi();
};

/**
 * 重置筛选条件
 */
const reset = () => {
  // 清空所有选中的标签ID
  tagId.value = '';
  tagId1.value = '';
  tagId2.value = '';
  tagId3.value = '';
  // 清空查询参数
  queryParams.value.labelId = '';
  queryParams.value.categoryIdLevel0 = '';
  queryParams.value.reportType = '';
  queryParams.value.pageNum = 1;
}

/**
 * 组件挂载后的生命周期钩子
 */
onMounted(async () => {
  // 重置筛选条件
  reset();
  // 查询分类标签，在标签查询返回里面初始化数据
  await queryTagListApi();
  // 初始化一级分类
  await queryCategoryLevel1ListApi({id: queryParams.value.categoryIdLevel0 ,level: '0'});
  // 初始化二级分类
  await queryCategoryLevel2ListApi({id: queryParams.value.categoryIdLevel0 ,level: '1'});
  // 初始化三级分类
  await queryCategoryLevel3ListApi({id: queryParams.value.categoryIdLevel0 ,level: '2'});
})
</script>
<style lang="scss" scoped>
// 报告卡片图片容器样式调整
:deep(.card-list-item .img-box){
  height: 225px;
  img{
    object-fit: contain;
  }
}
</style>