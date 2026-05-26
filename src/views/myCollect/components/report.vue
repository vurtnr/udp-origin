<template>
  <!-- 搜索区域过渡动画容器 -->
  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <!-- 搜索表单区域 - 使用v-show控制显示隐藏，支持过渡动画 -->
    <div class="search" v-show="showSearch">
      <!-- 内联表单：报告收藏搜索 -->
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <!-- 报告名称搜索项 -->
        <el-form-item :label="getLangLabel('MC0001-7')">
          <!-- 报告名称输入框，支持回车搜索和失焦搜索 -->
          <el-input
            v-model="queryParams.title"
            :placeholder="getLangLabel('MC0001-8')"
            clearable                    
            style="width: 160px"       
            @blur="handleQuery"        
            @keyup.enter="handleQuery" 
          />
        </el-form-item>
      </el-form>
    </div>
  </transition>
  
  <!-- 报告收藏数据表格卡片容器 -->
  <el-card shadow="never">
    <!-- 数据表格：展示用户收藏的报告列表 -->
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
      
      <!-- 报告名称列：支持详情查看和长文本提示 -->
      <el-table-column :label="getLangLabel('MC0001-7')" prop="serviceTitle" min-width="120px">
        <!-- 自定义单元格内容，支持提示和详情查看 -->
        <template #default="scope">
          <!-- 长文本提示：当报告名称长度超过10个字符时显示工具提示 -->
          <el-tooltip class="box-item" effect="dark" placement="top" 
                      v-if="scope.row.reportName && scope.row.reportName.length > 10">
            <template #content>
              <span style="display: inline-block;max-width: 300px;">{{ scope.row.reportName }}</span>
            </template>
            <!-- 可点击的报告名称（截断显示） -->
            <span @click="handleSureDialog(scope.row)" 
                  style="color: var(--el-color-primary);cursor: pointer;">
              {{ scope.row.reportName.slice(0, 10) + '...' }}
            </span>
          </el-tooltip>
          
          <!-- 短文本显示：直接显示完整报告名称 -->
          <span v-else @click="handleSureDialog(scope.row)" 
                style="color: var(--el-color-primary);cursor: pointer;">
            {{ scope.row.reportName }}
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

  <!-- 报告详情弹出框 -->
  <el-dialog
    :title="sureDialog.title"
    v-model="sureDialog.visible"
    @close="sureDialogCancel"
    :close-on-click-modal="false"      
    :close-on-press-escape="false"     
    width="448px"
  >
    <!-- 报告详情卡片内容 -->
    <div class="card-list-item">
      <!-- 报告标题：支持长文本提示 -->
      <h3>
        <el-tooltip v-if="sureDialog.dataSource.reportName?.length > 10">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="sureDialog.dataSource.reportName" />
          </template>
          <span class="long-text" v-html="sureDialog.dataSource.reportName" />
        </el-tooltip>
        <span v-else class="long-text" v-html="sureDialog.dataSource.reportName" />
      </h3>
      
      <!-- 业务标签列表：显示报告的分类标签 -->
      <ol style="height: 22px;">
        <li v-for="(tag, index) in sureDialog.dataSource.busiLabelNameNoPath?.split(',')" 
            :key="index" class="tag-line tag-line__blue">{{tag}}</li>
      </ol>
      
      <!-- 报告封面图片区域 -->
      <div class="img-box">
        <!-- 自定义封面图片 -->
        <img :src="sureDialog.dataSource.homePage" alt="" v-if="!!sureDialog.dataSource.homePage" />
        <!-- 默认封面图片：根据主题显示不同颜色的默认图片 -->
        <div class="defalut-report-info" v-else>
          <span>{{sureDialog.dataSource.formName}}</span>
          <img src="@/assets/report/defaultImg.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
          <img src="@/assets/images/theme-green/defaultImg.png" alt="" v-if="theme == 'green'" />
          <img src="@/assets/images/theme-orange/defaultImg.png" alt="" v-if="theme == 'orange'" />
          <img src="@/assets/images/theme-red/defaultImg.png" alt="" v-if="theme == 'red'" />
        </div>
      </div>
      
      <!-- 报告详细信息区域 -->
      <div class="inner-content">
        <!-- 报告描述 -->
        <p class="desc">{{sureDialog.dataSource.reportTitle}}</p>
        
        <!-- 制作人和更新时间信息 -->
        <p class="desc-item">
          <span>
            <img src="../../../assets/images/tianhe/u97.svg" alt="" />
            <span>制作人：</span>
            <span>
              <!-- 制作人名称：支持长文本提示 -->
              <el-tooltip v-if="sureDialog.dataSource.createByName?.length > 10">
                <template #content>
                  <span style="max-width:150px" v-html="sureDialog.dataSource.createByName" />
                </template>
                <span>{{sureDialog.dataSource.createByName.substring(0,10)}}...</span>
              </el-tooltip>
              <span v-else>{{sureDialog.dataSource.createByName || '-'}}</span>
            </span>
          </span>
          
          <span>
            <img src="../../../assets/images/tianhe/u109.svg" alt="" />
            <span>更新时间：</span>
            <span>{{sureDialog.dataSource.updateTime || '-'}}</span>
          </span>
        </p>
      </div>
    </div>
    
    <!-- 对话框底部操作按钮 -->
    <template #footer>
      <el-button @click="sureDialogCancel">取消</el-button>
      <!-- 申请报告按钮：只有有权限的用户才能看到 -->
      <el-button type="primary" v-if="authFlag != '0' && authFlag != '2'"  
                 @click="applyReport(sureDialog.dataSource)">申请报告</el-button>
    </template>
  </el-dialog>
  
  <!-- 订阅申请对话框 -->
  <el-dialog 
    v-model="applyVisible" 
    @close="cancel" 
    title="订阅申请" 
    :close-on-click-modal="false" 
    :close-on-press-escape="false" 
    destroy-on-close 
    width="500px"
  >
    <!-- 申请表单 -->
    <el-form>
      <!-- 报告名称项（只读） -->
      <el-form-item label="报告名称" class="mar-r-0">
        <el-input v-model="reportInfo.reportName" disabled />
      </el-form-item>
      
      <!-- 申请说明项 -->
      <el-form-item label="申请说明" class="mar-r-0">
        <el-input
          v-model="applyDesc"
          type="textarea"                     
          :autosize="{ minRows: 4, maxRows: 8 }" 
          maxlength="200"                     
          show-word-limit                     
          placeholder="请输入"
          clearable                          
        />
      </el-form-item>
    </el-form>
    
    <!-- 对话框底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitForm">提交申请</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
