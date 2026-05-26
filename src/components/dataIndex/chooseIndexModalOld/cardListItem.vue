<template>
  <!-- 卡片列表项组件 -->
  <div class="card-list-item" :class="type == '2' ? 'item2' : type == '4' ? 'item4':''">
    <!-- 面板高亮服务区域 -->
    <div :class="['panel-highlight-service']">
      <!-- 类型1的标题显示 -->
      <h3 v-if="type == '1'">
        <!-- 当标题长度超过10时显示Tooltip提示 -->
        <el-tooltip v-if="dataSource.title?.length > 10">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.title" />
          </template>
          <span class="long-text" v-html="dataSource.title" @click="goToDetail(dataSource)" />
        </el-tooltip>
        <span v-else class="long-text" v-html="dataSource.title" @click="goToDetail(dataSource)" />
      </h3>
      <!-- 类型2的标题显示 -->
      <h3 v-if="type == '2'">
        <!-- 当申请名称长度超过10时显示Tooltip提示 -->
        <el-tooltip v-if="dataSource.applyName?.length > 10">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.applyName" />
          </template>
          <span class="long-text" v-html="dataSource.applyName" @click="goToDetail(dataSource)" />
        </el-tooltip>
        <span v-else class="long-text" v-html="dataSource.applyName" @click="goToDetail(dataSource)" />
      </h3>
      <!-- 类型4的标题显示 -->
      <h3 v-if="type == '4'">
        <!-- 当报告名称长度超过10时显示Tooltip提示 -->
        <el-tooltip v-if="dataSource.reportName?.length > 10">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.reportName" />
          </template>
          <span class="long-text" v-html="dataSource.reportName" />
        </el-tooltip>
        <span v-else class="long-text" v-html="dataSource.reportName" />
      </h3>
      <!-- 类型5的标题显示 -->
      <h3 v-if="type == '5'">
        <!-- 当指标名称长度超过10时显示Tooltip提示 -->
        <el-tooltip v-if="dataSource.indexName?.length > 10">
          <template #content>
            <span class="high-text" style="max-width:300px" v-html="dataSource.indexName" />
          </template>
          <span class="long-text" v-html="dataSource.indexName" @click="goToDetail(dataSource)"/>
        </el-tooltip>
        <span v-else class="long-text" v-html="dataSource.indexName" @click="goToDetail(dataSource)"/>
      </h3>
      <!-- 类型1的内容模板 -->
      <template v-if="type == '1'">
        <div class="img-box">
          <img :src="item?.pcSmallImgUrl ||dataSource.pcImgUrl" alt="" />
        </div>

        <div class="inner-content">
          <p class="desc">{{dataSource.description}}</p>
          <p class="desc-item">
            <img src="../../../assets/images/tianhe/u2644.svg" alt="" />
            <span>开发者：</span>
            <span>
              <!-- 当负责人名称长度超过20时显示Tooltip提示 -->
              <el-tooltip v-if="dataSource.chargeName?.length > 20">
                <template #content>
                  <span style="max-width:150px" v-html="dataSource.chargeName" />
                </template>
                <span>{{dataSource.chargeName.substring(0,20)}}...</span>
              </el-tooltip>
              <span v-else>{{dataSource.chargeName || '-'}}</span>
            </span>
          </p>
        </div>
        <div class="card-list-item__footer">
          <el-button type="primary" @click="goToDetail(dataSource)">查看详情</el-button>
          <!-- 当有访问权限时显示访问报表按钮 -->
          <el-button v-if="dataSource.authFlag == '2'" type="primary" @click="openReportUrl(dataSource)">访问报表</el-button>
        </div>
      </template>
      <!-- 类型2的内容模板 -->
      <template v-if="type == '2'">
        <div class="img-box">
          <img :src="dataSource.imgUrl" alt="" v-if="dataSource.imgUrl" />
          <img src="../../../assets/images/tianhe/u2867.png" alt="" v-else />
        </div>

        <div class="inner-content">
          <el-tooltip>
            <template #content>
              <span class="high-text" style="max-width:500px" v-html="dataSource.applyDesc" />
            </template>
            <p class="desc">{{dataSource.applyDesc}}</p>
          </el-tooltip>
        </div>
        <div class="card-list-item__footer">
          <el-button type="primary" @click="goToDetailOpenTab(dataSource)">进入</el-button>
        </div>
      </template>
      <!-- 类型4的内容模板 -->
      <template v-if="type == '4'">
        <div class="img-box">
          <img :src="dataSource.homePage" alt="" v-if="!!dataSource.homePage" />
          <div class="defalut-report-info" v-else>
            <span>{{dataSource.formName}}</span>
            <!-- 根据不同主题显示不同的默认图片 -->
            <img src="@/assets/report/defaultImg.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
            <img src="@/assets/images/theme-green/defaultImg.png" alt="" v-if="theme == 'green'" />
            <img src="@/assets/images/theme-orange/defaultImg.png" alt="" v-if="theme == 'orange'" />
            <img src="@/assets/images/theme-red/defaultImg.png" alt="" v-if="theme == 'red'" />
          </div>
        </div>

        <div class="inner-content">
          <p class="desc">{{dataSource.reportTitle}}</p>
          <p class="desc-item">
            <span>
              <img src="../../../assets/images/tianhe/u97.svg" alt="" />
              <span>制作人：</span>
              <span>
                <!-- 当创建者名称长度超过10时显示Tooltip提示 -->
                <el-tooltip v-if="dataSource.createByName?.length > 10">
                  <template #content>
                    <span style="max-width:150px" v-html="dataSource.createByName" />
                  </template>
                  <span>{{dataSource.createByName.substring(0,10)}}...</span>
                </el-tooltip>
                <span v-else>{{dataSource.createByName || '-'}}</span>
              </span>
            </span>
            <span>
              <img src="../../../assets/images/tianhe/u109.svg" alt="" />
              <span>更新时间：</span>
              <span>{{dataSource.updateTime || '-'}}</span>
            </span>
          </p>
        </div>
        <div class="card-list-item__footer">
          <!-- 根据权限显示不同的按钮 -->
          <el-button v-if="dataSource.authFlag == '2'" type="primary" @click="openReportUrl(dataSource)">访问报告</el-button>
          <el-button v-else type="primary" @click="applyReport(dataSource)">申请报告</el-button>
        </div>
      </template>
      <!-- 类型5的内容模板 -->
      <template v-if="type == '5'">
        <div class="img-box">
          <img :src="dataSource.indexImg" alt="" />
        </div>
      </template>
    </div>
  </div>
