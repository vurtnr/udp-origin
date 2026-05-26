<template>
  <!-- 卡片列表项组件：根据类型显示不同的样式和内容 -->
  <div class="card-list-item" :class="type == '2' ? 'item2' : type == '3' ? 'item3':''">
    <!-- 高亮服务面板：支持收藏状态显示 -->
    <div :class="['panel-highlight-service', {'is-collected': dataSource.ifCollect === '1'}]">
      
      <!-- 类型1：服务类型卡片显示 -->
      <template v-if="type == '1'">
        <!-- 服务标题：支持长文本省略和tooltip提示 -->
        <h3>
          <!-- 长文本处理：超过10个字符显示tooltip -->
          <el-tooltip v-if="dataSource.serviceTitle?.length > 10">
            <template #content>
              <span class="high-text" style="max-width:300px" v-html="dataSource.serviceTitle" />
            </template>
            <span class="long-text" v-html="dataSource.serviceTitle" @click="goToDetail(dataSource)" />
          </el-tooltip>
          <!-- 短文本处理：直接显示 -->
          <span v-else class="long-text" v-html="dataSource.serviceTitle" @click="goToDetail(dataSource)" />
        </h3>
      </template>
      
      <!-- 类型2和3：数据资产类型卡片显示 -->
      <template v-if="type == '2' || type == '3'">
        <!-- 服务名称：支持长文本省略和tooltip提示 -->
        <h3>
          <!-- 长文本处理：超过10个字符显示tooltip -->
          <el-tooltip v-if="dataSource.serviceName?.length > 10">
            <template #content>
              <span class="high-text" style="max-width:300px" v-html="dataSource.serviceName" />
            </template>
            <span class="long-text" v-html="dataSource.serviceName" />
          </el-tooltip>
          <!-- 短文本处理：直接显示 -->
          <span v-else class="long-text" v-html="dataSource.serviceName" />
        </h3>
      </template>
      
      <!-- 版本标识（已注释） -->
      <!--<span class="version-flag" v-if="type == '1'">版本更新</span>-->
      
      <!-- 类型1特有的内容展示 -->
      <template v-if="type == '1'">
        <!-- 业务组织标签列表 -->
        <ol style="height: 22px;">
          <li v-for="(tag, index) in dataSource.busOrgName" :key="index" class="tag-line tag-line__blue">{{tag}}</li>
        </ol>
        
        <!-- 服务图片展示区域 -->
        <div class="img-box">
          <!-- 显示服务图片：有图片地址则显示，否则显示默认图片 -->
          <img :src="dataSource?.pcSmallImgUrl || dataSource.pcImgUrl" alt="" v-if="dataSource.pcImgUrl" />
          <img src="../../../assets/images/tianhe/u2867.png" alt="" v-else />
        </div>

        <!-- 内部内容区域（已注释） -->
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
        
        <!-- 底部操作按钮区域 -->
        <div class="card-list-item__footer">
          <el-button type="primary" @click="goToDetail(dataSource)">查看详情</el-button>
          <el-button type="primary" @click="openReportUrl(dataSource.serviceId)">访问报表</el-button>
        </div>
      </template>
      
      <!-- 类型2特有的内容展示 -->
      <template v-if="type == '2'">
        <!-- 服务描述 -->
        <p class="desc">{{dataSource.serviceDescription}}</p>
        
        <!-- 数据Owner信息 -->
        <p class="desc-item">
          <img src="../../../assets/images/tianhe/u2644.svg" alt />
          <span>数据Owner：</span>
          <span>{{dataSource.dataOwnerName}}</span>
        </p>
        
        <!-- 使用有效期信息 -->
        <p class="desc-item">
          <img src="../../../assets/images/tianhe/u2976.svg" alt />
          <span>使用有效期(天)：</span>
          <span>{{dataSource.totalDays ==null?'永久':dataSource.totalDays}}</span>
        </p>
      </template>
      
      <!-- 类型3特有的内容展示 -->
      <template v-if="type == '3'">
        <!-- 上传时间信息 -->
        <p class="desc-item">
          <img src="../../../assets/images/tianhe/u5140.svg" alt />
          <span>上传时间：</span>
          <span>{{dataSource.crtTime}}</span>
        </p>
        
        <!-- 更新时间信息 -->
        <p class="desc-item">
          <img src="../../../assets/images/tianhe/u2976.svg" alt />
          <span>更新时间：</span>
          <span>{{dataSource.updateTime}}</span>
        </p>
      </template>
      
      <!-- 类型2和3共有的操作按钮区域 -->
      <template v-if="type == '2' || type == '3'">
        <div class="oper-btn">
          <el-button type="primary" @click="goToDetail(dataSource)">查看详情</el-button>
        </div>
      </template>
    </div>
  </div>
