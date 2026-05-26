<template>
  <!-- 指标详情卡片组件 -->
  <div class="detail-card-info">
    <!-- 详细信息卡片 -->
    <div class="detail-card">
      <!-- 指标名称和标签 -->
      <h1>
        {{ indexInfo.indexName }}
        <span v-if="baseInfo?.BusiLabelNameNoPath?.split(',').length > 0">
          <el-tag v-for="item in baseInfo?.BusiLabelNameNoPath?.split(',')" :key="item">{{ item }}</el-tag>
        </span>
      </h1>
      <!-- 指标描述 -->
      <el-descriptions title="" :column="3" class="column-3">
        <el-descriptions-item :span="3" width="100%">
          <p v-html="indexInfo?.indexDesc"></p>
        </el-descriptions-item>
      </el-descriptions>
    </div>
    <!-- 指标列表区域 -->
    <div class="img-box">
      <p>{{getLangLabel('WB-INDEX-0046')}}</p>
      <ul class="indicator-list">
        <li v-for="(item, index) in indicatorList" :key="index">
          <!-- 指标名称 -->
          <p>{{ item.indName }}</p>
          <!-- 来源系统 -->
          <p>
            <span><img src="@/assets/images/tianhe/u1901.svg" height="16" width="16" />{{getLangLabel('WB-INDEX-0047')}}：</span>
            <span>{{ item.srcSys }}</span>
          </p>
          <!-- 责任部门 -->
          <p>
            <span><img src="@/assets/images/tianhe/u1900.svg" height="16" width="16" />{{getLangLabel('WB-INDEX-0048')}}：</span>
            <span>{{ item.rspnDept }}</span>
          </p>
          <!-- 指标负责人 -->
          <p>
            <span><img src="@/assets/images/tianhe/u1908.svg" height="16" width="16" />{{getLangLabel('WB-INDEX-0049')}}：</span>
            <span>{{ item.indOwner }}</span>
          </p>
        </li>
      </ul>
    </div>
    <!-- 图示区域 -->
    <div class="img-box">
      <p>{{getLangLabel('WB-INDEX-0050')}}</p>
      <!-- 图示内容 -->
      <div class="img-box-content" v-if="dszImgUrl">
        <img :src="dszImgUrl" alt="" style="border-radius: 12px;" />
      </div>
      <!-- 无数据显示 -->
      <template v-else>
        <div class="no-data-container">
          <img src="../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
          <p>{{getLangLabel('WB-INDEX-0051')}}</p>
        </div>
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
/**
 * 指标详情卡片组件
 * 用于展示指标的详细信息，包括指标描述、关联指标列表和图示
 */
import { getIndexDetailOnLine, getIndexDetailOnLineLang } from '@/api/dataIndex/index';
import useLanguage from "@/configs/language";
import { ref, onMounted } from 'vue';

// 获取语言标签方法
const { getLangLabel } = useLanguage();
// 当前语言
const lang = localStorage.getItem('userLang') || 'zh-cn';

/**
 * 组件属性定义
 */
const props = defineProps({
  /**
   * 卡片信息
   */
  cardInfo: {
    type: Object,
    required: true,
  },
  /**
   * 页面类型
   * - addIndex2WorkBenches: 添加指标到工作台
   * - workbench: 工作台
   * - reportConfig: 报表配置
   */
  pageType: {
    type: String,
    default: ''
  }
});

/**
 * 基础信息
 */
const baseInfo = ref<any>({}); /** 基础信息对象 */

/**
 * 指标信息
 */
const indexInfo = ref<any>({}); /** 指标信息对象 */

/**
 * 指标列表
 */
const indicatorList = ref<any>([]); /** 指标列表数组 */

/**
 * 图示URL
 */
const dszImgUrl = ref('');

/**
 * 获取指标详情
 * @param data 指标数据
 */
const getIndexConfigDetail = async(data: any) => {
  // 根据页面类型选择不同的API接口
  let res = props.pageType === 'addIndex2WorkBenches' || props.pageType === 'workbench' 
    ? await getIndexDetailOnLineLang({ langConfigId: data.langConfigId })
    : props.pageType === 'reportConfig'
      ? await getIndexDetailOnLineLang({ id: data.id })
      : await getIndexDetailOnLine({ id: data.id });
  
  if (res && res.code === 200 && res.data) {
    baseInfo.value = res.data;
    // 根据当前语言或默认语言获取指标信息
    indexInfo.value = res.data.indexLangList.find(item => item.langTypeTitle === lang) 
      || res.data.indexLangList.find(item => item.langType === res.data.defaultLangType);
    // 设置图示URL
    dszImgUrl.value = indexInfo.value.indexPcImg;
    // 设置指标列表
    indicatorList.value = indexInfo.value.refIndicatorList;
  }
}

