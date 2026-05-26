<template>
  <!--指标卡详情弹窗-->
  <el-dialog
    :title="getLangLabel('RP0001-112')"
    v-model="visible"
    width="1205px"
    top="5vh"
    :footer="null"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    :append-to-body="appendToBody"
    @close="close"
    class="basic-info-dialog"
  >
    <!-- 更新信息区域 -->
    <div class="update-info" v-if="!from && baseInfo.updateDesc">
      <p>
        <span>
          <i class="iconfont icon-u1642"></i>
          <span>{{getLangLabel('RP0001-137')}}：</span>
        </span>
        <span>{{ baseInfo.updateDesc }}</span>
      </p>
      <p>
        <span>
          <i class="iconfont icon-riqi"></i>
          <span>{{getLangLabel('WB-INDEX-RP-0006')}}：</span>
        </span>
        <span>{{ baseInfo.updateDescDate }}</span>
      </p>
    </div>

    <!-- 详情卡片区域 -->
    <div class="detail-card">
      <!-- 标题区域 -->
      <h1>
        {{ baseInfo.indexName }}
        <!-- 业务标签 -->
        <span v-if="baseInfo?.busiLabelNameNoPath?.split(',').length > 0">
          <el-tag v-for="item in baseInfo?.busiLabelNameNoPath?.split(',')" :key="item">{{ item }}</el-tag>
        </span>
        <!-- 收藏按钮 -->
        <el-button
          v-if="baseInfo.ifCollect == '0' && from != 'marketManage'"
          @click="updateCollectChange(baseInfo?.langConfigId, baseInfo.ifCollect)"
        >
          <img src="@/assets/images/tianhe/u160.svg" class="icon-star" />
          {{getLangLabel('DATA-MARKET-0032')}}
        </el-button>
        <el-button v-else-if="from != 'marketManage'" @click="updateCollectChange(baseInfo?.langConfigId, baseInfo.ifCollect)">
          <img src="@/assets/images/tianhe/u164.svg" class="icon-star" />
          {{getLangLabel('DATA-MARKET-0037')}}
        </el-button>
      </h1>

      <!-- 指标描述 -->
      <el-descriptions title="" :column="3" class="column-3" v-if="baseInfo.indexDesc">
        <el-descriptions-item :span="3" width="100%">
          <p v-html="baseInfo?.indexDesc" class="desc-word"></p>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 基础信息描述 -->
      <el-descriptions title="" :column="3" class="column-3">
        <el-descriptions-item :label="`${getLangLabel('DATA-WGY-WORKBENCH-018')}：`" width="40%">
          {{ baseInfo?.indexOwnerName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('WB-INDEX-0047')}：`" :span="2" width="60%">
          {{ baseInfo?.indexSource || '-' }}
        </el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('DATA-ZHIBIAOKA-0001')}：`" v-if="baseInfo?.indexDim" width="40%">
          {{ baseInfo?.indexDim }}
        </el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('DATA-ZHIBIAOKA-0002')}：`" :span="2" width="60%">
          {{ baseInfo?.indexInterval || '-' }}
        </el-descriptions-item>
        <!-- 发布时间的注释
        <el-descriptions-item :label="`${getLangLabel('RP0001-103')}：`">{{ baseInfo?.publishTime || '-' }}</el-descriptions-item> -->
      </el-descriptions>

      <!-- 操作按钮区域 -->
      <div v-if="from !=='bpm' && from != 'marketManage' && !status">
        <!-- 权限控制按钮 -->
        <el-button type="primary" v-if="baseInfo.authFlag == '0'" disabled>
          {{ getLangLabel('DATA-MARKET-0035') }}
        </el-button>
        <el-button type="primary" v-else-if="baseInfo.authFlag == '2'" disabled>
          {{ getLangLabel('DATA-COMMON-0086') }}
        </el-button>
        <el-button type="primary" @click="reqService(baseInfo)" v-else>
          <img src="@/assets/images/tianhe/u5626.svg" height="16" width="16" :alt="getLangLabel('DATA-MARKET-0036')" style="margin-right: 5px" />
          {{ getLangLabel('DATA-MARKET-0036') }}
        </el-button>
        <el-button type="primary" @click="toView" v-if="baseInfo.authFlag == '2' && baseInfo.indexConfigType == '1'">
          {{ getLangLabel('INDEX_DATA_001') }}
        </el-button>
      </div>
    </div>

    <!-- 指标关联信息区域 -->
    <div class="img-box indicator" v-if="indicatorList?.length > 0">
      <p>{{getLangLabel('DATA-MARKET-0038')}}（{{ indicatorList.length }}）</p>
      <!-- 指标列表 -->
      <ul class="indicator-list" v-if="indicatorShow">
        <li v-for="(item, index) in indicatorList" :key="index">
          <p>{{ item.indName }}</p>
          <p>
            <span>
              <img src="@/assets/images/tianhe/u1901.svg" height="16" width="16" />
              {{getLangLabel('DATA-MARKET-0039')}}：
            </span>
            <span>{{ item.srcSys }}</span>
          </p>
          <p>
            <span>
              <img src="@/assets/images/tianhe/u1900.svg" height="16" width="16" />
              {{getLangLabel('DATA-MARKET-0040')}}：
            </span>
            <span>{{ item.rspnDept }}</span>
          </p>
          <p>
            <span>
              <img src="@/assets/images/tianhe/u1908.svg" height="16" width="16" />
              {{getLangLabel('DATA-MARKET-0041')}}：
            </span>
            <span>{{ item.indOwner }}</span>
          </p>
        </li>
      </ul>
      <!-- 展开收起按钮 -->
      <div class="show-hide-btn" @click="showHideList" :class="indicatorShow?'arrow-up':'arrow-down'">
        <span
          >{{indicatorShow?getLangLabel('DATA-COMMON-0080'):getLangLabel('DATA-COMMON-0081')}}
          <svg
            t="1753928419557"
            class="icon"
            viewBox="0 0 1024 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="2360"
            xmlns:xlink="http://www.w3.org/1999/xlink"
            width="200"
            height="200"
          >
            <path
              d="M992.01127 416.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 424.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z"
              p-id="2361"
            ></path>
            <path
              d="M992.01127 159.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 167.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z"
              p-id="2362"
            ></path>
          </svg>
        </span>
      </div>
    </div>

    <!-- PC端图片预览区域 -->
    <div class="img-box">
      <p>{{ getLangLabel('DATA-MARKET-0042') }}({{ getLangLabel('DATA-COMMON-0082') }})</p>
      <div class="img-box-content" v-if="baseInfo.indexPcImg">
        <img :src="baseInfo.indexPcImg" style="border-radius: 12px;" alt="" />
      </div>
      <!-- 无数据占位符 -->
      <template v-else>
        <div class="no-data-container">
          <img src="@/assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
          <p>{{ getLangLabel('DATA-MARKET-0043') }}</p>
        </div>
      </template>
    </div>

    <!-- 移动端图片预览区域 -->
    <div class="img-box" v-if="baseInfo.indexAppImg">
      <p>{{ getLangLabel('DATA-MARKET-0042') }}({{ getLangLabel('DATA-COMMON-0083') }})</p>
      <div class="img-box-content" v-if="baseInfo.indexAppImg">
        <img :src="baseInfo.indexAppImg" style="border-radius: 12px;" alt="" />
      </div>
      <!-- 无数据占位符 -->
      <template v-else>
        <div class="no-data-container">
          <img src="@/assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
          <p>{{ getLangLabel('DATA-MARKET-0043') }}</p>
        </div>
      </template>
    </div>
  </el-dialog>

  <!-- 申请服务弹窗 -->
  <el-dialog
    v-model="applyVisible"
    @close="unReqService"
    :title="`${getLangLabel('DATA-MARKET-0044')}`"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    :append-to-body="appendToBody"
    width="500px"
  >
    <el-form>
      <el-form-item :label="`${getLangLabel('DATA-MARKET-0045')}`" class="mar-r-0">
        <el-input v-model="indexInfo.name" disabled></el-input>
      </el-form-item>
      <el-form-item :label="`${getLangLabel('DATA-MARKET-0022')}`" class="mar-r-0" required>
        <el-input
          v-model="applyDesc"
          type="textarea"
          :autosize="{ minRows: 4, maxRows: 8 }"
          maxlength="200"
          show-word-limit
          :placeholder="`${getLangLabel('DATA-MARKET-0023')}`"
          clearable
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="unReqService">{{ getLangLabel('DATA-MARKET-0024') }}</el-button>
        <el-button type="primary" @click="submitForm">{{ getLangLabel('DATA-MARKET-0025') }} </el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 查看弹窗 -->
  <el-dialog
    v-model="viewVisible"
    class="view-dialog"
    @close="viewVisible = false"
    :title="baseInfo.indexName"
    :footer="null"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :append-to-body="appendToBody"
    destroy-on-close
    width="600px"
  >
    <iframe
      :src="baseInfo.pcFormUrl"
      style="border: 1px solid #d9d9d9;border-radius: 5px;"
      width="100%"
      height="80%"
      frameborder="0"
      scrolling="auto"
      class="iframe2"
    >
    </iframe>
  </el-dialog>
</template>
<script lang="ts" setup>
/**
 * 基础信息详情对话框组件
 *
 * 用于展示指标卡的详细信息，包括指标描述、属性、相关图片等内容
 * 支持收藏功能、权限控制、图片预览等操作
 */

import { getIndexDetailOnLineLang} from '@/api/dataIndex/index'; // 导入获取指标详情的API
import { UpdateCollect, subIndex } from "@/api/dataMarket/dataMarket"; // 导入数据市场相关API
import useLanguage from "@/configs/language"; // 导入语言配置钩子
import { ref, onMounted } from 'vue'; // 导入Vue Composition API
import { ElMessage, ElMessageBox } from 'element-plus'; // 导入Element Plus消息组件

// 使用语言配置
const { getLangLabel } = useLanguage();

// ============= Props定义 =============

const props = defineProps({
  from: {
    type: String,
    default: ''
  },
  appendToBody: {
    type: Boolean,
    default: true
  },
  status: {
    type: Boolean,
    default: false
  },
})

// ============= 响应式数据 =============

// 对话框显示状态
const visible = ref(false);

// 基础信息对象
const baseInfo = ref<any>({});

// 指标列表数组
const indicatorList = ref<any>([]);

// 指标信息对象
const indexInfo = ref({ type: '', langConfigId: '', langType: '', name: '' });

// 申请服务对话框显示状态
const applyVisible = ref(false);

// 申请描述内容
const applyDesc = ref('');

// 用户语言设置
const lang = localStorage.getItem('userLang')||'zh-cn';

// 指标列表显示状态
const indicatorShow = ref(false);

// 查看弹窗显示状态
const viewVisible = ref(false);

// ============= 事件处理函数 =============

/**
 * 切换指标列表显示状态
 * @description 控制指标关联信息的展开/收起
 */
const showHideList=()=>{
  indicatorShow.value=!indicatorShow.value;
}

/**
 * 获取指标配置详情
 * @description 根据指标ID获取详细信息，包括多语言配置和权限信息
 * @param id - 指标的语言配置ID
 */
const getIndexConfigDetail = async(id: number) => {
  let res = await getIndexDetailOnLineLang({langConfigId: id});
  if(res && res.code === 200 && res.data) {
    // 选择当前语言对应的配置项，或使用第一个配置项
    baseInfo.value = res.data.indexLangList.length > 1 ?
      res.data.indexLangList.filter((item:any) => item.langTypeTitle === lang)[0] :
      res.data.indexLangList[0];
    // 附加其他必要的数据
    baseInfo.value.authFlag = res.data.authFlag;
    baseInfo.value.indexConfigType = res.data.indexConfigType;
    baseInfo.value.ifCollect = res.data.ifCollect;
    // 设置关联指标列表
    indicatorList.value = baseInfo.value.refIndicatorList || [];
  }
}

/**
 * 更新收藏状态
 * @description 切换指标的收藏/取消收藏状态
 * @param id - 指标的语言配置ID
 * @param ifCollect - 当前收藏状态
 */
const updateCollectChange = async (id:string,ifCollect:string) => {
  console.log( id,ifCollect)
  const { code } = await UpdateCollect({busiId:id,type:'3'})
  // 根据返回结果显示成功消息
  code === 200 && ElMessage({
    message: ifCollect == "0" ?
      `${getLangLabel('DATA-MARKET-0026')}` :
      `${getLangLabel('DATA-MARKET-0027')}`,
    type: 'success'
  });
  // 更新本地收藏状态
  baseInfo.value.ifCollect = ifCollect == "0"?'1':'0';
}

/**
 * 申请服务
 * @description 打开申请服务的对话框
 * @param info - 指标信息对象
 */
const reqService = (info:any) => {
  const { langConfigId,langType, indexName } = info
  indexInfo.value.langConfigId = langConfigId
  indexInfo.value.langType = langType
  indexInfo.value.name = indexName
  applyVisible.value = true
}

/**
 * 取消申请
 * @description 关闭申请服务对话框并重置表单数据
 */
const unReqService = () => {
  indexInfo.value.langConfigId = ''
  indexInfo.value.name = ''
  indexInfo.value.langType = ''
  applyDesc.value = ''
  applyVisible.value = false
}

/**
 * 提交申请表单
 * @description 提交服务申请表单到后端处理
 */
const submitForm = async () => {
  // 检查申请描述是否为空
  if(applyDesc.value == '') {
    ElMessage.info(`${getLangLabel('DATA-MARKET-0046')}`);
    return;
  }
  // 准备请求参数
  let params = {
    indexLangConfigId: indexInfo.value.langConfigId,
    langType: indexInfo.value.langType,
    applyDesc: applyDesc.value
  };
  // 提交申请
  const result = await subIndex(params);
  if (result.code == 200) {
    // 判断是否为应用域负责人自动开通权限的情况（msg为1表示已自动开通）
    if (result.msg == 1 || result.msg == '1') {
      // 弹出提示框告知用户已自动开通权限
      ElMessageBox.alert('您是该应用域负责人，已为您自动开通该应用访问权限！', '申请结果通知', {
        confirmButtonText: '确定',
        callback: () => {
          unReqService();
          // 刷新页面
          window.location.reload();
        }
      });
    } else if (result.msg == 2 || result.msg == '2') {
      ElMessageBox.alert('您的申请已提交，请耐心等待审核结果！', '申请结果通知', {
        confirmButtonText: '确定',
        callback: () => {
          unReqService();
          // 刷新页面
          window.location.reload();
        }
      });
    } else {
      ElMessage.success(`${getLangLabel('DATA-MARKET-0031')}`);
      unReqService();
      // 按钮变成订阅审批中，且不可点击
      baseInfo.value.authFlag = '0'
    }
  }
}

/**
 * 关闭对话框
 * @description 关闭基础信息详情对话框
 */
const close = () => {
  visible.value = false;
};

/**
 * 显示详情对话框
 * @description 根据指标ID显示详细信息的对话框
 * @param id - 指标的语言配置ID
 */
const show = async (id: any) => {
  await getIndexConfigDetail(id);
  visible.value = true;
};

/**
 * 打开查看弹窗
 * @description 打开用于预览指标的iframe弹窗
 */
const toView = () => {
  viewVisible.value = true;
};

// ============= 生命周期钩子 =============

/**
 * 组件挂载后执行
 * @description 组件初始化完成后的回调
 */
onMounted(() => {
  // 当前无特殊初始化逻辑
});

// ============= 暴露给父组件的方法 =============

defineExpose({
  show, // 显示详情对话框的方法
});
</script>
<style lang="scss">
.basic-info-dialog {
  .el-dialog__body {
    // height: 630px;
    min-height: 300px;
  }
}
.view-dialog {
  .el-dialog__body {
    height: 650px;
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.basic-info-dialog {
  position: relative;
  .update-info {
    margin-bottom: 20px;
    padding: 16px;
    border: 1px solid var(--el-color-bg-light);
    background-color: var(--el-color-bg-light);
    border-radius: 3px;
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-size: 14px;
    color: rgba(23, 26, 29, 0.6);
    >p {
      margin: 0;
      line-height: 20px;
      &:last-child {
        margin-top: 8px;
      }
    }

    .iconfont {
      margin: 0 6px 0 0;
      vertical-align: bottom;
      font-size: 16px;
      color: var(--el-color-primary);
    }
  }

  .detail-card {
    margin-bottom: 20px;
    border-radius: 5px;
    background-color: rgba($color: #fff, $alpha: 0.9);
    h1,p {
      margin: 0 0 20px 0;
    }
    h1 {
      position: relative;
      display: flex;
      gap: 10px;
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 600;
      font-size: 28px;
      color: #000;
      >span {
        display: inline-flex;
        align-items: center;
        .el-tag {
          display: inline-block;
          height: 24px;
          padding: 0 12px;
          line-height: 24px;
          background-color: var(--el-color-bg-light);
          border: 1px solid var(--el-color-bg-light);
          border-radius: 4px;
          font-size: 12px;
          color: var(--el-color-primary);
        }
        .el-tag + .el-tag {
          margin-left: 10px;
        }
      }
      >.el-button {
        position: absolute;
        right: 0;
        top: 0;
      }
      .icon-star {
        width: 16px;
        height: 16px;
        vertical-align: middle;
        margin: -2px 8px 0 0;
      }
    }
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
      .desc-word {
        margin: 0;
        word-break: break-word;
        >p {
          margin: 0;
        }
      }
    }
  }
  .img-box {
    position: relative;
    min-width: 500px;
    background-color: #fff;
    text-align: center;
    .bg {
      height: 500px;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: url(@/assets/images/tianhe/u3291.png) no-repeat;
      background-size: 100% 100%;
    }
    >p {
      text-align: left;
      font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
      font-weight: 600;
      font-size: 18px;
      color: #333;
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
    // img {
    //   width: 100%;
    //   height: fit-content;
    // }
    &-content {
      //height: 400px;
      padding: 20px 0;
      >img {
        width: inherit;
        height: inherit;
        max-width: 100%;
        object-fit: scale-down;
        border: 1px solid #d9d9d9;
      }
    }
    &.indicator {
      min-height: unset;
      .show-hide-btn{
        display:flex;
        align-items: center;
        margin-top: 20px;
        cursor: pointer;
        color: var(--el-color-primary);
        &.arrow-up{
          svg{transform: rotate(-180deg);}
        }
        svg{width: 12px;height: 12px; margin-left: 12px; fill: var(--el-color-primary);}
        span{
          width: 10%;
          display: flex;
          align-items: center;
          justify-content: center;
          svg{ margin-top: 3px}
        }
        &:before,&:after{
          content:"";
          display: block;
          width:45%;
          height: 1px;
          background: #e3e2e2;
        }
      }
    }
    & + .img-box {
      margin-top: 20px;
    }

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
          &:first-child {
            margin-bottom: 20px;
            font-size: 20px;
            color: #171a1d;
            font-family: PingFangSC-Semibold, "PingFang SC Semibold", "PingFang SC";
            font-weight: 650;
          }
          &:not(:first-child) {
            margin-top: 10px;
            font-size: 14px;
            >span {
              line-height: 20px;
              color: #171a1d;
              font-family: 'PingFangSC-Regular', 'PingFang SC';
              font-weight: 400;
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
}
</style>
