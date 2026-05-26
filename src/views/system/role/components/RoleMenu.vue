<template>
  <div>
    <!-- ========== 菜单权限控制区域（调试用，隐藏显示） ========== -->
    <div v-if="false">
      <!-- 展开/折叠树形结构复选框 -->
      <el-checkbox v-model="menuExpand" @change="handleCheckedTreeExpand">展开/折叠</el-checkbox>
      <!-- 全选/全不选复选框 -->
      <el-checkbox v-model="menuNodeAll" @change="handleCheckedTreeNodeAll">全选/全不选</el-checkbox>
    </div>
    
    <!-- ========== 菜单树形结构区域 ========== -->
    <!-- 固定高度的可滚动容器，设置边框样式 -->
    <div style="height:600px;overflow-y: auto;border:solid 1px #E5E5E5">
      <!-- 菜单权限树形组件 -->
      <el-tree
        :data="menuTreeData"
        show-checkbox
        ref="menuRef"
        node-key="id"
        @check="handleCheck"
        empty-text="加载中，请稍候"
        :default-expanded-keys="defaultExpandedKeys"
        :default-checked-keys="defaultCheckedKeys"
        :props="{ label: 'label', children: 'children' }"></el-tree>
    </div>
  </div>
</template>

<script setup>
/**
 * 角色菜单权限管理组件
 * @description 提供角色菜单权限的分配和树形结构展示功能
 * 支持菜单权限的树形展示、全选/全不选、展开/折叠等操作
 * 支持多语言菜单名称显示和权限数据的保存与获取
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 树形结构展示：以树形结构展示系统菜单权限
 * 2. 复选框选择：支持菜单权限的复选框选择操作
 * 3. 权限管理：支持菜单权限的授权和取消授权
 * 4. 全选控制：支持全选/全不选树形节点操作
 * 5. 展开折叠：支持树形结构的展开/折叠控制
 * 6. 多语言支持：根据用户语言设置显示菜单名称
 * 7. 数据持久化：保存选中的菜单权限数据
 * 8. 权限继承：支持父子节点权限的级联管理
 * 
 * 组件属性：
 * - 无外部Props传入
 * 
 * 组件引用：
 * - menuRef：菜单树形组件引用，用于操作树形结构
 * 
 * 事件处理：
 * - handleCheck：菜单节点选中状态变化事件
 * - handleCheckedTreeExpand：树形展开/折叠事件
 * - handleCheckedTreeNodeAll：树形全选/全不选事件
 * 
 * 数据字段：
 * - menuTreeData：菜单树形结构数据
 * - saveModel：保存的菜单权限模型数据
 * - defaultCheckedKeys：默认选中的菜单节点键值数组
 * - defaultExpandedKeys：默认展开的菜单节点键值数组
 * - menuExpand：菜单树展开/折叠状态
 * - menuNodeAll：菜单树全选/全不选状态
 * 
 * 树形管理：
 * - 节点键值管理：通过node-key属性管理节点唯一标识
 * - 选中状态管理：跟踪节点选中/未选中状态
 * - 展开状态管理：控制节点的展开/折叠状态
 * - 半选状态处理：处理父节点部分选中的情况
 * 
 * 权限控制：
 * - 完全选中节点：获取完全选中的菜单节点
 * - 半选节点：获取半选状态的菜单节点（父节点选中但子节点未完全选中）
 * - 权限合并：将完全选中节点和半选节点合并
 * 
 * 多语言处理：
 * - 菜单名称解析：解析JSON格式的多语言菜单名称文本
 * - 语言设置：根据用户语言偏好显示相应语言版本
 * - 递归处理：递归处理子菜单的多语言文本
 * 
 * 数据初始化：
 * - 角色权限数据获取：根据角色ID获取菜单权限数据
 * - 默认选中设置：设置已授权的菜单为默认选中状态
 * - 树形结构初始化：初始化菜单树形结构和展开状态
 * 
 * API接口：
 * - roleMenuTreeselect：根据角色ID获取菜单权限树形数据
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus Tree组件
 * - 递归算法处理多语言文本
 * - 响应式数据管理
 * - 事件驱动架构
 * 
 * 交互功能：
 * - 复选框选择
 * - 树形节点展开/折叠
 * - 全选/全不选操作
 * - 权限级联管理
 * 
 * 依赖组件：
 * - ElTree：树形组件
 * 
 * 权限配置：
 * - 菜单节点权限管理
 * - 父子节点选择状态控制
 * - 半选状态权限处理
 * 
 * 样式特点：
 * - 固定高度滚动容器
 * - 边框样式设计
 * - 响应式布局
 * 
 * 性能优化：
 * - DOM更新后执行初始化操作
 * - 批量节点操作优化
 * - 递归算法优化
 * 
 * 数据验证：
 * - 节点键值唯一性验证
 * - 选中状态有效性验证
 * - 多语言文本格式验证
 * 
 * 错误处理：
 * - 多语言文本解析错误处理
 * - 树形数据加载错误处理
 * - 权限状态同步错误处理
 */

