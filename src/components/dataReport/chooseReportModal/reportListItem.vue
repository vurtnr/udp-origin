<template>
  <!-- 报表列表项组件 -->
  <div class="card-list-item report-list-item">
    <!-- 左侧报表列表区域 -->
    <div
      class="left-box-item"
      v-infinite-scroll="handleCurrentChange"
      :infinite-scroll-immediate="false"
      :infinite-scroll-disabled="pageDisabled"
      infinite-scroll-distance="20"
      v-loading="reportListLoading"
      v-if="reportList.length > 0"
    >
      <!-- 报表列表项 -->
      <div v-for="(item, index) in reportList" :key="index" class="report-list-item-index">
        <div @click="chooseCardItem(item)" :class="['panel-highlight-service',{'is-selected':currentItem.id===item.id}]">
          <!-- 报表标题 -->
          <h3 @click="handleOpenBasic(item)">
            <el-tooltip v-if="item.serviceTitle?.length > 10">
              <template #content>
                <span class="high-text" style="max-width:300px" v-html="item.serviceTitle" />
              </template>
              <span class="long-text" v-html="item.serviceTitle" @click="handleOpenBasic(item)" />
            </el-tooltip>
            <span v-else class="long-text" v-html="item.serviceTitle" @click="handleOpenBasic(item)" />
          </h3>
          <!-- 报表图片 -->
          <div class="img-box">
            <img :src="item?.pcSmallImgUrl || item.pcImgUrl" alt="" v-if="item.pcImgUrl" />
            <img src="../../../assets/images/tianhe/u2867.png" alt="默认报表图片" v-else />
          </div>
          <!-- 报表操作按钮 - 报表配置模式 -->
          <el-button
            type="primary"
            class="add-report"
            @click="chooseReport(item)"
            v-if="pageType==='reportConfig'"
            >{{setLangLabel('WB-INDEX-0041')}}</el-button
          >
          <!-- 报表操作按钮 - 指标配置模式（已关联） -->
          <el-button
            type="primary"
            class="add-report"
            disabled
            v-if="pageType==='indexConfig' && props.ids.findIndex(el=>el == item.serviceId) >-1"
            >{{setLangLabel('WB-INDEX-0042')}}</el-button
          >
          <!-- 报表操作按钮 - 指标配置模式（未关联） -->
          <el-button
            type="primary"
            class="add-report"
            @click="chooseReport(item)"
            v-if="pageType==='indexConfig' && props.ids.findIndex(el=>el == item.serviceId) ==-1"
            >关联报表</el-button
          >
        </div>
      </div>
    </div>
    <!-- 右侧当前选中报表详情区域（已注释） -->
    <!-- <div class="right-box-item">
      <div class="current-item-title">{{currentItem.serviceTitle}}</div>
      <ol style="height: 22px;">
        <li v-for="(tag, index) in currentItem.busOrgName" :key="index" class="tag-line tag-line__blue">{{ tag }}</li>
      </ol>
      <div class="currentItem-description">关键指标说明</div>
      <p style="margin-left: 15px;color: #666;" v-html="currentItem.description" />
    </div> -->
    <!-- 基础信息对话框组件 -->
    <basic-info-dialog ref="basicInfoRef" from="refCard" :appendToBody="false" />
  </div>
</template>
<script setup>
/**
 * 报表列表项组件
 * @description 用于选择报表的列表组件，支持报表选择、详情查看和关联操作
 */
import '@/assets/styles/common.scss'
import { useSlidesStore } from '@/store/report'
import BasicInfoDialog from "@/views/system/workbenches/components/basicInfoDialog.vue";
import {defineEmits, ref, watch, onMounted} from "vue";
import {storeToRefs} from "pinia/dist/pinia";
import {useStorage } from "@/store/modules/useStorage";
import {setLangId} from "@/lang"
/**
 * 引入幻灯片存储
 */
const slidesStore = useSlidesStore()

/**
 * 定义事件发射器
 */
const emit =  defineEmits(['chooseReport','handleCurrentChange'])

/**
 * 组件属性定义
 */
const props = defineProps({
  /** 页面类型（reportConfig：报表配置，indexConfig：指标配置） */
  pageType: {
    type: String,
    default: ''
  },
  /** 已关联的报表ID列表 */
  ids: {
    type: Array,
    required: false,
    default: () => []
  },
  /** 数据源 */
  dataSource: {
    default: ()=> {},
  },
  /** 类型 */
  type: {
    default: '1'
  },
  /** 报表列表 */
  reportList:{
    type: Object,
    default: () => {
      return {}
    }
  },
  /** 第一个报表项 */
  firstItem:{
    type: Object,
    default: () => {
      return {}
    }
  },
  /** 分页是否禁用 */
  pageDisabled: {
    type: Boolean,
  }
})


