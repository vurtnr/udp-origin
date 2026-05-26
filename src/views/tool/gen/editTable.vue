<template>
  <!-- 表结构编辑卡片容器 -->
  <el-card>
    <!-- 编辑表单标签页 -->
    <el-tabs v-model="activeName">
      <!-- 基本信息标签页 -->
      <el-tab-pane label="基本信息" name="basic">
        <basic-info-form ref="basicInfo" :info="info" />
      </el-tab-pane>
      
      <!-- 字段信息标签页（可拖拽排序的表格） -->
      <el-tab-pane label="字段信息" name="columnInfo">
        <el-table ref="dragTable" :data="columns" row-key="columnId" :max-height="tableHeight">
          <!-- 序号列 -->
          <el-table-column label="序号" type="index" min-width="5%" />
          <!-- 字段列名列 -->
          <el-table-column label="字段列名" prop="columnName" min-width="10%" :show-overflow-tooltip="true" />
          <!-- 字段描述列（可编辑） -->
          <el-table-column label="字段描述" min-width="10%">
            <template #default="scope">
              <el-input v-model="scope.row.columnComment"></el-input>
            </template>
          </el-table-column>
          <!-- 物理类型列 -->
          <el-table-column label="物理类型" prop="columnType" min-width="10%" :show-overflow-tooltip="true" />
          <!-- Java类型列（下拉选择） -->
          <el-table-column label="Java类型" min-width="11%">
            <template #default="scope">
              <el-select v-model="scope.row.javaType">
                <el-option label="Long" value="Long" />
                <el-option label="String" value="String" />
                <el-option label="Integer" value="Integer" />
                <el-option label="Double" value="Double" />
                <el-option label="BigDecimal" value="BigDecimal" />
                <el-option label="Date" value="Date" />
                <el-option label="Boolean" value="Boolean" />
              </el-select>
            </template>
          </el-table-column>
          <!-- Java属性列（可编辑） -->
          <el-table-column label="java属性" min-width="10%">
            <template #default="scope">
              <el-input v-model="scope.row.javaField"></el-input>
            </template>
          </el-table-column>

          <!-- 插入权限列（复选框） -->
          <el-table-column label="插入" min-width="5%">
            <template #default="scope">
              <el-checkbox true-label="1" false-label="0" v-model="scope.row.isInsert"></el-checkbox>
            </template>
          </el-table-column>
          <!-- 编辑权限列（复选框） -->
          <el-table-column label="编辑" min-width="5%">
            <template #default="scope">
              <el-checkbox true-label="1" false-label="0" v-model="scope.row.isEdit"></el-checkbox>
            </template>
          </el-table-column>
          <!-- 列表显示列（复选框） -->
          <el-table-column label="列表" min-width="5%">
            <template #default="scope">
              <el-checkbox true-label="1" false-label="0" v-model="scope.row.isList"></el-checkbox>
            </template>
          </el-table-column>
          <!-- 查询权限列（复选框） -->
          <el-table-column label="查询" min-width="5%">
            <template #default="scope">
              <el-checkbox true-label="1" false-label="0" v-model="scope.row.isQuery"></el-checkbox>
            </template>
          </el-table-column>
          <!-- 查询方式列（下拉选择） -->
          <el-table-column label="查询方式" min-width="10%">
            <template #default="scope">
              <el-select v-model="scope.row.queryType">
                <el-option label="=" value="EQ" />
                <el-option label="!=" value="NE" />
                <el-option label=">" value="GT" />
                <el-option label=">=" value="GE" />
                <el-option label="<" value="LT" />
                <el-option label="<=" value="LE" />
                <el-option label="LIKE" value="LIKE" />
                <el-option label="BETWEEN" value="BETWEEN" />
              </el-select>
            </template>
          </el-table-column>
          <!-- 必填验证列（复选框） -->
          <el-table-column label="必填" min-width="5%">
            <template #default="scope">
              <el-checkbox true-label="1" false-label="0" v-model="scope.row.isRequired"></el-checkbox>
            </template>
          </el-table-column>
          <!-- 显示类型列（下拉选择） -->
          <el-table-column label="显示类型" min-width="12%">
            <template #default="scope">
              <el-select v-model="scope.row.htmlType">
                <el-option label="文本框" value="input" />
                <el-option label="文本域" value="textarea" />
                <el-option label="下拉框" value="select" />
                <el-option label="单选框" value="radio" />
                <el-option label="复选框" value="checkbox" />
                <el-option label="日期控件" value="datetime" />
                <el-option label="图片上传" value="imageUpload" />
                <el-option label="文件上传" value="fileUpload" />
                <el-option label="富文本控件" value="editor" />
              </el-select>
            </template>
          </el-table-column>
          <!-- 字典类型列（下拉选择） -->
          <el-table-column label="字典类型" min-width="12%">
            <template #default="scope">
              <el-select v-model="scope.row.dictType" clearable filterable placeholder="请选择">
                <el-option v-for="dict in dictOptions" :key="dict.dictType" :label="dict.dictName" :value="dict.dictType">
                  <span style="float: left">{{ dict.dictName }}</span>
                  <span style="float: right; color: #8492a6; font-size: 13px">{{ dict.dictType }}</span>
                </el-option>
              </el-select>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      
      <!-- 生成信息标签页 -->
      <el-tab-pane label="生成信息" name="genInfo">
        <gen-info-form ref="genInfo" :info="info" :tables="tables" />
      </el-tab-pane>
    </el-tabs>
    
    <!-- 底部操作按钮区域 -->
    <el-form label-width="100px">
      <div style="text-align: center;margin-left:-100px;margin-top:10px;">
        <!-- 提交按钮 -->
        <el-button type="primary" @click="submitForm()">提交</el-button>
        <!-- 返回按钮 -->
        <el-button @click="close()">返回</el-button>
      </div>
    </el-form>
  </el-card>
