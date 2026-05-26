<template>
  <div class="swipper-setting-container sys-dialog">
    <span class="swipper-set-title">容器设置</span>
    <el-divider style="margin:10px 0" />
    <el-form :model="tagsInfo" ref="tagForm">
      <div class="form-cont">
        <el-card class="box-card" v-for="(item, idx) in tagsInfo" :key="idx">
          <template #header>
            <div class="card-header">
              <span>tab{{ idx + 1 }}</span>
              <div class="operate" style="cursor:pointer" v-if="idx > 0">
                <el-icon @click="operateTags('del', idx)">
                  <CloseBold />
                </el-icon>
              </div>
            </div>
          </template>
          <el-input v-model="item.signName" placeholder="请输入" maxlength="10" show-word-limit clearable
            style="width: 100%" @blur="onBlurOutput(idx)" />
        </el-card>
      </div>
    </el-form>
    <el-button type="primary" plain style="width: 94%;margin: 0 3%;" @click="operateTags('add')">+ 增加Tab标签</el-button>
  </div>
</template>

<script lang="ts" setup>
import { ComponentInternalInstance, defineProps } from 'vue';
import { ElForm } from 'element-plus';
import { defineEmits } from 'vue';
import type { FormInstance } from 'element-plus';
import _ from 'lodash';
const props = defineProps({
  initTagsInfo: {
    type: Array,
    default: () => {
      return []
    }
  }
});
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // any - Vue实例代理对象 (any)
const tagForm = ref<FormInstance>();
const tagsInfo = ref<any>(_.cloneDeep(props.initTagsInfo)); // any - 标签信息数组 (Array<{id: string, signName: string, actRptList: Array<any>}>) 
const emit = defineEmits(['updateTags']);


watch(() => props.initTagsInfo, () => {
  tagsInfo.value = _.cloneDeep(props.initTagsInfo).map((item: any) => { // any - 标签项 (Object<{id: string, signName: string, actRptList: Array<any>}>) 
    return {
      ...item,
      signName: item?.signName
    }
  })
})

/*
*校验规则：1.一个tab，名称可以为空；2或3个tab，任一一个tab名称不可为空
*        2.tab间内容不可重复
**/
const onBlurOutput = (idx: number) => {
  if (tagsInfo.value.length > 1) {
    if (tagsInfo.value.some((item: any) => item.signName === "")) { // any - 标签项 (Object<{id: string, signName: string, actRptList: Array<any>}>) 
      proxy?.$modal.msgError('标签内容不能为空！');
      return;
    }
  }
  //校验不能有重复的tag名称
  let otherTags = tagsInfo.value.filter((item: any, i: number) => { return i !== idx }); // any - 标签项 (Object<{id: string, signName: string, actRptList: Array<any>}>) 
  if (otherTags.every((item: any) => item.signName !== (tagsInfo.value[idx] as any).signName)) { // any - 标签项 (Object<{id: string, signName: string, actRptList: Array<any>}>) 
    emit('updateTags', tagsInfo.value, idx, 'modify');
  } else {
    proxy?.$modal.msgError('标签内容不能相同！');
    return;
  }
};
const operateTags = (sign: string, idx?: number) => {
  if (sign === 'add') {
    if (tagsInfo.value.length === 3) {
      proxy?.$modal.msgError('最多添加3个tab');
      return;
    }
    tagsInfo.value.push({
      id: null,
      carouselId: null, //轮播图定义表ID
      signName: '', //页签名称
      init: '',
      actRptList: []

      // [
      //   {
      //         "actId": null, // 营销活动文章id,
      //         "actTitle": "", // 活动标题
      //         "actSubTitle": "", // 活动副标题
      //         "actAbstract": "", //   活动摘要
      //         "imgFileUrl": "", // 图片文件URL
      //         "imgByteData": "", // 图片二进制
      //         "reportId": "", // 报表ID
      //         "termUserName":""   // 团队成员
      //   }
      // ]
    });
  }
  if (sign === 'del' && idx) {
    if ((tagsInfo.value[idx] as any).signName !== "") { // any - 标签项 (Object<{id: string, signName: string, actRptList: Array<any>}>) 
      proxy?.$modal.confirm(`确定要删除吗,删除后将删除挂载在tag下的数据`).then(() => {
        if (tagsInfo.value.length > 1) {
          tagsInfo.value.splice(idx, 1);
          emit('updateTags', tagsInfo.value, idx, 'del');
        }
      });
    } else {
      if (tagsInfo.value.length > 1) {
        tagsInfo.value.splice(idx, 1);
        emit('updateTags', tagsInfo.value, idx, 'del');
      }
    }
  }
};
</script>
<style lang="scss" scoped>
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

.swipper-set-title {
  padding-top: 10px;
  padding-left: 10px;
  display: inline-block;
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC', sans-serif;
  font-weight: 650;
  font-size: 14px;
  color: #171A1D;
}

:deep(.el-divider--horizontal) {
  margin: 10px 0 10px !important;
}

.swipper-setting-container {
  background-color: #fff;
  box-shadow: 1px 1px 3px rgba(91, 90, 90, 0.5);
  margin-left: 20px;
  min-height: 78vh;
  //min-width: 399px;
  width: 350px;
}

//.swipper-set-title {
//  padding-top: 10px;
//  padding-left: 10px;
//  display: inline-block;
//}
.form-cont {
  padding: 10px;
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
}

.el-dropdown-link {
  margin-right: 10px;
  margin-top: 5px;
}
</style>
