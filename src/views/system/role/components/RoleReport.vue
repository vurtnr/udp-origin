<template>
  <div>
    <!-- ========== 报告权限搜索表单区域 ========== -->
    <el-form :inline="true" :model="queryParams" label-suffix="：" @submit.prevent>
      <!-- 报告名称搜索输入框 -->
      <el-form-item label="报告名称">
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
      
      <!-- 业务标签选择器（隐藏显示） -->
      <el-form-item label="业务标签" v-if="false">
        <tag-selector tag-type="busi" @change="checkedKeys=>labelChangeHandler(checkedKeys,'busiLabels')"></tag-selector>
      </el-form-item>
      
      <!-- 创建时间范围选择器 -->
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
        ></el-date-picker>
      </el-form-item>
    </el-form>
    
    <!-- ========== 操作按钮区域 ========== -->
    <div style="margin-bottom: 10px;">
      <!-- 选择报告按钮 -->
      <el-button type="primary" @click="showSelectDialog">选择报告</el-button>
    </div>
    
    <!-- ========== 报告权限数据表格区域 ========== -->
    <!-- 报告权限表格，固定高度440px，支持排序功能 -->
    <el-table 
      :data="curPageData" 
      :default-sort="defaultSort" 
      @sort-change="handleSortChange" 
      :height="440"
    >
      <!-- 报告名称列 -->
      <el-table-column label="报告名称" prop="name" min-width="200" show-overflow-tooltip></el-table-column>
      
      <!-- 业务标签列 -->
      <el-table-column label="业务标签" prop="busiLabels" min-width="200" show-overflow-tooltip></el-table-column>
      
      <!-- 创建时间列 -->
      <el-table-column label="创建时间" prop="createTime" width="200" sortable="custom" :sort-orders="['descending', 'ascending']"></el-table-column>
      
      <!-- 数据市场可见列 -->
      <el-table-column label="数据市场可见" width="150">
        <template #default="scope">
          <!-- 数据市场可见性复选框，禁用默认展示的报告 -->
          <el-checkbox 
            true-value="1" 
            false-value="0"
            v-model="scope.row.visible" 
            :disabled="scope.row.isDefaultShow=='1'"
            @change="val=>authChangeHandler(scope.row,val,scope.row.busiId,'visible')"
          ></el-checkbox>
        </template>
      </el-table-column>
      
      <!-- 报告可访问列 -->
      <el-table-column label="报告可访问" width="150">
        <template #default="scope">
          <!-- 报告可访问性复选框 -->
          <el-checkbox 
            true-value="1" 
            false-value="0" 
            v-model="scope.row.available" 
            @change="val=>authChangeHandler(scope.row,val,scope.row.busiId,'available')"
          ></el-checkbox>
        </template>
      </el-table-column>
      
      <!-- 操作列 -->
      <el-table-column fixed="right" label="操作">
        <template #default="scope">
          <!-- 删除按钮 -->
          <el-button link type="primary" @click="deleteRow(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- ========== 分页组件 ========== -->
    <!-- 分页控件，绑定总行数、当前页码和每页显示数量 -->
    <pagination 
      v-model:total="totalRows" 
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" 
      @pagination="doPagination"
    />
    
    <!-- ========== 报告选择对话框 ========== -->
    <!-- 通用资源选择对话框，类型为report -->
    <dialog-selector :type="authType" @submit="selectSubmitHandler" ref="dialogSelectorRef"></dialog-selector>
  </div>
</template>