/**
 * 生命周期钩子：组件挂载完成
 */
onMounted(async() => {
  // 获取指标详情
  await getIndexConfigDetail(props.cardInfo);
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* 详细信息卡片样式 */
.detail-card {
  margin-bottom: 20px;
  border-radius: 5px;
  background-color: rgba($color: #fff, $alpha: 0.9);
  
  h1, p {
    margin: 0 0 20px 0;
  }
  
  /* 标题样式 */
  h1 {
    display: flex;
    gap: 10px;
    font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
    font-weight: 600;
    font-size: 20px;
    color: #000;
    
    >span {
      display: inline-flex;
      align-items: center;
      
      /* 标签样式 */
      .el-tag {
        display: inline-block;
        height: 24px;
        padding: 0 12px;
        line-height: 24px;
        // background-color: var(--el-color-primary);
        // border: none;
        border-radius: 4px;
        font-size: 12px;
        //color: #fff;
      }
      
      /* 标签间距 */
      .el-tag + .el-tag {
        margin-left: 10px;
      }
    }
  }
  
  /* 段落样式 */
  >p {
    line-height: 22px;
    font-size: 14px;
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    color: #171A1D;
    
    .el-button.is-link {
      padding: 0;
      margin-left: 10px;
    }
    
    :deep(.el-button >span) {
      font-size: 14px;
      text-decoration: underline;
    }
  }
  
  /* 描述列表样式 */
  .column-3 {
    :deep(.el-descriptions__body) {
      background-color: transparent;
    }
    
    :deep(.el-descriptions__cell) {
      width: 33.33%;
      display: inline-flex;
      vertical-align: top;
      padding-bottom: 10px;
      
      .el-descriptions__label {
        font-size: 14px;
        font-family: 'PingFangSC-Regular', 'PingFang SC';
        color: #171A1D;
      }
      
      .el-descriptions__content {
        max-width: calc(100% - 100px);
        font-family: 'PingFangTC-Regular', 'PingFang TC';
        font-size: 14px;
        color: rgba(23, 26, 29, 0.8);
      }
    }
  }
}

/* 图片盒子样式 */
.img-box {
  position: relative;
  min-width: 500px;
  background-color: #fff;
  text-align: center;
  
  /* 背景样式 */
  .bg {
    height: 500px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: url(@/assets/images/tianhe/u3291.png) no-repeat;
    background-size: 100% 100%;
  }
  
  /* 标题样式 */
  >p {
    text-align: left;
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
    font-weight: 600;
    font-size: 18px;
    color: #333;
    
    /* 左侧指示线 */
    &::before {
      content: '';
      display: inline-block;
      width: 3px;
      height: 21px;
      margin: -3px 10px 0 0;
      vertical-align: middle;
      background-color: var(--el-color-primary);
    }
  }
  
  /* 内容区域样式 */
  &-content {
    padding: 20px 55px;
    background-color: #f8f9fa;
    
    >img {
      width: 100%;
      height: fit-content;
    }
  }
  
  /* 图片盒子间距 */
  & + .img-box {
    margin-top: 20px;
  }
  
  /* 指标列表样式 */
  .indicator-list {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    margin: 0;
    
    >li {
      width: calc(33.33% - 20px);
      padding: 16px;
      text-align: left;
      //background: linear-gradient(to bottom, #edf1f5 0%, #ffffff 20%);
      border: 1px solid #e9eaeb;
      border-radius: 5px;
      
      >p {
        margin: 0;
        
        /* 指标名称样式 */
        &:first-child {
          margin-bottom: 20px;
          font-size: 20px;
          color: #171a1d;
          font-family: PingFangSC-Semibold, "PingFang SC Semibold", "PingFang SC";
          font-weight: 650;
        }
        
        /* 其他信息样式 */
        &:not(:first-child) {
          margin-top: 10px;
          font-size: 14px;
          
          >span {
            line-height: 20px;
            color: #171a1d;
            font-family: 'PingFangSC-Regular', 'PingFang SC';
            font-weight: 400;
            
            /* 标签样式 */
            &:first-child {
              color: rgba(23, 26, 29, 0.6);
              
              >img {
                margin-right: 4px;
                margin-top: -3px;
                vertical-align: middle;
              }
            }
          }
        }
      }
    }
  }
}
</style>
