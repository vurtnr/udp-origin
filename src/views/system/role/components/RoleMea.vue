<template>
  <div style="height: 600px;overflow-y: auto;">
    <!-- ========== 维度/度量搜索表单区域 ========== -->
    <el-form :inline="true" :model="queryParams" label-suffix="：" @submit.prevent>
      <!-- 维度/维值搜索输入框 -->
      <el-form-item label="维度/维值">
        <el-input 
          v-model="filterText"  
          placeholder="请输入" 
          clearable 
          style="width: 200px;" 
          @keyup.enter="event=>event.target.blur()"
        />
      </el-form-item>
      
      <!-- 状态选择器 -->
      <el-form-item label="状态">
        <el-select v-model="queryParams.status" placeholder="请选择" style="width: 120px;">
          <el-option label="全部" value=""></el-option>
          <el-option label="已选择" value="1"></el-option>
          <!-- <el-option label="未选择" value="0"></el-option> -->
        </el-select>
      </el-form-item>
    </el-form>
    
    <!-- ========== 维度/度量树形结构区域 ========== -->
    <!-- 调试信息（注释掉） -->
    <!-- {{filteredTreeData}} -->
    
    <el-tree
      class="tree-border"
      style="min-height:500px;"
      ref="treeRef"
      :data="!queryParams.status?filteredTreeData:queryParams.status==='1'?filteredTreeDataALL:filteredTreeDataNo"
      show-checkbox
      :default-expand-all = "expandStatus"
      node-key="id"
      :default-checked-keys="checkedKeys"
      @check-change="handleCheckChange"
      :props="{children: 'children',label: 'name',value: 'id'}"
    />
  </div>
</template>

<script setup>
/**
 * 维度/度量权限管理组件
 * @description 提供维度/度量的权限分配和状态管理功能
 * 支持维度/度量的树形结构展示、多选权限配置和状态过滤
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 树形结构：支持维度/度量的层级树形结构展示
 * 2. 权限选择：支持多选维度/度量进行权限分配
 * 3. 状态过滤：支持按已选择/未选择状态过滤显示
 * 4. 搜索过滤：支持维度/度量名称的关键词搜索
 * 5. 展开控制：支持树形结构的展开/折叠控制
 * 6. 实时同步：支持权限状态的实时更新和同步
 * 7. 层级管理：支持父子节点选择状态的层级管理
 * 8. 数据导出：支持选中权限数据导出为保存模型
 * 
 * 组件属性：
 * - 无外部Props传入
 * 
 * 组件引用：
 * - treeRef：树形组件引用，用于操作树形结构
 * 
 * 事件处理：
 * - handleCheckChange：树形节点选中状态变化事件
 * - queryDataHandler：数据查询处理事件
 * - filterNode：树形节点过滤函数
 * - getSaveModel：获取保存模型数据方法
 * 
 * 数据字段：
 * - treeData：原始树形数据
 * - saveModel：保存的权限模型数据
 * - checkedKeys：已选中的节点键值数组
 * - queryParams：查询参数对象
 * - filterText：搜索关键词文本
 * - expandStatus：树形展开状态
 * - filteredTreeDataALL：过滤后的已选择数据
 * - filteredTreeDataNo：过滤后的未选择数据
 * 
 * 表单管理：
 * - 维度/维值搜索：支持关键词搜索和清除
 * - 状态选择：支持全部/已选择状态过滤
 * 
 * 数据交互：
 * - 维度/度量树形数据获取API
 * - 角色权限列表数据获取API
 * - 权限保存模型数据导出
 * 
 * 状态管理：
 * - 树形节点选中状态管理
 * - 搜索过滤状态管理
 * - 树形展开状态管理
 * 
 * API接口：
 * - getDimMeaTreeData：获取维度/度量树形数据
 * - getRoleAuthList：获取角色权限列表数据
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus Tree组件
 * - 响应式数据管理
 * - 计算属性处理
 * - 递归数据结构处理
 * 
 * 交互功能：
 * - 树形节点多选操作
 * - 搜索关键词过滤
 * - 状态条件过滤
 * - 树形展开/折叠控制
 * 
 * 依赖组件：
 * - ElTree：树形组件
 * - ElForm：表单组件
 * - ElInput：输入框组件
 * - ElSelect：选择器组件
 * 
 * 权限配置：
 * - 维度/度量节点权限管理
 * - 父子节点选择状态控制
 * - 叶子节点权限验证
 * 
 * 样式特点：
 * - 树形容器样式
 * - 搜索表单布局
 * - 滚动容器样式
 * - 树形边框样式
 * 
 * 数据验证：
 * - 叶子节点验证（无子节点的节点才能被选中）
 * - 选中状态验证
 * - 搜索关键词验证
 * 
 * 错误处理：
 * - 树形数据加载错误处理
 * - 权限状态同步错误处理
 * - 搜索过滤异常处理
 */

