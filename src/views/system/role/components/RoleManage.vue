<template>
  <!-- ========== 角色管理搜索表单区域 ========== -->
  <div class="content-body__search">
    <!-- 角色查询表单，支持内联布局 -->
    <el-form ref="queryFormRef" :model="queryParams" :inline="true" @submit.prevent>
      <!-- 角色名称搜索输入框 -->
      <el-form-item label="角色名称" prop="roleName">
        <el-input
          v-model="queryParams.roleName"
          placeholder="请输入角色名称"
          clearable
          style="width: 160px"
          @blur="getRoleList"
          @clear="getRoleList"
          @keyup.enter="event=>event.target.blur()"
        />
      </el-form-item>

      <!-- 状态选择下拉框（隐藏显示） -->
      <el-form-item label="状态" prop="status" v-if="false">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          style="width: 160px"
          @change="getRoleList"
        >
          <el-option label="启用" value="0" />
          <el-option label="停用" value="1" />
        </el-select>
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
          @change="getRoleList"
        ></el-date-picker>
      </el-form-item>

      <!-- 更新时间范围选择器 -->
      <el-form-item label="更新时间">
        <el-date-picker
          v-model="queryParams.updateTimeRange"
          value-format="YYYY-MM-DD"
          type="daterange"
          @change="getRoleList"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 240px"
        ></el-date-picker>
      </el-form-item>

      <!-- 查询和重置按钮（已注释掉） -->
      <!-- <el-form-item class="form-btns">
        <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
        <el-button @click="getRoleList" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
      </el-form-item> -->
    </el-form>

    <!-- ========== 操作按钮区域 ========== -->
    <div class="left">
      <!-- 新增角色按钮 -->
      <el-button type="primary" @click="handleAdd()">
        <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
      </el-button>
    </div>

    <!-- ========== 角色数据表格区域 ========== -->
    <!-- 角色管理表格，支持行展开和排序功能 -->
    <el-table
      ref="roleTableRef"
      row-key="roleIdStr"
      v-loading="loading"
      :data="roleList"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
      :expand-row-keys="expandRowKeys"
    >
      <!-- 角色名称列 -->
      <el-table-column label="角色名称" prop="roleName" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          {{scope.row.roleName}}<span v-if="scope.row.isDefault === '1'">(默认)</span>
        </template>
      </el-table-column>

      <!-- 角色组列（已注释掉） -->
      <!-- <el-table-column label="角色组" prop="roleCode" width="120" show-overflow-tooltip /> -->

      <!-- 角色描述列 -->
      <el-table-column label="角色描述" prop="remark" min-width="180" show-overflow-tooltip />

      <!-- 状态列（已注释掉） -->
<!--      <el-table-column label="状态" prop="status" width="120">
        <template #default="scope">
          <span style="padding-right:4px">{{ scope.row.status=='0'?'启用':'停用' }}</span>
          <el-switch
            v-model="scope.row.status"
            size="small"
            active-value="0"
            inactive-value="1"
            @change="handleStatusChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="角色有效期" min-width="180">
        <template #default="scope">
          {{scope.row.expiryType=='1'?'长期有效':scope.row.expiryTime}}
        </template>
      </el-table-column>-->

      <!-- 创建时间列 -->
      <el-table-column label="创建时间" prop="createTime" sortable="custom" :sort-orders="['descending', 'ascending']" min-width="180"></el-table-column>

      <!-- 更新时间列 -->
      <el-table-column label="更新时间" prop="updateTime" sortable="custom" :sort-orders="['descending', 'ascending']" min-width="180"></el-table-column>

      <!-- 操作列 -->
      <el-table-column fixed="right" label="操作" width="300">
        <template #default="scope">
          <!-- 修改按钮 -->
          <el-button link type="primary" @click="handleUpdate(scope.row)" v-hasPermi="['system:role:edit']">修改</el-button>
          <!-- 删除按钮 -->
          <el-button link type="danger" @click="handleDelete(scope.row)" v-hasPermi="['system:role:remove']">删除</el-button>
          <!-- 分配用户按钮 -->
          <el-button link type="primary" @click="handleAuthUser(scope.row)" v-hasPermi="['system:role:edit']">分配用户</el-button>
          <!-- 同步用户按钮 -->
          <el-button link type="primary" @click="syncRoleUser(scope.row)" v-hasPermi="['system:role:edit']">同步</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
