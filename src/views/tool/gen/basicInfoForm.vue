<template>
  <!-- 表基础信息表单 -->
  <el-form ref="basicInfoForm" :model="infoForm" :rules="rules" label-width="150px">
    <el-row>
      <!-- 第一行：表名称和表描述 -->
      <el-col :span="12">
        <el-form-item label="表名称" prop="tableName">
          <el-input placeholder="请输入仓库名称" v-model="infoForm.tableName" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="表描述" prop="tableComment">
          <el-input placeholder="请输入" v-model="infoForm.tableComment" />
        </el-form-item>
      </el-col>
      
      <!-- 第二行：实体类名称和作者 -->
      <el-col :span="12">
        <el-form-item label="实体类名称" prop="className">
          <el-input placeholder="请输入" v-model="infoForm.className" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="作者" prop="functionAuthor">
          <el-input placeholder="请输入" v-model="infoForm.functionAuthor" />
        </el-form-item>
      </el-col>
      
      <!-- 第三行：备注 -->
      <el-col :span="24">
        <el-form-item label="备注" prop="remark">
          <el-input type="textarea" :rows="3" v-model="infoForm.remark"></el-input>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup lang="ts">
// ============ 导入依赖 ============

// Vue类型导入
import { PropType } from 'vue';

// ============ 属性定义 ============

/**
 * 组件属性定义
 * info: 表单基础信息数据对象
 */
const prop = defineProps({
    info: {
        type: Object as PropType<any>, // 表单信息对象
        default: () => {
            return {};
        }
    }
});

// ============ 响应式数据定义 ============

/**
 * 表单数据计算属性
 * 将传入的info属性转换为响应式数据
 */
const infoForm = computed(() => prop.info)

// ============ 表单校验规则 ============

/**
 * 表单校验规则配置
 * 定义各字段的必填验证和提示信息
 */
const rules = ref({
    // 表名称必填校验
    tableName: [{ required: true, message: "请输入表名称", trigger: "blur" }],
    // 表描述必填校验
    tableComment: [{ required: true, message: "请输入表描述", trigger: "blur" }],
    // 实体类名称必填校验
    className: [{ required: true, message: "请输入实体类名称", trigger: "blur" }],
    // 作者必填校验
    functionAuthor: [{ required: true, message: "请输入作者", trigger: "blur" }]
});
</script>