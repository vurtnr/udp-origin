<template>
  <!-- 自定义树形容器 -->
  <div class="custom-tree-container">
    <!-- 搜索输入框，带搜索图标和清空功能 -->
    <el-input v-model="name" placeholder="请输入" prefix-icon="Search" clearable />
    <!-- 自定义树组件 -->
    <el-tree 
      class="mt-2" 
      ref="treeRef" 
      node-key="id" 
      highlight-current 
      :props="{ label: 'label', children: 'children' }"
      :expand-on-click-node="false" 
      :filter-node-method="filterNode" 
      :data="treeData" 
      :show-checkbox="ifShowCheckbox"
      :default-expand-all="defExpandAll" 
      @node-click="nodeClick"
    >
      <!-- 自定义节点内容模板 -->
      <template #default="{ node, data }">
        <span class="custom-tree-node">
          <!-- 节点名称 -->
          <span>{{ node.label }}</span>
          <!-- 节点数量显示 -->
          <span class="item-right">{{ node?.num || 0 }}</span>
        </span>
      </template>
    </el-tree>

  </div>
</template>

<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { ElTree } from 'element-plus';
import { DeptVO } from "@/api/system/dept/types";

/**
 * 自定义带数字的树形组件
 * 基于Element Plus的ElTree组件封装，支持搜索、复选框、节点点击事件等功能
 */

// 定义组件事件
const emit = defineEmits(['nodeClick'])

// 定义组件属性
const props = defineProps({
  /** 树结构数据 */
  treeData: {
    type: Array,
    default: null,
  },
  /** 是否显示复选框 */
  ifShowCheckbox: {
    type: Boolean,
    default: false,
  },
  /** 是否默认展开所有节点 */
  defExpandAll: {
    type: Boolean,
    default: false,
  }
})

// 树组件引用
const treeRef = ref(ElTree);

// 搜索关键词
const name = ref('');


/**
 * 节点数据对象接口定义
 * @interface TreeNodeData
 * @property {string} label - 节点名称
 * @property {Array<TreeNodeData>} children - 子节点数组
 * @property {number} num - 节点数量
 */

/**
 * 通过条件过滤节点
 * @param {string} value - 过滤关键词
 * @param {any} data - 树节点数据对象
 * @returns {boolean} 是否匹配过滤条件
 */
const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.label.indexOf(value) !== -1
}

/**
 * 节点单击事件处理函数
 * @param {DeptVO} data - 点击的节点数据
 */
const nodeClick = (data: DeptVO) => {
  emit("nodeClick", data);
}

/**
 * 监听搜索关键词变化，实时筛选部门树
 * 使用flush: 'post'确保在DOM更新后执行筛选操作
 */
watchEffect(
  () => { treeRef.value.filter(name.value); },
  {
    flush: 'post' // watchEffect会在DOM挂载或者更新之前就会触发，此属性控制在DOM元素更新后运行
  }
);

</script>

<style scoped lang="scss">
/** 自定义树节点样式 */
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;

  /** 节点数量显示样式 */
  .item-right {
    width: 20px;
    height: 20px;
    line-height: 20px;
    text-align: center;
    font-size: 12px;
    border-radius: 5px;
    background-color: rgba(30, 98, 255, 0.0980392156862745);
  }
}
</style>
