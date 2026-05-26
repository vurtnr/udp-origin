<template>
  <!-- 卡片列表项组件 -->
  <div class="card-list-item" 
       :class="type == '2' ? 'item2' : type == '3' ? 'item3':''" 
       @click.stop="chooseReport(dataSource)">
    
    <!-- 服务卡片容器，根据是否收藏添加不同样式 -->
    <div :class="['panel-highlight-service', {'is-collected': dataSource.ifCollect === '1'}]">
      
      <!-- 类型为1时的标题显示 -->
      <template v-if="type == '1'">
        <h3>
          <el-tooltip v-if="dataSource.serviceTitle?.length > 10">
            <template #content>
              <span class="high-text" style="max-width:300px" v-html="dataSource.serviceTitle" />
            </template>
            <span class="long-text" v-html="dataSource.serviceTitle" @click="goToDetail(dataSource)" />
          </el-tooltip>
          <span v-else class="long-text" v-html="dataSource.serviceTitle" @click="goToDetail(dataSource)" />
        </h3>
      </template>
      
      <!-- 类型为2或3时的标题显示 -->
      <template v-if="type == '2' || type == '3'">
        <h3>
          <el-tooltip v-if="dataSource.serviceName?.length > 10">
            <template #content>
              <span class="high-text" style="max-width:300px" v-html="dataSource.serviceName" />
            </template>
            <span class="long-text" v-html="dataSource.serviceName" />
          </el-tooltip>
          <span v-else class="long-text" v-html="dataSource.serviceName" />
        </h3>
      </template>
      
      <!-- 版本更新标记（暂时注释）-->
      <!--<span class="version-flag" v-if="type == '1'">版本更新</span>-->
      
      <!-- 类型为1时的内容显示 -->
      <template v-if="type == '1'">
        <!-- 业务组织标签 -->
        <ol style="height: 22px;">
          <li v-for="(tag, index) in dataSource.busOrgName" :key="index" class="tag-line tag-line__blue">{{tag}}</li>
        </ol>
        
        <!-- 图片展示区域 -->
        <div class="img-box">
          <img :src="item?.pcSmallImgUrl || dataSource.pcImgUrl" alt="" v-if="dataSource.pcImgUrl" />
          <img src="../../../assets/images/tianhe/u2867.png" alt="" v-else /> <!-- 默认图片 -->
        </div>

        <!-- 内容详情（暂时注释） -->
        <!-- <div class="inner-content">
          <p class="desc">{{dataSource.description}}</p>
          <p class="desc-item">
            <img src="../../../assets/images/tianhe/u2644.svg" alt="" />
            <span>owner：</span>
            <span>
              <el-tooltip v-if="dataSource.originCreateName?.length > 20">
                <template #content>
                  <span style="max-width:150px" v-html="dataSource.originCreateName" />
                </template>
                <span>{{dataSource.originCreateName.substring(0,20)}}...</span>
              </el-tooltip>
              <span v-else>{{dataSource.originCreateName || '-'}}</span>
            </span>
          </p>
        </div> -->
        
        <!-- 底部操作按钮 -->
        <div class="card-list-item__footer">
          <el-button type="primary" @click="goToDetail(dataSource)">查看详情</el-button>
          <el-button type="primary" @click="openReportUrl(dataSource.serviceId)">访问报表</el-button>
        </div>
      </template>
      
      <!-- 类型为2时的内容显示 -->
      <template v-if="type == '2'">
        <p class="desc">{{dataSource.serviceDescription}}</p>
        <p class="desc-item">
          <img src="../../../assets/images/tianhe/u2644.svg" alt />
          <span>数据Owner：</span>
          <span>{{dataSource.dataOwnerName}}</span>
        </p>
        <p class="desc-item">
          <img src="../../../assets/images/tianhe/u2976.svg" alt />
          <span>使用有效期(天)：</span>
          <span>{{dataSource.totalDays ==null?'永久':dataSource.totalDays}}</span>
        </p>
      </template>
      
      <!-- 类型为3时的内容显示 -->
      <template v-if="type == '3'">
        <p class="desc-item">
          <img src="../../../assets/images/tianhe/u5140.svg" alt />
          <span>上传时间：</span>
          <span>{{dataSource.crtTime}}</span>
        </p>
        <p class="desc-item">
          <img src="../../../assets/images/tianhe/u2976.svg" alt />
          <span>更新时间：</span>
          <span>{{dataSource.updateTime}}</span>
        </p>
      </template>
      
      <!-- 类型为2或3时的操作按钮 -->
      <template v-if="type == '2' || type == '3'">
        <div class="oper-btn">
          <el-button type="primary" @click="goToDetail(dataSource)">查看详情</el-button>
        </div>
      </template>
    </div>
  </div>
