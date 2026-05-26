<template>
  <!-- 密码修改对话框主容器 -->
  <div class="changePassword">
    <!-- 密码修改表单 -->
    <el-form>
      <!-- 账号输入区域 -->
      <el-form-item label="账号" class="mar-r-0">
        <el-input v-model="formData.userName" style="width: 300px;"></el-input>
      </el-form-item>
      <!-- 密码输入区域 -->
      <el-form-item label="密码" class="mar-r-0">
        <el-input 
          v-model="formData.newPassword" 
          type="password" 
          style="width: 300px;"
          placeholder="请输入" 
          clearable 
          @keyup.enter="submitForm"
         >
        </el-input>
      </el-form-item>
      <!-- 按钮操作区域 -->
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
// ==================== 导入依赖和工具函数 ====================
import { resetUserPwdByUserName } from "@/api/system/home"; // 导入密码重置API接口
const router = useRouter(); // 获取Vue Router实例，用于页面跳转
const { proxy } = getCurrentInstance(); // 获取当前组件实例，用于访问全局方法

// ==================== 响应式数据定义 ====================
const formData = ref({}) // 表单数据对象，包含用户名和新密码

// ==================== 表单操作方法 ====================
/**
 * 取消表单提交
 * 跳转到首页
 */
const cancel = () => {
  router.push('/index')
}

/**
 * 提交表单
 * 调用密码重置API，成功后显示提示信息
 */
const submitForm = async () => {
  await resetUserPwdByUserName(formData.value) // 调用密码重置接口
  proxy?.$modal.msgSuccess('操作成功'); // 显示操作成功提示
}
</script>

<style scoped lang="scss">
// ==================== 容器样式 ====================
.changePassword{
  margin: auto;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  width: 700px;
  height: 400px;
}
</style>