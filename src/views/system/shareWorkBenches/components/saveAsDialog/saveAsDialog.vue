<template>
  <el-dialog
    v-model="applyVisible"
    @close="unReqService"
    :title="`${getLangLabel('DATA-WGY-WORKBENCH-027')}`"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="500px"
  >
      <el-form-item :label="`${getLangLabel('DATA-WGY-WORKBENCH-028')}`" class="mar-r-0">
        <el-input v-model="applyDesc" @keyup.enter="submitForm"></el-input>
      </el-form-item>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">{{ getLangLabel('DATA-MARKET-0024') }}</el-button>
        <el-button type="primary" @click="submitForm">{{ getLangLabel('WB-INDEX-NEWS-0004') }} </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>


import useLanguage from "@/configs/language";

const { getLangLabel } = useLanguage();
const emit = defineEmits(['confirm', 'cancel']);
const applyVisible = ref(true);

const applyDesc = ref('');
const cancel = () => {
  emit('cancel');
}
const submitForm = async (event) => {
  if (applyDesc.value == '') {
    ElMessage.info(`${getLangLabel('DATA-WGY-WORKBENCH-029')}`);
    return;
  }
  emit('confirm', applyDesc.value);
}
</script>
<style lang="scss">
.basic-info-dialog {
  .el-dialog__body {
    // height: 630px;
    min-height: 300px;
  }
}

.view-dialog {
  .el-dialog__body {
    height: 650px;
  }
}
</style>
