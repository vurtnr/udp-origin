<template>
  <!-- 报表选择对话框模板 -->
  <el-dialog :title="getLangLabel('WB-INDEX-0072')" v-model="visible" width="1200px" top="5vh" :footer="null" :close-on-click-modal="false"
    :close-on-press-escape="false" destroy-on-close append-to-body @close="close" class="report-dialog">
    <!-- 过渡动画包装容器 -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="report-wrap">
        <!-- 报表列表加载状态 -->
        <div v-loading="reportListLoading">
          <!-- 报表列表容器 -->
          <div
            class="content-body__list content-body__wrap"
            v-loading="reportListLoading"
            v-if="reportList.length > 0"
          >
            <!-- 报表卡片列表 -->
            <div class="card-list-item report-list-item">
              <!-- 报表项列表 -->
              <div class="left-box-item">
                <div v-for="(item, index) in reportList" :key="index" class="report-list-item-index">
                  <!-- 单个报表卡片 -->
                  <div :class="['panel-highlight-service']" @click="chooseCardItem(item)">
                    <!-- 报表标题 -->
                    <h3 @click="handleOpenBasic(item)">
                      <el-tooltip v-if="item.title?.length > 10">
                        <template #content>
                          <span class="high-text" style="max-width:300px" v-html="item.title" />
                        </template>
                        <span class="long-text" v-html="item.title" />
                      </el-tooltip>
                      <span v-else class="long-text" v-html="item.title" />
                    </h3>
                    <!-- 报表缩略图 -->
                    <div class="img-box" @click="handleOpenBasic(item)">
                      <img :src="item.pcImgUrl" alt="" v-if="item.pcImgUrl" />
                      <template v-else>
                        <img src="@/assets/images/tianhe/no-fm.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
                        <img src="@/assets/images/theme-green/no-fm.png" alt="" v-if="theme == 'green'" />
                        <img src="@/assets/images/theme-orange/no-fm.png" alt="" v-if="theme == 'orange'" />
                        <img src="@/assets/images/theme-red/no-fm.png" alt="" v-if="theme == 'red'" />
                      </template>
                    </div>
                    <!-- 操作按钮区域 -->
                    <el-button type="primary" class="add-report" @click="openReportUrl(item.langConfigId)" v-if="item.authFlag == '2'">{{ getLangLabel('DATA-MARKET-0015') }}</el-button>
                    <el-button type="primary" class="add-report" @click="handleOpenBasic(item)" v-else>{{ getLangLabel('DATA-MARKET-0014') }}</el-button>
                  </div>
                </div>
              </div>
              <!-- 右侧详情面板 (当前被注释掉)
              <div class="right-box-item">
                <div class="current-item-title">{{currentItem.title}}</div>
                <ol style="height: 22px;">
                  <li v-for="(tag, index) in currentItem.busOrgName" :key="index" class="tag-line tag-line__blue">{{ tag }}</li>
                </ol>
                <div class="currentItem-description">关键指标说明</div>
                <p style="margin-left: 15px;color: #666;">{{currentItem.calcCaliber}}</p>
              </div> -->
            </div>
          </div>
          <!-- 空状态显示 -->
          <div class="content-body__list empty" v-if="reportList.length == 0 && !reportListLoading">
            <img src="../../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
            <p>{{ getLangLabel('DATA-MARKET-0007') }}</p>
          </div>
        </div>
      </div>
    </transition>
    <!-- 基础信息对话框组件引用 -->
    <basic-info-dialog ref="basicInfoRef" from="refCard" />
  </el-dialog>
</template>
<script setup lang="ts">
/**
 * 报表选择对话框组件
 * 
 * 该组件用于在仪表盘配置中选择报表
 * 支持从服务器获取报表列表，并提供预览和添加到工作台的功能
 */

import { getListRefForm } from "@/api/dataMarket/dataMarket"; // 导入获取报表列表的API函数
import BasicInfoDialog from "../../../system/workbenches/components/basicInfoDialog.vue"; // 导入基础信息对话框组件
import router from "@/router"; // 导入Vue Router实例
import { ComponentInternalInstance, ref, computed } from 'vue'; // 导入Vue核心类型和函数
import useSettingsStore from '@/store/modules/settings'; // 导入设置状态管理
import {encrypt} from "@/utils/jsencrypt"; // 导入加密工具函数
import useLanguage from "@/configs/language"; // 导入语言配置
import {addHomepageStatistics } from "@/api/marketManage/marketManage.js"; // 导入添加统计信息API
import useHomeStore from '@/store/modules/home'; // 导入首页状态管理

// ============= 组件实例和通用方法 =============

const { proxy } = getCurrentInstance() as ComponentInternalInstance; // any - Vue 组件实例代理
const { getLangLabel } = useLanguage(); // 获取多语言标签的函数

// ============= 响应式状态数据 =============

const visible = ref(false); // 控制对话框的显示/隐藏
const reportList = ref<any>([]); // any - 报表列表数组
const reportListLoading = ref(true); // 报表列表加载状态
const currentItem=ref<any>({}); // any - 当前选中的报表项
const basicInfoRef = ref<InstanceType<typeof BasicInfoDialog> | null>(null); // 基础信息对话框组件引用
const theme = computed(() => { return useSettingsStore().theme }); // 计算当前主题样式
const cardId = ref(''); // 当前卡片ID
const homeStore = useHomeStore(); // 首页状态管理实例

