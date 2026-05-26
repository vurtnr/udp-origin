<template>
  <!-- 数据库表导入对话框 -->
  <el-dialog title="导入表" v-model="visible" width="800px" top="5vh" append-to-body>
    <!-- 搜索表单区域 -->
    <el-form :model="queryParams" ref="queryFormRef" :inline="true">
      <!-- 表名称搜索输入框 -->
      <el-form-item label="表名称" prop="tableName">
        <el-input v-model="queryParams.tableName" placeholder="请输入表名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 表描述搜索输入框 -->
      <el-form-item label="表描述" prop="tableComment">
        <el-input v-model="queryParams.tableComment" placeholder="请输入表描述" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 搜索和重置按钮组 -->
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    
    <!-- 表列表展示区域 -->
    <el-row>
      <!-- 数据库表列表表格 -->
      <el-table @row-click="clickRow" ref="tableRef" :data="dbTableList" @selection-change="handleSelectionChange" height="260px">
        <!-- 多选列 -->
        <el-table-column type="selection" width="55"></el-table-column>
        <!-- 表名称列 -->
        <el-table-column prop="tableName" label="表名称" :show-overflow-tooltip="true"></el-table-column>
        <!-- 表描述列 -->
        <el-table-column prop="tableComment" label="表描述" :show-overflow-tooltip="true"></el-table-column>
        <!-- 创建时间列 -->
        <el-table-column prop="createTime" label="创建时间"></el-table-column>
        <!-- 更新时间列 -->
        <el-table-column prop="updateTime" label="更新时间"></el-table-column>
      </el-table>
      
      <!-- 分页组件 -->
      <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-row>
    
    <!-- 对话框底部按钮区域 -->
    <template #footer>
      <div class="dialog-footer">
        <!-- 确认导入按钮 -->
        <el-button type="primary" @click="handleImportTable">确 定</el-button>
        <!-- 取消按钮 -->
        <el-button @click="visible = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
// ============ 组件导入 ============

// API接口导入
import { listDbTable, importTable } from '@/api/tool/gen';

// 类型导入
import { DbTableQuery, DbTableVO } from '@/api/tool/gen/types';

// Vue类型导入
import { ComponentInternalInstance } from 'vue';

// Element Plus组件导入
import { ElTable, ElForm } from 'element-plus';

// ============ 响应式数据定义 ============

/** 总记录数 */
const total = ref(0);

/** 对话框显示状态 */
const visible = ref(false);

/** 选中的表名数组 */
const tables = ref<Array<string>>([]);

/** 数据库表列表数据 */
const dbTableList = ref<Array<DbTableVO>>([]);

/** 获取Vue实例代理对象 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ============ 组件实例引用 ============

/** 表格组件引用 */
const tableRef = ref(ElTable);

/** 查询表单组件引用 */
const queryFormRef = ref(ElForm);

// ============ 查询参数定义 ============

/**
 * 查询参数响应式对象
 * 包含分页信息和搜索条件
 */
const queryParams = reactive<DbTableQuery>({
    pageNum: 1,        // 当前页码
    pageSize: 10,      // 每页显示数量
    tableName: '',     // 表名称搜索条件
    tableComment: ''   // 表描述搜索条件
});

// ============ 事件定义 ============

/**
 * 定义组件可触发的事件
 * ok: 导入成功后的回调事件
 */
const emit = defineEmits(["ok"]);

// ============ 对话框控制方法 ============

/**
 * 显示对话框并加载数据
 * 外部调用此方法打开导入表对话框
 */
const show = () => {
    getList();         // 加载表列表数据
    visible.value = true; // 显示对话框
}

// ============ 表格选择相关方法 ============

/**
 * 单击行选择处理
 * 支持点击行进行选择/取消选择
 * @param row 当前点击的行数据
 */
const clickRow = (row: DbTableVO) => {
    tableRef.value.toggleRowSelection(row);
}

/**
 * 多选框选择变化处理
 * 同步更新选中的表名数组
 * @param selection 当前选中的所有行数据
 */
const handleSelectionChange = (selection: DbTableVO[]) => {
    tables.value = selection.map(item => item.tableName);
}

// ============ 数据查询相关方法 ============

/**
 * 查询数据库表列表
 * 获取分页的数据库表信息
 */
const getList = async () => {
    const res = await listDbTable(queryParams);
    dbTableList.value = res.rows;  // 设置表列表数据
    total.value = res.total;       // 设置总记录数
}

/**
 * 搜索按钮处理
 * 重置页码并执行搜索
 */
const handleQuery = () => {
    queryParams.pageNum = 1; // 重置到第一页
    getList();              // 执行搜索
}

/**
 * 重置按钮处理
 * 清空搜索条件并重新搜索
 */
const resetQuery = () => {
    queryFormRef.value.resetFields(); // 重置表单字段
    handleQuery();                    // 重新搜索
}

// ============ 表导入相关方法 ============

/**
 * 导入按钮处理
 * 执行选中表的导入操作
 */
const handleImportTable = async () => {
    // 将选中的表名拼接为逗号分隔的字符串
    const tableNames = tables.value.join(",");
    
    // 验证是否选择了要导入的表
    if (tableNames == "") {
        proxy?.$modal.msgError("请选择要导入的表");
        return;
    }
    
    try {
        // 调用导入接口
        const res = await importTable({ tables: tableNames });
        proxy?.$modal.msgSuccess(res.msg);
        
        // 导入成功后的处理
        if (res.code === 200) {
            visible.value = false; // 关闭对话框
            emit("ok");            // 触发成功回调事件
        }
    } catch (error) {
        // 导入失败处理
        console.error('导入表失败:', error);
    }
}

// ============ 组件暴露方法 ============

/**
 * 暴露给父组件的方法
 * 父组件可以通过ref调用这些方法
 */
defineExpose({
    show,  // 显示对话框方法
});
</script>