</template>
<script setup lang="ts">


/**
 * 导入必要的模块和工具
 */
// 导入样式
import '@/assets/styles/common.scss';
// 导入认证相关工具
import { getToken } from '@/utils/auth';
//import { openWindowInBrowser } from "@/utils";
import applicationDialog from './applicationDialog.vue'
import { subReport } from "@/api/dataMarket/dataMarket";
import { ComponentInternalInstance } from 'vue';
import useSettingsStore from '@/store/modules/settings'
import {encrypt} from "@/utils/jsencrypt";
/**
 * 获取Vue Router实例和组件实例
 */
const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
/**
 * 定义组件属性
 */
// 数据资产列表成员组件
const props = defineProps({
  dataSource: {
    default: ():any => {}
  },
  type: {
    default: '1'
  }
});
/**
 * 计算属性
 */
// 获取当前主题
const theme = computed(() => { return useSettingsStore().theme });
/**
 * 响应式状态
 */
// 服务信息
const serviceInfo = ref({ type: '', id: '', name: '' });
// 对话框可见性
const dialogVisible = ref(false);
// 申请对话框可见性
const applyVisible = ref(false);
// 报告信息
const reportInfo = ref<any>({}); /** any 为对象 */
// 申请描述
const applyDesc = ref('');
// 申请报告ID
const applyReportId = ref('');

