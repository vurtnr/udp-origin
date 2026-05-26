<template>
  <div>
    <!-- ========== 指标卡搜索表单区域 ========== -->
    <el-form :inline="true" :model="queryParams" label-suffix="：" @submit.prevent>
      <!-- 指标卡名称搜索 -->
      <el-form-item label="指标卡名称">
        <el-input 
          v-model="queryParams.keywords" 
          placeholder="请输入" 
          clearable
          @blur="queryDataHandler" 
          @clear="queryDataHandler" 
          @keyup.enter="event=>event.target.blur()" 
          style="width: 200px;"
        />
      </el-form-item>
      
      <!-- 业务标签搜索（暂时隐藏） -->
      <el-form-item label="业务标签" v-if="false">
        <tag-selector 
          tag-type="busi" 
          @change="checkedKeys=>labelChangeHandler(checkedKeys,'busiLabels')"
        />
      </el-form-item>
      
      <!-- 创建时间范围搜索 -->
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="queryParams.createTimeRange"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 240px"
          @change="queryDataHandler"
        />
      </el-form-item>
    </el-form>
    
    <!-- ========== 指标卡操作按钮区域 ========== -->
    <div style="margin-bottom: 10px;">
      <el-button type="primary" @click="showSelectDialog">选择指标卡</el-button>
    </div>
    
    <!-- ========== 指标卡数据表格区域 ========== -->
    <el-table 
      :data="curPageData" 
      :default-sort="defaultSort" 
      @sort-change="handleSortChange"
    >
      <!-- 指标卡名称列 -->
      <el-table-column 
        label="指标卡名称" 
        prop="name" 
        min-width="200" 
        show-overflow-tooltip
      />
      
      <!-- 业务标签列 -->
      <el-table-column 
        label="业务标签" 
        prop="busiLabels" 
        min-width="200" 
        show-overflow-tooltip
      />
      
      <!-- 创建时间列 -->
      <el-table-column 
        label="创建时间" 
        prop="createTime" 
        width="200" 
        sortable="custom" 
        :sort-orders="['descending', 'ascending']"
      />
      
      <!-- 数据市场可见权限列 -->
      <el-table-column label="数据市场可见" width="150">
        <template #default="scope">
          <el-checkbox 
            true-value="1" 
            false-value="0"
            v-model="scope.row.visible" 
            :disabled="scope.row.isDefaultShow=='1'"
            @change="val=>authChangeHandler(scope.row,val,scope.row.busiId,'visible')"
          />
        </template>
      </el-table-column>
      
      <!-- 指标卡可使用权限列 -->
      <el-table-column label="指标卡可使用" width="150">
        <template #default="scope">
          <el-checkbox 
            true-value="1" 
            false-value="0" 
            v-model="scope.row.available" 
            @change="val=>authChangeHandler(scope.row,val,scope.row.busiId,'available')"
          />
        </template>
      </el-table-column>
      
      <!-- 操作列 -->
      <el-table-column fixed="right" label="操作">
        <template #default="scope">
          <el-button link type="danger" @click="deleteRow(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- ========== 分页组件 ========== -->
    <pagination 
      v-model:total="totalRows" 
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" 
      @pagination="doPagination"
    />
    
    <!-- ========== 指标卡选择对话框 ========== -->
    <dialog-selector 
      :type="authType" 
      @submit="selectSubmitHandler" 
      ref="dialogSelectorRef"
    />
  </div>
</template>

