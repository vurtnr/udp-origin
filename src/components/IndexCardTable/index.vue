<template>
  <!-- 指标卡片表格组件 -->
  <div class="img-box" v-if="props.refServiceList?.length > 0">
    <!-- 标题 -->
    <p>{{ getLangLabel('WB-INDEX-0043') }}</p>
    
    <!-- 指标列表表格 -->
    <el-table :data="props.refServiceList" stripe style="width: 100%">
      <!-- 指标名称列 -->
      <el-table-column prop="indexName" :label="getLangLabel('DATA-MARKET-0045')" />
      
      <!-- 指标描述列（支持文本溢出提示） -->
      <el-table-column prop="indexDesc" :label="getLangLabel('DATA-COMMON-0024')">
        <template #default="scope">
          <div class="content-wrapper">
            <el-tooltip placement="top">
              <template #content>
                <span class="high-text" style="max-width:300px; white-space: normal;" v-html="scope.row.indexDesc" />
              </template>
              <div
                class="content"
                :class="{ 'expanded': scope.row.showFull }"
                v-html="scope.row.indexDesc"
              ></div>
            </el-tooltip>
            <!-- <div v-else class="content" v-html="scope.row.indexDesc"></div> -->
          </div>
        </template>
      </el-table-column>
      
      <!-- 指标所属者列 -->
      <el-table-column prop="indexOwnerName" label="owner">
        <template #default="scope">
          {{ scope.row.indexOwnerName || scope.row.formSys }}
        </template>
      </el-table-column>
      
      <!-- 指标来源列 -->
      <el-table-column prop="sourece" :label="getLangLabel('DATA-COMMON-0025')">
        <template #default="scope">
          {{ scope.row.indexSource || scope.row.formSys }}
        </template>
      </el-table-column>
      
      <!-- 操作列 -->
      <el-table-column prop="action" :label="getLangLabel('MC0001-11')" :width="lang == 'en' ? 350 : 260">
        <template #default="scope">
          <!-- 查看详情按钮 -->
          <el-button type="primary" @click="goIndexDetail(scope.row)">
            {{ getLangLabel('DATA-MARKET-0014') }}
          </el-button>
          
          <!-- 申请按钮（仅当权限标识为99时显示） -->
          <el-button type="primary" v-if="(scope.row || {}).authFlag == '99'" @click="indexCardApply(scope.row)">
            {{ getLangLabel('DATA-MARKET-0036') }}
          </el-button>
          
          <!-- 查看数据按钮（仅当权限标识为2且配置类型为1时显示） -->
          <el-button type="primary" v-if="(scope.row || {}).authFlag == '2' && (scope.row || {}).indexConfigType === '1'" @click="toView(scope.row)">
            {{ getLangLabel('INDEX_DATA_001') }}
          </el-button>
          
          <!-- 审批中按钮（仅当权限标识为0时显示，禁用状态） -->
          <el-button type="primary" v-if="scope.row.authFlag == '0'" disabled>{{ getLangLabel('DATA-COMMON-0084')
          }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="viewVisible"
      class="view-dialog"
      @close="viewVisible = false"
      :title="iframeName"
      :footer="null"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      append-to-body
      destroy-on-close
      width="600px"
    >
      <div class="iframe2" v-if="combineItem.yonghongAuthFlag == 0">{{ getLangLabel('DATA-WGY-WORKBENCH-001') }}</div>
      <div class="iframe2" v-else-if="combineItem.yonghongAuthFlag == 1">{{ getLangLabel('DATA-WGY-WORKBENCH-004') }}</div>
      <div class="iframe2" v-else-if="combineItem.yonghongAuthFlag == 3">{{ getLangLabel('DATA-WGY-WORKBENCH-081') }}</div>
      <div class="iframe2" v-else-if="combineItem.jubaoAuthFlag == 0">{{ getLangLabel('DATA-WGY-WORKBENCH-043') }}</div>
      <!-- 详情内容iframe -->
      <iframe
        v-else
        :src="iframeUrl"
        style="border: 1px solid #d9d9d9;border-radius: 5px;"
        width="100%"
        height="80%"
        frameborder="0"
        scrolling="auto"
        class="iframe2"
      ></iframe>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
// 导入Vue组合式API
import { ref, onMounted, onUnmounted, nextTick, getCurrentInstance, watch } from 'vue';
// 导入国际化工具
import useLanguage from "@/configs/language";
// 导入Vue Router
import { useRouter,useRoute } from 'vue-router';
// 导入指标卡片对话框组件
import IndexCardDialog from '@/components/IndexCardDailog/IndexCardDailog';
// 导入表单统计API
import {addFormStatistics} from "@/api/marketManage/marketManage";

import {checkYongHongAuthFlag} from "@/api/dataMarket/dataMarket";

// 获取当前语言
const lang = localStorage.getItem('userLang') || 'zh-cn';
// 获取组件实例（用于访问全局方法）
const { proxy } = getCurrentInstance()!;
// 使用国际化工具
const { getLangLabel } = useLanguage();
// 定义事件发射
const emit = defineEmits(['refresh']);
// 使用路由
const router = useRouter();
const route = useRoute();

// 对话框相关变量
/** iframe地址 */
const iframeUrl = ref('');
/** iframe名称 */
const iframeName = ref('');
/** 查看对话框可见性 */
const viewVisible = ref(false);

// 存储内容区域的DOM引用
const contentRefs = ref<Record<string | number, HTMLElement | null>>({});

// 接收的属性
const props = defineProps({
  /**
   * 指标服务列表
   */
  refServiceList: {
    type: Array,
    default: () => [],
  },
  /**
   * 来源（report或card）
   */
  origin:{
    type:String,
    default:''
  },
  /**
   * 报告ID
   */
  reportId:{
    type:String,
    default:''
  }
});

/**
 * 设置内容区域的引用
 * @param el DOM元素
 * @param rowId 行ID
 */
const setContentRef = (el: HTMLElement | null, rowId: string | number) => {
  if (el) {
    contentRefs.value[rowId] = el;
    nextTick(() => checkTextOverflow(rowId));
  } else {
    delete contentRefs.value[rowId];
  }
};

/**
 * 检查文本是否溢出
 * @param rowId 行ID
 */
const checkTextOverflow = (rowId: string | number) => {
  const row = props.refServiceList.find(item => item.id === rowId);
  const contentEl = contentRefs.value[rowId];

  if (!row || !contentEl) return;

  // 关键：比较滚动高度和可视高度判断是否溢出
  const isOverflow = contentEl.scrollHeight > contentEl.clientHeight;
  row.hasOverflow = isOverflow;

  // 初始化显示状态
  if (row.showFull === undefined) {
    row.showFull = false;
  }
};

/**
 * 检查所有行的文本溢出情况
 */
const checkAllOverflow = () => {
  nextTick(() => {
    props.refServiceList.forEach(row => {
      checkTextOverflow(row.id);
    });
  });
};

/**
 * 切换文本展开/收起状态
 * @param row 行数据对象
 */
const toggleContent = (row: any) => { /** any 为对象 */
  row.showFull = !row.showFull;
  // 切换后重新检查，确保按钮和tooltip状态正确
  nextTick(() => checkTextOverflow(row.id));
};

/**
 * 窗口大小改变时重新检查文本溢出
 */
const handleResize = () => {
  checkAllOverflow();
};

// 监听数据变化，数据更新时重新检测溢出
watch(
  () => props.refServiceList,
  () => checkAllOverflow(),
  { deep: true, immediate: true }
);

// 生命周期钩子
/** 组件挂载时执行 */
onMounted(() => {
  checkAllOverflow();
  window.addEventListener('resize', handleResize);
});

/** 组件卸载时执行 */
onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});