/**
 * 打开报告URL
 * @param data - 报告数据对象
 * @property {string} id - 报告ID
 * @property {string} reportId - 报告ID
 * @property {string} cycleId - 周期ID
 */
const openReportUrl = (data:any)=>{
  if(props.type == '1') {
    //跳转到查看报表页面
    //openWindowInBrowser(`redirect-report/${data.id}`)
    router.push({ path: `subscription/redirect-report?p=`+encrypt(JSON.stringify({ id: data.id+'',path:'1'}))})
  } else {
    //跳转到查看报告页面
    const { reportId,cycleId } = data;
    const href = router.resolve({
      path: `/viewReport/see`,
      query: { reportId: reportId, cycleId: cycleId,queryType: '1' }
    }).href;
    window.open(href, "_blank");
  }
}
// 申请
/** any 为对象 */
const applyReport = (info:any) => {
  //const { id, title, identifierCode } = info
  // serviceInfo.value.id = id
  // serviceInfo.value.name = title
  // serviceInfo.value.type = identifierCode
  reportInfo.value = info;
  applyReportId.value = info.reportId;
  applyVisible.value = true;
}

const cancel = () => {
  reportInfo.value = {};
  applyReportId.value = '';
  applyVisible.value = false;
  applyDesc.value = ''
}

const submitForm = async () => {
  if(applyDesc.value == '') {
    proxy?.$modal.msgError("请输入申请说明");
    return;
  }
  // 调用提交订阅申请接口
 let params = {
    reportId: applyReportId.value,
    applyDesc: applyDesc.value
  };
  const result = await subReport(params);
  if (result.code == 200) {
    proxy?.$modal.msgSuccess('操作成功');
    cancel();
  }
}

// 取消申请
const unApplyReport = () => {
  // serviceInfo.value.id = ''
  // serviceInfo.value.name = ''
  // serviceInfo.value.type = ''
  dialogVisible.value = false
}
// 跳转到详情页 
/**
 * 跳转到详情页
 * @param info - 详情页信息对象
 * @property {string} id - 信息ID
 * @property {string} langConfigId - 语言配置ID
 * @property {string} langType - 语言类型
 * @property {string} applyPath - 应用路径
 */
const goToDetail = (info:any) => {
  const { id } = info;
  if (props.type == '1') {
    //router.push({ path: '/subscription/detail', query: { id: id, pageType: 'market' } });
    const href = router.resolve({
      path: '/subscription/detail',
      query: { id: id, pageType: 'market', opType: 0 },
    }).href;
    //打开新的页面 到 href 这个页面
    window.open(href, "_blank");
  }
  if (props.type == '2' || props.type == '4') {
    // 打开浏览器页签跳转
    // 跳转自主取数详情页面
    window.open(info.applyPath + getToken(), '_blank');
  }
  if (props.type == '5') {
    const href = router.resolve({
      path: '/index/detail',
      query: { id: info.id,langConfigId:info.langConfigId,langType:info.langType },
    }).href;
    //打开新的页面 到 href 这个页面
    window.open(href, "_blank");
  }
};
/**
 * 跳转到详情页并打开新标签页
 * @param info - 详情页信息对象
 * @property {string} applyPath - 应用路径
 */
const goToDetailOpenTab = (info:any) => {
  window.open(info.applyPath, '_blank');
};

/**
 * 组件挂载后执行
 */
onMounted(() => {
  // if (props.dataSource.tags.length > 3) {
  //   more.value = true;
  // } else {
  //   isZk.value = false;
  //   more.value = false;
  // }
  // if (props.dataSource.tags.length == 0) {
  //   isZk.value = false;
  // }
});
</script>

<style lang="scss" scoped>
/* 卡片内部内容样式 */
.inner-content {
  width: 100%;
  p{
    padding: 0;
  }
}

/* 无右侧外边距样式 */
.mar-r-0 {
  margin-right: 0;
}
</style>