/**
 * 报告收藏组件脚本部分
 * 使用 Vue 3 Composition API 和 TypeScript
 * 主要功能：管理用户收藏的报告列表，支持搜索、排序、详情查看和订阅申请操作
 */

// 导入API接口函数
import {
  getReportCollectList,  // 获取报告收藏列表
  collect               // 收藏/取消收藏操作
} from '@/api/myCollect/myCollect';

// 导入Vue和相关类型
import { ComponentInternalInstance } from 'vue';
import { ElForm, DateModelType } from 'element-plus';

// 导入工具函数和API
import {openWindowInBrowser} from "@/utils";                // 浏览器窗口工具
import {getApplyDetail} from "@/api/dataReport/report";     // 报告详情API
import {subReport} from "@/api/dataMarket/dataMarket";      // 订阅报告API

// 导入Pinia状态管理
import useSettingsStore from '@/store/modules/settings'

// 多语言支持
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

// 路由管理
const router = useRouter();

// 获取当前组件实例和代理对象
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 主题设置
const theme = computed(() => { return useSettingsStore().theme });

// 响应式数据定义
const applyVisible = ref(false);         // 订阅申请对话框显示状态
const dataList = ref([]);               // 报告收藏列表数据
const loading = ref(true);              // 加载状态标识
const showSearch = ref(true);           // 搜索区域显示状态
const total = ref(0);                   // 总数据量
const queryFormRef = ref(ElForm);       // 查询表单引用
const contentFormRef = ref(ElForm);     // 内容表格引用
const defaultSort = ref<any>({ prop: 'createTime', order: 'descending' }); // 默认排序配置