/**
 * 跳转到指标详情页
 * @param info 指标信息对象
 */
const goIndexDetail = (info: any) => { /** any 为对象 */
  const href = router.resolve({ 
    path: '/index/detail',
    query: { id: info.id, langConfigId: info.langConfigId, langType: info.langType, from: 'market' },
  }).href;
  window.open(href, "_blank");
};

/**
 * 指标卡片申请
 * @param indexInfo 指标信息对象
 */
const indexCardApply = async (indexInfo: any) => {
  // 设置申请来源信息
  if(props.origin === "report"){
    indexInfo.origin = 'report-detail';
    indexInfo.singleLangConfigId = props.reportId;
    indexInfo.combLangConfigId = route.query.langConfigId;
  }else if(props.origin === "card"){
    indexInfo.origin = 'card-detail';
  }
  
  // 打开申请对话框
  await IndexCardDialog({ indexInfo });
  // 显示成功提示
  proxy?.$modal.msgSuccess(`${getLangLabel('DATA-MARKET-0031')}`);
  // 触发刷新事件
  emit('refresh');
};

/**
 * 查看指标详情
 * @param data 指标数据对象
 */
const combineItem = ref({})
const toView = async (data: any) => { /** any 为对象 */
  /**全屏日志 */
  console.log(data,4444444)
  if(props.origin === "report"){                                                   
    addFormStatistics({opType:'14',busiId:data.langConfigId || '',anyDog:JSON.stringify({comId:route.query.langConfigId || '',formId:props.reportId || ''})});
  }else if(props.origin === "card"){
    addFormStatistics({opType:'25',busiId:data.langConfigId || '',anyDog:JSON.stringify({kpiId:route.query.langConfigId || ''})});
  }
  let res = await checkYongHongAuthFlag({
    indexConfigType:data.indexConfigType,
    authFlag:data.authFlag,
    sourceType:data.sourceType,
    pcFormUrl:data.pcFormUrl,
    pcFormOriginId:data.pcFormOriginId
  })
  if(res.code === 200){
    // 设置iframe地址和名称
    iframeUrl.value = data.pcFormUrl;
    iframeName.value = data.indexName;
    combineItem.value = res.data || {}
    // 显示查看对话框
    viewVisible.value = true;
  }
};
</script>