/**
 * 角色管理主页面组件
 * @description 提供角色的查询、新增、编辑、删除和用户分配功能
 * 支持角色信息的管理、用户分配、同步操作等完整角色生命周期管理
 * @author 系统自动生成
 * @date 2024年
 *
 * 功能特性：
 * 1. 角色查询：支持角色名称、状态、创建时间和更新时间的查询过滤
 * 2. 角色管理：支持角色的新增、编辑、删除和状态变更操作
 * 3. 用户分配：支持为角色分配用户和用户同步操作
 * 4. 表格展示：支持角色信息的表格展示和操作按钮
 * 5. 排序功能：支持按创建时间和更新时间进行排序
 * 6. 行展开：支持角色行的展开显示更多详细信息
 * 7. 权限控制：支持基于角色的权限控制（按钮级权限）
 * 8. 批量操作：支持角色的批量查询和操作功能
 *
 * 组件属性：
 * - 无外部Props传入
 *
 * 组件引用：
 * - queryFormRef：查询表单组件引用
 * - roleTableRef：角色表格组件引用
 *
 * 事件处理：
 * - handleAdd：新增角色事件处理
 * - handleUpdate：编辑角色事件处理
 * - handleDelete：删除角色事件处理
 * - handleAuthUser：分配用户事件处理
 * - syncRoleUser：同步用户事件处理
 * - handleStatusChange：状态变更事件处理
 * - handleSortChange：表格排序变化事件处理
 * - resetQuery：重置查询事件处理
 *
 * 数据字段：
 * - roleList：角色列表数据
 * - queryParams：查询参数对象
 * - loading：加载状态标识
 * - total：总记录数
 * - expandRowKeys：表格展开的行键值数组
 * - defaultSort：默认排序配置
 *
 * 表单管理：
 * - 角色名称：支持关键词搜索和清除
 * - 状态：支持启用/停用状态选择（隐藏）
 * - 创建时间：支持日期范围选择器
 * - 更新时间：支持日期范围选择器
 *
 * 数据交互：
 * - 角色列表查询API
 * - 角色状态变更API
 * - 角色删除API
 * - 用户同步API
 *
 * 状态管理：
 * - 加载状态管理
 * - 表格展开状态管理
 * - 表单查询状态管理
 *
 * API接口：
 * - listRole：获取角色列表数据
 * - delRole：删除角色数据
 * - changeRoleStatus：变更角色状态
 * - syncRoleUserToYongHong：同步角色用户数据
 *
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus UI组件库
 * - 响应式数据管理
 * - 事件驱动架构
 * - 权限控制集成
 *
 * 交互功能：
 * - 角色搜索表单操作
 * - 角色表格展示和操作
 * - 角色行展开功能
 * - 角色状态切换
 * - 用户分配对话框
 *
 * 依赖组件：
 * - ElForm：表单组件
 * - ElInput：输入框组件
 * - ElSelect：选择器组件
 * - ElDatePicker：日期选择器组件
 * - ElButton：按钮组件
 * - ElTable：表格组件
 * - ElSwitch：开关组件
 * - SvgIcon：图标组件
 *
 * 权限配置：
 * - system:role:edit：角色编辑权限
 * - system:role:remove：角色删除权限
 *
 * 样式特点：
 * - 搜索表单内联布局
 * - 操作按钮区域布局
 * - 角色表格展示布局
 * - 行展开内容布局
 * - 权限控制按钮布局
 */

// ========== API接口导入 ==========
import {delRole, listRole, changeRoleStatus, syncRoleUserToYongHong} from '@/api/system/role/index'

// ========== 全局对象获取 ==========
const { proxy } = getCurrentInstance(); // 获取当前组件实例
const router = useRouter(); // 获取路由器实例

// ========== 组件引用 ==========
const queryFormRef = ref(null); // 查询表单组件引用
const roleTableRef = ref(null); // 角色表格组件引用

// ========== 表格控制状态 ==========
/**
 * 表格行展开的键值数组
 * @description 控制哪些行处于展开状态
 */
const expandRowKeys = ref([]);

// ========== 表格数据存储 ==========
/**
 * 默认排序配置
 * @description 设置表格的默认排序字段和方向
 */
const defaultSort = ref({ prop: "", order: "" });

/**
 * 角色列表数据
 * @description 存储查询到的角色数据
 */
const roleList = ref([]);

/**
 * 加载状态标识
 * @description 控制数据加载时的显示状态
 */
const loading = ref(true)

/**
 * 总记录数
 * @description 用于分页显示总数据量
 */
const total = ref(0)

// ========== 查询参数 ==========
/**
 * 角色查询参数对象
 * @description 存储角色查询的条件参数
 */
const queryParams = ref({
  roleName: '', // 角色名称
  status: '', // 状态
  orderBy: '', // 排序字段
  orderType: '', // 排序类型
  createTimeRange:[], // 创建时间范围
  updateTimeRange:[], // 更新时间范围
});

/**
 * 获取角色列表数据
 * @description 根据查询条件获取角色数据列表
 */