// ============= 核心功能函数 =============

/**
 * 获取报表列表
 * @param id - 报表分类或父级ID
 * @description 从服务器获取报表数据，并更新组件状态
 */
const getReportList = async (id:any) => { // any - 获取报表列表的ID
  reportListLoading.value = true; // 设置加载状态为true
  const res = await getListRefForm({ // 调用API获取报表数据
    id: id,
  });
  if (res.code === 200) { // 如果API返回成功
    reportList.value = res.data; // 更新报表列表
    currentItem.value = res.data[0]; // 设置当前项为第一个报表
  }
  reportListLoading.value = false; // 设置加载状态为false
};

/**
 * 选择报表项
 * @param item - 选中的报表项数据
 * @description 更新当前选中的报表项
 */
const chooseCardItem=(item:any)=>{ // any - 选中的报表项
  currentItem.value = item;
}

/**
 * 打开基础信息详情
 * @param item - 报表项数据
 * @description 打开报表详情对话框，记录统计信息
 */
const handleOpenBasic = (item:any) => { // any - 打开详情的报表项
  addHomepageStatistics({busiType:'2',opType:'21',busiId:item.langConfigId,anyDog:JSON.stringify({kpiId:cardId.value || '',homePage:homeStore.getDefaultId})}) // 记录操作统计
  basicInfoRef.value.show(item); // 显示基础信息对话框
}

/**
 * 打开报表URL
 * @param id - 报表ID
 * @description 加密参数并在新窗口打开报表
 */
const openReportUrl = (id:string)=>{
  const params:any = encrypt(JSON.stringify({ id: id+'',path:'4'})); // any - 加密后的参数
  const href = router.resolve({ // 生成报表页面的路由
    path: `/subscription/redirect-report`,
    query: { p: params}
  }).href;
  window.open(href, "_blank"); // 在新窗口打开报表
}

// ============= 页面跳转功能 =============

/**
 * 跳转到详情页
 * @param info - 报表信息对象
 * @description 在新窗口打开报表详情页面
 */
const goToDetail = (info:any) => { // any - 跳转详情的信息
  const { langConfigId } = info; // 从信息对象中解构报表ID
  const href = router.resolve({ // 生成详情页面路由
    path: '/subscription/detail',
    query: { id: langConfigId, pageType: 'workbench', opType: '0' },
  }).href;
  window.open(href, "_blank"); // 在新窗口打开详情页
}

// ============= 对话框控制函数 =============

/**
 * 关闭对话框
 * @description 重置组件状态并隐藏对话框
 */
const close = () => {
  cardId.value = ''; // 重置卡片ID
  visible.value = false; // 隐藏对话框
};

/**
 * 显示对话框
 * @param id - 报表ID或标识
 * @description 异步获取数据并显示对话框
 */
const show = async (id: any) => { // any - 显示报表的ID
  cardId.value = id; // 设置当前卡片ID
  await getReportList(id); // 异步获取报表列表
  visible.value = true; // 显示对话框
};

// ============= 暴露给父组件的方法 =============

defineExpose({
  show, // 暴露show方法供父组件调用
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.report-wrap {
  position: relative;
  // height: 722px;
  .content-body__list .content-body__wrap {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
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
  //cursor: pointer;
  margin-bottom: 10px;
  .panel-highlight-service.is-selected{border:1px solid var(--el-color-primary);}
  .left-box-item{
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    height: 500px;
    overflow: auto;
    gap: 20px;
  }
  .right-box-item{
    width: 260px;
    padding: 20px 16px;
    margin-left: 10px;
    background: #fff;
    border: 1px solid #e9eaeb;
    border-radius: 4px;
    .current-item-title{
      font-size: 14px;
      font-weight: bold;
    }
    .currentItem-description{
      margin-top: 20px;
      margin-bottom: 10px;
      color: #333;
      &::before {
        content: '';
        display: inline-block;
        width: 8px;
        height: 8px;
        margin-right: 6px;
        border-radius: 50%;
        background-color: var(--el-color-primary);
        border: none;
      }
    }
  }
  .add-report{
    width:100%;
    margin: 16px 0 0;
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
  &.report-list-item{
    display: flex;
    width:100% !important;
    flex-wrap: wrap;
    .report-list-item-index{
      width: calc(33.3% - 14px);
      height: 240px;
      // margin-right: 10px;
      background: linear-gradient(to bottom, #f3f5f8 0%, #ffffff 100%);
      border: 1px solid #e9eaeb;
      border-radius: 5px;
      .panel-highlight-service {
        padding: 6px 16px;
        background: linear-gradient(to bottom, #edf1f5 0%, #ffffff 20%);
        border: none;
      }
      h3 {
        font-size: 14px;
      }
    }
  }
  .img-box{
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
.card-list-item__footer{
  .el-button{
    background-color: #edf2f9 !important;
    color: var(--el-color-primary) !important;
    border: none !important;
  }
  .el-button:hover{
    background-color: var(--el-color-primary) !important;
    color: #fff !important;
    border: none !important;
  }
}
</style>


