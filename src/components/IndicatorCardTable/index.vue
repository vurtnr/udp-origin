<template>
  <!-- 指标卡片表格组件 -->
  <div class="img-box" v-if="props.refServiceList?.length > 0">
    <!-- 标题 -->
    <p>{{ getLangLabel('DATA-SEARCH-0085') }}</p>
    
    <!-- 指标列表表格 -->
    <el-table :data="props.refServiceList" stripe style="width: 100%">
      <!-- 指标标题列 -->
      <el-table-column prop="title" :label="getLangLabel('RP0001-140')" />
      
      <!-- 指标描述列（支持文本溢出提示） -->
      <el-table-column prop="description" :label="getLangLabel('RP0001-138')?.substring(0, getLangLabel('RP0001-138')?.length - 1)">
        <template #default="scope">
          <div class="content-wrapper">
            <!-- 仅文本溢出时显示tooltip -->
            <el-tooltip placement="top" v-if="scope.row.hasOverflow">
              <template #content>
                <span class="high-text" style="max-width:300px; white-space: normal;" v-html="scope.row.description" />
              </template>
              <div class="content" v-html="scope.row.description" :ref="(el) => setContentRef(el, scope.row.id)"></div>
            </el-tooltip>

            <!-- 文本未溢出时直接显示内容（无tooltip） -->
            <div v-else class="content" v-html="scope.row.description" :ref="(el) => setContentRef(el, scope.row.id)"></div>
          </div>
        </template>
      </el-table-column>
      
      <!-- 指标所属者列 -->
      <el-table-column prop="originCreateName" label="owner" />
      
      <!-- 指标来源列 -->
      <el-table-column prop="indexSource" :label="getLangLabel('DATA-COMMON-0025')">
        <template #default="scope">
          {{ scope.row.indexSource || scope.row.fromSys }}
        </template>
      </el-table-column>
      
      <!-- 操作列 -->
      <el-table-column prop="action" :label="getLangLabel('MC0001-11')" :width="lang == 'en' ? 350 : 260">
        <template #default="scope">
          <div>
            <!-- 查看详情按钮（无组合情况） -->
            <el-button type="primary" v-if="scope.row.refCombinationList.length == 0" @click="openLineReportUrl(scope.row)">
              {{ getLangLabel('DATA-MARKET-0014') }}
            </el-button>
            
            <!-- 查看详情按钮（单一组合情况） -->
            <el-button
              type="primary"
              v-else-if="scope.row.refCombinationList.length == 1"
              @click="combinationDeital(scope.row.refCombinationList[0], scope.row)"
            >
              {{ getLangLabel('DATA-MARKET-0014') }}
            </el-button>
            
            <!-- 查看详情下拉菜单（多组合情况） -->
            <el-dropdown trigger="click" v-else>
              <el-button type="primary">
                {{ getLangLabel('DATA-MARKET-0014') }}
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="refCombination in scope.row.refCombinationList"
                    :key="refCombination.id"
                    @click="combinationDeital(refCombination, scope.row)"
                  >
                    {{ refCombination.combinationName }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>

            <!-- 查看报告按钮（仅当权限标识为2时显示） -->
            <el-button type="primary" v-if="(scope.row || {}).authFlag == '2'" @click="openReportUrl(scope.row)">
              {{ getLangLabel('DATA-MARKET-0015') }}
            </el-button>
            
            <!-- 空占位符（用于布局对齐） -->
            <span v-else-if="(scope.row || {}).authFlag == '99' && scope.row.refCombinationList.length === 0"></span>
            
            <!-- 申请报告按钮（仅当权限标识为99且单一组合时显示） -->
            <el-button
              type="primary"
              v-else-if="(scope.row || {}).authFlag == '99' && scope.row.refCombinationList.length === 1"
              @click="sendReport(scope.row.refCombinationList[0])"
            >
              {{ getLangLabel('RP0001-139') }}
            </el-button>
            
            <!-- 申请报告下拉菜单（仅当权限标识为99且多组合时显示） -->
            <el-dropdown trigger="click" v-else-if="(scope.row || {}).authFlag == '99'">
              <el-button type="primary">
                {{ getLangLabel('RP0001-139') }}
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="refCombination in scope.row.refCombinationList"
                    :key="refCombination.id"
                    @click="sendReport(refCombination)"
                  >
                    {{ refCombination.combinationName }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>

            <!-- 审批中按钮（仅当权限标识为0时显示，禁用状态） -->
            <el-button type="primary" disabled v-if="scope.row.authFlag == '0'">
              {{ getLangLabel('DATA-COMMON-0084') }}
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script lang="ts" setup>
// 导入Vue组合式API
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
// 导入工具函数
import { openWindowInBrowser } from '@/utils';
// 导入国际化工具
import useLanguage from "@/configs/language";
// 导入报告卡片对话框组件
import ReportCardDailog from '@/components/ReportCardDailog/ReportCardDailog';
// 导入加密工具
import { encrypt } from '@/utils/jsencrypt';
// 导入Vue Router
import { useRouter,useRoute } from 'vue-router';
// 导入表单统计API
import {addFormStatistics} from "@/api/marketManage/marketManage";

// 使用国际化工具
const { getLangLabel } = useLanguage();
// 使用路由
const router = useRouter();
const route = useRoute();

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
});

