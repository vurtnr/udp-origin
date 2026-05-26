<template>
  <!-- 
  ====================================================================
  组织管理页面容器 (Organization Management Page Container)
  ====================================================================
  - 展示从HR系统同步的组织机构信息
  - 提供组织机构检索和查看功能
  - 不支持手动新增、修改、删除操作
  -->
  <!-- <TitleCard use-title="组织管理" title-desc="组织机构检索、查看"></TitleCard> -->
  
  <!-- 
  ====================================================================
  页面主体内容区域 (Page Main Content Area)
  ====================================================================
  - 包含页面标题和操作说明
  - 集成搜索表单和表格展示组件
  -->
  <div class="index-page-data">
    
    <!-- 
    ====================================================================
    页面标题区域 (Page Title Area)
    ====================================================================
    - 显示页面标题：从路由meta中获取
    - 提供功能说明文字
    -->
    <div class="top">
      <h1>{{ route.meta.title }}</h1>
      <p>展示从HR系统同步的组织机构信息，不支持手动新增、修改、删除</p>
    </div>
    
    <!-- 
    ====================================================================
    用户表格和搜索面板区域 (User Table and Search Panel Area)
    ====================================================================
    - 集成搜索表单和表格展示功能
    - 支持组织名称和编码的联合搜索
    -->
    <div class="user-table merge-panel">
      
      <!-- 
      ====================================================================
      搜索表单区域 (Search Form Area)
      ====================================================================
      - 支持展开/收起动画效果
      - 包含组织名称和编码搜索框
      - 提供重置和查询操作按钮
      -->
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div class="search-form" v-show="showSearch">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            
            <!-- 
            ====================================================================
            组织名称搜索项 (Organization Name Search Item)
            ====================================================================
            - 输入框类型：文本输入
            - 占位符：请输入
            - 支持回车键快速查询
            -->
            <el-form-item label="组织名称" prop="deptName">
              <el-input 
                v-model="queryParams.deptName" 
                placeholder="请输入" 
                style="width: 160px" 
                clearable 
                @keyup.enter="handleQuery" 
              />
            </el-form-item>
            
            <!-- 
            ====================================================================
            组织编码搜索项 (Organization Code Search Item)
            ====================================================================
            - 输入框类型：文本输入
            - 占位符：请输入
            - 支持回车键快速查询
            -->
            <el-form-item label="组织编码" prop="deptId">
              <el-input 
                v-model="queryParams.deptId" 
                placeholder="请输入" 
                style="width: 160px" 
                clearable 
                @keyup.enter="handleQuery" 
              />
            </el-form-item>
            
            <!-- 
            ====================================================================
            搜索操作按钮区域 (Search Action Buttons Area)
            ====================================================================
            - 重置按钮：清空搜索条件
            - 查询按钮：执行搜索操作
            -->
            <el-form-item class="form-btns">
              <el-button @click="resetQuery"> 
                <svg-icon icon-class="restart-line" /> 重置 
              </el-button>
              <el-button @click="handleQuery" type="primary"> 
                <svg-icon icon-class="search-line" /> 查询 
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </transition>
      
      <!-- 
      ====================================================================
      表格容器区域 (Table Container Area)
      ====================================================================
      - 卡片式布局展示表格数据
      - 包含表格工具栏和分页组件
      -->
      <el-card shadow="never">
        
        <!-- 
        ====================================================================
        表格工具栏区域 (Table Toolbar Area)
        ====================================================================
        - 包含展开/折叠按钮（已注释）
        - 集成右侧工具栏组件
        -->
        <template #header>
          <el-row :gutter="10">
            <!-- <el-col :span="1.5">
              <el-button plain @click="handleToggleExpandAll">
                <svg-icon icon-class="expand-up-down-line" style="font-size: 16px;margin-right: 4px;" />展开/折叠
              </el-button>
            </el-col> -->
            <right-toolbar :search="false" @queryTable="handleQuery"></right-toolbar>
          </el-row>
        </template>
        
        <!-- 
        ====================================================================
        组织信息表格 (Organization Information Table)
        ====================================================================
        - 支持树形数据展示
        - 懒加载子级数据
        - 可展开/折叠显示
        -->
        <el-table
          v-loading="loading"
          :data="deptList"
          :expand-row-keys="expandKeys"
          row-key="id"
          :lazy="lazyLoad"
          :load="loadDeptList"
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
          ref="deptTableRef"
          :key="tableKey"
          :height="440"
        >
          
          <!-- 
          ====================================================================
          组织名称列 (Organization Name Column)
          ====================================================================
          - 支持长名称的tooltip显示
          - 区分短名称和长名称的显示方式
          -->
          <el-table-column label="组织名称">
            <template #default="scope">
              <el-tooltip v-if="scope.row.deptName.length >= 10" :content="scope.row.deptName">
                <span class="full-name name1">{{ scope.row.deptName }}</span>
              </el-tooltip>
              <span v-else>{{ scope.row.deptName }}</span>
            </template>
          </el-table-column>
          
          <!-- 
          ====================================================================
          组织编码列 (Organization Code Column)
          ====================================================================
          - 显示组织在系统中的唯一编码
          -->
          <el-table-column prop="id" label="组织编码" />
          
          <!-- 
          ====================================================================
          组织简称列 (Organization Abbreviation Column)
          ====================================================================
          - 显示组织的简化名称
          -->
          <el-table-column prop="deptName" label="组织简称" />
          
          <!-- 
          ====================================================================
          组织全称列 (Organization Full Name Column)
          ====================================================================
          - 显示组织的完整名称
          - 支持长名称的tooltip显示
          -->
          <el-table-column prop="ancestorsName" label="组织全称">
            <template #default="scope">
              <el-tooltip v-if="scope.row.ancestorsName.length >= 15" :content="scope.row.ancestorsName">
                <span class="full-name">{{ scope.row.ancestorsName }}</span>
              </el-tooltip>
              <span v-else>{{ scope.row.ancestorsName }}</span>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 
        ====================================================================
        分页组件区域 (Pagination Component Area)
        ====================================================================
        - 支持大量数据的分页展示（已注释）
        - 集成到表格底部
        -->
        <!-- <pagination
          v-if="total > 0"
          v-model:total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        /> -->
      </el-card>
    </div>
  </div>
