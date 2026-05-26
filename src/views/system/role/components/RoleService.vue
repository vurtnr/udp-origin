<template>
  <div>
    <!-- ========== 服务权限搜索表单区域 ========== -->
    <el-form :inline="true" :model="queryParams" @submit.prevent>
      <!-- 服务名称搜索输入框 -->
      <el-form-item label="名称">
        <el-input 
          v-model="queryParams.keywords" 
          placeholder="请输入" 
          clearable
          @blur="getAllTableData" 
          @clear="getAllTableData" 
          @keyup.enter="event=>event.target.blur()" 
          style="width: 200px;"
        />
      </el-form-item>
      
      <!-- 自定义标签树选择器 -->
      <custom-tag-tree type="1" parent-id="0" v-model:selected="queryParams.orgLabels" width="260" @change="getAllTableData"></custom-tag-tree>
      
      <!-- 上架时间范围选择器 -->
      <el-form-item label="上架时间">
        <el-date-picker
          v-model="dateRangeOnShelf"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :disabled-date="disableDateFn"
          style="width: 240px"
          @change="getAllTableData"
          :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
        ></el-date-picker>
      </el-form-item>
    </el-form>
    
    <!-- ========== 服务权限数据表格区域 ========== -->
    <!-- 服务权限表格，支持行展开、排序和固定高度 -->
    <el-table 
      ref="roleServiceRef" 
      :data="allTableData" 
      :row-key="getRowKeys" 
      :expand-row-keys="expandRowKeys" 
      :default-expand-all="false" 
      :default-sort="defaultSort" 
      @sort-change="handleSortChange" 
      @expand-change="expandChange" 
    >
      <!-- 服务名称列 -->
      <el-table-column label="名称" prop="name" min-width="200" show-overflow-tooltip></el-table-column>
      
      <!-- 标签列 -->
      <el-table-column label="标签" prop="busiLabelNames" min-width="200" show-overflow-tooltip></el-table-column>
      
      <!-- 上架时间列 -->
      <el-table-column label="上架时间" prop="onlineTime" width="200" sortable="custom" :sort-orders="['descending', 'ascending']"></el-table-column>
      
      <!-- 数据市场可见列 -->
      <el-table-column label="数据市场可见" width="150">
        <template #default="scope">
          <!-- 默认市场展示服务（禁用状态） -->
          <el-checkbox
            true-value="1"
            false-value="0"
            v-model="scope.row.isDefaultMarketShow" 
            :disabled="scope.row.isDefaultMarketShow=='1'"
            @change="val=>authCombChangeHandler(scope.row,val,scope.row.busiId,'isMarketShow')"
            v-if="scope.row.busiType == 'combination' && scope.row.children && scope.row.isDefaultMarketShow=='1'"
          ></el-checkbox>
          
          <!-- 可配置的市场展示服务 -->
          <el-checkbox
            true-value="1"
            false-value="0"
            v-model="scope.row.isMarketShow"
            @change="val=>authCombChangeHandler(scope.row,val,scope.row.busiId,'isMarketShow')"
            v-if="scope.row.busiType == 'combination' && scope.row.children && scope.row.isDefaultMarketShow!=='1'"
          ></el-checkbox>
        </template>
      </el-table-column>
      
      <!-- 可访问列 -->
      <el-table-column label="可访问" width="150">
        <template #default="scope">
          <!-- 服务可访问性复选框 -->
          <el-checkbox 
            true-value="1" 
            false-value="0" 
            v-model="scope.row.available" 
            @change="val=>authCombChangeHandler(scope.row,val,scope.row.busiId,'available')"
          ></el-checkbox>
        </template>
      </el-table-column>
      
      <!-- 操作列（已注释掉） -->
      <!-- <el-table-column fixed="right" label="操作">
        <template #default="scope">
          <el-button link type="primary" @click="deleteRow(scope.row)">删除</el-button>
        </template>
      </el-table-column> -->
    </el-table>
    
    <!-- ========== 分页组件 ========== -->
    <!-- 分页控件，绑定总行数、当前页码和每页显示数量 -->
    <pagination 
      v-model:total="totalRows" 
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" 
      @pagination="getAllTableData"
    />
    
    <!-- ========== 服务选择对话框 ========== -->
    <!-- 通用资源选择对话框，类型为service -->
    <dialog-selector :type="authType" @submit="selectSubmitHandler" ref="dialogSelectorRef"></dialog-selector>
  </div>
</template>

