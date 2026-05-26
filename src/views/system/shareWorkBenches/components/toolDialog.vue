<template>
  <el-dialog :title="getLangLabel('DATA-COMMON-0014')" v-model="visible" width="1200px" top="5vh" :footer="null" :close-on-click-modal="false"
    :close-on-press-escape="false" destroy-on-close append-to-body @close="close" class="tool-dialog">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="report-wrap">
        <div v-loading="toolListLoading">
          <div
            class="content-body__list content-body__wrap"
            v-loading="toolListLoading"
            v-if="toolList.length > 0"
          >
            <div class="card-list-item tool-list-item">
              <div v-for="(item, index) in toolList" :key="index" class="tool-list-item-index">
                <div :class="['panel-highlight-service']">
                  <h3>
                    <el-tooltip v-if="item.toolName?.length > 20">
                      <template #content>
                        <span class="high-text" style="max-width:300px" v-html="item.toolName" />
                      </template>
                      <span class="long-text">{{ item.toolName.slice(0, 20) + '...' }}</span>
                    </el-tooltip>
                    <span v-else class="long-text" v-html="item.toolName" />
                  </h3>
                  <div class="img-box">
                    <img :src="item.toolImgUrl" alt="" v-if="item.toolImgUrl" />
                  </div>
                  <div class="inner-content">
                    <el-tooltip placement="top" v-if="item.toolDesc?.length > 40">
                      <template #content>
                        <span class="high-text" style="max-width:360px;" v-html="item.toolDesc" />
                      </template>
                      <p class="desc">{{ item.toolDesc }}</p>
                    </el-tooltip>
                    <p class="desc" v-else>{{ item.toolDesc }}</p>
                  </div>
                  <el-button type="primary" class="add-report" @click="addToWorkbench(item)" v-if="layout.findIndex((el:any)=>el.id == item.id) ==-1"
                    >{{ getLangLabel('WB-INDEX-0039') }}</el-button
                  >
                  <el-button type="primary" class="add-report" disabled v-else>{{ getLangLabel('WB-INDEX-0040') }}</el-button>
                </div>
              </div>
            </div>
          </div>
          <div class="content-body__list empty" v-if="toolList.length == 0 && !toolListLoading">
            <img src="../../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
            <p>{{ getLangLabel('DATA-MARKET-0007') }}</p>
          </div>
        </div>
      </div>
    </transition>
  </el-dialog>
</template>
<script setup lang="ts">
import eventBus from "@/utils/eventBus"
import { getHomepageTool } from '@/api/system/tool/index';
import { ComponentInternalInstance } from 'vue';
import useHomeStore from '@/store/modules/home';
import useLanguage from "@/configs/language";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const visible = ref(false);
const toolList = ref<any>([]);
const toolListLoading = ref(true);
const homeStore = useHomeStore();
const layout = computed(() => {return homeStore.layout});
const { getLangLabel } = useLanguage();
const getToolList = async () => {
  toolListLoading.value = true;
  const res = await getHomepageTool({
    pageNum: 1,pageSize: 99,
  });
  if (res.code === 200) {
    toolList.value = res.rows;
  }
  toolListLoading.value = false;
};
const close = () => {
  visible.value = false;
};
const show = async () => {
  await getToolList();
  visible.value = true;
};

const addToWorkbench = (info:any) => {
  eventBus.emit('addToWorkbenchTool', info);
};

defineExpose({
  show,
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.tool-dialog {
  position: relative;
  // height: 722px;
  .content-body__list .content-body__wrap {
    display: flex;
    flex-wrap: wrap;
  }
}

.content-body__list {
  padding-top: 10px;
  .card-list-item {
    padding: 0;
    margin: 0;
  }
  &.empty {
    height: 500px;
    padding: 60px 0;
    justify-content: center;
    text-align: center;

    >p {
      width: 100%;
      font-size: 14px;
    }
  }
}

:deep(.card-list-item .img-box){
  height: 225px;
  img {
    object-fit: contain;
  }
}

.content-body__list .card-list-item {
  cursor: pointer;
  margin-bottom: 10px;
  .panel-highlight-service.is-selected{border:1px solid #4595F7;}

  .add-report{
    width:100%;
    //margin: 16px 0 0;
    background: var(--el-color-bg-light);
    border: 0;
    color: var(--el-color-primary);
  }
  .panel-highlight-service{
    padding:10px;
    margin-bottom: 5px;
    &::before {
      content: unset;
    }
  }
  &.tool-list-item{
    display: flex;
    width:100% !important;
    flex-wrap: wrap;
    gap: 20px;
    .tool-list-item-index{
      width: calc(33.3% - 20px);
      height: 303px;
      // margin-right: 10px;
      background: linear-gradient(to bottom, #f3f5f8 0%, #ffffff 100%);
      border: 1px solid #e9eaeb;
      border-radius: 5px;
      .panel-highlight-service {
        padding: 6px 16px 10px;
        background: linear-gradient(to bottom, #edf1f5 0%, #ffffff 20%);
        border: none;
      }
      h3 {
        display: block;
        line-height: 24px;
        font-size: 16px;
      }
    }
  }
  .img-box {
    height: 142px;
  }
}

.tag-line {
  height: 20px !important;
  line-height: 20px !important;
  color: var(--el-color-primary) !important;
  background-color: var(--el-color-bg-light) !important;
  border-radius: 4px !important;
  //padding: 0 10px!important;
  margin-right: 5px!important;
  border: 1px solid var(--el-color-primary) !important;
  font-size:13px;
}
.card-list-item__footer {
  .el-button{
    background-color: rgba(237, 242, 249, 1) !important;
    color: var(--el-color-primary) !important;
    border: none !important;
  }
  .el-button:hover{
    background-color: rgba(46, 124, 232, 1) !important;
    color: #fff !important;
    border: none !important;
  }
}
</style>
