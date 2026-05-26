<template>
  <el-form ref="userRef" :model="userForm" :rules="rules" label-width="80px">
    <el-form-item label="用户昵称" prop="nickName">
      <el-input v-model="userForm.nickName" maxlength="30" />
    </el-form-item>
    <el-form-item label="手机号码" prop="phonenumber">
      <el-input v-model="userForm.phonenumber" maxlength="11" />
    </el-form-item>
    <el-form-item label="邮箱" prop="email">
      <el-input v-model="userForm.email" maxlength="50" />
    </el-form-item>
    <el-form-item label="性别">
      <el-radio-group v-model="userForm.sex">
        <el-radio label="0">男</el-radio>
        <el-radio label="1">女</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submit">保存</el-button>
      <el-button type="danger" @click="close">关闭</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { updateUserProfile } from "@/api/system/user";
import { FormRules } from "element-plus";
import { ComponentInternalInstance } from "vue";
import { PropType } from "vue";
import { ElForm } from "element-plus";

const props = defineProps({
  user: {
    type: Object as PropType<any>,
  }
});
// 个人信息编辑组件
// 功能：用户个人基本信息修改

// ============ 数据定义 ============

/** 表单数据对象（响应式计算属性，实时跟随父组件传入的user对象变化） */
const userForm = computed(() => props.user);

/** 表单验证规则定义 */
const rules = ref<FormRules>({
  // 用户昵称验证规则：必填项，触发方式为失去焦点
  nickName: [{ required: true, message: "用户昵称不能为空", trigger: "blur" }],
  
  // 邮箱验证规则：必填项，格式校验，触发方式为失去焦点和内容变化
  email: [
    { required: true, message: "邮箱地址不能为空", trigger: "blur" }, 
    { type: "email", message: "请输入正确的邮箱地址", trigger: ["blur", "change"] }
  ],
  
  // 手机号码验证规则：必填项，格式校验（中国手机号格式），触发方式为失去焦点
  phonenumber: [
    { required: true, message: "手机号码不能为空", trigger: "blur" }, 
    { pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: "请输入正确的手机号码", trigger: "blur" }
  ],
});

// ============ 方法定义 ============

/**
 * 提交表单数据
 * 验证表单数据并提交用户信息修改请求
 */
const submit = () => {
  userRef.value.validate(async (valid: boolean) => {
    if (valid) {
      // 表单验证通过，调用API更新用户信息
      await updateUserProfile(props.user);
      // 显示成功提示消息
      proxy?.$modal.msgSuccess("修改成功");
    }
  });
};

/**
 * 关闭当前页面
 * 关闭个人信息编辑页面，返回上一页
 */
const close = () => {
  // 关闭当前标签页
  proxy?.$tab.closePage();
};
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const userRef = ref(ElForm);
</script>