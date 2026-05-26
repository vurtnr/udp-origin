<template>
  <!-- 资产卡片列表组件主容器 -->
  <div class="assets-card-list">
    <!-- 工具栏区域 -->
    <div class="assets-card-list__toolbar">
      <!-- 分类标签页 -->
      <el-tabs
        v-model="curGroupId"
        type="card"
        class="card-tabs"
        @tab-change="handleCheckClasses"
      >
        <el-tab-pane 
          v-for="item in cardListData" 
          :key="item.id" 
          :label="item.columnName" 
          :name="item.id"
        ></el-tab-pane>
      </el-tabs>
      
      <!-- 排序按钮组 -->
      <ul v-show="pagerTotal > 0" class="sort-btn">
        <!-- 上架时间排序 -->
        <li @click="updateSort('onShelfTime')">
          <span> {{setLangLabel("GG0021-1")}}</span>
          <span class="assets-card-list__srot">
            <svg-icon 
              icon-class="arrow-down-s-fill" 
              :color="updateSortActive('onShelfTime', 'ascending')" 
            />
            <svg-icon 
              icon-class="arrow-down-s-fill" 
              :color="updateSortActive('onShelfTime', 'descending')" 
            />
          </span>
        </li>
        <!-- 访问量排序 -->
        <li @click="updateSort('visitsCount')">
          <span>{{setLangLabel("GG0022-1")}}</span>
          <span class="assets-card-list__srot">
            <svg-icon 
              icon-class="arrow-down-s-fill" 
              :color="updateSortActive('visitsCount', 'ascending')" 
            />
            <svg-icon 
              icon-class="arrow-down-s-fill" 
              :color="updateSortActive('visitsCount', 'descending')" 
            />
          </span>
        </li>
      </ul>
    </div>

    <!-- 卡片列表和分页 -->
    <div v-if="pagerTotal > 0">
      <!-- 卡片列表项 -->
      <assets-card-list-item 
        v-for="(item, index) in dataSource.rows" 
        :data-source="item" 
        :key="index" 
      />
      <!-- 分页组件 -->
      <pagination
        v-model:total="pagerTotal"
        v-model:page="pagerParams.pageNum"
        v-model:limit="pagerParams.pageSize"
        autoScroll
        @pagination="updatePager"
        layout="slot, sizes, prev, pager, next, jumper"
      >
        <span key="1">{{setLangLabel("GG0002-1")}}{{ pagerTotal }}条</span>
        <template #jumper>
          <span>跳至</span> <input type="text"> <span>页</span>
        </template>
      </pagination>
    </div>

    <!-- 空状态 -->
    <el-empty v-else />
  </div>
</template>

<script setup>
// 导入组件和API
import { ref, reactive, computed, watch, onMounted } from 'vue';
import AssetsCardListItem from './CardListItem'; // 数据资产列表成员组件
import { getColumnList } from '@/api/column/index';
import { useStorage } from '@/store/modules/useStorage';
import useSettingsStore from '@/store/modules/settings';
import { setLangId } from '@/lang';

// 定义组件事件
const emits = defineEmits(['onUpdateSort', 'onUpdatePager', 'callQueryCardList']);

// 获取主题设置
const theme = computed(() => { return useSettingsStore().theme });

// 计算分页总数
const pagerTotal = computed(() => props.dataSource.total);

// 分页参数
const pagerParams = reactive({ 
  pageNum: 1, // 当前页码
  pageSize: 10 // 每页记录数
});

// 国际化相关
const langCon = ref(null); // 国际化内容对象
const langItem = ref(null); // 国际化项对象
const cacheLangCon = ref(localStorage.getItem('userLangCon')); // 缓存的国际化内容

// 定义组件属性
const props = defineProps({
  dataSource: {
    default: '', // 卡片列表数据源，包含分页信息和行数据
    type: Object
  },
});

// 响应式数据
const curGroupId = ref('0'); // 当前分类ID，初始为0（全部）
const classesLoading = ref(false); // 分类数据加载状态
const cardListData = ref([]); // 分类列表数据

// 排序动作代码
const sortActionCode = reactive(['', 'ascending', 'descending']);

// 排序参数
const sortParams = reactive({
  onShelfTime: {
    loop: 0, // 排序循环计数器
    order: null // 排序顺序
  },
  visitsCount: {
    loop: 0, // 排序循环计数器
    order: null // 排序顺序
  },
});

/**
 * 获取分类数据
 */
const getClassesApi = async () => {
  classesLoading.value = true;
  const { data } = await getColumnList();
  // 在集合data中添加一个"全部"选项
  data.unshift({id: '0', columnName: `${setLangLabel("GG0053-1")}`});
  cardListData.value = data;
  classesLoading.value = false;
};

/**
 * 更新排序
 * @param key - 排序字段
 */
const updateSort = (key) => {
  // 更新当前字段的排序状态
  if (sortParams[key].loop < sortActionCode.length - 1) {
    sortParams[key].loop++; // 0: 默认, 1: 升序, 2: 降序
    sortParams[key].order = sortActionCode[sortParams[key].loop];
  } else {
    // 重置排序
    sortParams[key].loop = 0;
    sortParams[key].order = null;
  }
  
  // 重置其他排序字段
  for (const _key in sortParams) {
    if (key !== _key) {
      sortParams[_key].loop = 0;
      sortParams[_key].order = null;
    } else {
      // 触发排序更新事件
      emits('onUpdateSort', getSortParams(key, sortParams[key].order));
    }
  }
};

