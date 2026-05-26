<template>
  <!-- 过滤内容组件主容器 -->
  <div class="panel-highlight filter-content">
    <!-- 搜索输入框 -->
    <el-input v-model.trim="filterText" :prefix-icon="Search" placeholder="请输入关键字" />
    
    <!-- 树形结构容器 -->
    <div class="filter-content-tree">
      <!-- 主题域树形结构 -->
      <el-tree
        :data="dataSource"                    
        :default-checked-keys="resourceCheckedKey" 
        node-key="id"                          
        :default-expanded-keys="expandKeys"   
        :filter-node-method="filterNode"      
        :expand-on-click-node="false"         
        :props="{ class: nodeClass }"         
        @check="handleCheck"                  
        ref="treeRef"                         
        class="staff-tree"                   
        show-checkbox                       
      >
        <!-- 自定义节点内容 -->
        <template #default="{ node, data }">
          <span class="custom-node">
            <!-- 非顶层节点且有标记时显示tooltip -->
            <el-tooltip effect="dark" placement="right" :show-arrow="false" v-if="node.level !== 1 && data.flag">
              <span>{{ node.label }}</span>
              <template v-slot:content>
                <div class="custom-tooltip">
                  <!-- 主题域分组提示 -->
                  <span v-if="node.level == 2">主题域分组：{{ data.label }}-{{ data.desc || '--' }}</span>
                  <!-- 主题域提示 -->
                  <span v-else>主题域：{{ data.label }}</span>
                </div>
              </template>
            </el-tooltip>
            <span v-else>
              <!-- 节点标签过长时显示省略号并添加tooltip -->
              <el-tooltip v-if="node.label.length > 6">
                <template #content>
                  <span>{{ node.label }}</span>
                </template>
                <span>{{ node.label.slice(0,6)+'...' }}</span>
              </el-tooltip>
              <!-- 节点标签正常显示 -->
              <span v-else>{{ node.label }}</span>
            </span>
          </span>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<script setup>
// 导入 Element Plus 图标
import { Search } from '@element-plus/icons-vue'
// 导入 Vue 响应式 API
import { ref, watch } from 'vue'


// 定义组件属性
const props = defineProps({
  // 树形数据源
  dataSource: {
    type: Array,
    default: () => []
  },
  // 条件数据
  conditionData:{
    default: () => {}
  }
})

// 定义组件事件
const emits = defineEmits(["onCheck"])

// 搜索过滤文本
const filterText = ref('')
// 树形组件引用
const treeRef = ref(null)
// 资源检索的索引
const resourceCheckedKey = ref([])
// 默认展开的节点
const expandKeys = ref([]);

// 监听过滤文本变化
watch(filterText, (val) => {
  // 执行树形节点过滤
  treeRef.value.filter(val)
  // 如果过滤文本为空，重置展开状态
  if(val == '') {
    expandTree();
    expandKeys.value = []
    // 处理数据源，设置展开节点和禁用节点
    props.dataSource && props.dataSource.forEach((el) => {
      // 屏蔽隆基绿能,不能勾选
      if (el.labelValue === 'ruleDepartment') {
        el.children.forEach(child => {
          if (child.code === '100') {
            child.disabled = true
          }
        })
      }
      // 添加节点到展开列表
      expandKeys.value.push(el.id)
    })
  }
})

// 监听数据源变化
watch(() => props.dataSource, (newValue, oldValue) => {
  // 重置过滤文本
  filterText.value = ''
  // 重置展开节点
  expandKeys.value = []
  // 处理数据源，设置展开节点和禁用节点
  props.dataSource && props.dataSource.forEach((el) => {
    // 屏蔽隆基绿能,不能勾选
    if(el.labelValue === 'ruleDepartment') {
      el.children.forEach(child=>{
        if(child.code === '100') {
          child.disabled = true
        }
      })
    }
    // 添加节点到展开列表
    expandKeys.value.push(el.id)
  })
})

