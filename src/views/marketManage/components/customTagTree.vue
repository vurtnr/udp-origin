<template>
  <!-- 树形选择器表单组件 -->
  <el-form-item 
    :label="`${label}`"    
    :prop="prop"            
    :class="className"     
  >
    <!-- Element Plus树形选择器组件 -->
    <el-tree-select
      ref="orgRef"                                 
      v-model="selected"                         
      :data="treeOrgData"                          
      :props="{ value: 'id', label: 'name', children: 'children' }" 
      node-key="id"                                
      :placeholder="`请选择${label}`"              
      clearable                                    
      filterable                                  
      multiple                                      
      :multiple-limit="limit"                      
      check-strictly                               
      :max-collapse-tags="2"                       
      collapse-tags                             
      collapse-tags-tooltip                        
      popper-class="tree-popper"                    
      :teleported="false"                          
      @change="handleSelectOrg"                     
      :style="!!width?`width: ${Number(width)}px`:''" 
    ></el-tree-select>
  </el-form-item>
</template>

<script setup lang="ts">
// ============================== 导入依赖部分 ==============================
/**
 * 导入所需依赖
 * 功能：导入API服务、Vue核心API和类型定义
 */

// 导入树形数据获取API，支持不同类型的分类树
import {getIndexTree,listDgFormCategoryTree,listUdpReportCategoryTree} from "@/api/classes";

// 导入Vue核心API，用于组件内部实例和响应式监听
import { ComponentInternalInstance,watch } from "vue";

// ============================== 组件属性定义 ==============================
/**
 * 组件接收的Props参数
 * 功能：定义组件的属性接口，用于父子组件间的数据传递
 */
const props = defineProps({
  /**
   * 选中的值
   * 类型：数组或字符串
   * 默认值：空数组
   * 说明：支持单选（字符串）和多选（数组）模式
   */
  selected: {
    type: [Array, String],            // 支持数组和字符串类型
    default: () => []                 // 默认值为空数组
  },
  
  /**
   * 组件宽度
   * 类型：字符串
   * 默认值：260
   * 说明：控制树形选择器的宽度，支持像素值设置
   */
  width: {
    type: String,                     // 数据类型为字符串
    default: 260                      // 默认宽度260px
  },
  
  /**
   * 表单属性名
   * 类型：字符串
   * 默认值：'orgLabelIds'
   * 说明：用于表单验证和绑定的属性名
   */
  prop: {
    type: String,                     // 数据类型为字符串
    default: 'orgLabelIds'           // 默认属性名
  },
  
  /**
   * 自定义样式类名
   * 类型：字符串
   * 默认值：空字符串
   * 说明：用于自定义组件的样式外观
   */
  className: {
    type: String,                     // 数据类型为字符串
    default: ''                      // 默认无自定义类名
  },
  
  /**
   * 父节点ID
   * 类型：字符串
   * 默认值：null
   * 必填：是
   * 说明：用于获取树形数据的父节点标识
   */
  parentId: {
    type: String,                     // 数据类型为字符串
    default: null,                   // 默认值为null
    required: true                   // 标记为必填属性
  },
  
  /**
   * 树形数据类型
   * 类型：字符串
   * 默认值：null
   * 必填：是
   * 说明：区分不同类型的树形数据（指标、报告、分类等）
   */
  type: {
    type: String,                     // 数据类型为字符串
    default: null,                   // 默认值为null
    required: true                   // 标记为必填属性
  },
  
  /**
   * 选择数量限制
   * 类型：数字
   * 默认值：null
   * 说明：限制最大可选数量，null表示无限制
   */
  limit: {
    type: Number,                     // 数据类型为数字
    default: null                    // 默认无限制
  },
});

// ============================== 响应式数据定义 ==============================
/**
 * 响应式数据定义
 * 功能：定义组件内部使用的响应式状态数据
 */

// 选中值引用，支持数组或字符串类型
const selected = ref<any>(props.selected); // any - 选中的标签ID数组或字符串

// 树形数据结构，存储从API获取的树形数据
const treeOrgData = ref<any>([]); // any - 标签树数据数组

// 标签文本，用于显示组件标签和提示信息
const label = ref<String>(''); // String - 当前标签的显示文本

