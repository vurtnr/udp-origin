<template>
  <!-- 标题卡片组件：显示页面标题和描述信息 -->
  <TitleCard :use-title="route.meta.title" title-desc="用户登录平台日志记录"></TitleCard>
  
  <!-- 用户登录日志监控页面主容器 -->
  <div class="user-table merge-panel">
    <!-- 搜索区域 - 使用过渡动画控制显示/隐藏 -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="search" v-show="showSearch">
        <!-- 登录日志查询表单 -->
        <el-form :model="queryParams" ref="queryFormRef" :inline="true">
          <!-- 工号查询条件 -->
          <el-form-item label="工号" prop="userNum">
            <el-input 
              v-model="queryParams.userNum" 
              placeholder="请输入工号" 
              clearable 
              style="width: 160px;" 
              @keyup.enter="handleQuery" 
            />
          </el-form-item>
          
          <!-- 姓名查询条件 -->
          <el-form-item label="姓名" prop="userName">
            <el-input 
              v-model="queryParams.userName" 
              placeholder="请输入姓名" 
              clearable 
              style="width: 160px;" 
              @keyup.enter="handleQuery" 
            />
          </el-form-item>
          
          <!-- 登录IP地址查询条件 -->
          <el-form-item label="登录IP地址" prop="ipaddr">
            <el-input 
              v-model="queryParams.ipaddr" 
              placeholder="请输入登录IP地址" 
              clearable 
              style="width: 160px;" 
              @keyup.enter="handleQuery" 
            />
          </el-form-item>
          
          <!-- 登录状态查询条件 -->
          <el-form-item label="登录状态" prop="status">
            <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 160px">
              <el-option label="全部" value="" />
              <el-option 
                v-for="dict in sys_common_status" 
                :key="dict.value" 
                :label="dict.label" 
                :value="dict.value" 
              />
            </el-select>
          </el-form-item>
          
          <!-- 操作时间范围查询条件 -->
          <el-form-item label="操作时间">
            <el-date-picker
              v-model="dateRange"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :disabled-date="disableDateFn"
              style="width: 288px"
              :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
            ></el-date-picker>
          </el-form-item>
          
          <!-- 表单操作按钮组 -->
          <el-form-item class="form-btns">
            <!-- 重置按钮：清空表单和查询条件 -->
            <el-button @click="resetQuery"> 
              <svg-icon icon-class="restart-line" /> 重置 
            </el-button>
            <!-- 查询按钮：执行搜索操作 -->
            <el-button @click="handleQuery" type="primary"> 
              <svg-icon icon-class="search-line" /> 查询 
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <!-- 数据表格卡片容器 -->
    <el-card shadow="never">
      <!-- 卡片头部：操作按钮和工具栏 -->
      <template #header>
        <el-row>
          <el-col :span="1.5">
            <!-- 导出按钮：导出登录日志数据 -->
            <el-button @click="handleExport" v-hasPermi="['system:logininfor:export']" type="primary" plain>
              <svg-icon icon-class="download-line" style="font-size: 16px;margin-right: 4px;" /> 导出
            </el-button>
          </el-col>
          <!-- 右侧工具栏：控制搜索区域显示/隐藏 -->
          <right-toolbar @queryTable="getList" :search="false"></right-toolbar>
        </el-row>
      </template>

      <!-- 登录日志数据表格 -->
      <el-table 
        ref="loginInfoTableRef" 
        v-loading="loading" 
        :data="loginInfoList" 
        :default-sort="defaultSort" 
        @sort-change="handleSortChange"
      >
        <!-- 访问编号列 -->
        <el-table-column label="访问编号" prop="infoId" show-overflow-tooltip />
        <!-- 工号列 -->
        <el-table-column label="工号" prop="userNum" />
        <!-- 姓名列 -->
        <el-table-column label="姓名" prop="userName" />
        <!-- 组织机构列 -->
        <el-table-column label="组织机构" prop="deptName" show-overflow-tooltip>
          <template #default="scope">
            <span>{{ scope.row.deptName ?? '-' }}</span>
          </template>
        </el-table-column>
        <!-- 邮箱列 -->
        <el-table-column label="邮箱" prop="email" width="180" show-overflow-tooltip />
        <!-- 登录IP地址列 -->
        <el-table-column label="登录IP地址" prop="ipaddr" show-overflow-tooltip />
        <!-- 登录状态列：使用字典标签显示 -->
        <el-table-column label="登录状态" prop="status">
          <template #default="scope">
            <dict-tag :options="sys_common_status" :value="scope.row.status" />
          </template>
        </el-table-column>
        <!-- 操作方式列 -->
        <el-table-column label="操作方式" prop="operType" />
        <!-- 操作时间列：支持自定义排序 -->
        <el-table-column
          label="操作时间"
          prop="loginTime"
          :show-overflow-tooltip="true"
          sortable="custom"
          :sort-orders="['ascending', 'descending', null]"
          width="180"
        >
          <template #default="scope">
            <span>{{ parseTime(scope.row.loginTime) }}</span>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页组件 -->
      <pagination 
        v-show="total > 0" 
        :total="total" 
        v-model:page="queryParams.pageNum" 
        v-model:limit="queryParams.pageSize" 
        @pagination="getList" 
      />
    </el-card>
  </div>
