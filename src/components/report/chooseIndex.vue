<template>
  <!-- 报告选择组件 -->
  <transition
    :enter-active-class="proxy?.animate.searchAnimate.enter"
    :leave-active-class="proxy?.animate.searchAnimate.leave"
    v-loading.fullscreen.lock="reportListLoading" 
  >
    <div class="choose-index-wrap">
      <!-- 搜索条件区域 -->
      <div class="content-body__search">
        <!-- 分类选择 -->
        <el-radio-group v-model="tagId" size="large" @change="handleCheckClasses">
          <el-radio-button v-for="item in classTypeList" :key="item.id" :label="item.name" :value="item.id" />
        </el-radio-group>
        <!-- 一级标签选择 -->
        <p>
          <span>一级标签：</span>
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
        <!-- 二级标签选择 -->
        <p>
          <span>二级标签：</span>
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
        <!-- 三级标签选择 -->
        <p v-if="tagId == '0'">
          <span>三级标签：</span>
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
      <!-- 报告列表区域 -->
      <div
        class="content-body__list"
        v-infinite-scroll="handleCurrentChange"
        :infinite-scroll-immediate="false"
        :infinite-scroll-disabled="pageDisabled"
        infinite-scroll-distance="20"
        v-if="reportList.length > 0"
      >
        沙发是
      </div>
      <!-- 无数据提示 -->
      <div class="content-body__list empty" v-if="reportList.length == 0 && !reportListLoading">
        <img src="../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
        <p>暂无数据</p>
      </div>
      <!-- 分页组件（已注释） -->
      <!-- <div class="content-body__pagination">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="reportList.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div> -->
    </div>
  </transition>
</template>
<script setup lang="ts">
import { ComponentInternalInstance, onMounted, ref } from 'vue';
import {
  getTagList,
  getMySubReportList,
  getApplyCategoryLevelList
} from "@/api/mySubscription/mySubscription";

// 获取Vue实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

/** 分类类型列表 */
const classTypeList = ref<any>([]);

/** 查询参数 */
const queryParams = ref({
  categoryIdLevel0: '', // 分类ID0级
  labelId: '', // 标签ID
  reportType: '', // 报告类型
  pageSize: 10, // 每页条数
  pageNum: 1 // 当前页码
});

/** 当前选中的标签ID */
const tagId = ref('');
/** 一级标签ID */
const tagId1 = ref('');
/** 二级标签ID */
const tagId2 = ref('');
/** 三级标签ID */
const tagId3 = ref('');

/** 一级标签是否全选 */
const level1All = ref(true);
/** 二级标签是否全选 */
const level2All = ref(true);
/** 三级标签是否全选 */
const level3All = ref(true);

/** 是否禁用分页加载 */
const pageDisabled = ref(false);

/** 一级分类列表 */
const categoryLevel1List = ref<any>([]);
/** 二级分类列表 */
const categoryLevel2List = ref<any>([]);
/** 三级分类列表 */
const categoryLevel3List = ref<any>([]);

/** 报告列表数据 */
const reportList = ref<any>([]);
/** 报告列表加载状态 */
const reportListLoading = ref(false);

// 排序相关代码（已注释）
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
  reportList.value = [];
  pageDisabled.value = false;
  queryParams.value.pageNum = 1;
};

/**
 * 处理分页加载
 */
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  await queryMySubReportApi(queryParams.value);
};

/**
 * 处理分类选择变化
 * @param {any} val - 分类ID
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
  await queryCategoryLevel1ListApi({ id: val,level: '0' });
  await queryCategoryLevel2ListApi({ id: val ,level: '1'});
  await queryCategoryLevel3ListApi({ id: val ,level: '2'});
  searchTableList();
}

/**
 * 处理标签选择
 * @param {any} id - 标签ID
 * @param {any} level - 标签级别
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
    await queryCategoryLevel2ListApi({id: tagId1.value || tagId.value,level:'1'});
    await queryCategoryLevel3ListApi({id: tagId1.value || tagId.value,level:'2'});
    searchTableList();
  }else if(level == '2'){
    tagId2.value = id;
    tagId3.value = '';
    level2All.value = id == '' ? true : false;
    level3All.value = true;
    queryParams.value.labelId = id || tagId1.value || tagId.value;
    await queryCategoryLevel3ListApi({ id: tagId2.value || tagId1.value || tagId.value, level: '2' });
    searchTableList();
  }else{
    tagId3.value = id;
    level3All.value = id == '' ? true : false;
    queryParams.value.labelId = id || tagId2.value || tagId1.value || tagId.value;
    searchTableList();
  }
}

/**
 * 查询订阅报告API
 * @param {any} params - 查询参数
 */
const queryMySubReportApi = async (params?: any) => {
  reportListLoading.value = true;
  params = { ...params, ...queryParams.value };
  const result =  await getMySubReportList(params);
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
    categoryLevel1List.value = [{id:'',name:'全部'},...res.data];
  }
};

/**
 * 查询二级分类列表API
 * @param {any} params - 查询参数
 */
const queryCategoryLevel2ListApi = async (params?: any) => {
  const res = await getApplyCategoryLevelList(params);
  if(res.code == 200) {
    categoryLevel2List.value = [{id:'',name:'全部'},...res.data];
  }
};

/**
 * 查询三级分类列表API
 * @param {any} params - 查询参数
 */
const queryCategoryLevel3ListApi = async (params?: any) => {
  const res = await getApplyCategoryLevelList(params);
  if(res.code == 200) {
    categoryLevel3List.value = [{id:'',name:'全部'},...res.data];
  }
};

/**
 * 查询标签列表API
 */
const queryTagListApi = async () => {
  const res = await getTagList();
  if(res.code == 200) {
    classTypeList.value = [ { "id": 1, "name": "按组织", "sort": null }, { "id": 0, "name": "按业务", "sort": null } ];
    if (classTypeList.value.length > 0) {
      tagId.value = classTypeList.value[0].id;
      queryParams.value.categoryIdLevel0 = classTypeList.value[0].id;
      queryParams.value.labelId = classTypeList.value[0].id;
      searchTableList();
    }
  }
}

/**
 * 搜索表格列表
 */
const searchTableList = () => {
  initDataSource();
  queryMySubReportApi();
};

/**
 * 重置查询条件
 */
const reset = () => {
  tagId.value = '';
  tagId1.value = '';
  tagId2.value = '';
  tagId3.value = '';
  queryParams.value.labelId = '';
  queryParams.value.categoryIdLevel0 = '';
  queryParams.value.reportType = '';
  queryParams.value.pageNum = 1;
}

/**
 * 组件挂载时执行
 */
onMounted(async () => {
  reset();
  await queryTagListApi();
  await queryCategoryLevel1ListApi({id: queryParams.value.categoryIdLevel0 ,level: '0'});
  await queryCategoryLevel2ListApi({id: queryParams.value.categoryIdLevel0 ,level: '1'});
  await queryCategoryLevel3ListApi({id: queryParams.value.categoryIdLevel0 ,level: '2'});
})
</script>
<style lang="scss" scoped>
/* 选择索引组件样式 */
.choose-index-wrap{
  height: 70vh; /* 设置组件高度为70%视口高度 */
}

/* 选中标签样式 */
.selected {
  background-color: #1890ff;
  color: white;
}
</style>