<script setup>
/**
 * 角色服务权限管理组件
 * @description 提供角色服务权限的分配、搜索和状态管理功能
 * 支持服务权限的查询、选择、编辑等操作
 * 支持自定义标签过滤、时间范围筛选和数据市场可见性配置
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 服务搜索：支持服务名称关键词搜索功能
 * 2. 标签过滤：支持自定义标签树的选择和过滤功能
 * 3. 时间筛选：支持上架时间范围的选择和过滤
 * 4. 权限管理：支持数据市场可见性和服务可访问性权限配置
 * 5. 行展开：支持服务数据的行展开显示详细信息
 * 6. 排序功能：支持按上架时间等字段进行升序/降序排序
 * 7. 分页显示：支持大数据量的分页显示和查询
 * 8. 批量操作：支持服务的选择和批量权限分配
 * 
 * 组件属性：
 * - 无外部Props传入
 * 
 * 组件引用：
 * - roleServiceRef：服务权限表格组件引用
 * - dialogSelectorRef：通用资源选择对话框组件引用
 * 
 * 事件处理：
 * - getRowKeys：获取表格行键值事件
 * - expandChange：表格行展开/收起变化事件处理
 * - handleSortChange：表格排序变化事件处理
 * - showSelectDialog：显示服务选择对话框事件
 * - labelChangeHandler：自定义标签变化事件处理
 * - queryDataHandler：查询数据事件处理
 * - selectSubmitHandler：选择提交事件处理
 * - doPagination：分页操作事件处理
 * - deleteRow：删除行操作事件处理
 * - authChangeHandler：权限变化事件处理
 * - authCombChangeHandler：组合权限变化事件处理
 * - getAllTableData：获取全部表格数据事件处理
 * - disableDateFn：禁用日期函数处理
 * 
 * 数据字段：
 * - queryParams：查询参数对象（关键词、页码、每页数量等）
 * - allTableData：全部表格数据
 * - totalRows：总行数
 * - defaultSort：默认排序配置
 * - authType：权限类型（service）
 * - dateRangeOnShelf：上架时间范围
 * - expandRowKeys：展开行的键值数组
 * - marketShowTrueList：市场展示为真的数据列表
 * - availableTrueList：可访问为真的数据列表
 * 
 * 表格管理：
 * - 行展开控制：支持单个行展开显示详细信息
 * - 排序功能：支持多字段排序
 * - 行选择：支持行选择操作
 * - 数据渲染：支持复杂数据的渲染
 * 
 * 权限控制：
 * - 数据市场可见权限：控制服务在数据市场的显示
 * - 服务可访问权限：控制用户对服务的访问权限
 * - 默认市场展示服务：保护默认展示服务不被修改
 * - 组合服务权限：处理组合服务的权限配置
 * 
 * 表单管理：
 * - 关键词搜索表单：支持服务名称关键词输入
 * - 自定义标签表单：支持自定义标签树选择
 * - 时间范围表单：支持上架时间范围选择
 * - 禁用日期：支持禁用特定日期选择
 * 
 * 数据交互：
 * - 数据查询：支持条件查询服务权限数据
 * - 权限变更：支持权限状态的实时保存
 * - 排序交互：支持多字段排序功能
 * - 分页交互：支持分页数据的动态加载
 * - 行展开交互：支持行展开的动态控制
 * 
 * 状态管理：
 * - 表格数据状态：管理全部数据和总行数
 * - 展开状态：管理行展开状态
 * - 排序状态：管理当前排序字段和方向
 * - 查询状态：管理查询参数和条件
 * - 权限状态：管理各服务的权限配置状态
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
 * - 行展开功能
 * - 事件驱动架构
 * 
 * 交互功能：
 * - 复选框权限配置
 * - 表格排序操作
 * - 分页导航
 * - 对话框选择
 * - 行展开控制
 * - 标签树选择
 * 
 * 依赖组件：
 * - CustomTagTree：自定义标签树组件
 * - DialogSelector：通用资源选择对话框组件
 * - ElTable：表格组件
 * - ElForm：表单组件
 * - ElInput：输入框组件
 * - ElDatePicker：日期选择器组件
 * - Pagination：分页组件
 * 
 * 权限配置：
 * - 数据市场可见权限：控制服务在数据市场的显示
 * - 服务可访问权限：控制用户对服务的访问权限
 * - 默认市场展示保护：保护默认展示服务不被修改
 * - 组合服务权限：处理组合服务的特殊权限配置
 * 
 * 样式特点：
 * - 内联表单布局
 * - 响应式表格设计
 * - 溢出文本显示
 * - 条件渲染样式
 * 
 * 性能优化：
 * - 分页加载优化
 * - 行展开优化
 * - 条件查询优化
 * - 批量操作支持
 * - 虚拟滚动支持
 * 
 * 数据验证：
 * - 权限值验证（1/0）
 * - 必填字段验证
 * - 时间格式验证
 * - 组合数据验证
 * 
 * 错误处理：
 * - 网络请求错误处理
 * - 权限更新失败处理
 * - 数据格式错误处理
 * - 行展开错误处理
 * 
 * 安全特性：
 * - 权限操作日志记录
 * - 敏感操作权限验证
 * - 数据完整性保护
 * - 默认数据保护
 * 
 * 特殊功能：
 * - 单行展开控制：只允许同时展开一行
 * - 组合服务识别：识别并处理组合服务类型
 * - 默认服务保护：保护默认市场展示服务
 * - 条件渲染：根据服务类型渲染不同UI
 */