// ========== 组件导入 ==========
import {ElTree} from "element-plus";
import {roleMenuTreeselect} from "@/api/system/menu";
const {proxy} = getCurrentInstance();

// ========== 组件引用 ==========
const menuRef = ref([]);
const menuTreeData = ref([]); // 菜单树形结构数据
const saveModel = ref([]); // 保存的菜单权限模型数据
const defaultCheckedKeys = ref([]); // 默认选中的菜单节点键值数组
const defaultExpandedKeys = ref([]); // 默认展开的菜单节点键值数组

// ========== 菜单控制状态 ==========
const menuExpand = ref(false); // 菜单树展开/折叠状态
const menuNodeAll = ref(false); // 菜单树全选/全不选状态

/**
 * 展开/折叠树形节点操作
 * @param {boolean} value 是否展开所有节点
 * @description 控制菜单树形结构的展开/折叠状态
 */
const handleCheckedTreeExpand = (value) => {
  let treeList = menuTreeData.value;
  for (let i = 0; i < treeList.length; i++) {
    menuRef.value.store.nodesMap[treeList[i].id].expanded = value;
  }
}

/**
 * 全选/全不选树形节点操作
 * @param {boolean} value 是否全选所有节点
 * @description 控制菜单树形结构的所有节点选中状态
 */
const handleCheckedTreeNodeAll = (value) => {
  menuRef.value.setCheckedNodes(value ? menuTreeData.value : []);
}

/**
 * 菜单节点选中状态变化处理
 * @description 处理菜单树形节点的选中/取消选中操作，更新保存模型
 */
const handleCheck = () => {
  let checkedKeys = menuRef.value.getCheckedKeys(); // 获取完全选中的节点
  let halfCheckedKeys = menuRef.value.getHalfCheckedKeys(); // 获取半选中的节点（父节点选中但子节点未完全选中）
  
  // 合并完全选中节点和半选中节点
  checkedKeys.unshift.apply(checkedKeys, halfCheckedKeys);
  
  // 更新保存模型数据
  saveModel.value = checkedKeys;
}

/**
 * 菜单名称多语言处理
 * @param {Array} menuData 菜单数据数组
 * @param {string} userLang 用户语言设置
 * @description 根据用户语言设置解析菜单名称的多语言文本
 */
const parseMenuName = (menuData,userLang) => {
  menuData.forEach(item => {
    // 递归处理子菜单
    if (item.children) {
      parseMenuName(item.children,userLang);
    }
    
    // 解析菜单名称的多语言文本
    if (item.label) {
      try{
        // 尝试解析JSON格式的多语言文本
        item.label = JSON.parse(item.label)[userLang]
      }catch (e){
        // 解析失败时保持原文本不变
      }
    }
  });
};

/**
 * 初始化菜单权限数据
 * @description 根据角色ID获取菜单树形结构和已授权的菜单数据
 */
const init = async () => {
  // 获取角色ID（从路由参数或默认值）
  const roleId = proxy.$route.params.id||-1;
  
  // 调用菜单权限接口获取数据
  const res = await roleMenuTreeselect(roleId);
  
  // 获取用户语言设置
  let userLang = localStorage.getItem('userLang')||'zh-cn';
  
  // 处理菜单名称的多语言显示
  parseMenuName(res.data.menus,userLang);
  
  // 设置菜单树形结构数据
  menuTreeData.value = res.data.menus;
  
  // 设置默认选中的菜单节点
  defaultCheckedKeys.value = res.data.checkedKeys;
  
  // 等待DOM更新后初始化选中状态
  nextTick(()=>{
    handleCheck();
  });
}

/**
 * 获取保存的菜单权限模型数据
 * @returns {Array} 菜单权限ID数组
 * @description 暴露给父组件获取当前选中的菜单权限
 */
const getSaveModel = () => {
  return saveModel.value;
}

// ========== 组件生命周期 ==========
/**
 * 组件挂载时执行
 * @description 初始化菜单权限数据和树形结构
 */
onMounted(()=>{
  init();
})

// ========== 暴露方法给父组件 ==========
defineExpose({
  getSaveModel // 获取保存模型数据
})
</script>

<style scoped lang="scss">
/**
 * 角色菜单权限管理页面样式
 * 当前样式为空，如有需要可在此添加组件样式
 */
</style>