<style lang="scss" scoped>
/* 内容包装器样式 */
.content-wrapper {
  position: relative;
  width: 100%;
  max-width: 100%;
}

/* 内容显示区域样式 */
.content {
  /* 控制显示两行 */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: all 0.3s ease;
  line-height: 1.5;
  /* 确保行高稳定 */
  word-break: break-word;
  /* 处理长单词 */
}

/* 内容展开状态样式 */
.content.expanded {
  -webkit-line-clamp: unset;
  height: auto;
}

/* 展开/收起按钮样式 */
.toggle-btn {
  color: #409EFF;
  /* Element UI 主题色 */
  cursor: pointer;
  font-size: 12px;
  margin-top: 4px;
  text-align: right;
  user-select: none;
  /* 防止文本被选中 */
}

.toggle-btn:hover {
  text-decoration: underline;
}

/* 图片盒子样式 */
.img-box {
  position: relative;
  min-width: 500px;
  padding: 20px;
  border-radius: 6px;
  box-shadow: 0px 4px 16px rgba(0, 0, 0, 0.078);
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
    font-weight: 500;
    font-size: 18px;

    /* 标题前的彩色条 */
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
    padding: 20px 0;

    >img {
      width: inherit;
      height: inherit;
      max-width: 100%;
      object-fit: scale-down;
    }
  }

  /* 指标类型样式 */
  &.indicator {
    min-height: unset;

    /* 显示/隐藏按钮样式 */
    .show-hide-btn {
      display: flex;
      align-items: center;
      margin-top: 20px;
      cursor: pointer;
      color: var(--el-color-primary);

      /* 箭头向上样式 */
      &.arrow-up {
        svg {
          transform: rotate(-180deg);
        }
      }

      svg {
        width: 12px;
        height: 12px;
        margin-left: 12px;
        fill: var(--el-color-primary);
      }

      span {
        width: 10%;
        display: flex;
        align-items: center;
        justify-content: center;

        svg {
          margin-top: 3px;
        }
      }

      /* 按钮前后的分割线 */
      &:before,
      &:after {
        content: "";
        display: block;
        width: 45%;
        height: 1px;
        background: #e3e2e2;
      }
    }
  }

  /* 多个图片盒子之间的间距 */
  &+.img-box {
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
      border: 1px solid #e9eaeb;
      border-radius: 5px;

      >p {
        margin: 0;

        /* 指标标题样式 */
        &:first-child {
          margin-bottom: 20px;
          font-size: 20px;
          color: #171a1d;
          font-family: PingFangSC-Semibold, "PingFang SC Semibold", "PingFang SC";
          font-weight: 650;
        }

        /* 指标详情样式 */
        &:not(:first-child) {
          margin-top: 10px;
          font-size: 14px;

          >span {
            line-height: 20px;
            color: #171a1d;
            font-family: 'PingFangSC-Regular', 'PingFang SC';
            font-weight: 400;

            /* 详情标签样式 */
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
.iframe2{
  border: 1px solid #d9d9d9;
  border-radius: 5px;
  width: 100%;
  height: 80%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
