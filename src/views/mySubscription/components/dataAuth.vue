<template>
  <!-- 数据权限选择组件：提供层级化的数据权限配置界面 -->
  <div class="data-auth">
    <!-- 提示信息文本 -->
    <p class="tips">{{ getLangLabel('DATA-COMMON-0011') }}</p>
    
    <!-- 数据权限树形选择器 -->
    <el-tree
      class="tree-border"                            
      style="height:calc(100vh - 410px);overflow: scroll;" 
      ref="treeRef"                                
      :data="treeData"                             
      :empty-text="getLangLabel('DATA-MARKET-0007')"  
      show-checkbox                               
      node-key="id"                               
      :default-checked-keys="checkedKeys"         
      :props="{children: 'children',label: 'name',value: 'id'}" 
      @check="handleCheck"                         
    />
  </div>
</template>

<script setup>
// 导入获取子维度度量树列表的API函数
import { getSubDimMeaTreeListLang } from "@/api/marketManage/marketManage";
// 导入语言配置hook
import useLanguage from "@/configs/language";

// 获取语言标签的函数
const { getLangLabel } = useLanguage();

/**
 * 组件props定义
 * 用于接收父组件传递的数据权限ID列表
 */
const props = defineProps({
  // 数据权限ID数组，默认为空数组
  ids: {
    type: Array,
    default: () => {return []}
  }
})

// 响应式数据定义
const treeRef = ref(null);          // 树形组件的引用
const treeData = ref([]);           // 树形组件的数据源
const checkedKeys = ref([]);        // 默认选中的节点ID列表
const subMeas = ref([]);            // 选中的子维度度量数据

/**
 * 处理复选框选择变化事件
 * 当用户勾选或取消勾选节点时调用，更新选中的数据权限列表
 */
const handleCheck = ()=> {
  // 获取当前所有选中的节点
  const checkNodes = treeRef.value.getCheckedNodes()
  // 更新选中的子维度度量数据
  subMeas.value = checkNodes;
}

/**
 * 监听props.ids的变化
 * 当父组件传递的ID列表发生变化时，重新获取树形数据
 */
watch(() => props.ids, async(val) => {
  if(val) {
    // 提取ID列表中的langConfigId字段
    let arr = props.ids.map((item) => item.langConfigId);
    
    // 调用API获取子维度度量树列表数据
    await getSubDimMeaTreeListLang(arr).then(
      (res) => {
        // 更新树形组件的数据源
        treeData.value = res.data;
      }
    );
  }
},{ deep: true })  // 深度监听对象内部属性的变化

/**
 * 向父组件暴露的方法和数据
 * 供父组件访问和操作
 */
defineExpose({
  subMeas,  // 选中的子维度度量数据
})
</script>

<style lang="scss" scoped>
// 数据权限组件样式
// 当前文件没有定义特定的样式，使用全局样式或组件库默认样式
</style>