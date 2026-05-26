<template>
  <!-- 搜索区域过渡动画容器 - 支持搜索折叠/展开动画效果 -->
  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <!-- 搜索表单区域 - 使用v-show控制显示隐藏，支持过渡动画 -->
    <div class="search" v-show="showSearch">
      <!-- 内联表单：声明收藏搜索 -->
      <el-form ref="queryFormRef" :model="queryParams" :inline="true" @submit.native.prevent>
        <!-- 声明名称搜索项 -->
        <el-form-item :label="getLangLabel('MC0001-7')">
          <!-- 声明名称输入框，支持回车搜索和失焦搜索 -->
          <el-input
            v-model="queryParams.title"
            :placeholder="getLangLabel('MC0001-8')"
            clearable                   
            style="width: 160px"       
            @blur="handleQuery"       
            @keyup.enter.native="handleQuery"  
          />
        </el-form-item>
      </el-form>
    </div>
  </transition>
  
  <!-- 声明收藏数据表格卡片容器 -->
  <el-card shadow="never">
    <!-- 数据表格：展示用户收藏的声明列表 -->
    <el-table
      ref="contentFormRef"
      :height="440"                    
      v-loading="loading"              
      :data="dataList"                
      tooltip-effect="dark myTooltips" 
      :default-sort="defaultSort"      
      @sort-change="handleSortChange" 
    >
      <!-- 序号列：显示行号 -->
      <el-table-column :label="getLangLabel('MS0001-18')" width="60" type="index"></el-table-column>
      
      <!-- 声明名称列：支持详情查看和长文本提示 -->
      <el-table-column :label="getLangLabel('MC0001-7')" prop="serviceTitle" min-width="120px">
        <!-- 自定义单元格内容，支持提示和详情查看 -->
        <template #default="scope">
          <!-- 长文本提示：当声明名称长度超过10个字符时显示工具提示 -->
          <el-tooltip class="box-item" effect="dark" placement="top" 
                      v-if="scope.row.serviceTitle && scope.row.serviceTitle.length > 10">
            <template #content>
              <span style="display: inline-block;max-width: 300px;">{{ scope.row.serviceTitle }}</span>
            </template>
            <!-- 可点击的声明名称（截断显示） -->
            <span @click="handleDetail(scope.row)" 
                  style="color: var(--el-color-primary);cursor: pointer;">
              {{ scope.row.serviceTitle.slice(0, 10) + '...' }}
            </span>
          </el-tooltip>
          
          <!-- 短文本显示：直接显示完整声明名称 -->
          <span v-else @click="handleDetail(scope.row)" 
                style="color: var(--el-color-primary);cursor: pointer;">
            {{ scope.row.serviceTitle }}
          </span>
        </template>
      </el-table-column>
      
      <!-- 添加时间列：支持排序 -->
      <el-table-column :label="getLangLabel('MC0001-10')" 
                       prop="addTime" 
                       sortable="custom"             
                       :sort-orders="['ascending', 'descending', null]" 
                       min-width="140px" />
      
      <!-- 操作列：固定在右侧，显示操作按钮 -->
      <el-table-column fixed="right" :label="getLangLabel('MC0001-11')" width="220">
        <template #default="scope">
          <!-- 取消收藏按钮 -->
          <el-button link type="danger" @click="handleCollect(scope.row)">
            {{getLangLabel('MC0001-12')}}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 分页组件：总数据量大于0时显示 -->
    <pagination
      v-if="total > 0"
      v-model:total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-card>
</template>

<script setup lang="ts">
/**
 * 声明收藏组件脚本部分
 * 使用 Vue 3 Composition API 和 TypeScript
 * 主要功能：管理用户收藏的声明文档列表，支持搜索、排序和详情查看操作
 */

// 导入API接口函数
import {
  getStatementCollectList,  // 获取声明收藏列表
  collect                  // 收藏/取消收藏操作
} from '@/api/myCollect/myCollect';

// 导入Vue和相关类型
import { ComponentInternalInstance } from 'vue';
import { ElForm, DateModelType } from 'element-plus';

// 导入工具函数
import {openWindowInBrowser} from "@/utils";  // 浏览器窗口工具

// 路由管理
const router = useRouter();

// 获取当前组件实例和代理对象
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 多语言支持
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

// 响应式数据定义
const dataList = ref([]);               // 声明收藏列表数据
const loading = ref(true);              // 加载状态标识
const showSearch = ref(true);           // 搜索区域显示状态
const total = ref(0);                   // 总数据量
const queryFormRef = ref(ElForm);       // 查询表单引用
const contentFormRef = ref(ElForm);     // 内容表格引用
const defaultSort = ref<any>({ prop: 'createTime', order: 'descending' }); // 默认排序配置

// 查询参数对象
const queryParams = ref<any>({ 
  pageNum: 1,           // 当前页码
  pageSize: 10,         // 每页显示数量
  title:'',             // 声明名称搜索关键词
  orderByColumn: '',    // 排序列名称
  isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc' // 排序方向
});

