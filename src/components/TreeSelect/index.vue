<template>
  <!-- 树状选择器组件容器 -->
  <div class="el-tree-select">
    <!-- 选择框组件 -->
    <el-select
      style="width: 100%"
      v-model="valueId"
      ref="treeSelect"
      :filterable="true"
      :clearable="true" 
      @clear="clearHandle" 
      :filter-method="selectFilterData"
      :placeholder="placeholder"
    >
      <!-- 选择项，包含树组件 -->
      <el-option :value="valueId" :label="valueTitle">
        <!-- 树组件 -->
        <el-tree
          id="tree-option"
          ref="selectTree"
          :accordion="accordion" 
          :data="options" 
          :props="objMap" 
          :node-key="objMap.value"
          :expand-on-click-node="false" 
          :default-expanded-keys="defaultExpandedKey" 
          :filter-node-method="filterNode"
          @node-click="handleNodeClick" 
        ></el-tree>
      </el-option>
    </el-select>
  </div>
</template>

<script setup lang="ts">
// 导入Element Plus的树选择组件
import { ElTreeSelect } from 'element-plus'

// 组件属性定义
const props = defineProps({
  /* 字段映射配置项 */
  objMap: {
    type: Object,
    default: () => {
      return {
        value: 'id', // ID字段名
        label: 'label', // 显示名称字段
        children: 'children' // 子级数据字段
      }
    }
  },
  /* 是否自动收起其他节点 */
  accordion: {
    type: Boolean,
    default: () => {
      return false
    }
  },
  /**当前双向数据绑定的值 */
  value: {
    type: [String, Number],
    default: ''
  },
  /**树状结构数据 */
  options: {
    type: Array,
    default: () => []
  },
  /**输入框占位文本 */
  placeholder: {
    type: String,
    default: ''
  }
})


// 树组件引用
const selectTree = ref(ElTreeSelect);

// 定义事件
const emit = defineEmits(['update:value']);

// 选中值的响应式处理
const valueId = computed({
  get: () => props.value, // 获取当前值
  set: (val) => {
    emit('update:value', val) // 更新值并触发事件
  }
});

// 显示的标题文本
const valueTitle = ref('');
// 默认展开的节点ID数组
const defaultExpandedKey = ref<any[]>([]);

/**
 * 初始化处理函数
 * 设置默认选中节点和展开状态
 */
function initHandle() {
  nextTick(() => {
    const selectedValue = valueId.value;
    if(selectedValue !== null && typeof (selectedValue) !== 'undefined') {
      const node = selectTree.value.getNode(selectedValue) // 获取节点对象
      if (node) {
        valueTitle.value = node.data[props.objMap.label] // 设置显示标题
        selectTree.value.setCurrentKey(selectedValue) // 设置默认选中
        defaultExpandedKey.value = [selectedValue] // 设置默认展开
      }
    } else {
      clearHandle() // 清空处理
    }
  })
}

/**
 * 节点点击事件处理
 * @param node 点击的节点数据
 */
function handleNodeClick(node: any) {
  valueTitle.value = node[props.objMap.label] // 更新显示标题
  valueId.value = node[props.objMap.value]; // 更新选中值
  defaultExpandedKey.value = []; // 清空默认展开
  selectTree.value.blur() // 失去焦点
  selectFilterData('') // 清空过滤条件
}

/**
 * 选择框过滤数据处理
 * @param val 过滤值
 */
function selectFilterData(val: any) {
  selectTree.value.filter(val) // 调用树组件的过滤方法
}

/**
 * 节点过滤方法
 * @param value 过滤值
 * @param data 节点数据
 * @returns 是否匹配
 */
function filterNode(value: any, data: any) {
  if (!value) return true // 无过滤值时显示所有节点
  return data[props.objMap['label']].indexOf(value) !== -1 // 按标签字段过滤
}

/**
 * 清空处理函数
 */
function clearHandle() {
  valueTitle.value = '' // 清空显示标题
  valueId.value = '' // 清空选中值
  defaultExpandedKey.value = []; // 清空默认展开
  clearSelected() // 清除选中样式
}

/**
 * 清除选中样式
 */
function clearSelected() {
  const allNode = document.querySelectorAll('#tree-option .el-tree-node')
  allNode.forEach((element) => element.classList.remove('is-current')) // 移除所有节点的选中样式
}

// 组件挂载后初始化
onMounted(() => {
  initHandle()
})

// 监听选中值变化，重新初始化
watch(valueId, () => {
  initHandle();
})
</script>

<style lang="scss" scoped>
// 导入全局样式变量
@import "@/assets/styles/variables.module.scss";

// 下拉选项容器样式
.el-scrollbar .el-scrollbar__view .el-select-dropdown__item {
  padding: 0;
  background-color: #fff;
  height: auto;
}

// 选中项样式
.el-select-dropdown__item.selected {
  font-weight: normal;
}

// 树节点内容样式
ul li .el-tree .el-tree-node__content {
  height: auto;
  padding: 0 20px;
  box-sizing: border-box;
}

// 树节点交互样式
:deep(.el-tree-node__content:hover),
:deep(.el-tree-node__content:active),
:deep(.is-current > div:first-child),
:deep(.el-tree-node__content:focus) {
  background-color: mix(#fff, var(--el-color-primary), 90%);
  color: var(--el-color-primary);
}
</style>