</template>

<script setup name="Dept" lang="ts">
/**
 * 组织管理页面脚本部分
 * @description 实现组织机构信息的展示、搜索和树形结构管理
 * @description 提供从HR系统同步的组织数据的查询和展示功能
 * @description 支持树形数据的懒加载和展开折叠操作
 * @description 实现组织名称和编码的联合搜索功能
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 数据展示：以树形表格形式展示组织机构信息
 * 2. 搜索功能：支持按组织名称和编码进行搜索筛选
 * 3. 懒加载：按需加载子级组织数据，优化性能
 * 4. 展开折叠：支持节点的展开和折叠操作
 * 5. 数据同步：从HR系统同步数据，只读展示
 * 
 * 数据流向：
 * - 外部输入：HR系统同步的组织数据
 * - API调用：listDept() - 获取组织列表数据
 * - 内部状态：deptList (组织列表)、queryParams (查询参数)
 * - 用户交互：搜索、重置、展开折叠操作
 * 
 * 核心特性：
 * - 树形数据结构支持
 * - 懒加载优化大数据量展示
 * - 搜索条件联动和数据筛选
 * - 响应式表格高度和布局
 */

// ====================================================================
// 外部API和类型导入 (External API and Type Imports)
// ====================================================================
import { listDept } from "@/api/system/dept" // 组织管理API接口，提供组织数据的查询功能
import { ComponentInternalInstance } from 'vue'; // Vue组件内部实例类型定义
import { DeptQuery, DeptVO } from "@/api/system/dept/types"; // 组织相关数据类型定义
import { ElForm, ElTable } from "element-plus"; // Element Plus表单和表格组件类型

// ====================================================================
// 全局实例和路由获取 (Global Instance and Route Acquisition)
// ====================================================================

/**
 * 获取Vue组件实例和路由对象
 * @description 访问全局配置和动画效果
 * @description 获取当前路由信息用于页面标题显示
 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance // 获取当前组件实例，用于访问全局方法和配置
const route = useRoute(); // 使用Vue Router的useRoute Hook获取当前路由对象

// ====================================================================
// 响应式数据定义 (Reactive Data Definitions)
// ====================================================================

/**
 * 组织列表数据
 * @description 存储从API获取的组织机构数据
 * @description 支持树形结构，用于表格的树形展示
 */
const deptList = shallowRef<DeptVO[]>([]) 

