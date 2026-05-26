<template>
  <!-- 表格组件的模板结构 -->
  <el-table :data="dataSource" v-loading="loading" :height="height">
    <!-- 行号列，当hideRowNum为false时显示 -->
    <template v-if="!hideRowNum">
      <el-table-column label="序号" min-width="50">
        <template v-slot="{$index}">
          <!-- 计算并显示带分页的行号 -->
          {{$index+1 + pageSize*(pageNum-1)}}
        </template>
      </el-table-column>
    </template>
    <!-- 自定义列插槽，用于插入用户定义的表格列 -->
    <slot></slot>
  </el-table>
  
  <!-- 分页组件，当showPage为true且数据总量大于0时显示 -->
  <div class="pagination-container" v-if="showPage && total > 0">
    <!-- 数据总量显示 -->
    <div class="page-total">
      <span style="float: left;color: #999;font-weight: 400">
        共搜索到数据 <span style="color: var(--el-color-primary);min-width: 0">{{total}}</span> 条
      </span>
    </div>
    <!-- 分页器组件 -->
    <el-pagination
      background
      layout="slot, prev, pager, next, sizes, jumper"
      :page-size="pageSize"
      :current-page="pageNum"
      :total="total"
      @size-change="pageSizeChange"
      @current-change="pageNumChange"
    />
  </div>
</template>
<script setup>
// 定义组件的属性
const props = defineProps({
  // 是否显示分页组件
  showPage: {
    type: Boolean,
    default: true,
  },
  // 数据总量
  total: {
    type: Number
  },
  // 表格数据源
  dataSource: {
    type: Array,
    default(){
      return [];
    },
  },
  // 搜索参数
  searchData: {
    type: Object,
    required: false
  },
  // 表格高度
  height: {
    type: Number,
    default(){
      return window.innerHeight - 360;
    },
  },
  // 是否隐藏行号列
  hideRowNum: {
    type: Boolean,
    default: false,
  },
  // 是否显示加载状态
  loading: {
    type: Boolean,
    default: true,
  }
});

// 定义组件的事件
const emit = defineEmits(['search']);

// 响应式变量：每页显示条数
const pageSize = ref(10);
// 响应式变量：当前页码
const pageNum = ref(1);

// 处理每页显示条数变化的方法
const pageSizeChange = (pagesize) => {
  // 更新当前每页显示条数
  pageSize.value = pagesize;
  // 触发搜索事件，传递搜索参数和分页信息
  if(props.searchData) {
    emit('search',{...props.searchData,pageNum: pageNum.value,pageSize: pageSize.value});
  }else {
    emit('search',{pageNum: pageNum.value,pageSize: pageSize.value});
  }
}

// 处理当前页码变化的方法
const pageNumChange = (pagenum) => {
  // 更新当前页码
  pageNum.value = pagenum;
  // 触发搜索事件，传递搜索参数和分页信息
  if(props.searchData) {
    emit('search',{...props.searchData,pageNum: pageNum.value,pageSize: pageSize.value});
  }else {
    emit('search',{pageNum: pageNum.value,pageSize: pageSize.value});
  }
}
</script>
<style lang="scss" scoped>
// 分页容器样式
.pagination-container {
  display: flex; // 使用flex布局
  align-items: center; // 垂直居中对齐
  justify-content: space-between; // 两端对齐，使数据总量和分页器分在两侧
}
</style>