// ============================== 响应式监听 ==============================
/**
 * 监听props.selected变化
 * 功能：当父组件传入的selected值发生变化时，更新本地selected状态
 * 说明：确保组件能够响应父组件的数据变化
 */
watch(() => props.selected,(newVal) => {
  selected.value = newVal; // 当props.selected变化时，更新本地selected变量
});

// ============================== 组件实例和事件定义 ==============================
/**
 * 获取当前组件实例和事件定义
 * 功能：获取Vue组件实例和定义组件emit事件
 */

// 获取当前组件的Vue实例，用于访问组件方法和全局功能
const {proxy} = getCurrentInstance() as ComponentInternalInstance;

// 定义组件向外触发的事件
let emits = defineEmits(['update:selected','change']);
// update:selected - 更新选中值事件
// change - 选择变化事件

// ============================== 数据初始化 ==============================
/**
 * 根据props参数初始化树形数据
 * 功能：根据不同的type类型调用相应的API获取树形数据
 * 说明：支持4种不同类型的树形数据结构
 */
if (!!props.parentId) {
  /**
   * 类型1：数据治理表单分类树
   * 功能：获取数据治理相关的表单分类树形结构
   */
  if('1' == props.type){
    listDgFormCategoryTree({parentId: props.parentId}).then(res => {
      // 提取子节点数据，去除根节点
      let newData = JSON.parse(JSON.stringify(res.data))[0].children;
      // 设置标签文本为根节点名称
      label.value = res.data[0].name;
      newData.forEach(item => {
        item.disabled = true
      })
      // 更新树形数据
      treeOrgData.value = newData;
    });
  }
  
  /**
   * 类型2：UDP报告分类树
   * 功能：获取UDP报告相关的分类树形结构
   */
  if('2' == props.type){
    listUdpReportCategoryTree({parentId: props.parentId}).then(res => {
      // 提取子节点数据，去除根节点
      let newData = JSON.parse(JSON.stringify(res.data))[0].children;
      // 设置标签文本为根节点名称
      label.value = res.data[0].name;
      
      newData.forEach(item => {
        item.disabled = true
      })
      // 更新树形数据
      treeOrgData.value = newData;
    });
  }
  
  /**
   * 类型3：指标树
   * 功能：获取指标相关的树形结构
   */
  if('3' == props.type){
    getIndexTree({parentId: props.parentId}).then(res => {
      // 提取子节点数据，去除根节点
      let newData = JSON.parse(JSON.stringify(res.data))[0].children;
      // 设置标签文本为根节点名称
      label.value = res.data[0].name;
      // 更新树形数据
      newData.forEach(item => {
        item.disabled = true
      })
      treeOrgData.value = newData;
    });
  }
  
  /**
   * 类型4：数据治理表单分类树（标签类型）
   * 功能：获取标签相关的分类树形结构
   */
  if('4' == props.type){
    listDgFormCategoryTree({parentId: props.parentId}).then(res => {
      // 提取子节点数据，去除根节点
      let newData = JSON.parse(JSON.stringify(res.data))[0].children;
      
      newData.forEach(item => {
        item.disabled = true
      })
      // 设置标签文本为固定值"标签"
      label.value = '标签';
      // 更新树形数据
      treeOrgData.value = newData;
    });
  }
}

// ============================== 事件处理函数 ==============================
/**
 * 树形选择变化处理函数
 * @param {any} val - 选中的标签ID数组或字符串
 * 功能：处理树形选择器的选择变化，包括数量限制检查和事件触发
 */
const handleSelectOrg = (val:any): void => { // any - 选中的标签ID数组或字符串
  
  /**
   * 数量限制检查
   * 功能：检查选中数量是否超过预设限制
   */
  if (!!props.limit && val.length > props.limit) {
    // 弹出错误提示消息
    proxy?.$modal.msgError(`最多选择${props.limit}个${label}！`);
  }
  
  /**
   * 触发更新事件
   * 功能：向父组件通知选中值的变化
   */
  emits('update:selected', val);  // 触发更新选中值事件
  
  /**
   * 触发变化事件
   * 功能：通知父组件选择状态发生变化
   */
  emits('change', val);           // 触发选择变化事件
};
</script>
