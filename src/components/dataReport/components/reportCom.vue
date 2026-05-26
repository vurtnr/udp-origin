<template>
  <!-- 报表组件容器 -->
  <div class="report-com">
    <!-- 下拉菜单 -->
    <el-dropdown placement="bottom-end" popper-class="dropdown-menu" :teleported="false">
      <img src="../../../assets/images/tianhe/u1511.svg" width="16" height="16" v-if="flag == ''" />
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item
            ><el-button link type="primary" @click="handleOpenChooseUser">{{setLangLabel('RP0001-94')}}</el-button></el-dropdown-item
          >
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    
    <!-- 缩略图显示区域 -->
    <div v-if="target==='thumbnail'" class="imgSrc" v-loading="imgLoading">
      <img v-if="!!imgSrc" :src="imgSrc" />
      <!--      <iframe v-else :src="reportInfo.url" width="100%" height="100%" frameborder="0" :id="reportId" @load="handleIframeLoad" :class="target" />-->
    </div>
    <!-- 画布报表内容区域 -->
    <div v-else class="canvs-report-con">
      <!-- 报表显示条件：已发布且有权限且永洪权限正常 -->
      <template
        v-if="reportInfo.formStatus == '12' && reportInfo.authFlag == '2'
        && reportInfo.yonghongAuthFlag !== '0' && reportInfo.yonghongAuthFlag !== '1' && reportInfo.jubaoAuthFlag !== '0'"
      >
        <iframe
          :src="reportInfo.url"
          width="100%"
          height="100%"
          frameborder="0"
          style="border: 1px solid #d9d9d9;border-radius: 5px;"
          :id="reportId"
        />
        <!-- 加载额外表单iframe -->
        <template v-if="loadFirstIframe">
          <iframe v-for="item in currentSlide.formList" :key="item.serviceId" :src="item.formUrl" width="0" height="0" frameborder="0" />
        </template>
      </template>
      <!-- 永洪权限为0的提示 -->
      <template v-else-if="reportInfo.formStatus == '12' && reportInfo.authFlag == '2' && reportInfo.yonghongAuthFlag == '0'">
        <div class="font-center">{{ reportInfo.name }}：{{ getLangLabel('DATA-WGY-WORKBENCH-007') }}</div>
      </template>
      <!-- 永洪权限为1的提示 -->
      <template v-else-if="reportInfo.formStatus == '12' && reportInfo.authFlag == '2' && reportInfo.yonghongAuthFlag == '1'">
        <div class="font-center">{{ reportInfo.name }}：{{ getLangLabel('DATA-WGY-WORKBENCH-008') }}</div>
      </template>
      <!-- 举报权限为0的提示 -->
      <template v-else-if="reportInfo.formStatus == '12' && reportInfo.authFlag == '2' && reportInfo.jubaoAuthFlag == '0'">
        <div class="font-center">{{ reportInfo.name }}：{{ getLangLabel('DATA-WGY-WORKBENCH-046') }}</div>
      </template>
      <!-- 报表未发布或无权限的提示 -->
      <div
        style="height: 100%;width: 100%;display: flex;align-items: center;border:1px solid #d9d9d9;border-radius: 5px;"
        v-if="reportInfo.formStatus !== '12' || (reportInfo.formStatus == '12' && reportInfo.authFlag !== '2')"
      >
        <p style="width: 100%;text-align: center;font-size: 18px">
          <span v-if="flag == '0'">{{ reportInfo.name }}：{{ getLangLabel('DATA-WGY-WORKBENCH-005') }}</span>
          <span v-if="flag == '1'">{{ reportInfo.name }}：{{ getLangLabel('DATA-WGY-WORKBENCH-006') }}
            <span style="color: var(--el-color-primary);cursor: pointer;" @click="goToLink">【{{ reportInfo.name }}】</span>{{ getLangLabel('DATA-WGY-WORKBENCH-003') }}
          </span>
          <span v-if="flag == '2'">{{ reportInfo.name }}：{{ getLangLabel('DATA-WGY-WORKBENCH-071') }}
            <span style="color: var(--el-color-primary);cursor: pointer;" @click="goToLink">【{{ reportInfo.name }}】</span>{{ getLangLabel('DATA-WGY-WORKBENCH-003') }}
          </span>
        </p>
      </div>
    </div>

    <!-- 用户选择组件 -->
    <select-user ref="selectRef" type="qx"/>
  </div>
</template>
<script lang="ts" setup>
// 导入Vue核心API
import {defineEmits, defineProps, ref, watch, onMounted} from "vue";
import { storeToRefs } from "pinia";
// 导入报表相关状态管理
import { useSlidesStore } from "@/store/report";
// 导入用户选择组件
import SelectUser from "../../../views/system/workbenches/templates/selectUser.vue";
// 导入永洪图片获取API
import {getYongHongImg} from "@/views/report/api"
// 导入国际化相关函数
import {setLangId} from "@/lang";
// 导入本地存储工具
import {useStorage} from "@/store/modules/useStorage";
// 导入报表背景图片
import reportBg from '@/assets/report/reportBg.png'
// 导入路由
import router from "@/router";
// 导入语言配置
import useLanguage from "@/configs/language";

