<template>
  <!-- 指标卡选择对话框模板 -->
  <el-dialog :title="title" v-model="visible" width="1200px" top="5vh" :footer="null" :close-on-click-modal="false"
    :close-on-press-escape="false" destroy-on-close append-to-body @close="close" class="index-card-dialog">
    <!-- 过渡动画包装容器 -->
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div class="report-wrap">
        <!-- 指标卡列表加载状态 -->
        <div v-loading="reportListLoading">
          <!-- 指标卡列表容器 -->
          <div
            class="content-body__list content-body__wrap"
            v-loading="reportListLoading"
            v-if="reportList.length > 0"
          >
            <!-- 左滑按钮 -->
            <div class="content-slide-img" @click="changeSlideFun(-1)"><ArrowLeftBold :class="slideStartIndex > 0 ? '' : 'img-disabled'"></ArrowLeftBold></div>
            <!-- 指标卡卡片列表 -->
            <div class="card-list-item report-list-item">
              <!-- 指标卡项列表 -->
              <div v-for="(item, index) in reportList" :key="index" :class="defaultCardIndex === item.langConfigId ? 'report-list-item-index report-list-item-line' : 'report-list-item-index'">
                <!-- 单个指标卡卡片 -->
                <div :class="['panel-highlight-service']">
                  <!-- 指标卡标题 -->
                  <h3 @click="handleOpenBasic(item)">
                    <el-tooltip v-if="item.indexName?.length > 20">
                      <template #content>
                        <span class="high-text" style="max-width:300px" v-html="item.indexName" />
                      </template>
                      <span class="long-text">{{ item.indexName.slice(0, 20) + '...' }}</span>
                    </el-tooltip>
                    <span v-else class="long-text" v-html="item.indexName" />
                  </h3>
                  <!-- 指标卡缩略图 -->
                  <div class="img-box" @click="handleOpenBasic(item)">
                    <img :src="item.indexPcImg" alt="" v-if="item.indexPcImg" />
                    <template v-else>
                      <img src="@/assets/images/tianhe/no-fm.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
                      <img src="@/assets/images/theme-green/no-fm.png" alt="" v-if="theme == 'green'" />
                      <img src="@/assets/images/theme-orange/no-fm.png" alt="" v-if="theme == 'orange'" />
                      <img src="@/assets/images/theme-red/no-fm.png" alt="" v-if="theme == 'red'" />
                    </template>
                  </div>
                </div>
              </div>
            </div>
            <!-- 右滑按钮 -->
            <div class="content-slide-img" @click="changeSlideFun(1)"><ArrowRightBold :class="slideStartIndex < (REPORT_LIST.length - 3) ? '' : 'img-disabled'"></ArrowRightBold></div>
          </div>
          <!-- 空状态显示 -->
          <div class="content-body__list_11 empty" v-if="reportList.length == 0 && !reportListLoading">
            <img src="../../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
            <p>{{ getLangLabel('DATA-MARKET-0007') }}</p>
          </div>
        </div>
      </div>
    </transition>
    <!-- 注释掉的工作台组件 (当前被注释掉)
    <div style="display: none;" v-if="from != 'state'">
      <workbenches v-show="false" from="indexCardDialog"></workbenches>
    </div> -->
    <!-- 基础信息详情组件引用 -->
    <basic-info-detail ref="basicInfoRef" :cardId="tempData" from="indexCard" :defaultCardIndex="defaultCardIndex"/>
    
  </el-dialog>
</template>
<script setup lang="ts">
/**
 * 指标卡选择对话框组件
 * 
 * 该组件用于在仪表盘配置中选择指标卡
 * 支持从服务器获取指标卡列表，并提供预览和添加到工作台的功能
 */

import eventBus from "@/utils/eventBus" // 导入事件总线
import workbenches from "@/views/system/workbenches/workbenchesPage.vue" // 导入工作台组件
import { getListRefCard, getServRefCard } from "@/api/dataMarket/dataMarket"; // 导入获取指标卡列表的API函数
import { ComponentInternalInstance, nextTick, ref, computed, reactive } from 'vue'; // 导入Vue核心类型和函数
import basicInfoDetail from "./basicInfoDetail.vue"; // 导入基础信息详情组件
import router from "@/router"; // 导入Vue Router实例
import useHomeStore from '@/store/modules/home'; // 导入首页状态管理
import useSettingsStore from '@/store/modules/settings'; // 导入设置状态管理
import useLanguage from "@/configs/language"; // 导入语言配置
import {addFormStatistics,addHomepageStatistics} from "@/api/marketManage/marketManage"; // 导入添加统计信息API