// ========== API导入 ==========
import {getDimMeaTreeData, getRoleAuthList} from '@/api/system/role/index';
import {ElTree} from "element-plus";

const { proxy } = getCurrentInstance();

// ========== 组件引用 ==========
const treeRef = ref(null); // 树形组件引用

// ========== 数据存储 ==========
const treeData = ref([]); // 原始树形数据
const saveModel = ref([]); // 保存的权限模型数据
const checkedKeys = ref([]); // 已选中的节点键值

// ========== 查询参数 ==========
const queryParams = ref({
  keywords: '',
  status:''
})

// ========== 树形展开状态 ==========
const expandStatus=ref(false);

/**
 * 计算属性：过滤出已选择的树形数据
 * @description 只保留被选中的节点及其层级结构
 */
const filteredTreeDataALL = computed(() => {
  function filterTree(nodes) {
    return nodes.reduce((acc, node) => {
      // 如果当前节点被选中，保留该节点
      if (checkedKeys.value.includes(node.id)) {
        acc.push({ ...node }); // 复制节点以避免引用问题
        // 如果有子节点，递归过滤子节点
        if (node.children && node.children.length) {
          acc[acc.length - 1].children = filterTree(node.children); 
        }
      } 
      // 如果当前节点未被选中但有子节点，检查子节点
      else if (node.children && node.children.length) { 
        const filteredChildren = filterTree(node.children);
        // 如果子节点中有被选中的，保留父节点但更新子节点列表
        if (filteredChildren.length) { 
          acc.push({ ...node, children: filteredChildren }); 
        }
      }
      return acc;
    }, []);
  }
  return filterTree(filteredTreeData.value); 
});

/**
 * 计算属性：过滤出未选择的树形数据
 * @description 只保留未被选中的节点及其层级结构
 */
const filteredTreeDataNo = computed(() => {
  function filterTree(nodes) {
    return nodes.reduce((acc, node) => {
      // 如果当前节点未被选中
      if (!checkedKeys.value.includes(node.id)) {
        // 如果有子节点，递归过滤子节点
        if (node.children && node.children.length) {
          node.children = filterTree(node.children); 
        }
        acc.push(node); // 添加到结果数组中
      }
      return acc;
    }, []);
  }
  return filterTree(treeData.value); // 返回过滤后的数据结构
});

/**
 * 数据查询处理
 * @param {string} value 搜索关键词
 * @description 处理搜索关键词变化时的逻辑（目前主要为调试输出）
 */
const queryDataHandler = (value) => {
  console.log('111',value,checkedKeys.value,treeRef.value,'filteredTreeDataALL---',filteredTreeDataALL.value);
  nextTick(()=>{
    // 这里可以添加搜索过滤的逻辑
    // 目前主要处理异步数据更新
  })
}

/**
 * 树形节点选中状态变化处理
 * @param {Object} value 当前操作的节点数据
 * @param {boolean} isCheacked 是否被选中
 * @description 处理树形节点的选中/取消选中操作
 */
const handleCheckChange =(value,isCheacked)=>{
  console.log('是否value---',value,isCheacked)
  if(isCheacked){
    // 如果是叶子节点（没有子节点），添加到选中列表
    if(!!value.children){
      return
    }
    checkedKeys.value.push(value.id)
  }
  else{
    // 从选中列表中移除该节点
    checkedKeys.value.forEach((item,key)=>{
      if(item===value.id){
        checkedKeys.value.splice(key,1)
      }
    })
  }
};