</template>
<script setup>
// 导入通用样式
import '@/assets/styles/common.scss'
// 导入获取Token的工具函数
import {getToken} from "@/utils/auth";
// 导入路由工具
import {useRouter} from 'vue-router';
// 导入Vue组合式API
import {defineEmits, defineProps, onMounted} from "vue";

/**
 * 卡片列表项组件
 * 用于展示不同类型的数据资产卡片
 */

// 定义组件事件
const emit = defineEmits(['chooseReport']);

// 定义组件属性
const props = defineProps({
  /**
   * 数据源对象，包含卡片的所有信息
   */
  dataSource: {
    default: ()=> {},
  },
  /**
   * 卡片类型：
   * 1 - 类型1
   * 2 - 类型2
   * 3 - 类型3
   */
  type: {
    default: '1'
  }
});

// 路由实例
const router = useRouter();

/**
 * 打开报表URL
 * @param {string} id - 服务ID
 */
const openReportUrl = (id)=>{
  // 路由跳转到报表重定向页面
  router.push({ path: `redirect-report/${id}/3`});
}

/**
 * 跳转到详情页
 * 根据类型跳转到不同的详情页面
 * @param {object} info - 卡片信息对象
 */
const goToDetail = info => {
  const { serviceId } = info;
  
  if(props.type == '1') {
    // 类型1：在新窗口打开订阅详情页面
    const href = router.resolve({
      path: '/subscription/detail',
      query: { id: serviceId, pageType: 'dy' },
    }).href;
    window.open(href, "_blank");
  }
  
  if(props.type == '2' || props.type == '3') {
    // 类型2或3：在新窗口打开自主取数详情页面
    window.open(info.detailPageUrl + getToken(), '_blank');
  }
}

/**
 * 选择报表
 * 触发chooseReport事件，将选择的卡片信息传递给父组件
 * @param {object} item - 选择的卡片信息对象
 */
const chooseReport=(item)=>{
  console.log('点击了卡片---', item);
  emit("chooseReport", item);
}

// 组件挂载后执行
onMounted(() => {
  // 以下代码暂时注释，用于处理标签数量相关逻辑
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
/** 标签样式 */
.tag-line {
  height: 24px !important;
  line-height: 24px !important;
  color: #2E7CE8 !important; // 标签文字颜色
  background-color: rgba(237, 242, 249, 1) !important; // 标签背景色
  border-radius: 30px !important; // 标签圆角
  padding: 0 10px !important; // 标签内边距
  margin-right: 10px !important; // 标签右边距
  border: none !important; // 标签边框
}

/** 卡片底部操作按钮样式 */
.card-list-item__footer {
  .el-button {
    background-color: rgba(237, 242, 249, 1) !important; // 按钮背景色
    color: #2E7CE8 !important; // 按钮文字颜色
    border: none !important; // 按钮边框
  }
  
  .el-button:hover {
    background-color: rgba(46, 124, 232, 1) !important; // 按钮悬停背景色
    color: #fff !important; // 按钮悬停文字颜色
    border: none !important; // 按钮悬停边框
  }
}
</style>
