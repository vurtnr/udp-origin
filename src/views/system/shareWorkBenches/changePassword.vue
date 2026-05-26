<template>
  <div class="changePassword">
    <el-form>
      <el-form-item label="账号" class="mar-r-0">
        <el-input v-model="formData.userName" style="width: 300px;"></el-input>
      </el-form-item>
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
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { resetUserPwdByUserName } from "@/api/system/home";
const router = useRouter();
const { proxy } = getCurrentInstance();

const formData = ref({})
const cancel = () => {
  router.push('/index')
}
const submitForm = async () => {
  await resetUserPwdByUserName(formData.value)
  proxy?.$modal.msgSuccess('操作成功');
}


</script>

<style scoped lang="scss">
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
