<template>
  <!-- 内容中心主页面容器 -->
  <div>
    <!-- 标题卡片组件 -->
    <TitleCard :use-title="route.meta.title" title-desc=""></TitleCard>
    
    <!-- 数据列表区域 -->
    <div className="user-table merge-panel">
      <!-- 卡片列表组件 -->
      <card-list
        ref="CardListInstance"
        v-loading="CardListLoading"
        :data-source="ContentCardListData"
        @onUpdateSort="handleUpdateSort"
        @onUpdatePager="handleUpdatePager"
        @callQueryCardList="queryAssetsCardListApi"
      />
    </div>
  </div>
</template>
<script setup>
// 导入组件和API
import { ref, shallowRef, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import CardList from './components/CardList'; // 数据列表组件
import { QueryCardList } from '@/api/content/manage';

// 获取当前路由
const route = useRoute();

// 组件实例引用
const CardListInstance = ref(null); // 卡片列表组件实例引用

// 响应式数据
const CardListLoading = ref(false); // 卡片列表加载状态
const ContentCardListData = shallowRef([]); // 卡片列表数据

// 查询参数
const queryParams = ref({
  pageNum: 1, // 当前页码
  pageSize: 10, // 每页记录数
  activityType: '', // 活动类型
  orderByColumn: 'onShelfTime', // 排序字段
  isAsc: 'desc' // 排序方式
});

/**
 * 处理分页更新
 * @param pagerParams - 分页参数
 */
const handleUpdatePager = (pagerParams) => {
  // 更新查询参数
  queryParams.value = {...queryParams.value, ...pagerParams};
  // 重新查询数据
  queryAssetsCardListApi();
};

/**
 * 处理排序更新
 * @param sortParams - 排序参数
 */
const handleUpdateSort = (sortParams) => { 
  console.log('sortParams', sortParams);
  
  // 根据不同的排序类型设置排序参数
  if ('2' == sortParams.sort) {
    queryParams.value.orderByColumn = 'onShelfTime';
    queryParams.value.isAsc = 'desc';
  } else if ('3' == sortParams.sort) {
    queryParams.value.orderByColumn = 'onShelfTime';
    queryParams.value.isAsc = 'asc';
  } else if ('4' == sortParams.sort) {
    queryParams.value.orderByColumn = 'visitsCount';
    queryParams.value.isAsc = 'desc';
  } else if ('5' == sortParams.sort) {
    queryParams.value.orderByColumn = 'visitsCount';
    queryParams.value.isAsc = 'asc';
  }
  
  // 重新查询数据
  queryAssetsCardListApi();
};

/**
 * 查询分页卡片列表数据
 * @param params - 查询参数
 */
const queryAssetsCardListApi = async (params) => {
  console.log('params', params);
  
  // 更新活动类型参数
  if (params && params.activityType) {
    queryParams.value.activityType = params.activityType;
    if (0 == params.activityType) {
      queryParams.value.activityType = '';
    }
  }
  
  // 设置加载状态
  CardListLoading.value = true;
  console.log('loading true');
  
  // 合并查询参数
  params = {...params, ...queryParams.value};
  console.log('loading true params--', params);
  
  // 调用API获取数据
  const result = await QueryCardList(params);
  console.log('result--', result);
  
  // 更新列表数据
  ContentCardListData.value = result;
  
  // 关闭加载状态
  CardListLoading.value = false;
};

/**
 * 初始化列表控件（过滤、分页）
 */
const initAssetsCardListController = () => {
  if (CardListInstance.value !== null) {
    CardListInstance.value.initSort(); // 初始化排序
    CardListInstance.value.initPager(); // 初始化分页
    queryParams.value.pageSize = 10; // 设置每页记录数
    queryParams.value.pageNum = 1; // 设置当前页码
  }
};

/**
 * 组件挂载时执行
 */
onMounted(async () => {
  // 初始化列表控件
  initAssetsCardListController();
  
  // 设置默认排序
  CardListInstance.value.sortParams['onShelfTime'].order = 'descending';
  CardListInstance.value.updateSortActive('onShelfTime', 'descending');
  
  // 查询初始数据
  queryAssetsCardListApi();
});
</script>

<style lang="scss" scoped>
// 导入变量样式
@import '@/assets/styles/variables.module.scss';

// 标题卡片样式
:deep(.title-card) {
  width: unset;
  height: 80px;
  margin: 0 -260px;
  padding: 0 260px;
  background-image: unset !important;
  background-position-x: -100px;

  h5 {
    margin: 0;
    line-height: 32px;
    font-size: 20px;
    font-weight: 650;
    color: #171A1D;
  }

  p {
    font-size: 14px;
    color: rgba(23, 26, 29, 0.8);
  }
}

// 合并面板样式
.merge-panel {
  margin-bottom: 20px;
  border: none;
  background: #fff;
}

// 资产卡片列表样式
:deep(.assets-card-list) {
  // 工具栏样式
  .assets-card-list__toolbar {
    justify-content: space-between;
    padding: 0 20px;
    border-bottom: 1px solid #ebeced;

    // 单选按钮组样式
    .el-radio-group {
      .el-radio-button, .el-radio-button__inner {
        border: none;
        font-size: 16px;
        color: #333;
      }

      .el-radio-button__inner {
        padding: 20px 30px;
      }

      // 选中状态样式
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        background-color: unset;
        border-color: unset;
        color: var(--el-color-primary);
        background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;
        background-size: 100% 100%;
      }

      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        box-shadow: unset;
      }
    }

    ul li > span {
      font-size: 13px;
      color: #171A1D;
    }
  }
}
</style>
