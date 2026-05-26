<template>
  <!-- 过滤标签表单组件 -->
  <el-form label-width="124px" label-suffix="：" label-position="left" class="filter-tag">
    <!-- <p>{{ tagsData }}</p>
    <p>{{filterParams.data}}</p> -->
    <!-- 动态生成过滤标签组 -->
    <el-form-item v-for="(item, index) in tagsData" :label="item.label" :key="index" class="filter-tag__item">
      <!-- 单选按钮组，绑定过滤参数 -->
      <el-radio-group v-model="filterParams.data[item.labelValue]" @change="changeFilterTag">
        <!-- 全选选项 -->
        <el-radio-button label="" key="">全部</el-radio-button>
        <!-- 动态生成可选选项 -->
        <el-radio-button v-for="option in item.options" :label="option.labelValue" :key="option.labelValue">
          {{ option.label }}
        </el-radio-button>
      </el-radio-group>
    </el-form-item>
  </el-form>
</template>
<script setup>
// 导入API接口
import { QueryTagDimListByClassesId } from '@/api/assetsDir' 
// 导入Vue组合式API
import { ref, reactive, watch } from 'vue'

// 组件事件定义
const emits = defineEmits(['changeFilterTag'])

// 组件属性定义
defineProps({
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

// 监听curId变化，重新加载标签数据
watch(() => props.curId, () => {
  dynamicTagsData()
})

// 动态加载标签数据
const dynamicTagsData = async () => {
  const params = { classesId: props.curId || 0 }
  // 调用API获取标签维度列表
  const { data } = await QueryTagDimListByClassesId(params)
  // 初始化过滤参数
  initFilterParams(data)
  // 设置标签数据
  tagsData.value = data
};

// 初始表单数据
const initFilterParams = (data = {}) => {
  filterParams.data = {} // 清空现有参数
  if(Object.keys(data).length) {
    // 初始化每个标签的过滤值为空
    data.forEach( item => (filterParams.data[item.labelValue] = '' )) 
  }
}

// 更改过滤参数，触发changeFilterTag事件
const changeFilterTag = () => {
  emits('changeFilterTag', filterParams.data)
}

// 暴露方法给父组件
defineExpose({
  initFilterParams
})
</script>

<style lang="scss">
// 过滤标签容器样式
.filter-tag {
  margin-top: 14px;
  margin-left: 10px;
  
  // 过滤标签项样式
  &__item {
    margin-bottom: 14px;
    
    // 标签标题样式
    .el-form-item__label {
      font-size: 14px;
    }
    
    // 单选按钮样式
    .el-radio-button {
      margin-right: 16px;
      font-size: 13px;
      
      // 单选按钮内部样式
      .el-radio-button__inner {
        border: 0;
        background-color: #f5f5f5;
        color: #333;
        border-radius: 3px;
      }
      
      // 鼠标悬停样式
      &:hover {
        .el-radio-button__inner {
          color: #1e62ff;
        }
      }
      
      // 选中状态样式
      &.is-active {
        .el-radio-button__inner {
          border: 0;
          background-color: #e6f1ff;
          color: #1e62ff;
          border-radius: 3px;
          box-shadow: none;
        }
      }
    }
  }
}
</style>
