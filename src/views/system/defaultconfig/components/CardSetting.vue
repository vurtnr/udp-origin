<template>
  <div class="swipper-setting-container swiper-dialog">
    <span class="swipper-set-title">指标卡片配置</span>
    <el-divider style="margin:10px 0" />
    <div class="form-cont">
      <el-form ref="swiperFormRef" :model="form" :rules="rules">
        <p class="form-title">筛选条件</p>
        <el-form-item v-for="i in dataConditionList" :label="`${i.conditionName}：`" :prop="i.conditionType"
          style="display:flex" class="jiage-time">
          <el-select v-model="i.conditionValue" @change="form[i.conditionType] = i.conditionValue" clearable placeholder="请选择" style="width: 100%;">
            <el-option v-for="item in i.conditionDictList" :key="item.value" :label="item.label"
              :value="item.value"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <el-button type="primary" style="width: 100px;float: right;margin-top: 10px;" @click="submitForm">确定</el-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ElForm } from 'element-plus';
import { ComponentInternalInstance } from 'vue';
import { deepClone } from "@/utils";

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const emit = defineEmits(["changSetting"]);
const props = defineProps({
  dataConditionList: {
    type: Array,
    default: () => {
      return []
    }
  },
});

const swiperFormRef = ref<InstanceType<typeof ElForm>>();


//筛选条件数组 来自父组件
const dataConditionList = ref<any>([]); // any - 筛选条件数组 (Array<{conditionName: string, conditionType: string, conditionValue: string, conditionDictList: Array<{value: string, label: string}>}>) 
let rules = reactive<FormRules<RuleForm>>({})
const form  = ref({});

const showCond = () => {
  dataConditionList.value = deepClone(props.dataConditionList);
  dataConditionList.value.forEach((item: any) => { // any - 筛选条件对象 (Object<{conditionName: string, conditionType: string, conditionValue: string, conditionDictList: Array<{value: string, label: string}>}>) 
    let of = {required: true, message: `请选择${item.conditionName}`, trigger: 'change'};
    rules[item.conditionType] = [of];
    form.value[item.conditionType] = item.conditionValue;
  })
}
showCond();

//监听字典数据变化
watch(() => props.dataConditionList, (value) => {//由于useDict是异步的 暂存使用watch监听
  showCond()
}, { deep: true });
//提交表单
const submitForm = () => {
  swiperFormRef.value?.validate((valid: any) => { // any - 表单验证结果 (boolean) 
    if (valid) {
      emit('changSetting', dataConditionList.value)
    } else {
      return false;
    }
  })
}

</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.box-card {
  margin-bottom: 12px;
  background: none;
  border: 1px solid #f9faf9;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(#000, 0.1);
}

:deep(.el-card__header) {
  padding: 8px 0 8px 15px;
  border-bottom: unset;
}

.form-title.mar-bom-15 {
  margin-bottom: 15px;
}

.swipper-setting-container {
  background-color: #fff;
  box-shadow: 1px 1px 3px rgba(91, 90, 90, 0.5);
  margin-left: 20px;
  min-height: 78vh;
  //min-width: 399px;
  width: 350px;
  font-size: 14px;
}

.swipper-set-title {
  padding-top: 10px;
  padding-left: 10px;
  display: inline-block;
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC', sans-serif;
  font-weight: 650;
  font-size: 14px;
  color: #171A1D;
}

.form-cont {
  padding: 0 10px 10px 10px;
}

.box-card {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
}

.operate {
  width: 100px;
  text-align: right;

  :deep(.el-dropdown) {
    vertical-align: unset !important;
  }
}

.el-dropdown-link {
  margin-right: 10px;
  margin-top: 5px;
  cursor: pointer;
}

:deep(.el-divider--horizontal) {
  margin: 10px 0 10px !important;
}

// .form-cont {
//   width: 399px;
// }
.form-title {
  padding-left: 8px;
  margin: 15px 0px 10px 0;
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
  font-weight: 650;
  color: #171a1d;
  line-height: 18px;
  border-left: 3px solid var(--el-color-primary);
}

:deep(.el-upload) {
  width: 100%;
}

.banner-uploader {
  width: 100%;
  height: 96px;
  border: 1px dashed var(--el-color-primary);
  border-radius: 4px;
  text-align: center;
}

.banner-uploader .banner {
  width: 100%;
  height: 94px;
  // width: 178px;
  // height: 178px;
  //display: block;
}

.empty-pos {
  width: 100%;
  height: 94px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;

  .img-block {
    width: 32px;
    height: 32px;
    margin-top: 8px;
  }

  .img-desc {
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC', sans-serif;
    font-weight: 500;
    color: #171a1d;
    text-align: left;
    line-height: 25px;
  }

  .img-tip {
    font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
    color: rgba(23, 26, 29, 0.8);
    text-align: left;
    line-height: 25px;
    font-size: 11px;
  }
}

:deep(.el-card__body) {
  width: 100%;
  padding-top: 0 !important;
}

.el-form-item {
  display: block;
  width: 100%;
  //margin-right: 20px;
  margin-bottom: 22px;

  &.full-width {

    // width: 100%;
    &.upload {
      .el-form-item__content {
        >div {
          margin-right: 20px;

          >p {
            margin: 0;
            font-size: 12px;
            color: #333;
          }
        }
      }
    }
  }

  :deep(.el-form-item__label) {
    font-weight: 500;
  }
}

.input-num {
  :deep(.el-input__inner) {
    text-align: left;
  }
}
</style>