<script setup>
/**
 * 指标卡权限管理组件
 * @description 管理角色的指标卡权限，包括指标卡的选择、权限配置和删除操作
 * 提供完整的指标卡权限分配解决方案，支持多种权限类型管理
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 指标卡搜索：支持指标卡名称、创建时间和标签的搜索过滤
 * 2. 权限配置：支持指标卡的数据市场可见权限和可使用权限配置
 * 3. 选择对话框：支持通过对话框选择多个指标卡进行批量权限配置
 * 4. 表格展示：支持指标卡信息的表格展示和权限状态显示
 * 5. 分页管理：支持大量指标卡数据的分页显示和操作
 * 6. 权限管理：支持指标卡权限的实时修改和状态同步
 * 7. 排序功能：支持按创建时间等字段进行排序
 * 8. 删除功能：支持从权限列表中删除指标卡记录
 * 
 * 组件属性：
 * - 无外部Props传入
 * 
 * 组件引用：
 * - dialogSelectorRef：对话框选择器组件引用
 * 
 * 事件处理：
 * - queryDataHandler：数据查询处理事件
 * - handleSortChange：表格排序变化事件
 * - showSelectDialog：显示选择对话框事件
 * - labelChangeHandler：标签选择变化事件
 * - selectSubmitHandler：选择提交处理事件
 * - doPagination：分页处理事件
 * - deleteRow：删除行数据事件
 * - authChangeHandler：权限变化处理事件
 * 
 * 数据字段：
 * - authType：权限类型标识（固定为'index'）
 * - queryParams：查询参数对象
 * - curPageData：当前页数据
 * - totalRows：总数据行数
 * - defaultSort：默认排序配置
 * 
 * 表单管理：
 * - 指标卡名称搜索：支持关键词搜索和清除
 * - 创建时间范围：支持日期范围选择器
 * - 业务标签：支持标签选择器（暂时隐藏）
 * 
 * 数据交互：
 * - 指标卡权限数据获取API
 * - 指标卡选择对话框数据获取API
 * - 标签数据获取API（TagSelector组件）
 * - 权限变更保存API
 * 
 * 状态管理：
 * - 加载状态管理
 * - 选中数据状态管理
 * - 权限状态管理
 * 
 * API接口：
 * - getRoleAuthList：获取角色权限列表数据
 * - getRoleCombAuthList：获取角色组合权限列表数据
 * - initCombAuthByRoleId：根据角色ID初始化权限
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus UI组件库
 * - 自定义Hook（useRoleAuth）
 * - 响应式数据管理
 * - 事件驱动架构
 * 
 * 交互功能：
 * - 指标卡选择对话框
 * - 权限状态切换
 * - 表格排序操作
 * - 分页导航操作
 * - 搜索过滤操作
 * 
 * 依赖组件：
 * - TagSelector：标签选择器组件
 * - DialogSelector：对话框选择器组件
 * - ElForm：表单组件
 * - ElInput：输入框组件
 * - ElDatePicker：日期选择器组件
 * - ElButton：按钮组件
 * - ElTable：表格组件
 * - ElCheckbox：复选框组件
 * - Pagination：分页组件
 * 
 * 权限配置：
 * - 数据市场可见：控制指标卡在数据市场中的可见性
 * - 指标卡可使用：控制用户对指标卡的使用权限
 * - 权限禁用：根据isDefaultShow字段控制权限修改能力
 * 
 * 样式特点：
 * - 搜索表单内联布局
 * - 操作按钮区域布局
 * - 表格数据展示布局
 * - 分页组件布局
 * - 对话框弹窗布局
 */

// ========== 组件导入 ==========
import TagSelector from "./TagSelector.vue";
import DialogSelector from "@/views/system/role/components/DialogSelector.vue";
import {useRoleAuth} from './RoleAuth.js';
import {defineExpose} from "vue";

// ========== 权限类型定义 ==========
const authType = ref('index'); // 指标卡权限类型

// ========== 使用角色权限管理Hook ==========
/**
 * 使用角色权限管理Hook
 * 提供指标卡权限管理的所有功能方法
 */
const {
  dialogSelectorRef, // 对话框引用
  defaultSort, // 默认排序配置
  queryParams, // 查询参数
  curPageData, // 当前页数据
  totalRows, // 总行数
  handleSortChange, // 排序变化处理
  showSelectDialog, // 显示选择对话框
  labelChangeHandler, // 标签变化处理
  queryDataHandler, // 数据查询处理
  selectSubmitHandler, // 选择提交处理
  doPagination, // 分页处理
  deleteRow, // 删除行
  getSaveModel, // 获取保存模型
  authChangeHandler // 权限变化处理
} = useRoleAuth(authType.value);

/**
 * 暴露方法给父组件
 * @description 暴露获取保存模型的方法，供父组件调用
 */
defineExpose({
  getSaveModel
})
</script>

<style scoped lang="scss">
/**
 * 指标卡权限管理页面样式
 * 使用scoped样式，确保样式只对当前组件生效
 */
</style>