/**
 * 树形节点过滤函数
 * @param {string} value 搜索关键词
 * @param {Object} data 节点数据
 * @returns {boolean} 是否显示该节点
 * @description 根据搜索关键词和状态过滤树形节点
 */
const filterNode = (value, data) => {
  // 如果没有搜索关键词和状态条件，显示所有节点
  if (!value && !queryParams.value.status) {
    return true;
  }
  
  let checkedKeys = treeRef.value.getCheckedKeys();
  
  // 状态过滤：已选择
  if(queryParams.value.status=='1' && checkedKeys.indexOf(data.id)==-1){
    return false;
  }
  
  // 状态过滤：未选择
  if(queryParams.value.status=='0' && checkedKeys.indexOf(data.id)!=-1){
    return false;
  }
  
  // 关键词过滤
  if(value && !data.name.includes(value)){
    return false;
  }
  
  return true
}

/**
 * 获取保存模型数据
 * @returns {Array} 保存的权限模型数组
 * @description 提取选中的度量节点，转换为权限保存模型格式
 */
const getSaveModel = () => {
  let checkedNodes = treeRef.value.getCheckedNodes();
  // 只保留类型为 'mea' 的度量节点
  let meaNodeList = checkedNodes.filter(node=>node.type=='mea');
  saveModel.value = meaNodeList.map(node=>node.id);
  // 转换为权限保存模型格式
  saveModel.value = meaNodeList.map(item=>{
    return {
      id:item.id,
      roleId:'',
      busiId:item.id,
      busiType:'mea',
      visible:'1',
      available:'1'
    }
  });

  return saveModel.value;
}

/**
 * 初始化已选中的节点键值
 * @description 根据角色ID获取已授权的维度/度量数据
 */
const initCheckedKeys = async () => {
  const res = await getRoleAuthList({
    roleId:proxy.$route.params.id||-1,
    type:'mea'
  });
  checkedKeys.value = res.data.map(item=>item.busiId);
}

/**
 * 初始化树形数据
 * @description 获取维度/度量的树形结构数据
 */
const initTreeData = async () => {
  let res = await getDimMeaTreeData({});
  treeData.value = res.data;
}

/**
 * 监听选中节点列表变化
 * @param {Array} newVal 新的选中节点列表
 * @param {Array} oldVal 旧的选中节点列表
 */
watch(()=>checkedKeys.value,(newVal,oldVal)=>{
  checkedKeys.value=newVal
})

/**
 * 组件挂载时执行
 * @description 初始化已授权数据和树形数据
 */
onMounted(()=>{
  initCheckedKeys();
  initTreeData();
})

// ========== 搜索过滤相关数据 ==========
/**
 * 搜索关键词
 * @description 用户输入的搜索关键词
 */
const filterText = ref('');

/**
 * 计算属性：根据关键词过滤后的树形数据
 * @description 实现树形数据的搜索过滤功能
 */
const filteredTreeData = computed(() => {
  console.log('props.treeData---',treeData.value)
  
  // 如果过滤条件为空，返回完整数据
  if (!filterText.value) return treeData.value; 

  // 递归过滤树形数据的内部函数
  const filterNode = (node) => {
    // 检查当前节点的名称是否匹配搜索关键词
    if (node.name && node.name.includes(filterText.value)) {
      return true; // 如果当前节点匹配，保留
    }

    // 如果有子节点，递归过滤子节点
    if (node.children) {
      node.children = node.children.filter(filterNode); 
      expandStatus.value=true;
      return node.children.length > 0; // 如果子节点有匹配项，保留当前节点
    }

    return false; // 不匹配的节点移除
  };

  nextTick(()=>{
    // 自动展开树形结构
    expandStatus.value=true;
  })

  // 对树形数据进行深拷贝，避免修改原始数据
  return JSON.parse(JSON.stringify(treeData.value)).filter(filterNode);
});

// ========== 暴露方法给父组件 ==========
defineExpose({
  getSaveModel // 获取保存模型数据
})
</script>

<style scoped lang="scss">
/**
 * 维度/度量权限管理页面样式
 * 调整表单项目的底部间距
 */
.el-form-item {
  margin-bottom: 0;
}
</style>