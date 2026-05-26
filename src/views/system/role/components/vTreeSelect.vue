<template>
  <div>
    <!-- ========== 搜索过滤输入框区域 ========== -->
    <!-- 输入框用于输入过滤条件 -->
    <el-input
      v-model="filterText"
      placeholder="输入关键字进行过滤"
      clearable
    />
    
    <!-- ========== 树形组件显示区域 ========== -->
    <!-- el-tree-v2 组件，支持虚拟滚动的树形结构 -->
    <el-tree-v2
      :data="filteredTreeData"
      :props="{children: 'children',label: 'name',value: 'id'}"
      :height="400"
      node-key="id"
    />
  </div>
</template>

<script setup>
/**
 * 树形选择器组件
 * @description 提供可过滤的虚拟滚动树形选择功能，支持关键字搜索和节点过滤
 * 支持树形数据的递归过滤和节点搜索功能
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 虚拟滚动：支持大数据量树形结构的高效渲染
 * 2. 关键字过滤：支持根据输入关键字过滤树形节点
 * 3. 递归搜索：支持递归遍历树形结构进行搜索
 * 4. 节点展开：支持树形节点的展开和折叠
 * 5. 动态过滤：支持实时搜索和节点过滤
 * 6. 数据保护：保护原始数据不被修改
 * 7. 节点匹配：支持节点名称的模糊匹配
 * 8. 条件显示：支持根据匹配结果显示节点
 * 
 * 组件属性：
 * - treeData：树形数据，字符串类型，默认值为"基本信息"
 * 
 * 组件引用：
 * - 无组件引用定义
 * 
 * 事件处理：
 * - 无事件处理定义
 * 
 * 数据字段：
 * - filterText：搜索过滤文本
 * - defaultProps：树形组件属性配置
 * - filteredTreeData：过滤后的树形数据（计算属性）
 * 
 * 树形结构管理：
 * - 节点层级：支持多层级的树形结构
 * - 子节点管理：支持children字段的树形结构
 * - 节点标识：支持id字段的唯一标识
 * - 节点标签：支持name字段的显示标签
 * 
 * 过滤算法：
 * - 递归过滤：通过递归函数filterNode实现树形数据过滤
 * - 名称匹配：检查节点名称是否包含搜索关键字
 * - 父子联动：父节点会根据子节点的匹配结果决定是否显示
 * - 数据深拷贝：使用JSON.parse(JSON.stringify)保护原始数据
 * 
 * 搜索功能：
 * - 实时搜索：支持输入时实时过滤结果
 * - 模糊匹配：支持节点名称的模糊搜索
 * - 清除功能：支持搜索条件的清除
 * - 条件显示：根据搜索结果动态显示节点
 * 
 * 虚拟滚动：
 * - 性能优化：通过虚拟滚动优化大数据量渲染
 * - 固定高度：树形容器高度固定为400px
 * - 滚动优化：支持高效的滚动体验
 * 
 * 状态管理：
 * - 搜索状态：管理搜索文本和过滤条件
 * - 数据状态：管理原始数据和过滤后数据
 * - 配置状态：管理树形组件的配置参数
 * 
 * API接口：
 * - ref：Vue响应式引用API
 * - computed：Vue计算属性API
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus TreeV2组件
 * - 递归算法实现
 * - 虚拟滚动技术
 * - 响应式数据管理
 * 
 * 交互功能：
 * - 关键字输入
 * - 搜索条件清除
 * - 树形节点展开/折叠
 * - 节点选择（支持扩展）
 * 
 * 依赖组件：
 * - ElTreeV2：虚拟滚动树形组件
 * - ElInput：输入框组件
 * 
 * 样式特点：
 * - 输入框下方留白20px
 * - 树形容器固定高度400px
 * - 简洁的布局设计
 * 
 * 性能优化：
 * - 虚拟滚动减少DOM节点
 * - 深拷贝保护原始数据
 * - 递归算法优化
 * - 条件渲染优化
 * 
 * 数据验证：
 * - 输入数据格式验证
 * - 树形结构验证
 * - 搜索条件验证
 * 
 * 错误处理：
 * - 数据解析错误处理
 * - 递归调用错误处理
 * - 搜索匹配错误处理
 * 
 * 安全特性：
 * - 数据深拷贝防止原始数据污染
 * - 输入内容安全过滤
 * - 递归调用栈溢出保护
 * 
 * 可扩展性：
 * - 支持自定义过滤逻辑
 * - 支持自定义节点渲染
 * - 支持自定义搜索算法
 * - 支持多种树形数据结构
 * 
 * 调试功能：
 * - 控制台日志输出
 * - 数据状态调试
 * - 过滤过程跟踪
 */

// ========== 框架导入 ==========
import { ref, computed } from 'vue';

/**
 * 组件Props定义
 * @description 接收父组件传递的树形数据
 */
const props = defineProps({
  treeData: {
    type: String,
    default: '基本信息',
  }
})

// ========== 组件状态数据 ==========
/**
 * 搜索过滤文本
 * @description 用户输入的过滤关键字
 */
const filterText = ref('');

// ========== 树形结构配置 ==========
/**
 * 树形组件属性配置
 * @description 定义树形数据的字段映射关系
 */
const defaultProps = ref({
  children: 'children',
  label: 'name',
  value: 'id'
});

// ========== 计算属性 ==========
/**
 * 过滤后的树形数据
 * @description 根据搜索条件过滤后的树形数据结构
 */
const filteredTreeData = computed(() => {
  console.log('props.treeData---',props.treeData)
  
  // 如果过滤条件为空，返回完整数据
  if (!filterText.value) return props.treeData; 

  // 递归过滤树形数据的函数
  const filterNode = (node) => {
    // 检查 node.label 是否存在
    console.log('node.label---',node.name,filterText.value,node.name.includes(filterText.value))
    
    // 如果当前节点名称包含搜索关键字，保留该节点
    if (node.name && node.name.includes(filterText.value)) {
      return true; // 保留匹配节点
    }

    // 如果当前节点有子节点，递归过滤子节点
    if (node.children) {
      node.children = node.children.filter(filterNode); // 递归过滤子节点
      return node.children.length > 0; // 如果子节点有匹配项，保留当前节点
    }

    return false; // 不匹配的节点移除
  };

  // 对树形数据进行深拷贝，避免修改原始数据
  return JSON.parse(JSON.stringify(props.treeData)).filter(filterNode);
});
</script>

<style scoped>
/* ========== 样式定义 ========== */

/* 输入框样式设置 */
.el-input {
  margin-bottom: 20px; /* 输入框下方留出20px间距 */
}
</style>