// 获取当前语言
const lang = localStorage.getItem('userLang') || 'zh-cn';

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
 * 打开线性报告详情页面
 * @param row 指标行数据
 */
const openLineReportUrl = (row) => {
  const href = router.resolve({
    path: '/subscription/detail',
    query: { id: row.langConfigId, pageType: 'market' },
  }).href;
  window.open(href, "_blank");
};

/**
 * 检查文本是否溢出
 * @param rowId 行ID
 */
const checkTextOverflow = (rowId: string | number) => {
  const row = props.refServiceList.find(item => item.id === rowId);
  const contentEl = contentRefs.value[rowId];

  if (!row || !contentEl) return;

  // 比较滚动高度和可视高度判断是否溢出
  const isOverflow = contentEl.scrollHeight > contentEl.clientHeight;
  row.hasOverflow = isOverflow;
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
 * 发送报告申请
 * @param indexInfo 指标信息对象
 */
const sendReport = (indexInfo: any) => { /** any 为对象 */
  const href = router.resolve({
    path: `/system/combinationSub`,
    query: { langConfigId: indexInfo.langConfigId, combinationName:indexInfo.combinationName
 }
  }).href;
  window.open(href, "_blank");
  //ReportCardDailog({ indexInfo });
};

/**
 * 打开组合详情
 * @param info 组合信息
 * @param tableLine 表格行数据
 */
const combinationDeital = (info: any, tableLine: any) => { /** any 为对象 */
  // 记录全屏日志
  if (route.query.from == 'market'){
    /**全屏日志 */
    addFormStatistics({opType:'23',busiId:info.langConfigId || '',anyDog:JSON.stringify({kpiId:route.query.langConfigId || ''})});
  }
  
  // 打开组合详情页面
  openWindowInBrowser('/combinationDetails?langConfigId=' + info.langConfigId + '&from=marketCombination' + '&opType=0' + '&langType=' + info.langType + '&positionId=' + tableLine.langConfigId);
};

/**
 * 打开报告URL
 * @param data 指标数据
 */
const openReportUrl = (data: any) => { /** any 为对象 */
  // 记录全屏日志
  if (route.query.from == 'market'){
    addFormStatistics({opType:'23',busiId:data.langConfigId || '',anyDog:JSON.stringify({kpiId:route.query.langConfigId || ''})});
  }
  
  // 加密参数
  const params: any = encrypt(JSON.stringify({ id: data.langConfigId + '', langType: data.langType }));
  // 打开报告页面
  const href = router.resolve({
    path: `/subscription/redirect-report`,
    query: { p: params }
  }).href;
  window.open(href, "_blank");
};
</script>

<style lang="scss" scoped>
/* 按钮样式覆盖 */
:deep(.el-button) {
  margin-left: 12px;
}

/* 内容包装器样式 */
.content-wrapper {
  position: relative;
  width: 100%;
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
  word-break: break-word;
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
          margin-top: 3px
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
</style>