// ============= 组件实例和通用方法 =============

const { proxy } = getCurrentInstance() as ComponentInternalInstance; // any - Vue 组件实例代理

// ============= 组件Props定义 =============

const props = defineProps({
  from: {
    type: String,
    default: ''
  }
})

// ============= 响应式状态数据 =============

let REPORT_LIST = reactive<any[]>([]); // any[] - 指标卡列表数组
let slideStartIndex = ref(0); // 幻灯片起始索引
let slideChooseIndex:number = 0; // 幻灯片当前选择索引
const { getLangLabel } = useLanguage(); // 获取多语言标签的函数
const visible = ref(false); // 控制对话框的显示/隐藏
const reportList = ref<any>([]); // any - 指标卡列表数组
const reportListLoading = ref(true); // 指标卡列表加载状态
const basicInfoRef = ref<InstanceType<typeof basicInfoDetail> | null>(null); // 基础信息详情组件引用
let homeStore = useHomeStore(); // 首页状态管理实例
const layout = computed(() => {return homeStore.layout}); // 计算当前布局
const title = ref(getLangLabel('WB-INDEX-0043')) // 对话框标题
const theme = computed(() => { return useSettingsStore().theme }); // 计算当前主题样式
const defaultCardIndex = ref(''); // 默认选中的指标卡ID
const tempData = ref({}); // 临时数据

// ============= 核心功能函数 =============

/**
 * 获取指标卡列表
 * @param id - 指标卡分类或服务ID
 * @description 从服务器获取指标卡数据，并更新组件状态
 */
const getReportList = async (id:any) => { // any - 获取指标卡列表的ID
  reportListLoading.value = true; // 设置加载状态为true
  let res:any; // any - API响应结果
  // 根据来源类型调用不同的API
  if (props.from == 'stateView') {
    res = await getServRefCard({ // 获取服务关联的指标卡
      serviceId: id,
    });
  } else {
    res = await getListRefCard({ // 获取指标卡列表
      id: id,
    });
  }
  if (res.code === 200) { // 如果API返回成功
    REPORT_LIST = res.data || []; // 更新指标卡列表
    reportList.value = REPORT_LIST.slice(0, 3); // 显示前3个指标卡
    slideStartIndex.value = 0; // 重置幻灯片起始索引
    
    if(reportList.value.length > 0){ // 如果有指标卡数据
      defaultCardIndex.value = reportList.value[0].langConfigId; // 设置默认选中ID
      // 记录统计信息
      if(props.from == 'stateView'){
        addFormStatistics({opType:'12',busiId:defaultCardIndex.value,anyDog:JSON.stringify({comId:tempData.value.parentId || '',formId:tempData.value.langConfigId || ''})});
      }else{
        addHomepageStatistics({busiType:'2',opType:'22',busiId:defaultCardIndex.value,anyDog:JSON.stringify({kpiId:tempData.value || '',homePage:homeStore.getDefaultId})})
      }
    }
  }
  reportListLoading.value = false; // 设置加载状态为false
};

/**
 * 切换幻灯片
 * @param num - 切换方向，-1向左，1向右
 * @description 改变当前显示的指标卡列表，并更新选中项
 */
const changeSlideFun = (num:number) => {
  if(num > 0){ // 向右切换
    if(slideStartIndex.value+num+2 < REPORT_LIST.length){ // 确保不会超出列表范围
      slideStartIndex.value+=num; // 增加起始索引
      slideChooseIndex+=num; // 增加选择索引
      reportList.value = REPORT_LIST.slice(slideStartIndex.value, slideStartIndex.value + 3); // 更新显示列表
      handleOpenBasic(REPORT_LIST[slideChooseIndex]) // 打开当前选择的指标卡
    }
  }else{ // 向左切换
    if(slideStartIndex.value+num >= 0){ // 确保不会超出列表范围
      slideStartIndex.value+=num; // 减少起始索引
      slideChooseIndex+=num; // 减少选择索引
      reportList.value = REPORT_LIST.slice(slideStartIndex.value, slideStartIndex.value + 3); // 更新显示列表
      handleOpenBasic(REPORT_LIST[slideChooseIndex]) // 打开当前选择的指标卡
    }
  }
}

/**
 * 打开基础信息详情
 * @param item - 指标卡项数据
 * @description 打开指标卡详情对话框，记录统计信息
 */