const getRoleList = async () => {
  loading.value = true; // 显示加载状态

  // 深拷贝查询参数，避免修改原始对象
  const params = JSON.parse(JSON.stringify(queryParams.value));

  // 处理创建时间范围参数
  if(queryParams.value.createTimeRange!=null&&queryParams.value.createTimeRange.length>0){
    params.createTimeStart = queryParams.value.createTimeRange[0];
    params.createTimeEnd = queryParams.value.createTimeRange[1];
  }else{
    params.createTimeStart='';
    params.createTimeEnd='';
  }

  // 处理更新时间范围参数
  if(queryParams.value.updateTimeRange!=null&&queryParams.value.updateTimeRange.length>0){
    params.updateTimeStart = queryParams.value.updateTimeRange[0];
    params.updateTimeEnd = queryParams.value.updateTimeRange[1];
  }else{
    params.updateTimeStart='';
    params.updateTimeEnd='';
  }

  // 删除原始的范围数组参数
  delete params.createTimeRange;
  delete params.updateTimeRange;

  // 调用API获取角色列表
  const res = await listRole(params);
  roleList.value = res.data;
  loading.value = false; // 隐藏加载状态

  // 设置默认展开的行（已注释掉）
  // expandRowKeys.value = res.data.map(item => item.roleIdStr);
}

/**
 * 重置查询条件
 * @description 清空查询表单和参数，重新获取数据
 */
const resetQuery = () => {
  queryFormRef.value.resetFields(); // 重置表单字段
  queryParams.value.createTimeRange = []; // 清空创建时间范围
  queryParams.value.updateTimeRange = []; // 清空更新时间范围
  getRoleList(); // 重新获取数据
}

/**
 * 新增角色处理
 * @description 跳转到角色新增页面
 */
const handleAdd = () => {
  router.push("/system/role/handle/add");
}

/**
 * 删除角色处理
 * @param {Object} row 要删除的角色行数据
 * @description 删除指定的角色，包含业务逻辑校验
 */
const handleDelete = async (row) => {
  // 检查是否有子角色
  if(row.children!=null){
    proxy?.$modal.msgError('该角色下有子角色，不能删除');
    return;
  }

  // 确认删除操作
  await proxy?.$modal.confirm('是否确认删除名称为"' + row.roleName + '"的角色？');

  // 执行删除操作
  const res = await delRole(row.roleId);
  if(res.code == 200){
    proxy?.$modal.msgSuccess('删除成功');
    getRoleList(); // 重新获取数据
  }
}

/**
 * 同步天玑角色的用户到永洪
 * @param {Object} row 当前角色行数据
 * @description 同步角色用户数据到永洪系统，解决用户不同步问题
 */
const syncRoleUser = async (row) => {
  const res = await syncRoleUserToYongHong(row.roleId);
  if(res.code == 200){
    proxy?.$modal.msgSuccess('同步成功');
    getRoleList(); // 重新获取数据
  }
}

/**
 * 角色状态变更处理
 * @param {Object} row 当前角色行数据
 * @description 处理角色启用/停用状态变更
 */
const handleStatusChange = async (row) => {
  if(!row.status) return;

  let text = row.status === "0" ? "启用" : "停用";
  try {
    // 确认状态变更操作
    await proxy?.$modal.confirm('是否确认' + text + row.roleName + '角色?');

    // 调用API变更状态
    await changeRoleStatus(row.roleId, row.status);
    proxy?.$modal.msgSuccess(text + "成功");
  } catch {
    // 状态变更失败时恢复原状态
    row.status = row.status === "0" ? "1" : "0";
  }
}

/**
 * 表格排序变化处理
 * @param {Object} column 排序列信息
 * @description 处理表格列排序变化，更新查询参数
 */
const handleSortChange = (column) => {
  // 处理创建时间排序
  if(column.prop=='createTime'){
    queryParams.value.orderBy = 'create_time'
  }
  // 处理更新时间排序
  if(column.prop=='updateTime'){
    queryParams.value.orderBy = 'update_time'
  }

  // 设置排序类型（升序/降序）
  queryParams.value.orderType = column.order === 'ascending' ? 'asc':'desc';
  getRoleList(); // 重新获取数据
}

/**
 * 编辑角色处理
 * @param {Object} row 当前角色行数据
 * @description 跳转到角色编辑页面
 */
const handleUpdate = (row) => {
  router.push("/system/role/handle/edit/"+row.roleId);
}

/**
 * 分配用户处理
 * @param {Object} row 当前角色行数据
 * @description 跳转到角色用户分配页面
 */
const handleAuthUser = (row) => {
  // 将角色数据存储到本地存储，供后续页面使用
  localStorage.setItem('ROLE_MANA_ROW_DATA',JSON.stringify(row))
  router.push("/system/role-auth/user/" + row.roleId);
}

// ========== 组件生命周期 ==========
/**
 * 组件挂载时执行
 * @description 初始化时获取角色列表数据
 */
onMounted(() => {
  getRoleList();
});
</script>