// 初始化语言标签获取函数
const { getLangLabel } = useLanguage();
// 定义组件事件
const emit =  defineEmits(['chooseCard', "cardResult",'changePeriodDesc'])
// 定义组件属性
const props = defineProps({
  width: {
    type: String,//组件宽度
    require: false
  },
  height: {
    type: String,//组件高度
    require: false
  },
  reportId: {
    type: String,//报表ID
    require: false
  },
  name: {
    type: String,//报表名称
    require: false
  },
  url: {
    type: String,//报表URL
    require: false
  },
  reportInfo: {
    type: Object,//报表信息对象
    required: true,
  },
  target:{
    type: String,//显示目标类型（缩略图/画布）
    required: true,
  }
})

// 获取当前幻灯片信息
const { currentSlide } = storeToRefs(useSlidesStore())
// 是否加载额外iframe
const loadFirstIframe=ref(false)
// 用户选择组件引用
const selectRef = ref(SelectUser);

// 缓存语言配置
const cacheLangCon=ref(localStorage.getItem('userLangCon'))

// 图片加载状态
const imgLoading=ref(false);

// 报表状态标记
const flag = ref('');

/**
 * 国际化语言标签获取
 * @param id 语言标签ID
 * @returns 对应语言的文本
 */
const setLangLabel=(id:string)=>{
  let langCon=cacheLangCon.value;
  return setLangId(langCon,id)
}

/**
 * 跳转到报表详情页
 */
const goToLink = () => {
  const href = router.resolve({
    path: '/subscription/detail',
    query: { id: props.reportInfo.serviceId, pageType: 'market' },
  }).href;
  window.open(href, "_blank");
}

/**
 * 监听语言配置变化
 */
watch(useStorage("userLangCon"), (newValue, oldValue) => {
  cacheLangCon.value=newValue;
});

/**
 * 监听报表信息变化，更新状态标记
 */
watch(() => props.reportInfo, () => {
  if(props.reportInfo.formStatus !== '12') {
    // 报表已下架
    flag.value = '0';
  } else if(props.reportInfo.authFlag == '99') {
    // 暂无该报表权限
    flag.value = '1';
  } else if(props.reportInfo.authFlag == '100') {
    // 其他权限状态
    flag.value = '2';
  } else {
    // 正常状态
    flag.value = '';
  }
})

/**
 * 打开用户选择弹窗
 */
const handleOpenChooseUser = () => {
  console.log('props.reportInfo.value', props.reportInfo)
  selectRef.value.show(props.reportInfo.serviceId,'state',props.reportInfo.serviceId);
}

/**
 * iframe加载完成事件处理
 */
const handleIframeLoad = () => {
  // console.log('iframe 已加载完成',props.reportInfo,currentSlide.value);
  //loadFirstIframe.value=true;
  // 在这里可以执行你需要的操作，比如获取 iframe 的内容等
};

// 显示目标类型（缩略图/画布）
const target=ref(props.target);

// 图片URL
const imgSrc=ref('')

/**
 * 获取永洪报表图片
 * @param serviceId 服务ID
 */
const getYongHongList=async (serviceId:string)=>{
  imgLoading.value=true;
  if(serviceId){
    const res=await getYongHongImg(serviceId);
    if(res.code==200){
      if(res.msg){
        imgSrc.value=res.msg;
        imgLoading.value=false;
      }
      else{
        imgSrc.value=reportBg;
        imgLoading.value=false;
      }

    }
    else{
      imgSrc.value=reportBg;
      imgLoading.value=false;
    }
  }
  else{
    imgSrc.value=reportBg;
    imgLoading.value=false;
  }

}

/**
 * 组件挂载后执行
 */
onMounted(()=>{
  // 如果是缩略图模式，加载永洪图片
  if(target.value=='thumbnail'){
    getYongHongList(props.reportInfo.serviceId)
  }
  // 初始化报表状态标记
  if(props.reportInfo.formStatus !== '12') {
    // 报表已下架
    flag.value = '0';
  } else if(props.reportInfo.authFlag === '99') {
    // 暂无该报表权限
    flag.value = '1';
  } else if(props.reportInfo.authFlag == '100') {
    // 其他权限状态
    flag.value = '2';
  } else {
    // 正常状态
    flag.value = '';
  }
})
</script>
<style lang="scss">
// 导入变量样式文件
@import '@/assets/styles/variables.module.scss';
// 下拉菜单样式
.dropdown-menu {
  width: 160px;
  border: none !important;
  border-radius: 5px;
  box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.16) !important;
  .el-dropdown-menu__item {
    &:hover {
      background-color: #f9fafd !important;
      .el-button--primary {
        color: var(--el-color-primary) !important;
      }
      .el-button--danger {
        color: #eb5b74 !important;
      }
    }
    .el-button {
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      font-size: 14px;
      color: #333 !important;
    }
  }
  // 隐藏下拉菜单箭头
  .el-popper__arrow, .el-popper__arrow:before {
    height: 0;
    width: 0;
  }
}
</style>
<style lang="scss" scoped>
// 图片容器样式
.imgSrc{
  width: 100%;
  height: 100%;
}

// 报表组件主容器样式
.report-com {
  width: 100%;
  height: 100%;
  .el-dropdown {
    position: absolute;
    right: 20px;
    top: 20px;
  }
  img{
    width: 100%;
    object-fit: cover;
  }
}

// 画布报表容器样式
.canvs-report-con{
  width: 100%;
  height: 100%;
}

// 居中文字样式
.font-center{
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  font-size: 32px;
  border: 1px solid #d9d9d9;
  border-radius: 5px;
}
</style>
