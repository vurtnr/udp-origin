<template>
  <div class="panel-highlight filter-content" :loading="treeLoading">
    <el-input v-model.trim="filterText" :prefix-icon="Search" placeholder="请输入关键字"/>
    <div class="filter-content-tree">
      <el-tree
        :data="dataSource"
        node-key="id"
        :default-expanded-keys="expandKeys"
        :filter-node-method="filterNode"
        :expand-on-click-node="false"
        :props="{ value: 'id', label: 'name', children: 'children' }"
        @node-click="handleNodeClick"
        :highlight-current="true"
        :current-node-key="curId"
        ref="treeRef"
        class="staff-tree"
      >
        <template #default="{ node, data }">
          <span class="custom-node">
            <span>{{ node.label }}{{node.id=='1'?'（共计' + totalProduct + '个商品）':''}}</span>
          </span>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<script setup>
// 导入Vue核心API
import { ref, watch, onMounted, defineEmits, defineExpose } from 'vue'
// 导入搜索图标
import { Search } from '@element-plus/icons-vue'
// 导入产品分类树API
import {getProductTree} from "@/api/dataIndex/index"
// 导入事件总线
import bus from "@/utils/eventBus"
// 树形数据
const dataSource = ref([]);
// 组件事件
const emits = defineEmits(["onCheck"])
// 筛选文本
const filterText = ref('') 
// 树形组件引用
const treeRef = ref(null)
// 默认展开的节点ID
const expandKeys = ref([]);
// 当前选中节点ID
const curId = ref('');
// 总商品数量
const totalProduct = ref('-');

// 树形加载状态
const treeLoading=ref(false);

// 监听过滤文本变化，过滤树形节点
watch(filterText, (val) => {
  treeRef.value.filter(val)
})

watch(() => dataSource.value,(newValue) => {
  // console.log(newValue,oldValue)
  filterText.value = ''
  expandKeys.value = []
  newValue && newValue.forEach((el) => expandKeys.value.push(el.id))
})

/** 通过条件过滤节点  */
const filterNode = (value, data, node) => {
  // 如果什么都没填就直接返回
  if (!value) return true;
  // 如果传入的value和data中的name相同说明是匹配到了
  if (data.name.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true;
  // 否则要去判断它是不是选中节点的子节点
  return checkBelongToChooseNode(value, data, node);
}

/** 判断传入的节点是不是选中节点的子节点 */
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
    if (parentData.data.name.toLowerCase().indexOf(value.toLowerCase()) !== -1) return true
    // 否则的话再往上一层做匹配
    parentData = parentData.parent;
    index ++;
  }
  // 没匹配到返回false
  return false;
}

/** 获取所有叶子节点ID */
const getLeafNode = (node) => {
  let leafNodeIds = [];
  if(node.children==null){
    return String(node.id).split("_");
  }else{
    let children = node.children;
    children.map(item=>{
       leafNodeIds.push(...getLeafNode(item));
    });
    return leafNodeIds;
  }
}

/** 处理节点点击事件 */
const handleNodeClick = (data) => {
  if(curId.value!=data.id||curId.value==""){
    let categoryIds;
    if(data.parentId=="0"){
      categoryIds = "";
    }else{
      let leafNodeIds =  getLeafNode(data);
      leafNodeIds.push(String(data.id).split("_"));
      categoryIds = leafNodeIds.join(",");
    }
    curId.value = data.id;
    console.log('categoryIds---',categoryIds)
    // 触发分类选择事件
    emits('onCheck',categoryIds)
  }else{
    curId.value = ''
    // 触发取消选择事件
    emits('onCheck','');
    treeRef.value.setCurrentKey(null);
  }
}

/** 初始化组件 */
const init = () => {
  curId.value = ''
}

/** 设置当前选中节点 */
const setCurrentKey=(val)=>{
  treeRef.value.setCurrentKey(val);
}

/** 设置默认展开节点 */
const setDefaultExpandedKeys = (val) => {
  expandKeys.value = value;
}

/** 设置总商品数量 */
const setTotalProduct = (val) => {
  totalProduct.value = val;
}
/** 暴露组件方法 */
defineExpose({
  init,setCurrentKey,setTotalProduct
})
/** 获取所有节点ID */
const getAllNodes = (node,nodeList) => {
  nodeList.push(node.id);
  if(node.children&&node.children.length>0){
    node.children.forEach(item=>getAllNodes(item,nodeList));
  }
}

/** 获取匹配的节点ID */
const getMatchedNodeIds = (nodeId) => {
  let allNodes = [];
  getAllNodes((dataSource.value)[0],allNodes);
  let result = [];
  allNodes.forEach(tempNodeId => {
    if(tempNodeId==nodeId || tempNodeId.split("_").includes(nodeId)){
      result.push(tempNodeId);
    }
  })
  return result;
}

/** 获取产品分类树数据 */
const getDataTree=async ()=>{
  treeLoading.value=true;
  const res = await getProductTree();
  if (res.code == 200) {
    dataSource.value = [...res.data];
    treeLoading.value=false;
  }
}
/** 组件挂载时获取分类树数据 */
onMounted(() => {
  getDataTree()
})
</script>

<style lang="scss">
.filter-content {
  height: 100%;
  &.panel-highlight {
    margin-bottom: 6px;
    background: transparent;
  }
}
.filter-content-tree {
  height: calc(100% - 65px);
  overflow-y: auto;
  margin-top: 10px;
  margin-right: 0;
  overflow-x: hidden;
  // padding-right: 12px;
  &.height1{
    height: calc(100vh - 80px);
  }
}
// 自定义弹层
.custom-tooltip {
  width: 300px;
  p {
    margin: 0;
  }
  span {
    display: block;
    padding:12px 0 6px;
  }
}
</style>
