<template>
  <!-- 角色新增/编辑页面主容器 -->
  <div class="index-page-data">
    <!-- 页面顶部标题区域 -->
    <div class="top">
      <h1>
        <!-- 返回按钮 -->
        <el-button @click="goBack"
          ><el-icon><ArrowLeft /></el-icon>返回</el-button
        >
        <!-- 动态标题：角色 + 操作类型 + 角色名称(如果是编辑) -->
        角色{{actionText}}{{ !!route.params.id ? '-'+ roleData.roleName : '' }}
      </h1>
      <!-- 角色路径信息注释掉 -->
      <!-- <p style="margin: 5px 0 0 85px;">{{ roleData.rolePath }}</p> -->
    </div>
    
    <!-- 主体内容面板（包含标签页和底部按钮） -->
    <div class="merge-panel">
      <!-- 角色配置标签页容器 -->
      <el-tabs v-model="activeName">
        <!-- 基本信息标签页 -->
        <el-tab-pane label="基本信息" name="roleBasic">
          <role-basic ref="roleBasicRef" @getData="getRoleData"></role-basic>
        </el-tab-pane>
        <!-- 菜单权限标签页 -->
        <el-tab-pane label="菜单权限" name="roleMenu">
          <role-menu ref="roleMenuRef"></role-menu>
        </el-tab-pane>
        <!-- 报表权限标签页 -->
        <el-tab-pane label="报表权限" name="roleService">
          <role-service ref="roleServiceRef" @pushIndexList="pushIndexList"></role-service>
        </el-tab-pane>
        <!-- 指标卡权限标签页 -->
        <el-tab-pane label="指标卡权限" name="roleIndex">
          <role-index ref="roleIndexRef"></role-index>
        </el-tab-pane>
        <!-- 数据维度权限标签页 -->
        <el-tab-pane label="数据维度权限" name="roleMea">
          <role-mea ref="roleMeaRef"></role-mea>
        </el-tab-pane>
      </el-tabs>
      
      <!-- 底部操作按钮区域 -->
      <div class="footer-btns">
        <el-button @click="goBack">取消</el-button>
        <el-button type="primary" @click="saveAll">保存</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
// ==================== 组件导入区域 ====================
/**
 * 角色新增/编辑页面主组件
 * @description 提供角色完整的配置界面，包含基本信息、菜单权限、报表权限、指标卡权限和数据维度权限
 * @description 支持角色的新增和编辑操作，采用标签页组织不同类型的权限配置
 * @description 集成多个子组件，实现角色权限的集中管理和配置
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 多标签页设计：基本信息、菜单权限、报表权限、指标卡权限、数据维度权限
 * 2. 动态标题显示：根据操作类型（新增/编辑）和角色名称动态显示页面标题
 * 3. 组件集成：集成多个专业权限配置组件，实现权限的模块化管理
 * 4. 数据验证：支持各子组件的数据验证和完整性检查
 * 5. 统一保存：支持所有配置信息的一键保存功能
 * 6. 导航支持：提供返回按钮，支持页面间的导航切换
 * 
 * 组件属性：
 * - roleBasicRef：角色基本信息组件引用
 * - roleMenuRef：菜单权限组件引用
 * - roleServiceRef：报表权限组件引用
 * - roleIndexRef：指标卡权限组件引用
 * - roleMeaRef：数据维度权限组件引用
 * 
 * 事件处理：
 * - goBack：返回角色管理列表页面
 * - saveAll：保存所有角色配置信息
 * - getRoleData：接收角色基本信息组件数据
 * 
 * 数据字段：
 * - activeName：当前激活的标签页名称
 * - actionText：操作类型文本（新增/修改）
 * - roleData：角色数据对象
 * 
 * 表单管理：
 * - 支持多组件表单验证
 * - 统一保存模型构建
 * - 数据完整性检查
 * 
 * 交互功能：
 * - 标签页切换
 * - 组件间数据传递
 * - 模态框操作
 * 
 * 状态管理：
 * - 组件引用状态
 * - 加载状态管理
 * - 验证状态跟踪
 * 
 * API接口：
 * - saveRoleAll：保存角色所有配置信息
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - 组件引用管理
 * - 异步数据处理
 * - 错误处理机制
 * - 响应式数据绑定
 */