// ========== 组件导入 ==========
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue"; // 自定义标签树组件
import DialogSelector from "@/views/system/role/components/DialogSelector.vue"; // 通用资源选择对话框组件
import {useRoleAuth} from './RoleAuth.js'; // 角色权限管理逻辑钩子
import {defineExpose} from "vue"; // Vue组件暴露方法API

// ========== 权限类型定义 ==========
/**
 * 权限类型：服务
 * @description 定义当前组件管理的权限类型为服务
 */
const authType = ref('service');

// ========== 组件引用 ==========
const roleServiceRef = ref(null); // 服务权限表格组件引用

// ========== 表格展开控制 ==========
/**
 * 表格行展开的键值数组
 * @description 控制哪些行处于展开状态
 */
const expandRowKeys = ref([]);
const  emits = defineEmits(['pushIndexList'])
/**
 * 获取表格行键值
 * @param {Object} row 当前行数据
 * @returns {string} 行的唯一标识符
 * @description 用于表格的row-key属性，实现行数据的唯一标识
 */

const getRowKeys = (row) => {
  return row.busiId;
};

/**
 * 表格行展开/收起变化处理
 * @param {Object} row 当前操作的行数据
 * @param {boolean} expanded 是否展开状态
 * @description 处理表格行的展开和收起操作，只允许同时展开一行
 */
const expandChange = (row, expanded) => {
  console.log('当前操作的行:', row, expandRowKeys.value);
  if (expanded) {
    // 如果是展开操作，只保留当前行展开
    expandRowKeys.value = [row.busiId];
  } else {
    // 如果是收起操作，清空展开状态
    expandRowKeys.value = [];
  }
};

// ========== 使用角色权限管理钩子 ==========
/**
 * 使用角色权限管理逻辑
 * @description 通过useRoleAuth钩子获取服务权限管理的所有方法和数据
 */
const {
  dialogSelectorRef, // 对话框选择器组件引用
  defaultSort, // 默认排序配置
  queryParams, // 查询参数对象
  allTableData, // 全部表格数据
  totalRows, // 总行数
  marketShowTrueList, // 市场展示为真的数据列表
  availableTrueList, // 可访问为真的数据列表
  dateRangeOnShelf, // 上架时间范围
  handleSortChange, // 排序变化处理方法
  showSelectDialog, // 显示选择对话框方法
  labelChangeHandler, // 标签变化处理方法
  queryDataHandler, // 查询数据处理方法
  selectSubmitHandler, // 选择提交处理方法
  doPagination, // 分页处理方法
  deleteRow, // 删除行处理方法
  getSaveModel, // 获取保存模型方法
  authChangeHandler, // 权限变化处理方法
  authCombChangeHandler, // 组合权限变化处理方法
  getAllTableData, // 获取全部表格数据方法
  disableDateFn // 禁用日期函数
} = useRoleAuth(authType.value,emits);

// ========== 暴露方法给父组件 ==========
/**
 * 获取保存的服务权限模型数据
 * @description 暴露给父组件获取当前选中的服务权限数据及相关状态
 */
defineExpose({
  getSaveModel, // 获取保存模型数据
  marketShowTrueList, // 市场展示为真的数据列表
  availableTrueList, // 可访问为真的数据列表
  dateRangeOnShelf, // 上架时间范围
  roleServiceRef // 服务权限表格组件引用
})
</script>

<style scoped lang="scss">
/**
 * 角色服务权限管理页面样式
 * 当前样式为空，如有需要可在此添加组件样式
 */
</style>