/**
 * 响应式变量定义
 */
// 当前选中的报表项
const currentItem=ref(props.reportList[0]);
// 基础信息对话框引用
const basicInfoRef = ref(BasicInfoDialog);
// 当前幻灯片
const { currentSlide } = storeToRefs(slidesStore)
// 缓存的语言配置
const cacheLangCon=ref(localStorage.getItem('userLangCon'))

/**
 * 处理加载更多数据
 * @description 当滚动到底部时触发，加载更多报表数据
 */
const handleCurrentChange = async () => {
  emit('handleCurrentChange');
}

/**
 * 选择报表卡片项
 * @param {Object} item - 报表项对象
 * @description 选择列表中的报表项
 */
const chooseCardItem=(item)=>{
  currentItem.value=item;
}

/**
 * 选择报表
 * @param {Object} item - 报表项对象
 * @description 选择报表并触发chooseReport事件
 */
const chooseReport=(item)=>{
  console.log('传递过来内容了吗2222--',item,'currentSlide---',currentSlide.value)
  emit("chooseReport", item)
}

/**
 * 设置国际化语言标签
 * @param {string} id - 语言标签ID
 * @returns {string} 国际化后的文本
 */
const setLangLabel=(id)=>{
  let langCon=cacheLangCon.value;
  return setLangId(langCon,id)
}

/**
 * 打开基础信息对话框
 * @param {Object} item - 报表项对象
 * @description 打开报表的基础信息对话框
 */
const handleOpenBasic = (item) => {
  basicInfoRef.value.show(item);
}

/**
 * 监听语言配置变化
 * @description 当用户语言配置变化时更新缓存
 */
watch(useStorage("userLangCon"), (newValue, oldValue) => {
  cacheLangCon.value=newValue;
});

/**
 * 组件挂载时执行
 */
onMounted(() => {
  //currentItem.value= props.firstItem;
})
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* 标题样式 */
h3{
  .long-text{font-size:16px;}
}

/* 卡片列表项样式 */
.content-body__list .card-list-item {
  cursor: pointer;
  margin-bottom: 10px;
  
  /* 选中状态的面板样式 */
  .panel-highlight-service.is-selected{border:1px solid #4595F7;}
  
  /* 左侧盒子样式 */
  .left-box-item{
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    gap: 20px;
  }
  
  /* 右侧盒子样式 */
  .right-box-item{
    width: 260px;
    padding: 20px 16px;
    margin-left: 10px;
    background: #fff;
    border: 1px solid #e9eaeb;
    border-radius: 4px;
    
    /* 当前项标题样式 */
    .current-item-title{
      font-size: 14px;
      font-weight: bold;
    }
    
    /* 当前项描述样式 */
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
  
  /* 添加报表按钮样式 */
  .add-report{
    width:100%;
    margin: 16px 0 0;
    background: var(--el-color-bg-light);
    border: 0;
    color: var(--el-color-primary);
  }
  
  /* 面板高亮服务样式 */
  .panel-highlight-service{
    padding:10px;
    margin-bottom: 5px;
    &::before {
      content: unset;
    }
  }
  
  /* 报表列表项样式 */
  &.report-list-item{
    display: flex;
    width:100% !important;
    flex-wrap: wrap;
    padding-bottom: 20px;
    
    /* 报表列表项索引样式 */
    .report-list-item-index{
      width: calc(33.3% - 16px);
      height: 230px;
      background: linear-gradient(to bottom, #f3f5f8 0%, #ffffff 100%);
      border: 1px solid #e9eaeb;
      border-radius: 5px;
      
      /* 面板高亮服务样式 */
      .panel-highlight-service {
        background: linear-gradient(to bottom, #edf1f5 0%, #ffffff 20%);
        border: none;
      }
    }
  }
  
  /* 图片盒子样式 */
  .img-box{
    height: 125px;
  }
}

/* 标签行样式 */
.tag-line {
  height: 20px !important;
  line-height: 20px !important;
  color: var(--el-color-primary) !important;
  background-color: var(--el-color-bg-light) !important;
  border-radius: 4px !important;
  margin-right: 5px!important;
  border: 1px solid var(--el-color-primary) !important;
  font-size:13px;
}

/* 卡片列表项底部样式 */
.card-list-item__footer{
  /* 按钮样式 */
  .el-button{
    background-color: rgba(237, 242, 249, 1) !important;
    color: var(--el-color-primary) !important;
    border: none !important;
  }
  
  /* 按钮悬停样式 */
  .el-button:hover{
    background-color: rgba(46, 124, 232, 1) !important;
    color: #fff !important;
    border: none !important;
  }
}
</style>