/**
 * 初始化排序
 */
const initSort = () => {
  // 设置上架时间默认降序
  sortParams.onShelfTime.loop = 2;
  sortParams.onShelfTime.order = 'descending';
  // 重置访问量排序
  sortParams.visitsCount.loop = 0;
  sortParams.visitsCount.order = null;
};

/**
 * 初始化分页
 */
const initPager = () => {
  pagerParams.pageNum = 1;
  pagerParams.pageSize = 10;
};

/**
 * 处理分类选择
 */
const handleCheckClasses = async () => {
  console.log('curGroupId', curGroupId.value);
  // 触发查询卡片列表事件
  emits('callQueryCardList', { "activityType": curGroupId.value });
};

/**
 * 获取排序参数
 * @param key - 排序字段
 * @param order - 排序顺序
 * @returns 排序参数对象
 */
const getSortParams = (key, order) => {
  const _sortParams = { sort: null };

  // 根据排序字段和顺序设置排序参数
  if (key === 'onShelfTime') {
    if (order === 'ascending') {
      _sortParams.sort = '3'; // 上架时间升序
    } else if (order === 'descending') {
      _sortParams.sort = '2'; // 上架时间降序
    }
  }
  // 访问量排序
  else if (key === 'visitsCount') {
    if (order === 'ascending') {
      _sortParams.sort = '5'; // 访问量升序
    } else if (order === 'descending') {
      _sortParams.sort = '4'; // 访问量降序
    }
  }
  return _sortParams;
};

/**
 * 更新排序激活状态
 * @param key - 排序字段
 * @param actionCode - 排序动作代码
 * @returns 排序图标的颜色
 */
const updateSortActive = (key, actionCode) => {
  console.log(key, 'key', actionCode, 'actionCode');
  if (sortParams[key].order === actionCode) {
    // 根据主题设置排序图标的颜色
    return theme.value == 'blue' || theme.value == 'black' ? '#1e62ff' : 
           theme.value == 'green' ? '#009240' : 
           theme.value == 'red' ? '#d13039' : '#ea9a20';
  }
};

/**
 * 更新分页
 */
const updatePager = () => {
  emits('onUpdatePager', { 
    pageSize: pagerParams.pageSize, 
    pageNum: pagerParams.pageNum 
  });
};

/**
 * 设置国际化标签
 * @param id - 国际化ID
 * @returns 国际化标签文本
 */
const setLangLabel = (id) => {
  let langCon = cacheLangCon.value;
  return setLangId(langCon, id);
};

// 监听国际化内容变化
watch(useStorage("userLangCon"), (newValue, oldValue) => {
  cacheLangCon.value = newValue;
  getClassesApi(); // 重新获取分类数据以更新国际化文本
}); 

// 组件挂载时
onMounted(async () => {
  getClassesApi(); // 调用获取分类数据的接口
});

// 暴露组件方法
 defineExpose({
  pagerParams, // 分页参数
  sortParams, // 排序参数
  initSort, // 初始化排序
  initPager, // 初始化分页
  updateSortActive // 更新排序激活状态
});
</script>

<style lang="scss" scoped>
// 导入变量样式
@import '@/assets/styles/variables.module.scss';

// 分页组件样式
:deep(.el-pagination) {
  .el-pager li,
  .btn-next,
  .btn-prev {
    background-color: #fff;
    border: 1px solid #ddd;
  }
}

// 资产卡片列表容器样式
.assets-card-list {
  position: relative;
  min-height: calc(100vh - 215px);
  padding-bottom: 64px;
  
  // 工具栏样式
  &__toolbar {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    font-size: 14px;
    color: #666;
    
    p {
      margin: 0;
      strong {
        font-weight: normal;
        color: var(--el-color-primary);
      }
    }
    
    ul, li {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    
    ul {
      li {
        display: inline-flex;
        align-items: center;
        cursor: pointer;
      }
    }
  }
  
  // 排序图标样式
  &__srot {
    display: inline-flex;
    flex-direction: column;
    margin-left: 2px;
    
    .svg-icon {
      position: relative;
      font-size: 15px;
      color: #939496;
      
      &.is-acitved {
        color: red;
      }
      
      &:first-child {
        top: 5px;
        transform: rotate(180deg);
      }
      
      &:last-child {
        top: -4px;
      }
    }
  }
  
  // 分页容器样式
  :deep(.pagination-container) {
    position: absolute;
    right: 0;
    bottom: 10px;
  }
}

// 分页容器样式（全局）
:deep(.pagination-container) {
  margin: 10px 3% 10px 0 !important;
  
  .page-total {
    display: none;
  }
}

// 标签页样式
.card-tabs {
  width: calc(100% - 210px);
  
  :deep(.el-tabs__nav) {
    border: unset !important;
  }
  
  :deep(.el-tabs__header) {
    height: 56px;
    margin-bottom: 0;
    border-bottom: unset !important;
  }
  
  :deep(.el-tabs__item) {
    height: 56px;
    border: unset !important;
    font-size: 16px;
    color: #333;
    
    &.is-active {
      background-color: unset;
      color: var(--el-color-primary);
      background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;
      background-size: 100% 100%;
    }
  }
  
  :deep(.el-tabs__nav-next),
  :deep(.el-tabs__nav-prev) {
    font-size: 16px;
    line-height: 60px;
  }
}
</style>
