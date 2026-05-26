<template>
  <!-- 数据资产卡片列表组件 -->
  <div class="assets-card-list">
    <!-- 工具栏：包含搜索结果数量和排序选项 -->
    <div class="assets-card-list__toolbar">
      <p>
        为您找到相关搜索内容 <strong>{{ pagerTotal }}</strong> 条
      </p>
      <!-- 排序选项列表 -->
      <ul v-if="pagerTotal > 0">
        <!-- 收藏量排序（已注释） -->
        <!-- <li @click="updateSort('collectNumber')">
          <span>收藏量</span>
          <p class="assets-card-list__srot">
            <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('collectNumber', 'ascending')" />
            <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('collectNumber', 'descending')" />
          </p>
        </li>
      
        <li @click="updateSort('pvNumber')">
          <span>浏览量</span>
          <span class="assets-card-list__srot">
            <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('pvNumber', 'ascending')" />
            <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('pvNumber', 'descending')" />
          </span>
        </li> -->
        <!-- 发布时间排序 -->
        <li @click="updateSort('publishTime')">
          <span>发布时间</span>
          <span class="assets-card-list__srot">
            <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('publishTime', 'ascending')" />
            <svg-icon icon-class="arrow-down-s-fill" :color="updateSortActive('publishTime', 'descending')" />
          </span>
        </li>
      </ul>
    </div>
    <!-- 资产卡片列表项：遍历数据源渲染每个资产卡片 -->
    <assets-card-list-item v-for="(item, index) in dataSource.rows" :data-source="item" :key="index" />
    <!-- 分页组件：当有数据时显示 -->
    <pagination
      v-if="pagerTotal > 0"
      v-model:total="pagerTotal"
      v-model:page="pagerParams.pageNum"
      v-model:limit="pagerParams.pageSize"
      autoScroll
      @pagination="updatePager"
    />
    <!-- 空数据提示：当没有数据时显示 -->
    <el-empty v-else />
  </div>
</template>

<script setup>
// 导入必要的资源和组件
import logoEmpty from '@/assets/logo/logo-empty-new.svg'
import AssetsCardListItem from './assetsCardListItem' // 数据资产列表项组件

// 定义组件的事件
const emits = defineEmits(['onUpdateSort', 'onUpdatePager'])

// 响应式数据：分页总数
const pagerTotal = ref(0)
// 响应式数据：分页参数
const pagerParams = reactive({ pageNum: 1, pageSize: 10 })

// 定义组件的属性
const props = defineProps({
  dataSource: {
    type: Object,
    default: () => ({ rows: [], total: 0 }),
    description: '资产卡片数据源'
  },
})

// 排序动作编码
const sortActionCode = reactive(['ascending', 'descending'])
// 排序参数：记录各字段的排序状态
const sortParams = reactive({
  pvNumber: {
    loop: 0,          // 循环计数器：0表示初始状态，1表示升序，2表示降序
    order: null       // 排序顺序：ascending（升序）或descending（降序）或null（无排序）
  },
  collectNumber: {
    loop: 0,
    order: null
  },
  publishTime: {
    loop: 0,
    order: null
  },
})

/**
 * 更新排序逻辑
 * @param {string} key 排序字段（pvNumber、collectNumber、publishTime）
 */
const updateSort = (key) => {
  // 循环切换排序顺序
  if(sortParams[key].loop < sortActionCode.length - 1) {
    sortParams[key].loop ++ // 0→1→2→0循环
    sortParams[key].order = sortActionCode[sortParams[key].loop]
  } else {
    sortParams[key].loop = 0
    sortParams[key].order = 'ascending'
  }
  // 重置其他字段的排序状态
  for(const _key in sortParams) {
    if(key !== _key) {
      sortParams[_key].loop = 0
      sortParams[_key].order = null
    } else {
      // 触发排序更新事件，传递排序参数
      emits('onUpdateSort', getSortParams(key, sortParams[key].order))
    }
  }
}

/**
 * 初始化排序参数
 */
const initSort = () => {
  sortParams.pvNumber.loop = 0
  sortParams.pvNumber.order = null
  sortParams.collectNumber.loop = 0
  sortParams.collectNumber.order = null
  sortParams.publishTime.loop = 0
  sortParams.publishTime.order = null
}

/**
 * 初始化分页参数
 */
const initPager = () => {
  pagerParams.pageNum = 1
  pagerParams.pageSize = 10
}

/**
 * 获取排序参数
 * @param {string} key 排序字段
 * @param {string} order 排序顺序
 * @returns {Object} 排序参数对象
 * 0:收藏量倒序，1:收藏正序,2:浏览量倒序，3:浏览量正序，4:发布时间倒序，5:发布时间正序
 */
const getSortParams = (key, order)=> {
  const _sortParams = { sort: null }

  // 根据字段和顺序设置排序参数
  if(key === 'pvNumber') { // 浏览量
    if (order === 'ascending') {
      _sortParams.sort = '3' // 浏览量正序
    } else if(order === 'descending') {
      _sortParams.sort = '2' // 浏览量倒序
    }
  }
  else if (key === 'collectNumber') { // 收藏量
    if (order === 'ascending') {
      _sortParams.sort = '1' // 收藏量正序
    } else if(order === 'descending') {
      _sortParams.sort = '0' // 收藏量倒序
    }
  }
  else if (key === 'publishTime') { // 发布时间
    if (order === 'ascending') {
      _sortParams.sort = '5' // 发布时间正序
    } else if(order === 'descending') {
      _sortParams.sort = '4' // 发布时间倒序
    }
  }
  return _sortParams
}

/**
 * 更新排序激活状态
 * @param {string} key 排序字段
 * @param {string} actionCode 排序动作编码
 * @returns {string} 激活时的颜色
 */
const updateSortActive = (key, actionCode) => {
  if(sortParams[key].order === actionCode) {
    return '#0070fe' // 激活状态的颜色
  }
}

/**
 * 更新分页参数
 */
const updatePager = ()=>{
  // 触发分页更新事件，传递分页参数
  emits('onUpdatePager', { pageSize: pagerParams.pageSize, pageNum: pagerParams.pageNum})
}

// 监听数据源变化，更新分页总数
watch(() => props.dataSource, (result) => {
  if(result) {
    pagerTotal.value = result.total
  }
})

// 暴露组件方法和属性
defineExpose({
  pagerParams,      // 分页参数
  sortParams,       // 排序参数
  initSort,         // 初始化排序
  initPager,        // 初始化分页
  updateSortActive  // 更新排序激活状态
})
</script>

<style lang="scss" scoped>
// 覆盖Element Plus分页组件样式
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
  min-height: 500px;
  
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
        color: #0070fe; // 高亮显示结果数量
      }
    }
    
    // 重置列表样式
    ul, li {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    
    ul {
      margin-left: auto;
      margin-right: 6px;
      li {
        display: inline-flex;
        align-items: center;
        margin-left: 24px;
        cursor: pointer; // 鼠标悬停时显示指针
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
      color: #939496; // 默认颜色
      
      // 激活状态的颜色
      &.is-acitved {
        color: red;
      }
      
      // 上箭头：通过旋转下箭头实现
      &:first-child {
        top: 5px;
        transform: rotate(180deg);
      }
      
      // 下箭头
      &:last-child {
        top: -4px;
      }
    }
  }
}

// 分页容器样式
:deep(.pagination-container) {
  .page-total {
    display: none; // 隐藏分页总数显示
  }
}
</style>