/**
 * 收起树节点
 * 仅保留展开列表中的节点展开，其他节点收起
 */
const expandTree = () => {
  let nodes = treeRef.value.store.nodesMap
  for (let i in nodes) {
    // 排除nodes中的顶层主题域Id
    if(expandKeys.value.includes(nodes[i].data.id) === false) {
      nodes[i].expanded = false
    }
  }
}

/**
 * 通过条件过滤节点
 * @param {string} value - 过滤值
 * @param {Object} data - 节点数据
 * @param {Object} node - 节点对象
 * @returns {boolean} - 是否显示该节点
 */
const filterNode = (value, data, node) => {
  // 如果什么都没填就直接返回
  if (!value) {
    return true;
  };
  // 如果传入的value和data中的label相同说明是匹配到了
  if (data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
  // 否则要去判断它是不是选中节点的子节点
  return checkBelongToChooseNode(value, data, node);
}

/**
 * 判断传入的节点是不是选中节点的子节点
 * @param {string} value - 过滤值
 * @param {Object} data - 节点数据
 * @param {Object} node - 节点对象
 * @returns {boolean} - 是否是选中节点的子节点
 */
const checkBelongToChooseNode = (value, data, node) =>{
  const level = node.level;
  // 如果传入的节点本身就是一级节点就不用校验了
  if (level === 1) return false;
  // 先取当前节点的父节点
  let parentData = node.parent;
  // 遍历当前节点的父节点
  let index = 0;
  while (index < level - 1) {
    // 如果匹配到直接返回
    if (parentData.data.label.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true
    // 否则的话再往上一层做匹配
    parentData = parentData.parent;
    index ++;
  }
  // 没匹配到返回false
  return false;
}

/**
 * 顶部节点class名
 * @param {Object} data - 节点数据
 * @param {Object} node - 节点对象
 * @returns {string|null} - 节点类名
 */
const nodeClass = (data, node) => {
  if (node.level === 1) {
    return 'ceil-node'
  }
  return null
}

/**
 * 获取父节点信息
 * @param {Array} list - 节点列表
 * @param {string} id - 节点ID
 * @param {Array} arr - 父节点信息数组
 * @returns {Object} - 父节点信息
 */
const getParent = (list, id, arr) => {
  for (let item of list) {
    if (item.id === id) {
      arr.push({subjectDomainLabel: item.label, subjectDomainCode: item.labelValue })
      return true
    }
    if (item.children && item.children.length > 0) {
      let isFind = getParent(item.children, id, arr)
      if (isFind) {
        arr.push({ subjectDomainLabel: item.label, subjectDomainCode: item.labelValue })
        return arr[arr.length-1]
      }
    }
  }
  return arr[arr.length-1]
}

/**
 * 取消勾选某一个节点
 * @param {string} nodeId - 节点ID
 */
const setCurrentKey = (nodeId) => {
  treeRef.value.setChecked(nodeId, false)
}

/**
 * 给首页主题域调用修改状态
 * @param {string} nodeId - 节点ID
 */
const setCheckedNode = (nodeId) => {
  treeRef.value.setCheckedKeys([nodeId], true);
  // 查找并设置选中节点
  props.dataSource[0] && props.dataSource[0].children?.forEach((el) => {
    if (el.id == nodeId) {
      treeRef.value.setCheckedNodes([el])
      handleCheck(el)
    }
  })
}

/**
 * 清空所有选中节点
 */
const resetChecked = () => {
  treeRef.value.setCheckedKeys([], false)
}

/**
 * 节点勾选事件处理
 * @param {Object} node - 勾选的节点
 */
const handleCheck = (node) => {
  // 获取所有选中的节点
  const checkNodes = treeRef.value.getCheckedNodes()
  
  // 选中节点过多时显示提示
  if(checkNodes.length > 50) {
    ElMessage({
      message: '选择组织机构或主题域较多，请稍候',
      type: 'warning',
    })
  }
  
  let arr = []; // 获取当前的父级或者父级的父级
  let list = [];
  
  // 收集所有选中的节点
  checkNodes.map(item => {
    arr.push(item)
  })
  
  // 处理每个选中的节点，获取其父级信息
  for (let i = 0; i < arr.length; i++) {
    let subjectDomain = getParent(props.dataSource, arr[i].id, [])
    list.push({ 
      ...subjectDomain, 
      nodeLabel: arr[i].label, 
      nodeCode: arr[i].code, 
      nodeId: arr[i].id, 
      nodeParentId: arr[i].parentId 
    })
  }
  
  // 触发选中事件
  emits("onCheck", list, node);
}

// 暴露组件方法
defineExpose({
  resetChecked,  // 清空所有选中
  setCurrentKey, // 取消勾选单个节点
  expandTree,    // 收起树节点
  setCheckedNode // 设置选中节点
})
</script>

<style lang="scss">
// 过滤内容组件样式
.filter-content {
  height: calc(100% - 50px); // 组件高度
  min-width: 300px; // 最小宽度
  
  // 高亮面板样式
  &.panel-highlight {
    margin-bottom: 6px; // 底部外边距
    // 背景渐变
    background: linear-gradient(180deg, rgba(244, 245, 248, 1) 0%, rgba(244, 245, 248, 1) 0%, rgba(255, 255, 255, 1) 4%, rgba(255, 255, 255, 1) 100%);
  }
}

// 树形结构容器样式
.filter-content-tree {
  height: calc(100% - 40px); // 容器高度
  overflow: auto; // 超出部分滚动
  margin-right:-12px; // 右侧负边距
  padding-right: 12px; // 右侧内边距
}

// 自定义弹层样式
.custom-tooltip {
  width: 300px; // 弹层宽度
  
  p {
    margin: 0; // 段落边距
  }
  
  span {
    display: block; // 块级显示
    padding:12px 0 6px; // 内边距
  }
}

// 自定义树样式
.staff-tree {
  background-color: transparent; // 透明背景
  
  // 图标样式
  .el-icon {
    // 叶子节点图标不显示
    &.is-leaf {
      opacity: 0;
    }
  }
  
  // 顶级节点样式
  .ceil-node {
    // 索引状态（当前、聚焦、悬停）
    &.is-current,
    &.is-focusable,
    &:hover {
      .el-tree-node__content {
        background-color: transparent !important; // 透明背景
      }
    }
    
    // 正常状态
    > .el-tree-node__content {
      height: 32px; // 高度
      
      // 隐藏复选框
      .el-checkbox {
        display: none;
      }
      
      // 自定义节点样式
      .custom-node {
        display: inline-block; // 行内块级
        box-sizing: border-box; // 盒模型
        width: 100%; // 宽度
        height: 100%; // 高度
        line-height: 32px; // 行高
        padding-left: 8px; // 左侧内边距
        background-color:#e6f1ff; // 背景颜色
        color: #1e62ff; // 文字颜色
        border-radius: 3px; // 圆角
      }
    }
  }

  // 其他节点样式
  .el-tree-node {
    // 节点内容样式
    &__content {
      height: 32px; // 高度
      margin-bottom: 8px; // 底部外边距
    }
    
    // 自定义节点样式
    .custom-node{
      display: inline-block; // 行内块级
      box-sizing: border-box; // 盒模型
      width: 100%; // 宽度
      height: 100%; // 高度
      line-height: 32px; // 行高
      padding-left: 8px; // 左侧内边距
      border-radius: 3px; // 圆角
      
      // 悬停样式
      &:hover {
        color: #1e62ff; // 文字颜色
      }
    }
    
    // 选中状态
    &.is-checked {
      > .el-tree-node__content {
        .custom-node {
          background-color:#e6f1ff; // 背景颜色
          color: #1e62ff; // 文字颜色
        }
      }
    }
  }
}
</style>