const handleOpenBasic = (item:any) => { // any - 指标卡项
  slideChooseIndex = REPORT_LIST.findIndex(obj => obj.langConfigId === item.langConfigId); // 查找当前指标卡在列表中的索引
  defaultCardIndex.value = item.langConfigId; // 设置当前选中的指标卡ID
  // 传递 authFlag 参数，确保使用列表接口返回的权限状态
  basicInfoRef.value.show(item.langConfigId, item.authFlag); // 显示基础信息详情对话框
  
  // 记录统计信息
  if(props.from == 'stateView'){
    addFormStatistics({opType:'12',busiId:defaultCardIndex.value,anyDog:JSON.stringify({comId:tempData.value.parentId || '',formId:tempData.value.langConfigId || ''})});
  }else{
    addHomepageStatistics({busiType:'2',opType:'22',busiId:defaultCardIndex.value,anyDog:JSON.stringify({kpiId:tempData.value || '',homePage:homeStore.getDefaultId})})
  }
}

// ============= 页面跳转功能 =============

/**
 * 跳转到详情页
 * @param info - 指标卡信息对象
 * @description 在新窗口打开指标卡详情页面
 */
const goToDetail = (info:any) => { // any - 跳转详情的信息
  const href = router.resolve({ // 生成详情页面路由
    path: '/index/detail',
    query: { id: info.id,langConfigId:info.langConfigId,langType:info.langType,from: 'workbench' },
  }).href;
  //打开新的页面 到 href 这个页面
  window.open(href, "_blank");
};

// ============= 对话框控制函数 =============

/**
 * 关闭对话框
 * @description 重置组件状态并隐藏对话框
 */
const close = () => {
  defaultCardIndex.value = ''; // 重置默认选中指标卡ID
  slideStartIndex.value = 0; // 重置幻灯片起始索引
  slideChooseIndex = 0; // 重置幻灯片选择索引
  visible.value = false; // 隐藏对话框
};

/**
 * 显示对话框
 * @param data - 显示指标卡的数据
 * @description 根据数据来源不同，异步获取数据并显示对话框
 */
const show = async (data: any) => { // any - 显示指标卡的参数
  if(props.from == 'state') { // 如果来源是状态视图
    reportListLoading.value = false; // 不显示加载状态
    
    REPORT_LIST = data.refCardList || []; // 使用传入的指标卡列表
    reportList.value = REPORT_LIST.slice(0, 3); // 显示前3个指标卡
    slideStartIndex.value = 0; // 重置幻灯片起始索引
    title.value = data.title+'-'+getLangLabel(''); // 设置标题
    
    defaultCardIndex.value = reportList.value[0]?.langConfigId; // 设置默认选中ID
    
  } else if(props.from == 'stateView') { // 如果来源是状态视图
    title.value = data.reportName+'-'+getLangLabel('WB-INDEX-0043'); // 设置标题
    tempData.value = data; // 保存临时数据
    await getReportList(data.serviceId); // 获取服务关联的指标卡
    
  } else { // 其他来源
    tempData.value = data; // 保存临时数据
    title.value = getLangLabel('WB-INDEX-0043'); // 设置标题
    await getReportList(data); // 获取指标卡列表
  }
  visible.value = true; // 显示对话框
};

/**
 * 添加到工作台
 * @param info - 指标卡信息对象
 * @description 通过事件总线发送添加指标卡到工作台的事件
 */
const addToWorkbench = (info:any) => { // any - 添加到工作台的信息
  eventBus.emit('addToWorkbench', info); // 发出添加事件
};

// ============= 暴露给父组件的方法 =============

defineExpose({
  show, // 暴露show方法供父组件调用
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.index-card-dialog {
  position: relative;
  // height: 722px;
  .content-body__list .content-body__wrap {
    display: flex;
    flex-wrap: wrap;
  }
}
.content-body__list_11{
  padding-top: 10px;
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
.content-body__list {
  padding-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  .content-slide-img{
      width: 30px;
      height: 30px;
      cursor: pointer;
      .img-disabled{
        cursor: none;
        color: rgb(192, 192, 192);
      }
    }
  .card-list-item {
    padding: 0;
    margin: 0;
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
    // height: 500px;
    flex-wrap: wrap;
    gap: 20px;
    .report-list-item-index{
      width: calc(33.3% - 14px);
      height: 202px;
      // margin-right: 10px;
      background: linear-gradient(to bottom, #f3f5f8 0%, #ffffff 100%);
      border: 1px solid #e9eaeb;
      border-radius: 5px;
      .panel-highlight-service {
        padding: 10px 16px 14px;
        background: linear-gradient(to bottom, #edf1f5 0%, #ffffff 20%);
        border: none;
      }
      h3 {
        font-size: 14px;
      }
    }
    .report-list-item-line{
      border: 1px solid blue;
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

