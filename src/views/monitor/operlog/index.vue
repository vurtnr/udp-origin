<template>
  <!-- 操作日志监控页面主容器 -->
  <div class="index-page-data">
    <!-- 页面顶部标题区域 -->
    <div class="top">
      <!-- 页面标题：动态获取路由元信息中的标题 -->
      <h1>{{ route.meta.title }}</h1>
      <!-- 页面描述：说明操作日志功能用途 -->
      <p>用户操作平台功能日志记录</p>
    </div>
    
    <!-- 操作日志监控页面主容器 -->
    <div class="user-table merge-panel">
      <!-- 搜索区域 - 使用过渡动画控制显示/隐藏 -->
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div class="search" v-show="showSearch">
          <!-- 操作日志查询表单 -->
          <el-form :model="queryParams" ref="queryFormRef" :inline="true">
            <!-- 工号查询条件 -->
            <el-form-item label="工号" prop="userName">
              <el-input 
                v-model="queryParams.userName" 
                placeholder="请输入工号" 
                clearable 
                style="width: 160px;" 
                @keyup.enter="handleQuery" 
              />
            </el-form-item>
            
            <!-- 姓名查询条件 -->
            <el-form-item label="姓名" prop="nickName">
              <el-input 
                v-model="queryParams.nickName" 
                placeholder="请输入姓名" 
                clearable 
                style="width: 160px;" 
                @keyup.enter="handleQuery" 
              />
            </el-form-item>
            
            <!-- 操作页面查询条件 -->
            <el-form-item label="操作页面" prop="title">
              <el-input 
                v-model="queryParams.title" 
                placeholder="请输入操作页面" 
                clearable 
                style="width: 160px;" 
                @keyup.enter="handleQuery" 
              />
            </el-form-item>
            
            <!-- 操作类型查询条件：使用字典数据 -->
            <el-form-item label="操作类型" prop="businessType">
              <el-select v-model="queryParams.businessType" placeholder="请选择操作类型" clearable style="width: 160px">
                <el-option 
                  v-for="dict in sys_oper_type" 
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
          </el-form>
        </div>
      </transition>

      <!-- 操作日志数据卡片容器 -->
      <el-card shadow="never">
        <!-- 卡片头部：操作按钮和工具栏 -->
        <template #header>
          <el-row>
            <!-- 右侧工具栏区域：包含重置、查询按钮和搜索区域控制 -->
            <div class="right-con-group">
              <div class="form-btns">
                <!-- 重置按钮：清空表单和查询条件 -->
                <el-button @click="resetQuery"> 
                  <svg-icon icon-class="restart-line" /> 重置 
                </el-button>
                <!-- 查询按钮：执行搜索操作 -->
                <el-button @click="handleQuery" type="primary"> 
                  <svg-icon icon-class="search-line" /> 查询 
                </el-button>
              </div>
              <!-- 右侧工具栏：控制搜索区域显示/隐藏 -->
              <right-toolbar 
                v-model:showSearch="showSearch" 
                @queryTable="getList" 
                :search="false"
              ></right-toolbar>
            </div>
          </el-row>
        </template>

        <!-- 操作日志数据表格 -->
        <el-table 
          ref="operLogTableRef" 
          v-loading="loading" 
          :data="operlogList" 
          :default-sort="defaultSort" 
          @sort-change="handleSortChange"
        >
          <!-- 日志编号列 -->
          <el-table-column label="日志编号" prop="operId" min-width="120" show-overflow-tooltip />
          
          <!-- 工号列 -->
          <el-table-column label="工号" prop="userNum" min-width="100" />
          
          <!-- 姓名列 -->
          <el-table-column label="姓名" prop="userName" min-width="100" />
          
          <!-- 操作页面列 -->
          <el-table-column label="操作页面" prop="title" min-width="120" show-overflow-tooltip />
          
          <!-- 操作类型列：使用字典标签显示 -->
          <el-table-column label="操作类型" prop="businessType" min-width="80">
            <template #default="scope">
              {{ getOperType(scope.row.businessType) }}
            </template>
          </el-table-column>
          
          <!-- 操作时间列：支持自定义排序 -->
          <el-table-column 
            label="操作时间" 
            prop="operTime" 
            min-width="140" 
            sortable="custom" 
            :sort-orders="['ascending', 'descending', null]"
          >
            <template #default="scope">
              <span>{{ parseTime(scope.row.operTime) }}</span>
            </template>
          </el-table-column>
          
          <!-- 操作列：提供查看详情功能 -->
          <el-table-column label="操作" fixed="right" width="80" class-name="small-padding fixed-width">
            <template #default="scope">
              <!-- 详细按钮：查看操作日志详细信息 -->
              <el-button 
                link 
                type="primary" 
                @click="handleView(scope.row)" 
                v-hasPermi="['monitor:operlog:query']"
              >详细</el-button>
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
      
      <!-- 操作日志详细对话框：展示完整操作信息 -->
      <el-dialog 
        title="操作日志详细" 
        class="sys-dialog oper" 
        v-model="dialog.visible" 
        width="880px" 
        append-to-body
      >
        <!-- 详细信息表单 -->
        <el-form :model="form">
          <el-form-item label="操作模块：">{{ form.title }}</el-form-item>
          <el-form-item label="请求地址：">{{ form.operUrl }}</el-form-item>
          <el-form-item label="登录信息：">{{ form.loingInfo }}</el-form-item>
          <el-form-item label="请求方式：">{{ form.requestMethod }}</el-form-item>
          <el-form-item label="操作方法：" class="more-width">{{ form.method }}</el-form-item>
          <el-form-item label="请求参数：" class="full-width">{{form.operParam}}</el-form-item>
          <el-form-item label="返回参数：" class="full-width">{{ form.jsonResult }}</el-form-item>
          <el-form-item label="操作状态：">{{ form.status }}</el-form-item>
          <el-form-item label="消耗时间：">{{ form.costTime }}毫秒</el-form-item>
          <el-form-item label="操作时间：">{{ parseTime(form.operTime) }}</el-form-item>
          <el-form-item label="异常信息：" v-if="form.status === 1">{{ form.errorMsg }}</el-form-item>
        </el-form>
        
        <!-- 对话框底部操作区域 -->
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="dialog.visible = false">关 闭</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup name="Operlog" lang="ts">
/**
 * 操作日志监控页面脚本部分
 * 使用 Vue 3 Composition API 和 TypeScript
 * 主要功能：监控和管理用户操作平台功能的日志记录，提供详细查询和导出功能
 */