/**
 * 获取声明收藏列表数据
 * 功能：调用API获取用户收藏的声明列表，支持分页和筛选
 */
const getList = async () => {
  let params = {};
  // 合并查询参数
  params = {
    ...queryParams.value
  }
  
  loading.value = true; // 设置加载状态
  const res = await getStatementCollectList(params);
  
  if (res.code==200) {
    dataList.value = res.rows;      // 设置表格数据
    total.value = res.total;        // 设置总数据量
    loading.value = false;          // 取消加载状态
  }
};

/**
 * 取消收藏操作
 * @param row - 当前行的声明数据对象
 * 功能：显示确认对话框，执行取消收藏操作并刷新列表
 */
const handleCollect = async (row?: any) => { 
  // 显示确认对话框，询问是否取消收藏
  ElMessageBox.confirm(
    `${getLangLabel('DATA-COMMON-0087')}“${row.serviceTitle}”${getLangLabel('WB-INDEX-STATE-0012')}？`,
    getLangLabel("RP0001-131"),        // 提示标题
    {
      confirmButtonText: getLangLabel("RP0001-92"), // 确定按钮文字
      cancelButtonText:getLangLabel("RP0001-36"),  // 取消按钮文字
      closeOnClickModal: false,         // 点击模态框不关闭
    }
  )
    .then(async () => {
      // 执行取消收藏操作（type: '1' 表示声明类型）
      await collect({busiId:row.langConfigId, type: '1'});
      
      // 显示成功提示
      proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-STATE-0013'));
      
      // 刷新列表数据
      getList(); 
    })
    .catch(() => {
      // 用户取消操作，不执行任何操作
    })
};

/**
 * 搜索按钮操作
 * 功能：触发数据查询，重新加载声明收藏列表
 */
const handleQuery = () => {
  getList();
};

/**
 * 查看声明详情
 * @param row - 当前行的声明数据对象
 * 功能：在新窗口中打开声明详情页面
 */
const handleDetail = (row?: any) => { 
  openWindowInBrowser('/subscription/detail?id='+row.langConfigId+'&pageType=market'+'&opType=0')
};

/** 
 * 排序触发事件
 * @param column - 排序列配置对象
 * 功能：处理表格列排序变化，更新查询参数并重新加载数据
 */
const handleSortChange = (column: any) => { 
  queryParams.value.orderByColumn = column.prop;        // 设置排序列名
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc'; // 设置排序方向
  getList();                                            // 重新加载数据
};

/**
 * 生命周期钩子：组件挂载完成后执行
 * 功能：加载声明收藏列表数据
 */
onMounted(() => {
  getList(); // 加载声明收藏列表
});

/**
 * 组件功能说明：
 * 
 * 1. 数据管理：
 *    - 维护声明收藏列表的完整CRUD操作
 *    - 支持分页浏览和多种排序方式
 *    - 实时响应用户搜索和筛选操作
 * 
 * 2. 用户交互：
 *    - 提供声明名称搜索功能
 *    - 支持表格列排序功能
 *    - 便捷的取消收藏操作
 *    - 便捷的声明详情查看功能
 * 
 * 3. 界面优化：
 *    - 响应式布局，适配不同屏幕尺寸
 *    - 加载状态提示，提升用户体验
 *    - 长文本截断和工具提示功能
 *    - 统一的视觉风格和交互反馈
 *    - 动画过渡效果，提升用户体验
 * 
 * 4. 技术特点：
 *    - 使用Vue 3 Composition API编写
 *    - TypeScript类型安全保障
 *    - Element Plus UI组件库集成
 *    - 多语言国际化支持
 *    - 浏览器窗口工具函数
 * 
 * 5. 业务场景：
 *    - 声明文档收藏管理
 *    - 订阅管理流程
 *    - 文档类型管理（与报告组件区分）
 */
</script>

<!-- 作用域样式 -->
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* 卡片内容底部内边距调整 */
:deep(.el-card__body) {
  padding-bottom: 16px !important;
}

/* 标签悬停效果 */
.cell-tag:hover {
  color: var(--el-color-primary);
}

/* 自定义表单样式层级调整 */
:deep(.custom-form .el-form-item__content) {
  z-index: 999999 !important;
}

/* 标题样式 */
.sure-title {
  display: flex;
  align-items: center;
  gap: 8px;              /* 图标和文字间距 */
  margin-bottom: 10px;   /* 底部边距 */
  font-size: 16px;       /* 字体大小 */
  font-weight: 500;      /* 字体粗细 */
}

/* 底部外边距：5px */
.mar-0 {
  margin-bottom: 5px
}

/* 底部外边距：10px */
.mar-10 {
  margin-bottom: 10px;
}
</style>

<!-- 全局样式：工具提示样式 -->
<style lang="scss" >
.myTooltips {
  max-width: 400px; /* 工具提示最大宽度 */
}
</style>