</template>

<script setup name="Logininfor" lang="ts">
/**
 * 用户登录日志监控页面脚本部分
 * 使用 Vue 3 Composition API 和 TypeScript
 * 主要功能：监控和管理用户登录平台的所有日志记录
 */

// 导入依赖模块和类型定义
import { list } from "@/api/monitor/loginInfo"; // 获取登录日志列表的API接口
import { ComponentInternalInstance } from "vue"; // Vue组件内部实例类型
import { LoginInfoQuery, LoginInfoVO } from "@/api/monitor/loginInfo/types"; // 登录日志查询参数和VO类型
import { DateModelType, ElForm, ElTable } from 'element-plus'; // Element Plus 类型定义

// 获取全局代理实例和路由信息
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_common_status } = toRefs<any>(proxy?.useDict("sys_common_status")); // any - 通用状态字典对象，用于状态显示
const route = useRoute(); // 获取当前路由信息

// 响应式数据定义
const loginInfoList = ref<LoginInfoVO[]>([]); // 登录日志数据列表
const loading = ref(true); // 加载状态标识
const showSearch = ref(true); // 搜索区域显示状态
const total = ref(0); // 总记录数
const dateRange = ref<[DateModelType,DateModelType]>(['', '']); // 日期范围选择器
const defaultSort = ref<any>({ prop: "loginTime", order: null }); // any - 默认排序配置对象

// 组件引用
const queryFormRef = ref(ElForm); // 查询表单引用
const loginInfoTableRef = ref(ElTable); // 数据表格引用

// 查询参数对象
const queryParams = ref<LoginInfoQuery>({
    pageNum: 1,      // 页码
    pageSize: 10,    // 每页显示数量
    ipaddr: '',      // IP地址
    userNum: '',     // 工号
    userName: '',    // 姓名
    status: '',      // 登录状态
    startTime: '',   // 开始时间
    endTime: '',     // 结束时间
    timeOrder: '',   // 时间排序方式
});

/**
 * 日期选择器禁用函数
 * 限制用户只能选择今天之前的日期
 * @param time - 被检查的日期时间对象
 * @returns boolean - true表示禁用该日期，false表示可选
 */
const disableDateFn = (time:any) => { // any - 日期时间对象
  return time.getTime() > new Date().getTime();
}

/**
 * 获取登录日志列表数据
 * 执行以下操作：
 * 1. 设置加载状态为true
 * 2. 处理日期范围参数
 * 3. 调用API获取数据
 * 4. 更新表格数据和总记录数
 * 5. 设置加载状态为false
 */
const getList = async () => {
    loading.value = true;
    
    // 处理日期范围参数，将日期范围数组转换为开始和结束时间字符串
    queryParams.value.startTime = dateRange.value ? dateRange.value[0] : '';
    queryParams.value.endTime = dateRange.value ? dateRange.value[1] : '';
    
    // 异步获取登录日志数据
    const res = await list(queryParams.value);
    
    // 更新数据
    loginInfoList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

/**
 * 搜索按钮操作
 * 重置页码为1并重新获取数据
 */
const handleQuery = () => {
    queryParams.value.pageNum = 1;
    getList();
}

/**
 * 重置按钮操作
 * 执行以下操作：
 * 1. 清空日期范围选择器
 * 2. 重置表单字段
 * 3. 重置页码为1
 * 4. 恢复默认排序
 */
const resetQuery = () => {
    dateRange.value = ['', ''];
    queryFormRef.value.resetFields();
    queryParams.value.pageNum = 1;
    loginInfoTableRef.value.sort(defaultSort.value.prop, defaultSort.value.order);
}

/**
 * 表格排序变化事件处理
 * 根据用户选择的排序方式更新查询参数并重新获取数据
 * @param column - 排序列配置对象
 */
const handleSortChange = (column: any) => { // any - 排序列配置对象
  let value = null;
  
    if(column.order === 'ascending') {
      value = 0; // 升序
    } else if(column.order === 'descending') {
      value = 1; // 降序
    }
    
    // 更新排序参数并重新获取数据
    queryParams.value.timeOrder = value;
    getList();
}

/**
 * 导出按钮操作
 * 导出当前查询条件下的登录日志数据为Excel文件
 */
const handleExport = () => {
    // 调用下载方法，传递当前查询参数作为下载配置
    proxy?.download("monitor/logininfor/export", {
        ...queryParams.value,
    }, `config_${new Date().getTime()}.xlsx`);
}

/**
 * 组件挂载后执行的生命周期钩子
 * 自动调用getList方法获取初始数据
 */
onMounted(() => {
    getList();
})
</script>

<style scoped>
/* 样式部分 - 使用scoped作用域样式 */

/* 
  用户登录日志监控页面样式容器
  user-table：用户表格页面通用样式类
  merge-panel：合并面板样式类，用于统一的布局和间距
  
  样式特点：
  - 使用响应式布局适配不同屏幕尺寸
  - Element Plus组件样式集成
  - 支持搜索区域的动画过渡效果
  - 使用scoped确保样式仅作用于当前组件
  - 支持表格排序和分页的交互样式
*/
</style>