// 导入依赖模块和类型定义
import { list, detail } from '@/api/monitor/operlog'; // 获取操作日志列表和详情的API接口
import { ComponentInternalInstance } from 'vue'; // Vue组件内部实例类型
import { OperLogForm, OperLogQuery, OperLogVO } from '@/api/monitor/operlog/types'; // 操作日志相关类型定义
import { DateModelType, ElForm, ElTable } from 'element-plus'; // Element Plus 类型定义

// 获取全局代理实例、路由信息和字典数据
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_oper_type } = toRefs<any>(proxy?.useDict("sys_oper_type")); // any - 操作类型字典对象，用于操作类型显示
const route = useRoute(); // 获取当前路由信息

// 响应式数据定义
const operlogList = ref<OperLogVO[]>([]); // 操作日志数据列表
const loading = ref(true); // 加载状态标识
const showSearch = ref(true); // 搜索区域显示状态
const total = ref(0); // 总记录数
const dateRange = ref<[DateModelType, DateModelType]>(['', '']); // 日期范围选择器
const defaultSort = ref<any>({ prop: "operTime", order: null }); // any - 默认排序配置对象

// 组件引用
const operLogTableRef = ref(ElTable); // 数据表格引用
const queryFormRef = ref(ElForm); // 查询表单引用

// 对话框状态管理
const dialog = reactive<DialogOption>({
    visible: false,  // 对话框显示状态
    title: ''        // 对话框标题
});

