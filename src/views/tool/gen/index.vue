<template>
  <!-- 代码生成器主页面 -->
  <div class="p-2">
    <!-- 搜索表单区域（可折叠） -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="search" v-show="showSearch">
        <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
          <!-- 数据源搜索 -->
          <el-form-item label="数据源" prop="dataName">
            <el-input v-model="queryParams.dataName" placeholder="请输入数据源名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 表名称搜索 -->
          <el-form-item label="表名称" prop="tableName">
            <el-input v-model="queryParams.tableName" placeholder="请输入表名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 表描述搜索 -->
          <el-form-item label="表描述" prop="tableComment">
            <el-input v-model="queryParams.tableComment" placeholder="请输入表描述" clearable style="width: 200px" @keyup.enter="handleQuery" />
          </el-form-item>
          <!-- 创建时间范围选择 -->
          <el-form-item label="创建时间" style="width: 308px">
            <el-date-picker
              v-model="dateRange"
              value-format="YYYY-MM-DD"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            ></el-date-picker>
          </el-form-item>
          <!-- 操作按钮组 -->
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <!-- 数据库表列表管理区域 -->
    <el-card shadow="never">
      <!-- 表格头部工具栏 -->
      <template #header>
        <el-row :gutter="10" class="mb8">
          <!-- 生成代码按钮 -->
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Download" @click="handleGenTable()" v-hasPermi="['tool:gen:code']">生成</el-button>
          </el-col>
          <!-- 导入表按钮 -->
          <el-col :span="1.5">
            <el-button type="info" plain icon="Upload" @click="openImportTable" v-hasPermi="['tool:gen:import']">导入</el-button>
          </el-col>
          <!-- 修改按钮 -->
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleEditTable()" v-hasPermi="['tool:gen:edit']">修改</el-button>
          </el-col>
          <!-- 删除按钮 -->
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['tool:gen:remove']">
              删除
            </el-button>
          </el-col>
          <!-- 搜索显示控制工具栏 -->
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <!-- 数据库表列表表格 -->
      <el-table v-loading="loading" :data="tableList" @selection-change="handleSelectionChange">
        <!-- 选择列 -->
        <el-table-column type="selection" align="center" width="55"></el-table-column>
        <!-- 序号列 -->
        <el-table-column label="序号" type="index" width="50" align="center">
          <template #default="scope">
            <span>{{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}</span>
          </template>
        </el-table-column>
        <!-- 表名称列 -->
        <el-table-column label="表名称" align="center" prop="tableName" :show-overflow-tooltip="true" />
        <!-- 表描述列 -->
        <el-table-column label="表描述" align="center" prop="tableComment" :show-overflow-tooltip="true" />
        <!-- 实体类名列 -->
        <el-table-column label="实体" align="center" prop="className" :show-overflow-tooltip="true" />
        <!-- 创建时间列 -->
        <el-table-column label="创建时间" align="center" prop="createTime" width="160" />
        <!-- 更新时间列 -->
        <el-table-column label="更新时间" align="center" prop="updateTime" width="160" />
        <!-- 操作列 -->
        <el-table-column label="操作" align="center" width="330" class-name="small-padding fixed-width">
          <template #default="scope">
            <!-- 预览按钮 -->
            <el-tooltip content="预览" placement="top">
              <el-button link type="primary" icon="View" @click="handlePreview(scope.row)" v-hasPermi="['tool:gen:preview']"></el-button>
            </el-tooltip>
            <!-- 编辑按钮 -->
            <el-tooltip content="编辑" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleEditTable(scope.row)" v-hasPermi="['tool:gen:edit']"></el-button>
            </el-tooltip>
            <!-- 删除按钮 -->
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['tool:gen:remove']"></el-button>
            </el-tooltip>
            <!-- 同步数据库按钮 -->
            <el-tooltip content="同步" placement="top">
              <el-button link type="primary" icon="Refresh" @click="handleSynchDb(scope.row)" v-hasPermi="['tool:gen:edit']"></el-button>
            </el-tooltip>
            <!-- 生成代码按钮 -->
            <el-tooltip content="生成代码" placement="top">
              <el-button link type="primary" icon="Download" @click="handleGenTable(scope.row)" v-hasPermi="['tool:gen:code']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页组件 -->
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- 代码预览对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="80%" top="5vh" append-to-body class="scrollbar">
      <el-tabs v-model="preview.activeName">
        <!-- 预览文件选项卡 -->
        <el-tab-pane
          v-for="(value, key) in preview.data"
          :label="(key as any).substring((key as any).lastIndexOf('/') + 1, (key as any).indexOf('.vm'))"
          :name="(key as any).substring((key as any).lastIndexOf('/') + 1, (key as any).indexOf('.vm'))"
          :key="value"
        >
          <!-- 复制链接 -->
          <el-link :underline="false" icon="DocumentCopy" v-copyText="value" v-copyText:callback="copyTextSuccess" style="float:right"
            >&nbsp;复制</el-link
          >
          <!-- 代码内容展示 -->
          <pre>{{ value }}</pre>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
    
    <!-- 导入表组件 -->
    <import-table ref="importRef" @ok="handleQuery" />
  </div>
</template>

<script setup name="Gen" lang="ts">
// ============ 组件导入 ============

// API接口导入
import { listTable, previewTable, delTable, genCode, synchDb } from '@/api/tool/gen';
import { TableQuery, TableVO } from '@/api/tool/gen/types';

// 路由和组件
import router from '@/router';
import importTable from './importTable.vue';
import { ComponentInternalInstance } from 'vue';
import { ElForm, DateModelType } from 'element-plus';

// ============ 路由和实例定义 ============

// Vue路由对象
const route = useRoute();

// 获取Vue实例代理对象
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ============ 响应式数据定义 ============

/** 数据库表列表数据 */
const tableList = ref<TableVO[]>([]);

/** 表格加载状态 */
const loading = ref(true);

/** 显示搜索表单状态 */
const showSearch = ref(true);

/** 选中表ID数组（用于批量操作） */
const ids = ref<Array<string | number>>([]);

/** 单选状态控制（是否禁用单个操作按钮） */
const single = ref(true);

/** 多选状态控制（是否禁用批量操作按钮） */
const multiple = ref(true);

/** 总记录数 */
const total = ref(0);

/** 选中表名数组（用于代码生成） */
const tableNames = ref<Array<string>>([]);

/** 日期范围选择器值 */
const dateRange = ref<[DateModelType, DateModelType]>(['', '']);

/** 页面激活状态唯一标识 */
const uniqueId = ref("");

/** 查询表单组件实例引用 */
const queryFormRef = ref(ElForm);

/** 导入表组件实例引用 */
const importRef = ref(importTable);

/** 查询参数对象 */
const queryParams = ref<TableQuery>({
    pageNum: 1,                    // 页码
    pageSize: 10,                  // 每页显示数量
    tableName: '',                 // 表名称搜索条件
    tableComment: '',              // 表描述搜索条件
    dataName: "master"             // 数据源名称
})

/** 预览数据对象 */
const preview = ref <any>({
    data: {},                      // 预览文件内容数据
    activeName: 'domain.java'      // 当前激活的预览文件标签
});

/** 对话框配置 */
const dialog = reactive<DialogOption>({
    visible: false,                // 对话框显示状态
    title: '代码预览'              // 对话框标题
});

// ============ 生命周期钩子 ============

/**
 * 页面激活时执行
 * 处理路由参数，更新页面状态
 */
onActivated(() => {
    const time = route.query.t;
    if (time != null && time != uniqueId.value) {
        uniqueId.value = time as string;
        queryParams.value.pageNum = Number(route.query.pageNum);
        dateRange.value = ['', ''];
        queryFormRef.value.resetFields();
        getList();
    }
})

/**
 * 页面挂载时执行
 * 初始化数据库表列表数据
 */
onMounted(() => {
    getList();
})

// ============ 数据查询相关方法 ============

/**
 * 查询数据库表集合
 * 根据当前查询条件获取表数据
 */
const getList = async () => {
    loading.value = true;
    const res = await listTable(proxy?.addDateRange(queryParams.value, dateRange.value));
    tableList.value = res.rows;
    total.value = res.total;
    loading.value = false;
}

/**
 * 搜索按钮操作
 * 执行数据库表列表查询
 */
const handleQuery = () => {
    localStorage.setItem('dataName', queryParams.value.dataName);
    queryParams.value.pageNum = 1;
    getList();
}

/**
 * 重置按钮操作
 * 重置搜索表单并重新查询
 */
const resetQuery = () => {
    dateRange.value = ['', ''];
    queryFormRef.value.resetFields();
    handleQuery();
}

/**
 * 多选框选中数据事件
 * @param selection 选中行数据数组
 */
const handleSelectionChange = (selection: TableVO[]) => {
    // 提取选中行的ID和表名数组
    ids.value = selection.map(item => item.tableId);
    tableNames.value = selection.map(item => item.tableName);
    // 更新操作按钮状态
    single.value = selection.length != 1;
    multiple.value = !selection.length;
}

// ============ 代码生成相关方法 ============

/**
 * 生成代码操作
 * 根据选择的表生成对应的代码文件
 * @param row 单个表数据（可选）
 */
const handleGenTable = async (row?: TableVO) => {
    const tbNames = row?.tableName || tableNames.value;
    if (tbNames == "") {
        proxy?.$modal.msgError('请选择要生成的数据');
        return;
    }
    
    if (row?.genType === "1") {
        // 自定义路径生成
        await genCode(row.tableName);
        proxy?.$modal.msgSuccess('成功生成到自定义路径：' + row.genPath);
    } else {
        // 批量生成ZIP包
        proxy?.$download.zip('/tool/gen/batchGenCode?tables=' + tbNames, 'ruoyi.zip');
    }
}

/**
 * 同步数据库操作
 * 强制同步指定表的结构信息
 * @param row 表数据对象
 */
const handleSynchDb = async (row: TableVO) => {
    const tableName = row.tableName;
    await proxy?.$modal.confirm('确认要强制同步"' + tableName + '"表结构吗？');
    await synchDb(tableName);
    proxy?.$modal.msgSuccess('同步成功');
}

// ============ 预览和编辑相关方法 ============

/**
 * 预览按钮操作
 * 显示生成代码的预览内容
 * @param row 表数据对象
 */
const handlePreview = async (row: TableVO) => {
    const res = await previewTable(row.tableId);
    preview.value.data = res.data;
    dialog.visible = true;
    preview.value.activeName = 'domain.java';
}

/**
 * 复制代码成功回调
 */
const copyTextSuccess = () => {
    proxy?.$modal.msgSuccess('复制成功');
}

/**
 * 打开导入表弹窗
 */
const openImportTable = () => {
    importRef.value.show();
}

/**
 * 修改按钮操作
 * 跳转到表结构编辑页面
 * @param row 表数据对象（可选）
 */
const handleEditTable = (row?: TableVO) => {
    const tableId = row?.tableId || ids.value[0];
    router.push({ path: '/tool/gen-edit/index/' + tableId, query: { pageNum: queryParams.value.pageNum } });
}

/**
 * 删除按钮操作
 * 删除选中的表配置
 * @param row 表数据对象（可选）
 */
const handleDelete = async (row?: TableVO) => {
    const tableIds = row?.tableId || ids.value;
    await proxy?.$modal.confirm('是否确认删除表编号为"' + tableIds + '"的数据项？');
    await delTable(tableIds);
    getList();
    proxy?.$modal.msgSuccess('删除成功');
}
</script>