// 报告详情对话框配置
const sureDialog = ref<any>({ 
  visible: false,    // 对话框显示状态
  title: '',         // 对话框标题
  dataSource: {}     // 报告详情数据
})

// 订阅申请相关数据
const reportInfo = ref<any>({});    // 报告信息对象
const applyReportId = ref('');      // 申请的报告ID
const applyDesc = ref('');          // 申请说明
const authFlag = ref('');           // 权限标识

// 查询参数对象
const queryParams = ref<any>({ 
  pageNum: 1,           // 当前页码
  pageSize: 10,         // 每页显示数量
  title:'',             // 报告名称搜索关键词
  orderByColumn: '',    // 排序列名称
  isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc' // 排序方向
});

/**
 * 申请报告订阅
 * @param info - 报告信息对象
 * 功能：打开订阅申请对话框，准备提交订阅申请
 */
const applyReport = (info:any) => { 
  sureDialogCancel();              // 先关闭详情对话框
  reportInfo.value = info;         // 保存报告信息
  applyReportId.value = info.langConfigId; // 设置申请的报告ID
  applyVisible.value = true;       // 显示申请对话框
};

/**
 * 取消订阅申请
 * 功能：重置申请相关数据，关闭申请对话框
 */
const cancel = () => {
  reportInfo.value = {};           // 清空报告信息
  applyReportId.value = '';        // 清空申请ID
  applyVisible.value = false;      // 隐藏申请对话框
  applyDesc.value = '';            // 清空申请说明
};

/**
 * 提交订阅申请表单
 * 功能：验证申请说明并提交订阅申请到服务器
 */
const submitForm = async () => {
  // 验证申请说明不能为空
  if(applyDesc.value == '') {
    proxy?.$modal.msgError("请输入申请说明");
    return;
  }
  
  // 构建申请参数
  let params = {
    reportId: applyReportId.value,
    applyDesc: applyDesc.value
  };
  
  // 调用提交订阅申请接口
  const result = await subReport(params);
  if (result.code == 200) {
    proxy?.$modal.msgSuccess('操作成功'); // 显示成功提示
    cancel();                              // 关闭对话框并重置数据
  }
};

/**
 * 获取报告收藏列表数据
 * 功能：调用API获取用户收藏的报告列表，支持分页和筛选
 */
const getList = async () => {
  let params = {};
  // 合并查询参数
  params = {
    ...queryParams.value
  }
  
  loading.value = true; // 设置加载状态
  const res = await getReportCollectList(params);
  
  if (res.code==200) {
    dataList.value = res.rows;      // 设置表格数据
    total.value = res.total;        // 设置总数据量
    loading.value = false;          // 取消加载状态
  }
};

/**
 * 取消收藏操作
 * @param row - 当前行的报告数据对象
 * 功能：显示确认对话框，执行取消收藏操作并刷新列表
 */