// 页面数据管理对象
const data = reactive<PageData<OperLogForm, OperLogQuery>>({
    // 表单数据：操作日志详细信息
    form: {
        operId: '',           // 操作日志ID
        tenantId: '',         // 租户ID
        title: '',            // 操作模块标题
        loingInfo: '',        // 登录信息
        businessType: 0,      // 业务类型
        businessTypes: undefined, // 业务类型集合
        method: '',           // 操作方法
        requestMethod: '',    // 请求方式
        operatorType: 0,      // 操作者类型
        operName: '',         // 操作名称
        deptName: '',         // 部门名称
        operUrl: '',          // 操作URL
        operIp: '',           // 操作IP
        operLocation: '',     // 操作地点
        operParam: '',        // 操作参数
        jsonResult: '',       // JSON返回结果
        status: 0,            // 操作状态
        errorMsg: '',         // 错误信息
        operTime: '',         // 操作时间
        costTime: 0           // 消耗时间
    },
    
    // 查询参数：操作日志查询条件
    queryParams: {
        pageNum: 1,      // 页码
        pageSize: 10,    // 每页显示数量
        userNum: '',     // 工号
        userName: '',    // 用户名
        businessType: '',// 业务类型
        title: '',       // 标题
        timeOrder: '',   // 时间排序
        startTime: '',   // 开始时间
        endTime: ''      // 结束时间
    },
    
    // 表单验证规则
    rules: {}
});

// 提取响应式数据
const { queryParams, form } = toRefs(data);

// 操作类型接口定义
interface OperType {
    label: string,        // 显示标签
    value: string,        // 值
    elTagType: string,    // Element Plus标签类型
    elTagClass: string    // Element Plus标签类名
}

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
 * 获取操作类型显示标签
 * 根据业务类型值从字典中查找对应的显示标签
 * @param businessType - 业务类型值
 * @returns string - 操作类型显示标签
 */
const getOperType = (businessType:string) => {
    const current = sys_oper_type.value.find((type:OperType) => type.value == businessType);
    return current?.label;
}

/**
 * 获取操作日志列表数据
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
    
    // 异步获取操作日志数据
    const res = await list(queryParams.value);
    
    // 更新数据
    operlogList.value = res.rows;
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
    operLogTableRef.value.sort(defaultSort.value.prop, defaultSort.value.order);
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
 * 详细按钮操作
 * 查看操作日志的详细信息
 * @param row - 操作日志记录对象
 */
const handleView = async(row: OperLogForm) => {
    // 调用API获取操作日志详细信息
    const res = await detail(row.operId);
    
    // 更新表单数据并显示对话框
    form.value = res;
    dialog.visible = true;
}

/**
 * 导出按钮操作
 * 导出当前查询条件下的操作日志数据为Excel文件
 */
const handleExport = () => {
    // 调用下载方法，传递当前查询参数作为下载配置
    proxy?.download("monitor/operlog/export", {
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

<style lang="scss" scoped>
/* 样式部分 - 使用SCSS预处理器和scoped作用域样式 */

/* 
  标题卡片样式
  operlog-title-card：操作日志页面专用标题卡片样式
  设置标题字体大小、行高、颜色等视觉效果
*/
:deep(.title-card){
  &.operlog-title-card{
    h5{
      line-height: 56px;
      font-family: "PingFangSC-Semibold", "PingFang SC Semibold", "PingFang SC";
      font-size: 24px;
      color: #171A1D;
      font-weight: 600;
    }
  }
}

/* 
  右侧工具栏容器样式
  right-con-group：右侧工具栏组合布局
  使用flexbox布局实现水平排列和居中对齐
*/
.right-con-group{
  display: flex;
  align-items: center;
  justify-content: end;
  width: 100%;
  
  // 顶部右侧按钮
  .top-right-btn{
    margin-left: 10px;
  }
}

/* 
  用户表格表单按钮样式
  .form-btns：表单操作按钮组定位样式
  相对于父容器进行绝对定位
*/
.user-table .form-btns{
  position: relative;
  right: 0;
  top: 0;
}

/* 
  操作日志页面样式说明
  
  样式特点：
  - 使用深度选择器 :deep() 穿透scoped样式限制
  - SCSS预处理器支持变量、嵌套、混合等特性
  - Flexbox布局实现响应式设计
  - 自定义字体和颜色系统
  - Element Plus组件样式集成
  - 支持表格排序和分页的交互样式
  
  布局结构：
  1. 页面主容器：包含标题区域和主内容区域
  2. 搜索区域：内联表单布局，支持多种查询条件
  3. 数据面板：表格展示操作日志信息和分页组件
  4. 详情对话框：模态窗口展示完整操作信息
*/
</style>