</template>
<script setup>
// 导入通用样式文件
import '@/assets/styles/common.scss'
// 导入获取token的工具函数
import {getToken} from "@/utils/auth";
// 导入窗口打开工具函数（已注释）
//import {openWindowInBrowser} from "@/utils";

// 获取路由器实例
const router = useRouter();

/**
 * 组件props定义
 * 包含数据源和显示类型
 */
const props = defineProps({
  // 数据源对象，包含服务或数据资产的详细信息
  dataSource: {
    default: ()=> {},
  },
  // 显示类型：'1'=服务类型，'2'=数据资产类型，'3'=其他类型
  type: {
    default: '1'
  }
})

/**
 * 打开报表访问链接
 * 根据服务ID跳转到对应的报表页面
 * @param id - 服务ID
 */
const openReportUrl = (id)=>{
  // 跳转到报表重定向页面，附带服务ID和类型参数
  //openWindowInBrowser(`redirect-report/${id}`)
  router.push({ path: `redirect-report/${id}/3`})
}

/**
 * 跳转到详情页面
 * 根据不同类型跳转到对应的详情页面
 * @param info - 包含服务信息的对象
 */
const goToDetail = info => {
  const { serviceId } = info;
  
  // 类型1：跳转到订阅详情页面
  if(props.type == '1') {
    // 在新窗口中打开详情页面
    //router.push({ path: '/subscription/detail', query: { id: serviceId, pageType: 'dy' } })
    const href = router.resolve({
      path: '/subscription/detail',
      query: { id: serviceId, pageType: 'dy' },
    }).href;
    window.open(href, "_blank");
  }
  
  // 类型2和3：跳转到数据资产详情页面
  if(props.type == '2' || props.type == '3') {
    // 打开浏览器页签跳转到数据资产详情页面
    // 跳转自主取数详情页面，附带认证token
    window.open(info.detailPageUrl+getToken(), '_blank');
  }
}

/**
 * 组件挂载后的生命周期钩子
 * 初始化组件状态和数据
 */
onMounted(() => {
  // 标签数量处理逻辑（已注释）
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
// 标签行样式类
.tag-line{
  height: 24px !important;           // 标签高度
  line-height: 24px !important;      // 行高
  color: #2E7CE8 !important;         // 标签文字颜色
  background-color: rgba(237, 242, 249, 1) !important; // 背景色
  border-radius: 30px !important;    // 圆角边框
  padding: 0 10px!important;         // 内边距
  margin-right: 10px!important;      // 右外边距
  border: none !important;           // 边框样式
}

// 卡片列表项底部样式
.card-list-item__footer{
  .el-button{
    background-color: rgba(237, 242, 249, 1) !important; // 按钮背景色
    color: #2E7CE8 !important;                          // 按钮文字颜色
    border: none !important;                             // 无边框
  } 
  // 按钮悬停状态样式
  .el-button:hover{
    background-color: rgba(46, 124, 232, 1) !important; // 悬停背景色
    color: #fff !important;                             // 悬停文字颜色
    border: none !important;                            // 悬停边框样式
  }
}
</style>