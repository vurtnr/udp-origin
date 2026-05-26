<template>
  <!-- 工具选择对话框主容器 -->
  <el-dialog :title="getLangLabel('DATA-COMMON-0014')" v-model="visible" width="1200px" top="5vh" :footer="null" :close-on-click-modal="false"
    :close-on-press-escape="false" destroy-on-close append-to-body @close="close" class="tool-dialog">
    <!-- 过渡动画效果 -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="report-wrap">
        <!-- 工具列表加载状态 -->
        <div v-loading="toolListLoading">
          <!-- 工具列表内容区域 -->
          <div
            class="content-body__list content-body__wrap"
            v-loading="toolListLoading"
            v-if="toolList.length > 0"
          >
            <!-- 工具卡片列表容器 -->
            <div class="card-list-item tool-list-item">
              <!-- 工具列表项 -->
              <div v-for="(item, index) in toolList" :key="index" class="tool-list-item-index">
                <div :class="['panel-highlight-service']">
                  <!-- 工具标题区域 -->
                  <h3>
                    <!-- 长标题使用省略号并添加工具提示 -->
                    <el-tooltip v-if="item.toolName?.length > 20">
                      <template #content>
                        <span class="high-text" style="max-width:300px" v-html="item.toolName" />
                      </template>
                      <span class="long-text">{{ item.toolName.slice(0, 20) + '...' }}</span>
                    </el-tooltip>
                    <span v-else class="long-text" v-html="item.toolName" />
                  </h3>
                  <!-- 工具图标区域 -->
                  <div class="img-box">
                    <img :src="item.toolImgUrl" alt="" v-if="item.toolImgUrl" />
                  </div>
                  <!-- 工具描述区域 -->
                  <div class="inner-content">
                    <!-- 长描述使用工具提示 -->
                    <el-tooltip placement="top" v-if="item.toolDesc?.length > 40">
                      <template #content>
                        <span class="high-text" style="max-width:360px;" v-html="item.toolDesc" />
                      </template>
                      <p class="desc">{{ item.toolDesc }}</p>
                    </el-tooltip>
                    <p class="desc" v-else>{{ item.toolDesc }}</p>
                  </div>
                  <!-- 添加到工作台按钮 -->
                  <el-button type="primary" class="add-report" @click="addToWorkbench(item)" v-if="layout.findIndex((el:any)=>el.id == item.id) ==-1"
                    >{{ getLangLabel('WB-INDEX-0039') }}</el-button
                  >
                  <!-- 已添加状态按钮 -->
                  <el-button type="primary" class="add-report" disabled v-else>{{ getLangLabel('WB-INDEX-0040') }}</el-button>
                </div>
              </div>
            </div>
          </div>
          <!-- 空数据状态展示 -->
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
/**
 * 工具选择对话框组件
 * 用于显示可用工具列表并提供添加到工作台的功能
 */

// 导入事件总线工具
import eventBus from "@/utils/eventBus"
// 导入获取工具列表API
import { getHomepageTool } from '@/api/system/tool/index';
// 导入Vue内部实例类型
import { ComponentInternalInstance } from 'vue';
// 导入工作台状态管理
import useHomeStore from '@/store/modules/home';
// 导入语言配置
import useLanguage from "@/configs/language";
// 导入首页统计数据API
import {addHomepageStatistics } from "@/api/marketManage/marketManage.js";

// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 响应式数据定义
const visible = ref(false); // 对话框可见性状态
const toolList = ref<any>([]); // 工具列表数据
const toolListLoading = ref(true); // 工具列表加载状态
const homeStore = useHomeStore(); // 工作台状态管理实例

// 获取工作台布局数据
const layout = computed(() => {return homeStore.layout});

// 获取语言标签工具函数
const { getLangLabel } = useLanguage();

/**
 * 获取工具列表数据
 * 从服务器获取可用工具列表
 */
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

/**
 * 关闭对话框
 */
const close = () => {
  visible.value = false;
};

/**
 * 显示对话框
 * 获取工具列表并显示对话框
 */
const show = async () => {
  await getToolList();
  visible.value = true;
};

/**
 * 添加工具到工作台
 * @param info 工具信息
 */
const addToWorkbench = (info:any) => {
  // 发送添加工具事件
  eventBus.emit('addToWorkbenchTool', info);
  // 记录添加工具的统计数据
  addHomepageStatistics({busiType:'4',opType:'41',busiId:info.id,anyDog:JSON.stringify({homePage:homeStore.getDefaultId})})
};

// 对外暴露的方法
defineExpose({
  show,
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// 工具对话框样式定义
.tool-dialog {
  position: relative;
  // height: 722px;
  .content-body__list .content-body__wrap {
    display: flex;
    flex-wrap: wrap;
  }
}

// 内容列表区域样式
.content-body__list {
  padding-top: 10px;
  .card-list-item {
    padding: 0;
    margin: 0;
  }
  // 空数据状态样式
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

// 工具卡片图片容器深度样式
:deep(.card-list-item .img-box){
  height: 225px;
  img {
    object-fit: contain;
  }
}

// 内容列表卡片项样式
.content-body__list .card-list-item {
  cursor: pointer;
  margin-bottom: 10px;
  .panel-highlight-service.is-selected{border:1px solid #4595F7;}

  // 添加到工作台按钮样式
  .add-report{
    width:100%;
    //margin: 16px 0 0;
    background: var(--el-color-bg-light);
    border: 0;
    color: var(--el-color-primary);
  }
  // 高亮服务面板样式
  .panel-highlight-service{
    padding:10px;
    margin-bottom: 5px;
    &::before {
      content: unset;
    }
  }
  // 工具列表项样式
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
  // 图片容器样式
  .img-box {
    height: 142px;
  }
}

// 标签行样式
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

// 卡片列表项底部样式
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