/**
 * 扁平化的组织列表
 * @description 将树形结构数据扁平化处理
 * @description 用于搜索和筛选操作
 */
const flatDeptList = ref(<DeptVO[]>([]))

/**
 * 加载状态控制
 * @description 控制表格和数据的加载状态
 * @description 用于显示loading动画效果
 */
const loading = ref(true)

/**
 * 搜索面板显示状态
 * @description 控制搜索表单的显示/隐藏
 * @description 支持动画过渡效果
 */
const showSearch = ref(true)

/**
 * 展开全部状态
 * @description 记录表格是否处于全部展开状态
 * @description 用于控制展开/折叠操作
 */
const isExpandAll = ref(false)

/**
 * 展开行的keys数组
 * @description 记录当前展开的行标识
 * @description 用于控制表格的展开状态
 */
const expandKeys = ref<string[]>([]);

/**
 * 数据总数
 * @description 记录组织数据的总条数
 * @description 用于分页功能（当前未启用）
 */
const total = ref(0)

/**
 * 表格组件引用
 * @description 用于直接操作表格组件的方法
 * @description 支持行展开、折叠等操作
 */
const deptTableRef = ref(ElTable);

/**
 * 表格key值
 * @description 用于强制刷新表格组件
 * @description 在搜索时重新渲染表格
 */
const tableKey = ref(new Date().getTime())

/**
 * 表单组件引用
 * @description 用于访问表单组件的方法
 * @description 支持表单重置和验证操作
 */
const queryFormRef = ref(ElForm);

/**
 * 懒加载控制
 * @description 控制是否启用表格的懒加载功能
 * @description 搜索时关闭懒加载以获取完整数据
 */
const lazyLoad = ref(true);

// ====================================================================
// 查询参数定义 (Query Parameters Definition)
// ====================================================================

/**
 * 组织查询参数对象
 * @description 定义搜索和分页相关的查询条件
 * @description 响应式对象，支持双向绑定
 */
const queryParams = reactive<DeptQuery>({
  pageNum: 1, // 页码，从1开始
  pageSize: 10000000, // 每页大小，设置超大值获取全部数据
  deptName: undefined, // 组织名称搜索条件
  deptId: undefined, // 组织编码搜索条件
  parentId: '0' // 父级组织ID，默认为顶级组织
})

// ====================================================================
// 数据处理函数 (Data Processing Functions)
// ====================================================================

/**
 * 树形数据扁平化函数
 * @description 将树形结构的组织数据转换为扁平数组
 * @description 用于搜索和筛选操作的性能优化
 * 
 * @param tree 树形数据数组
 * @returns 扁平化后的数组数据
 */
const treeToArray = (tree:any) => {
  return tree.reduce((res:any, item:any) => {
    const { children, ...i } = item // 解构分离children属性
    return res.concat(i, children && children.length ? treeToArray(children) : []) // 递归处理子级数据
  }, [])
}

// ====================================================================
// 数据加载函数 (Data Loading Functions)
// ====================================================================

/**
 * 懒加载组织子级数据
 * @description 表格懒加载时调用，用于获取子级组织数据
 * @description 实现树形表格的按需加载功能
 * 
 * @param row 当前行数据
 * @param treeNode 树形节点信息
 * @param resolve 数据解析回调函数
 */
const loadDeptList = async(row: object, treeNode: object, resolve: CallableFunction) => {
  loading.value = true; // 设置加载状态
  queryParams.parentId = row.id; // 设置父级ID为当前行ID
  const res = await listDept(queryParams); // 调用API获取数据
  if(res.rows) {
    resolve(res.rows); // 解析数据并返回给表格组件
  }
  loading.value = false; // 清除加载状态
}

// ====================================================================
// 核心业务函数 (Core Business Functions)
// ====================================================================

/**
 * 获取组织列表数据
 * @description 加载和刷新组织机构数据
 * @description 支持展开状态的控制和初始化操作
 * 
 * @param status 是否展开全部状态
 */
const getList = async (status: boolean) => {
    loading.value = true; // 设置加载状态
    const res = await listDept(queryParams); // 调用API获取组织数据
    if (res.rows) {
        deptList.value = res.rows; // 更新组织列表数据
        total.value = res.total // 更新数据总数
        isExpandAll.value = status; // 设置展开状态
        toggleExpandAll(res.rows,status); // 执行展开/折叠操作
        flatDeptList.value = treeToArray(deptList.value) // 生成扁平化数据
    }
    expandedFirst(); // 默认展开第一级数据
    loading.value = false // 清除加载状态
}

