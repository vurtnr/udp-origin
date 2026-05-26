<template>
  <!-- ========== 树形标签选择器组件 ========== -->
  <!-- 多选树形选择器，支持复选框、过滤和清除功能 -->
  <el-tree-select 
    v-model="selectedTagIds"
    :data="tagTreeData"
    multiple 
    check-on-click-node 
    show-checkbox
    :props="{ value: 'tagId', label: 'tagName', children: 'children' }"
    value-key="tagId"
    node-key="tagId"
    placeholder="请选择"
    check-strictly
    filterable
    clearable
    @change="selectChangeHandler"
    style="width: 240px"
  />
</template>

<script setup>
/**
 * 标签选择器组件
 * @description 提供树形结构的标签选择功能，支持多选、过滤和清除操作
 * 支持复选框模式、节点点击选择、搜索过滤等功能
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 多选功能：支持用户选择多个标签，支持复选框模式
 * 2. 树形结构：支持标签的层级结构展示和选择
 * 3. 搜索过滤：支持标签名称的实时搜索过滤
 * 4. 清除功能：支持一键清除所有已选择的标签
 * 5. 点击选择：支持点击节点直接选择/取消选择
 * 6. 严格模式：支持父子节点选择状态的严格控制
 * 7. 占位提示：提供清晰的占位文本提示用户操作
 * 8. 自适应样式：支持宽度等样式属性的自定义配置
 * 
 * 组件属性：
 * - tagType：标签类型参数，用于区分不同的标签分类（必填）
 * 
 * 组件引用：
 * - 无内部组件引用
 * 
 * 事件处理：
 * - selectChangeHandler：标签选择变更事件处理
 * 
 * 数据字段：
 * - tagTreeData：标签树形数据
 * - selectedTagIds：已选择的标签ID数组
 * 
 * 表单管理：
 * - 无表单验证和提交功能
 * 
 * 数据交互：
 * - 标签树形数据获取API（目前使用模拟数据）
 * - 选择变更事件向上传递
 * 
 * 状态管理：
 * - 选中标签状态管理
 * - 标签数据状态管理
 * 
 * API接口：
 * - queryTagTreeData：获取标签树形数据（注释中预留）
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus TreeSelect组件
 * - 响应式数据管理
 * - 事件驱动架构
 * 
 * 交互模式：
 * - 多选模式：支持复选框选择
 * - 点击选择：支持节点点击直接选择
 * - 过滤模式：支持输入过滤标签
 * 
 * 数据验证：
 * - 无复杂数据验证逻辑
 * 
 * 错误处理：
 * - 无复杂错误处理机制
 */

// ========== Props定义 ==========
/**
 * 组件接收的props参数
 * @description 从父组件传递的标签类型参数
 */
const props = defineProps({
  tagType: {
    // 标签类型，用于区分不同的标签分类
    type: String,
    required: true
  },
})

// ========== 组件状态数据 ==========
/**
 * 标签树形数据
 * @description 存储从API获取的标签层级结构数据
 */
const tagTreeData = ref([]);

/**
 * 已选择的标签ID数组
 * @description 存储用户当前选择的标签ID列表
 */
const selectedTagIds = ref([]);

// ========== 组件方法 ==========
/**
 * 初始化标签数据
 * @description 获取指定类型的标签树形数据
 */
const initTagData = async () => {
  // 调用API获取标签树形数据（已注释，使用模拟数据）
  // tagTreeData.value = await queryTagTreeData({tagType:props.tagType});
  
  // 模拟标签数据，用于测试和演示
  tagTreeData.value = [
    {
      tagId: '1',
      tagName: '标签1',
      children: [
        {
          tagId: '1-1',
          tagName: '标签1-1'
        },
        {
          tagId: '1-2',
          tagName: '标签1-2'
        }
      ]
    },
    {
      tagId: '2',
      tagName: '标签2',
      children: [
        {
          tagId: '2-1',
          tagName: '标签2-1'
        }
      ]
    }
  ]
}

// ========== 事件定义 ==========
/**
 * 定义组件可触发的事件
 * @description 向父组件暴露选择变更事件
 */
const emit = defineEmits(['change']);

/**
 * 标签选择变更事件处理
 * @description 处理用户选择标签的变更操作
 */
const selectChangeHandler = () => {
  console.log(selectedTagIds.value);
  emit('change', selectedTagIds.value); // 触发change事件，传递选中的标签ID数组
}

// ========== 组件生命周期 ==========
/**
 * 组件挂载时执行
 * @description 初始化组件数据和标签列表
 */
onMounted(() => {
  initTagData(); // 加载标签数据
});
</script>

<style scoped lang="scss">
/* ========== 样式定义 ========== */
/* 组件的样式文件，留空用于后续扩展 */
</style>