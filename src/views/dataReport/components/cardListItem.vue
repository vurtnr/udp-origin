<template>
  <!-- 卡片列表项组件 -->
  <div class="card-list-item" :class="type == '4' ? 'item4' : ''">
    <!-- 卡片主体，根据是否收藏显示不同样式 -->
    <div :class="['panel-highlight-service', {'is-collected': dataSource.ifCollect === '1'}]">
      <!-- 报告名称，长名称显示tooltip -->
      <h3>
        <el-tooltip v-if="dataSource.reportName.length > 10">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.reportName" />
          </template>
          <span class="long-text" v-html="dataSource.reportName" />
        </el-tooltip>
        <span v-else class="long-text" v-html="dataSource.reportName" />
      </h3>
      
      <!-- 版本更新标记（已注释） -->
      <!--<span class="version-flag" v-if="type == '1'">版本更新</span>-->
      
      <!-- 业务标签列表 -->
      <ol style="height: 22px;">
        <li v-for="(tag, index) in dataSource.busiLabelNameNoPath?.split(',')" :key="index" class="tag-line tag-line__blue">{{ tag }}</li>
      </ol>
      
      <!-- 报告封面图片 -->
      <div class="img-box">
        <!-- 自定义封面图片 -->
        <img :src="dataSource.homePage" alt="" v-if="!!dataSource.homePage" />
        <!-- 默认封面信息 -->
        <div class="defalut-report-info" v-else>
          <span>{{ dataSource.formName }}</span>
          <!-- 根据主题显示不同默认图片 -->
          <img src="@/assets/report/defaultImg.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
          <img src="@/assets/images/theme-green/defaultImg.png" alt="" v-if="theme == 'green'" />
          <img src="@/assets/images/theme-orange/defaultImg.png" alt="" v-if="theme == 'orange'" />
          <img src="@/assets/images/theme-red/defaultImg.png" alt="" v-if="theme == 'red'" />
        </div>
      </div>
      
      <!-- 报告描述 -->
      <p class="desc">{{ dataSource.reportTitle }}</p>
      
      <!-- 报告信息项 -->
      <p class="desc-item">
        <!-- 报告所有者 -->
        <span>
          <img src="../../../assets/images/tianhe/u97.svg" alt />
          <span>owner：</span>
          <span>
            <el-tooltip v-if="dataSource.createByName?.length > 10">
              <template #content>
                <span style="max-width:150px" v-html="dataSource.createByName" />
              </template>
              <span>{{ dataSource.createByName.substring(0, 10) }}...</span>
            </el-tooltip>
            <span v-else>{{ dataSource.createByName || '-' }}</span>
          </span>
        </span>
        
        <!-- 更新时间 -->
        <span>
          <!-- 根据主题显示不同图标 -->
          <img src="@/assets/report/defaultImg.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
          <img src="@/assets/images/theme-green/defaultImg.png" alt="" v-if="theme == 'green'" />
          <img src="@/assets/images/theme-orange/defaultImg.png" alt="" v-if="theme == 'orange'" />
          <img src="@/assets/images/theme-red/defaultImg.png" alt="" v-if="theme == 'red'" />
          <span>更新时间：</span>
          <span>{{ dataSource.updateTime || '-' }}</span>
        </span>
      </p>
      
      <!-- 操作按钮 -->
      <div class="oper-btn">
        <el-button type="primary" @click="goToDetail(dataSource)">访问报告</el-button>
      </div>
    </div>
  </div>
</template>
<script setup>
// 导入样式文件
import '@/assets/styles/common.scss'
// 导入设置状态管理
import useSettingsStore from '@/store/modules/settings'
// 导入路由
import { useRouter } from 'vue-router'
// 导入计算属性和生命周期钩子
import { computed, onMounted } from 'vue'

// 初始化路由
const router = useRouter();

/**
 * 数据资产列表成员组件
 * 用于显示报告卡片列表项
 */
// 组件属性定义
defineProps({
  /**
   * 报告卡片数据源对象
   * 包含 reportName、homePage、reportTitle 等属性
   */
  dataSource: {
    type: Object,
    default: () => {}
  },
  /**
   * 卡片类型
   */
  type: {
    type: String,
    default: ''
  }
})

// 获取当前主题
const theme = computed(() => { return useSettingsStore().theme });

/**
 * 跳转到报告详情页
 * @param info 报告详情信息对象，包含 reportId、cycleId 属性
 */
const goToDetail = info => {
  const { reportId, cycleId } = info;
  // 生成详情页URL
  const href = router.resolve({
    path: `/viewReport/see`,
    query: { reportId: reportId, cycleId: cycleId, queryType: '1' }
  }).href;
  // 在当前窗口打开详情页
  window.open(href, "_self");
}

/**
 * 组件挂载后初始化
 */
onMounted(() => {
  // 标签处理逻辑（已注释）
  // if (props.dataSource.tags.length > 3) {
  //   more.value = true;
  // } else {
  //   isZk.value = false;
  //   more.value = false;
  // }
  // if (props.dataSource.tags.length == 0) {
  //   isZk.value = false;
  // }
})
</script>
<style lang="scss" scoped>
.tag-line{
  height: 24px !important;
  line-height: 24px !important;
  color: #2E7CE8 !important;
  background-color: rgba(237, 242, 249, 1) !important;
  border-radius: 30px !important;
  padding: 0 10px!important;
  margin-right: 10px!important;
  border: none !important;
}
.card-list-item__footer{
  .el-button{
    background-color: rgba(237, 242, 249, 1) !important;
    color: #2E7CE8 !important;
    border: none !important;
  }
  .el-button:hover{
    background-color: rgba(46, 124, 232, 1) !important;
    color: #fff !important;
    border: none !important;
  }
}
</style>