/**
 * 搜索按钮操作
 * @description 处理搜索表单的提交操作
 * @description 根据搜索条件获取匹配的组织数据
 * @description 智能判断是否启用懒加载模式
 */
const handleQuery = async() => {
  // 判断是否有搜索条件
  if((queryParams.deptId && queryParams.deptId !== '') || (queryParams.deptName && queryParams.deptName !== '')) {
    lazyLoad.value = false; // 关闭懒加载，获取完整数据
    tableKey.value = new Date().getTime(); // 刷新表格key值
  } else {
    lazyLoad.value = true; // 启用懒加载
    queryParams.parentId = '0'; // 重置父级ID
    getList(false); // 获取初始数据
    return;
  }
  loading.value = true; // 设置加载状态
  const res = await listDept(queryParams); // 调用搜索API
  deptList.value = res.rows; // 更新搜索结果
  loading.value = false; // 清除加载状态
  isExpandAll.value = true; // 设置为展开状态
  nextTick(()=> { 
    toggleExpandAll(res.rows, true); // 异步执行展开操作
  })
}

/**
 * 重置按钮操作
 * @description 清空搜索条件和重置表格状态
 * @description 恢复到初始的数据展示状态
 */
const resetQuery = () => {
  lazyLoad.value = true; // 启用懒加载
  queryParams.parentId = '0'; // 重置父级ID
  queryFormRef.value.resetFields(); // 重置表单字段
  getList(false); // 获取初始数据
}

// ====================================================================
// 界面交互函数 (Interface Interaction Functions)
// ====================================================================

/**
 * 默认展开第一级数据
 * @description 页面初始化时自动展开顶级组织节点
 * @description 通过DOM操作触发表格的展开功能
 */
const expandedFirst = () => {
  const els = document.getElementsByClassName('el-table__expand-icon'); // 获取展开图标元素
      nextTick(()=>{
      els[0].click(); // 点击第一个展开图标
   })
}

/**
 * 切换展开/折叠状态
 * @description 统一控制所有节点的展开和折叠状态
 * @description 支持递归处理所有子级节点
 */
const handleToggleExpandAll = () => {
    isExpandAll.value = !isExpandAll.value; // 切换展开状态
    toggleExpandAll(deptList.value, isExpandAll.value) // 执行展开/折叠操作
}

/**
 * 递归展开/折叠所有节点
 * @description 递归遍历树形数据，执行展开或折叠操作
 * @description 支持多级嵌套的树形结构处理
 * 
 * @param data 组织数据数组
 * @param status 展开状态：true=展开，false=折叠
 */
const toggleExpandAll = (data: DeptVO[], status: boolean) => {
    if (!data) return; // 数据为空时直接返回
    data.forEach((item) => {
        deptTableRef.value.toggleRowExpansion(item, status) // 切换当前行展开状态
        if(item.children && item.children.length > 0) toggleExpandAll(item.children, status) // 递归处理子级
    })
    // 注释掉的代码：设置展开keys数组（备用方案）
    // if(!status) {
    //   deptList.value && deptList.value.forEach((el:any) => {
    //     deptTableRef.value.toggleRowExpansion(el,true)
    //     expandKeys.value.push(String(el.id));
    //   })
    // }
}

// ====================================================================
// 生命周期钩子 (Lifecycle Hooks)
// ====================================================================

/**
 * 组件挂载完成
 * @description 页面初始化时加载组织数据
 * @description 设置默认的展开状态
 */
onMounted(() => {
    getList(false); // 加载初始数据，默认折叠状态
});
</script>

<style lang="scss" scoped>
/* ========== 样式定义区域 ========== */

/* ========== 全名称显示样式 ========== */
.full-name {
  display: inline-block; // 行内块级显示
  width: 10rem; // 固定宽度：10rem
  overflow: hidden; // 隐藏溢出内容
  text-overflow: ellipsis; // 显示省略号
  white-space: nowrap; // 防止文字换行
  
  /* 
  ====================================================================
  长名称专用样式 (Long Name Specific Style)
  ====================================================================
  - 用于组织名称列的长名称显示
  - 宽度设置为135px，提供更好的可读性
  */
  &.name1 {
    width: 135px; // 专用宽度：135px
  }
}
</style>