// 角色基本信息组件
import RoleBasic from './components/RoleBasic.vue';
// 指标卡权限组件
import RoleIndex from './components/RoleIndex.vue';
// 数据维度权限组件
import RoleMea from './components/RoleMea.vue';
// 菜单权限组件
import RoleMenu from './components/RoleMenu.vue';
// 报表权限组件
import RoleService from './components/RoleService.vue';
// 角色相关API接口
import {saveRoleAll} from '@/api/system/role/index';

// ==================== 组件实例和响应式数据 ====================
// 获取当前组件实例
const { proxy } = getCurrentInstance();
// 获取路由信息
const route = useRoute();

// 角色基本信息组件引用
const roleBasicRef = ref(RoleBasic);
// 菜单权限组件引用
const roleMenuRef = ref(RoleMenu);
// 报表权限组件引用
const roleServiceRef = ref(RoleService);
// 指标卡权限组件引用
const roleIndexRef = ref(RoleIndex);
// 数据维度权限组件引用
const roleMeaRef = ref(RoleMea);

// 当前激活的标签页名称
const activeName = ref('roleBasic');
// 操作类型文本（新增/修改）
const actionText = ref(!route.params.id ? "新增" : "修改");
// 角色数据对象
const roleData = ref({});
//工作台中的指标卡
const indexCardList = ref([])
// ==================== 页面操作方法 ====================
/**
 * 返回角色管理列表页面
 */
const goBack = () => {
  proxy?.$router.push(`/system/quanxianguanli/role?tab=role`);
};

const pushIndexList = (indexList) => {
  indexList = JSON.parse(indexList)
  let indexArr = indexList.map(v=>{
    return {
      available:'1',
      busiId:v.langConfigId,
      busiType:'index',
      id:v.id,
      roleId:'',
      visible:'1'
    }
  })
  indexCardList.value = indexCardList.value.concat(indexArr)
  console.log(indexCardList.value,indexList,'indexListindexListindexListindexList');
  
}
/**
 * 保存所有角色配置信息
 */

const saveAll = async () => {
  // 验证基本信息是否完整
  const isValid = await roleBasicRef.value.validate();
  if (!isValid) {
    proxy?.$modal.msgError("请先完成角色的基本信息维护");
    return;
  }

  // 构建保存数据模型
  const saveModel = {
    // 基本信息数据
    basic: roleBasicRef.value.getSaveModel(),
    // 菜单权限数据
    menu: roleMenuRef.value.getSaveModel(),
    // 指标卡权限数据
    index: [...roleIndexRef.value.getSaveModel(),...indexCardList.value],
    // 数据维度权限数据
    mea: roleMeaRef.value.getSaveModel(),
    // 报表权限数据（市场展示可用列表和可用列表）
    combination: {
      marketShowTrueList: roleServiceRef.value.marketShowTrueList,
      availableTrueList: roleServiceRef.value.availableTrueList,
    }
  };
    console.log(roleServiceRef.value.marketShowTrueList,roleServiceRef.value.availableTrueList,'availableTrueList');
    // return
  // 调用保存接口
  const res = await saveRoleAll(saveModel);
  if (res.code == 200) {
    proxy?.$modal.msgSuccess("保存成功");
    // 更新基本信息组件的保存模型
    roleBasicRef.value.updateSaveModel(res.data);
  }
};

/**
 * 接收角色基本信息组件传递的数据
 * @param {Object} data - 角色基本信息数据
 */
const getRoleData = (data) => {
  roleData.value = data;
};

// ==================== 生命周期钩子 ====================
/**
 * 组件挂载后设置页面标题
 */
onMounted(() => {
  document.title = '角色' + actionText.value;
});
</script>

<style scoped lang="scss">
/* 主体面板样式 */
.merge-panel {
  padding: 10px 15px 20px 15px !important;
  
  /* 底部按钮区域样式 */
  .footer-btns {
    margin-top: 30px;
    text-align: center;
    .el-button {
      min-width: 76px;
    }
  }
  
  /* 标签页导航底部线样式 */
  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }
  
  /* 标签页项样式优化 */
  :deep(.el-tabs__item) {
    &:nth-child(2) {
      padding-left: 20px !important;
    }
    
    &:last-child {
      padding-right: 20px !important;
    }
  }
}
</style>