const handleCollect = async (row?: any) => { 
  // 显示确认对话框，询问是否取消收藏
  ElMessageBox.confirm(
    `${getLangLabel('DATA-COMMON-0087')}“${row.reportName}”${getLangLabel('RP0001-133')}？`,
    getLangLabel("RP0001-131"),        // 提示标题
    {
      confirmButtonText: getLangLabel("RP0001-92"), // 确定按钮文字
      cancelButtonText:getLangLabel("RP0001-36"),  // 取消按钮文字
      closeOnClickModal: false,         // 点击模态框不关闭
    }
  )
    .then(async () => {
      // 执行取消收藏操作
      await collect({busiId:row.langConfigId, type: '0'});
      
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
 * 功能：触发数据查询，重新加载报告收藏列表
 */
const handleQuery = () => {
  getList();
};

/**
 * 查看报告详情（已弃用，保留兼容）
 * @param row - 当前行的报告数据对象
 * 功能：在新窗口中打开报告详情页面
 */
const handleDetail = (row?: any) => { 
  openWindowInBrowser('/subscription/detail?id='+row.serviceId+'&pageType=market'+'&opType=0')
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
 * 打开报告详情对话框
 * @param data - 当前行的报告数据对象
 * 功能：显示报告详细信息和操作按钮
 */
const handleSureDialog = (data:any) => { 
  let rowData = JSON.parse(JSON.stringify(data)); // 深拷贝数据
  sureDialog.value.dataSource = rowData;          // 设置详情数据
  sureDialog.value.title ='报告详情';             // 设置对话框标题
  authFlag.value = rowData.authFlag;              // 保存权限标识
  sureDialog.value.visible = true;                // 显示对话框
};

/**
 * 关闭报告详情对话框
 * 功能：重置详情对话框数据并隐藏对话框
 */
const sureDialogCancel = () => {
  sureDialog.value.data = {};        // 清空详情数据
  sureDialog.value.title = '';       // 清空标题
  sureDialog.value.visible = false;  // 隐藏对话框
};

/**
 * 生命周期钩子：组件挂载完成后执行
 * 功能：加载报告收藏列表数据
 */
onMounted(() => {
  getList(); // 加载报告收藏列表
});

/**
 * 组件功能说明：
 * 
 * 1. 数据管理：
 *    - 维护报告收藏列表的完整CRUD操作
 *    - 支持分页浏览和多种排序方式
 *    - 实时响应用户搜索和筛选操作
 * 
 * 2. 用户交互：
 *    - 提供报告名称搜索功能
 *    - 支持表格列排序功能
 *    - 便捷的取消收藏操作
 *    - 详细的报告信息查看对话框
 *    - 订阅申请功能（有权限限制）
 * 
 * 3. 界面优化：
 *    - 响应式布局，适配不同屏幕尺寸
 *    - 加载状态提示，提升用户体验
 *    - 长文本截断和工具提示功能
 *    - 统一的视觉风格和交互反馈
 *    - 多主题支持（蓝、黑、绿、橙、红）
 * 
 * 4. 技术特点：
 *    - 使用Vue 3 Composition API编写
 *    - TypeScript类型安全保障
 *    - Element Plus UI组件库集成
 *    - Pinia状态管理集成
 *    - 多语言国际化支持
 *    - 浏览器窗口工具函数
 * 
 * 5. 业务场景：
 *    - 报告收藏管理
 *    - 订阅申请流程
 *    - 权限控制管理
 *    - 主题样式适配
 */
</script>

<!-- 全局样式：工具提示样式 -->
<style lang="scss">
.myTooltips {
  max-width: 300px; /* 工具提示最大宽度 */
}
</style>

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

/* 长文本样式：带左边竖线的标题 */
.long-text {
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
  font-weight: 650;
  font-size: 16px;
  cursor: default;
  
  /* 左边竖线装饰 */
  &::before {
    content: '';
    display: inline-block;
    width: 3px;
    height: 21px;
    background: var(--el-color-primary);
    margin-right: 8px;
    vertical-align: sub;
  }
}

/* 报告卡片列表项样式 */
.card-list-item {
  width: 100%;
  padding: 0;
  
  /* 悬停效果：标题颜色变化 */
  &:hover {
    h3 {
      color: #171a1d;
    }
  }
  
  /* 描述项样式：两端对齐 */
  .desc-item {
    justify-content: space-between;
    margin-bottom: 0;
  }
}
</style>