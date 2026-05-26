<template>
  <!-- 过滤标签组件主表单 -->
  <el-form label-width="124px" label-suffix="：" label-position="left" class="filter-tag">
    <!-- 调试用代码，已注释 -->
    <!-- <p>{{ tagsData }}</p>
    <p>{{filterParams.data}}</p> -->
    
    <!-- 动态渲染标签项 -->
    <el-form-item v-for="(item, index) in tagsData" :label="item.label" :key="index" class="filter-tag__item">
      <!-- 单选按钮组 -->
      <el-radio-group v-model="filterParams.data[item.labelValue]" @change="changeFilterTag">
        <!-- 全部选项 -->
        <el-radio-button label="" key="">全部</el-radio-button>
        <!-- 动态渲染选项 -->
        <el-radio-button v-for="option in item.options" :label="option.labelValue" :key="option.labelValue">
          {{ option.label }}
        </el-radio-button>
      </el-radio-group>
    </el-form-item>
  </el-form>
</template>
<script setup>
// 导入 Vue 响应式 API
import { ref, reactive, watch } from 'vue'
// 导入 API 接口 - 根据分类ID查询标签维度列表
import { QueryTagDimListByClassesId } from '@/api/assetsDir'

// 定义组件事件
const emits = defineEmits(['changeFilterTag'])

// 定义组件属性
const props = defineProps({
  // 当前分类ID
  curId: {
    default: '',
  },
})

// 标签数据
const tagsData = ref([])
// 过滤参数
const filterParams = reactive({
  data: {}
})

// 监听当前分类ID变化
watch(() => props.curId, () => {
  // 重新获取标签数据
  dynamicTagsData()
})

/**
 * 动态获取标签数据
 * 根据当前分类ID查询标签维度列表并初始化过滤参数
 */
const dynamicTagsData = async () => {
  // 构建请求参数
  const params = { classesId: props.curId || 0 }
  // 调用API获取数据
  const { data } = await QueryTagDimListByClassesId(params)
  // 初始化过滤参数
  initFilterParams(data)
  // 更新标签数据
  tagsData.value = data
};

/**
 * 初始化过滤参数
 * @param {Array} data - 标签数据
 */
const initFilterParams = (data = {}) => {
  filterParams.data = {} // 清空现有参数
  // 如果有数据，初始化每个标签的默认值为空
  if(Object.keys(data).length) {
    data.forEach( item => (filterParams.data[item.labelValue] = '' ))
  }
}

/**
 * 标签选择变化事件处理
 * 触发父组件的changeFilterTag事件
 */
const changeFilterTag = () => {
  emits('changeFilterTag', filterParams.data)
}

// 暴露组件方法
defineExpose({
  initFilterParams // 初始化过滤参数方法
})
</script>

<style lang="scss">
// 过滤标签组件样式
.filter-tag {
  margin-top: 14px; // 顶部外边距
  margin-left: 10px; // 左侧外边距
  
  // 标签项样式
  &__item {
    margin-bottom: 14px; // 底部外边距
    
    // 标签文本样式
    .el-form-item__label {
      font-size: 14px; // 字体大小
    }
    
    // 单选按钮样式
    .el-radio-button {
      margin-right: 16px; // 右侧外边距
      font-size: 13px; // 字体大小
      
      // 单选按钮内部样式
      .el-radio-button__inner {
        border: 0; // 无边框
        background-color: #f5f5f5; // 背景颜色
        color: #333; // 文字颜色
        border-radius: 3px; // 圆角
      }
      
      // 悬停样式
      &:hover {
        .el-radio-button__inner {
          color: #1e62ff; // 文字颜色变为蓝色
        }
      }
      
      // 选中状态样式
      &.is-active {
        .el-radio-button__inner {
          border: 0; // 无边框
          background-color: #e6f1ff; // 背景颜色
          color: #1e62ff; // 文字颜色
          border-radius: 3px; // 圆角
          box-shadow: none; // 无阴影
        }
      }
    }
  }
}
</style>
