<template>
  <TitleCard use-title="筛选属性管理" title-desc=""></TitleCard>
  <div class="user-table merge-panel">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="search">
        <el-form ref="queryFormRef" :model="queryParams" :inline="true">
          <el-form-item label="属性名称" prop="attrName">
            <el-input v-model="queryParams.attrName" placeholder="请输入" style="width: 160px" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item class="form-btns">
            <el-button @click="resetQuery"> <svg-icon icon-class="restart-line" /> 重置 </el-button>
            <el-button @click="handleQuery" type="primary"> <svg-icon icon-class="search-line" /> 查询 </el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-button type="primary" @click="handleAdd()">
              <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
            </el-button>
          </el-col>

          <right-toolbar :search="false" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="attrList" ref="attrTableRef">
        <el-table-column prop="attrName" label="属性名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" min-width="100" />
        <el-table-column prop="updateTime" label="修改时间" min-width="100" />
        <el-table-column fixed="right" label="操作" width="150">
          <template #default="scope">
            <el-button link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
    </el-card>

    <el-dialog :title="dialog.title" v-model="dialog.visible" destroy-on-close append-to-body width="600px" @close="cancel">
      <el-form ref="attrFormRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="属性编码" prop="attrCode">
          <el-input v-model="form.attrCode" placeholder="请输入属性编码" />
        </el-form-item>
        <el-form-item label="属性名称" prop="attrName">
          <el-input v-model="form.attrName" placeholder="请输入属性名称" />
        </el-form-item>
        <el-form-item label="描述" prop="attrDesc">
          <el-input v-model="form.attrDesc" placeholder="请输入属性描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="attr" lang="ts">

import {FilterAttrDefForm,FilterAttrDefQuery,FilterAttrDefVO} from '@/api/filterAttr/types';
import { addFilterAttr, delFilterAttr, getFilterAttr, filterAttrlist, updateFilterAttr } from '@/api/filterAttr/attr';
import { ComponentInternalInstance } from 'vue';
import { ElTable, ElForm } from 'element-plus';
const { proxy } = getCurrentInstance() as ComponentInternalInstance
// const { proxy } = getCurrentInstance() as ComponentInternalInstance
// const { sys_show_hide, sys_normal_disable } = toRefs<any>(proxy?.useDict("sys_show_hide", "sys_normal_disable"));

const attrList = ref<FilterAttrDefVO[]>([])
const loading = ref(true)
const total = ref(0)

const dialog = reactive<DialogOption>({
    visible: false,
    title: ''
});

const queryFormRef = ref(ElForm);
const attrFormRef = ref(ElForm);
const initFormData = {
  id: "",
  attrCode: "",
  attrName: "",
  attrDesc: ""
}

const data = reactive<PageData<FilterAttrDefForm, FilterAttrDefQuery>>({
    form: { ...initFormData },
    queryParams: {
      pageNum: 1,
      pageSize: 10,
      attrName: ''
    },
    rules: {
        attrCode: [{ required: true, message: "属性编码不能为空", trigger: "blur" }],
        attrName: [{ required: true, message: "属性名称不能为空", trigger: "blur" }],
        attrDesc: [{ required: true, message: "属性描述不能为空", trigger: "blur" }]
    },
})

const addFlag = ref('');
const editFlag = ref('');
const attrTableRef = ref(ElTable);

const { queryParams, form, rules } = toRefs<PageData<FilterAttrDefForm, FilterAttrDefQuery>>(data)
/** 查询菜单列表 */
const getList = async () => {
    loading.value = true
    const res = await filterAttrlist(queryParams.value);
    if (res.rows) {
      attrList.value = res.rows
      total.value = res.total
    }
    loading.value = false
}

/** 取消按钮 */
const cancel = () => {
    reset()
    addFlag.value = '';
    editFlag.value = '';
    dialog.visible = false
}
/** 表单重置 */
const reset = () => {
    form.value = { ...initFormData };
    attrFormRef.value.resetFields();
}

/** 搜索按钮操作 */
const handleQuery = () => {
    getList();
}
/** 重置按钮操作 */
const resetQuery = () => {
    queryFormRef.value.resetFields();
    handleQuery();
}
/** 新增按钮操作 */
const handleAdd = async() => {
    dialog.visible = true;
    dialog.title = "添加";
}

/** 修改按钮操作 */
const handleUpdate = async (row: FilterAttrDefVO) => {
    dialog.visible = true;
    dialog.title = "修改";
    await nextTick(async () => {
        if (row.id) {
            const { data } = await getFilterAttr(row.id);
            reset();
            form.value = data;
        }
    })
}
/** 提交按钮 */
const submitForm = () => {
  attrFormRef.value.validate(async (valid: boolean) => {
        if (valid) {
            form.value.id ? await updateFilterAttr(form.value) : await addFilterAttr(form.value);
            proxy?.$modal.msgSuccess("操作成功");
            dialog.visible = false;
            getList();
        }
    })
}
/** 删除按钮操作 */
const handleDelete = async (row: FilterAttrDefVO) => {
  let descText = '删除后，进行报表添加时该属性不可见'
  await proxy?.$modal.confirm(h('div', null, [
    h('p', null, `是否确认删除属性名称为“${row.attrName}“的数据项?`),
    h('p', { style: 'color: #999' }, descText),
  ]));
  await delFilterAttr(row?.id);
  getList();
  proxy?.$modal.msgSuccess("删除成功");
}

onMounted(() => {
    getList();
});
</script>
<style lang="scss" scoped>
.width-full {
  width: 100%;
}

.icon-question {
  margin-left: 4px;
  font-size: 14px;
  color: #999;
}
</style>
