<template>
  <!-- 分页组件容器 -->
  <div :class="{ 'hidden': hidden }" class="pagination-container">
    <!-- 总记录数显示 -->
    <div class="page-total">
      {{ getLangLabel('WB-INDEX-0123') }} <span>{{ total || 0 }}</span> {{getLangLabel('WB-INDEX-0124')}}
    </div>
    <!-- 国际化配置的分页组件 -->
    <el-config-provider :locale="locale" v-if="!!props.lang">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :background="background"
        :layout="layout"
        :page-sizes="pageSizes"
        :total="total"
        :pager-count="pageCount"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      >
        <slot></slot>
      </el-pagination>
    </el-config-provider>
    <!-- 默认分页组件 -->
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :background="background"
      :layout="layout"
      :page-sizes="pageSizes"
      :total="total"
      :pager-count="pageCount"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      v-else
    >
      <slot></slot>
    </el-pagination>
  </div>
</template>
<script setup lang="ts">
// 导入滚动工具函数
import { scrollTo } from '@/utils/scroll-to'
// 导入Vue类型定义
import { PropType } from "vue";
// 导入Element Plus中文语言包
import zhCn from 'element-plus/dist/locale/zh-cn.mjs';
// 导入Element Plus英文语言包
import en from 'element-plus/dist/locale/en.mjs';
// 导入语言配置
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

// 定义组件属性
const props = defineProps({
  /**
   * 总记录数
   */
  total: {
    required: true,
    type: Number
  },
  /**
   * 当前页码
   */
  page: {
    type: Number,
    default: 1
  },
  /**
   * 每页显示条数
   */
  limit: {
    type: Number,
    default: 20
  },
  /**
   * 每页显示条数选择器选项
   */
  pageSizes: {
    type: Array as PropType<number[]>,
    default() {
      return [10, 20, 30, 50]
    }
  },
  /**
   * 页码数量
   */
  pageCount: {
    type: Number,
    default: 5
  },
  // 移动端页码按钮的数量端默认值5
  pagerCount: {
    type: Number,
    default: document.body.clientWidth < 992 ? 5 : 7
  },
  /**
   * 分页布局
   */
  layout: {
    type: String,
    default: 'prev, pager, next, sizes, jumper'
  },
  /**
   * 是否使用背景色
   */
  background: {
    type: Boolean,
    default: true
  },
  /**
   * 是否自动滚动到顶部
   */
  autoScroll: {
    type: Boolean,
    default: true
  },
  /**
   * 是否隐藏分页组件
   */
  hidden: {
    type: Boolean,
    default: false
  },
  /**
   * 分页组件对齐方式
   */
  float: {
    type: String,
    default: 'right'
  },
  /**
   * 语言类型
   */
  lang: {
    type: String,
    default: 'zh-cn'
  }
})

// 定义组件事件
const emit = defineEmits(['update:page', 'update:limit', 'pagination']);
// 根据语言设置计算Element Plus的locale
const locale = computed(() => (props.lang === 'zh-cn' ? zhCn : en));
// 当前页码计算属性
const currentPage = computed({
  get() {
    return props.page
  },
  set(val) {
    emit('update:page', val)
  }
})
// 每页条数计算属性
const pageSize = computed({
  get() {
    return props.limit
  },
  set(val) {
    emit('update:limit', val)
  }
})

/**
 * 处理每页条数变化
 */
function handleSizeChange(val: number) {
  // 如果当前页码对应的记录超出总记录数，重置到第一页
  if (currentPage.value * val > props.total) {
    currentPage.value = 1
  }
  // 发出分页变化事件
  emit('pagination', { page: currentPage.value, limit: val })
  // 如果需要自动滚动，滚动到顶部
  if (props.autoScroll) {
    scrollTo(0, 800)
  }
}

/**
 * 处理当前页码变化
 */
function handleCurrentChange(val: number) {
  // 发出分页变化事件
  emit('pagination', { page: val, limit: pageSize.value })
  // 如果需要自动滚动，滚动到顶部
  if (props.autoScroll) {
    scrollTo(0, 800)
  }
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
/* 分页组件容器样式 */
.pagination-container {

  /* 总记录数显示样式 */
  .page-total {
    color: #999999;
    font-weight: 400;
    font-size: 14px;
    display: inline-block;

    span {
      color: var(--el-color-primary);
    }
  }

  /* 分页组件样式 */
  .el-pagination {
    float: v-bind(float);
  }
}

/* 隐藏状态样式 */
.pagination-container.hidden {
  display: none;
}
</style>