</template>

<script setup name="GenEdit" lang="ts">
// ============ 组件导入 ============

// API接口导入
import { getGenTable, updateGenTable } from '@/api/tool/gen';
import { DbColumnVO, DbTableVO } from '@/api/tool/gen/types';
import { optionselect as getDictOptionselect } from '@/api/system/dict/type';
import { DictTypeVO } from '@/api/system/dict/type/types';

// 子组件导入
import basicInfoForm from './basicInfoForm.vue';
import genInfoForm from "./genInfoForm.vue";

// Vue类型导入
import { ComponentInternalInstance } from "vue";

// ============ 路由和实例定义 ============

// Vue路由对象
const route = useRoute();

// 获取Vue实例代理对象
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ============ 响应式数据定义 ============

/** 当前激活的标签页名称 */
const activeName = ref('columnInfo');

/** 表格最大高度（动态计算） */
const tableHeight = ref(document.documentElement.scrollHeight - 245 + 'px');

/** 数据库表列表数据 */
const tables = ref<DbTableVO[]>([]);

/** 数据库列信息列表 */
const columns = ref<DbColumnVO[]>([]);

/** 字典类型选项列表 */
const dictOptions = ref<DictTypeVO[]>([]);

/** 表基本信息对象 */
const info = ref<Partial<DbTableVO>>({});

// ============ 组件实例引用 ============

/** 基本信息表单组件实例引用 */
const basicInfo = ref(basicInfoForm);

/** 生成信息表单组件实例引用 */
const genInfo = ref(genInfoForm);

// ============ 表单提交相关方法 ============

/**
 * 提交表单按钮操作
 * 校验所有表单并提交更新
 */
const submitForm = () => {
  // 获取表单组件实例
  const basicForm = basicInfo.value.$refs.basicInfoForm;
  const genForm = genInfo.value.$refs.genInfoForm;

  // 并行校验所有表单
  Promise.all([basicForm, genForm].map(getFormPromise)).then(async res => {
    const validateResult = res.every(item => !!item);
    
    if (validateResult) {
      // 构建完整的表对象数据
      const genTable: any = Object.assign({}, info.value); // 生成表对象
      genTable.columns = columns.value; // 字段信息
      
      // 树形结构参数
      genTable.params = {
        treeCode: info.value?.treeCode,
        treeName: info.value.treeName,
        treeParentCode: info.value.treeParentCode,
        parentMenuId: info.value.parentMenuId
      };
      
      // 提交更新请求
      const response = await updateGenTable(genTable);
      proxy?.$modal.msgSuccess(response.msg);
      
      // 成功后关闭页面
      if (response.code === 200) {
        close();
      }
    } else {
      proxy?.$modal.msgError("表单校验未通过，请重新检查提交内容");
    }
  });
}

/**
 * 表单校验Promise封装
 * @param form 表单组件实例
 * @returns Promise<boolean> 校验结果Promise
 */
const getFormPromise = (form: any) => { // 表单对象
  return new Promise(resolve => {
    form.validate((res: any) => { // 校验结果
      resolve(res);
    });
  });
}

/**
 * 关闭页面并返回列表页
 */
const close = () => {
  const obj = {path: "/tool/gen", query: {t: Date.now(), pageNum: route.query.pageNum}};
  proxy?.$tab.closeOpenPage(obj);
}

// ============ 页面初始化 ============

/**
 * 异步初始化页面数据
 * 获取表详细信息、字典选项等
 */
(async () => {
  const tableId = route.params && route.params.tableId as string;
  if (tableId) {
    // 获取表详细信息
    const res = await getGenTable(tableId);
    columns.value = res.data.rows;
    info.value = res.data.info;
    tables.value = res.data.tables;
    
    /** 查询字典下拉列表 */
    const response = await getDictOptionselect();
    dictOptions.value = response.data;
  }
})();
</script>