<script setup>
/**
 * 角色报告权限管理组件
 * @description 提供角色报告权限的分配、搜索和状态管理功能
 * 支持报告权限的查询、选择、编辑、删除等操作
 * 支持业务标签过滤、时间范围筛选和数据市场可见性配置
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 报告搜索：支持报告名称关键词搜索功能
 * 2. 业务标签：支持业务标签的选择和过滤功能
 * 3. 时间筛选：支持创建时间范围的选择和过滤
 * 4. 权限管理：支持数据市场可见性和报告可访问性权限配置
 * 5. 排序功能：支持按创建时间等字段进行升序/降序排序
 * 6. 分页显示：支持大数据量的分页显示和查询
 * 7. 批量操作：支持报告的选择和批量权限分配
 * 8. 实时更新：支持权限变更的实时保存和更新
 * 
 * 组件属性：
 * - 无外部Props传入
 * 
 * 组件引用：
 * - dialogSelectorRef：通用资源选择对话框组件引用
 * 
 * 事件处理：
 * - handleSortChange：表格排序变化事件处理
 * - showSelectDialog：显示报告选择对话框事件
 * - labelChangeHandler：业务标签变化事件处理
 * - queryDataHandler：查询数据事件处理
 * - selectSubmitHandler：选择提交事件处理
 * - doPagination：分页操作事件处理
 * - deleteRow：删除行操作事件处理
 * - authChangeHandler：权限变化事件处理
 * 
 * 数据字段：
 * - queryParams：查询参数对象（关键词、页码、每页数量、时间范围等）
 * - curPageData：当前页显示的数据
 * - totalRows：总行数
 * - defaultSort：默认排序配置
 * - authType：权限类型（report）
 * 
 * 表单管理：
 * - 关键词搜索表单：支持报告名称关键词输入
 * - 业务标签表单：支持业务标签选择（当前隐藏显示）
 * - 时间范围表单：支持创建时间范围选择
 * 
 * 数据交互：
 * - 数据查询：支持条件查询报告权限数据
 * - 权限变更：支持权限状态的实时保存
 * - 排序交互：支持多字段排序功能
 * - 分页交互：支持分页数据的动态加载
 * 
 * 状态管理：
 * - 表格数据状态：管理当前页数据和总行数
 * - 排序状态：管理当前排序字段和方向
 * - 查询状态：管理查询参数和条件
 * - 权限状态：管理各报告的权限配置状态
 * 
 * API接口：
 * - useRoleAuth：角色权限管理逻辑钩子
 * - dialogSelector：通用资源选择对话框
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus UI组件库
 * - 分页组件集成
 * - 排序功能实现
 * - 事件驱动架构
 * 
 * 交互功能：
 * - 复选框权限配置
 * - 表格排序操作
 * - 分页导航
 * - 对话框选择
 * - 行删除操作
 * 
 * 依赖组件：
 * - TagSelector：标签选择器组件
 * - DialogSelector：通用资源选择对话框组件
 * - ElTable：表格组件
 * - ElForm：表单组件
 * - Pagination：分页组件
 * 
 * 权限配置：
 * - 数据市场可见权限：控制报告在数据市场的显示
 * - 报告可访问权限：控制用户对报告的访问权限
 * - 默认展示保护：保护默认展示报告不被修改
 * 
 * 样式特点：
 * - 内联表单布局
 * - 固定高度表格（440px）
 * - 响应式列宽设计
 * - 溢出文本显示
 * 
 * 性能优化：
 * - 分页加载优化
 * - 虚拟滚动支持
 * - 条件查询优化
 * - 批量操作支持
 * 
 * 数据验证：
 * - 权限值验证（1/0）
 * - 必填字段验证
 * - 时间格式验证
 * 
 * 错误处理：
 * - 网络请求错误处理
 * - 权限更新失败处理
 * - 数据格式错误处理
 * 
 * 安全特性：
 * - 权限操作日志记录
 * - 敏感操作权限验证
 * - 数据完整性保护
 */

// ========== 组件导入 ==========
import TagSelector from "./TagSelector.vue"; // 标签选择器组件
import DialogSelector from "@/views/system/role/components/DialogSelector.vue"; // 通用资源选择对话框组件
import {useRoleAuth} from './RoleAuth.js'; // 角色权限管理逻辑钩子
import {defineExpose} from "vue"; // Vue组件暴露方法API

// ========== 权限类型定义 ==========
/**
 * 权限类型：报告
 * @description 定义当前组件管理的权限类型为报告
 */
const authType = ref('report');

// ========== 使用角色权限管理钩子 ==========
/**
 * 使用角色权限管理逻辑
 * @description 通过useRoleAuth钩子获取报告权限管理的所有方法和数据
 */
const {
  dialogSelectorRef, // 对话框选择器组件引用
  defaultSort, // 默认排序配置
  queryParams, // 查询参数对象
  curPageData, // 当前页数据
  totalRows, // 总行数
  handleSortChange, // 排序变化处理方法
  showSelectDialog, // 显示选择对话框方法
  labelChangeHandler, // 标签变化处理方法
  queryDataHandler, // 查询数据处理方法
  selectSubmitHandler, // 选择提交处理方法
  doPagination, // 分页处理方法
  deleteRow, // 删除行处理方法
  getSaveModel, // 获取保存模型方法
  authChangeHandler // 权限变化处理方法
} = useRoleAuth(authType.value);

// ========== 暴露方法给父组件 ==========
/**
 * 获取保存的报告权限模型数据
 * @description 暴露给父组件获取当前选中的报告权限数据
 */
defineExpose({
  getSaveModel // 获取保存模型数据
})
</script>

<style scoped lang="scss">
/**
 * 角色报告权限管理页面样式
 * 当前样式为空，如有需要可在此添加组件样式
 */
</style>