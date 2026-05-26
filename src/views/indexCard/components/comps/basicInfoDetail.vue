<template>
  <!-- 基础信息详情对话框 -->
  <div class="basic-info-dialog" v-if="visible">
    <!-- 更新信息区域 -->
    <div class="update-info" v-if="!from && baseInfo.updateDesc">
      <p>
        <span><i class="iconfont icon-u1642"></i><span>{{getLangLabel('RP0001-137')}}：</span></span>
        <span>{{ baseInfo.updateDesc }}</span>
      </p>
      <p>
        <span><i class="iconfont icon-riqi"></i><span>{{getLangLabel('WB-INDEX-RP-0006')}}：</span></span>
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
        <el-button v-if="baseInfo.ifCollect == '0' && from != 'marketManage'" @click="updateCollectChange(baseInfo?.langConfigId, baseInfo.ifCollect)"><img src="@/assets/images/tianhe/u160.svg" class="icon-star" />收藏</el-button>
        <el-button v-else-if="from != 'marketManage'" @click="updateCollectChange(baseInfo?.langConfigId, baseInfo.ifCollect)"><img src="@/assets/images/tianhe/u164.svg" class="icon-star" />取消收藏</el-button>
      </h1>

      <!-- 指标描述 -->
      <el-descriptions title="" :column="3" class="column-3" v-if="baseInfo.indexDesc">
        <el-descriptions-item :span="3" width="100%">
          <p v-html="baseInfo?.indexDesc" class="desc-word"></p>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 基础信息描述 -->
      <el-descriptions title="" :column="3" class="column-3">
        <el-descriptions-item :label="`${getLangLabel('DATA-WGY-WORKBENCH-018')}：`" width="40%">{{ baseInfo?.indexOwnerName || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('WB-INDEX-0047')}：`" :span="2" width="60%">{{ baseInfo?.indexSource || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('DATA-ZHIBIAOKA-0001')}：`" v-if="baseInfo?.indexDim" width="40%">{{ baseInfo?.indexDim }}</el-descriptions-item>
        <el-descriptions-item :label="`${getLangLabel('DATA-ZHIBIAOKA-0002')}：`" :span="2" width="60%">{{ baseInfo?.indexInterval || '-' }}</el-descriptions-item>
        <!-- <el-descriptions-item :label="`${getLangLabel('RP0001-103')}：`">{{ baseInfo?.publishTime || '-' }}</el-descriptions-item> -->
      </el-descriptions>

      <!-- 操作按钮区域 -->
      <div v-if="from !=='bpm' && from != 'marketManage' && !status">
        <!-- 申请审批中按钮 -->
        <el-button
          type="primary"
          v-if="baseInfo.authFlag == '0'"
          disabled
        >
          {{ getLangLabel('DATA-MARKET-0018') }}
        </el-button>

        <!-- 审批中按钮 -->
        <el-button
          type="primary"
          v-else-if="baseInfo.authFlag == '2'"
          disabled
        >
          {{ getLangLabel('DATA-COMMON-0086') }}
        </el-button>

        <!-- 申请指标卡 -->
        <el-button
          type="primary"
          v-else
          @click="reqService(baseInfo)"
        >
          {{ getLangLabel('DATA-MARKET-0036') }}
        </el-button>

        <!-- 添加到工作台按钮 -->
        <template v-if="baseInfo.authFlag == '2'">
          <el-button type="primary" class="add-report" @click="addToWorkbench(baseInfo)" v-if="layout.findIndex((el:any)=>el.id == baseInfo.langConfigId) ==-1">{{ getLangLabel('WB-INDEX-0039') }}</el-button>
          <el-button type="primary" class="add-report" disabled v-else>{{ getLangLabel('WB-INDEX-0040') }}</el-button>
        </template>
      </div>
    </div>

    <!-- 指标关联信息区域 -->
    <template v-if="baseInfo.authFlag == '2' && baseInfo.indexConfigType == '1'">
      <!-- PC端和移动端图片预览区域 -->
      <div class="view-dialog" style="height: 426px;display: flex;justify-content: center;align-items: center;" v-if="baseInfo.authFlag == '2' && baseInfo.yonghongAuthFlag == '0'">
        <span class="text-font">
          {{baseInfo.indexName}} {{getLangLabel('DATA-WGY-WORKBENCH-050')}}{{getLangLabel('DATA-WGY-WORKBENCH-051')}}
        </span>
      </div>
      <div class="view-dialog" style="height: 426px;" v-else>
        <iframe :src="baseInfo.pcFormUrl" style="border: 1px solid #d9d9d9;border-radius: 5px;" width="100%" height="80%" frameborder="0" scrolling="auto" class="iframe2"></iframe>
      </div>
    </template>

    <template v-else>
      <!-- 指标列表区域 -->
      <div class="img-box indicator" v-if="indicatorList?.length > 0">
        <p>{{getLangLabel('DATA-MARKET-0038')}}（{{ indicatorList.length }}）</p>
        <ul class="indicator-list" v-if="indicatorShow">
          <li v-for="(item, index) in indicatorList" :key="index">
            <p>{{ item.indName }}</p>
            <p><span><img src="@/assets/images/tianhe/u1901.svg" height="16" width="16" />来源系统：</span><span>{{ item.srcSys }}</span></p>
            <p><span><img src="@/assets/images/tianhe/u1900.svg" height="16" width="16" />负责部门：</span><span>{{ item.rspnDept }}</span></p>
            <p><span><img src="@/assets/images/tianhe/u1908.svg" height="16" width="16" />负责人：</span><span>{{ item.indOwner }}</span></p>
          </li>
        </ul>
        <div class="show-hide-btn" @click="showHideList" :class="indicatorShow?'arrow-up':'arrow-down'"><span>{{indicatorShow?'收起':'展开'}}<svg t="1753928419557" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2360" xmlns:xlink="http://www.w3.org/1999/xlink" width="200" height="200"><path d="M992.01127 416.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 424.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z" p-id="2361"></path><path d="M992.01127 159.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 167.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z" p-id="2362"></path></svg></span></div>
      </div>

      <!-- PC端图片预览区域 -->
      <div class="img-box">
        <p>{{ getLangLabel('DATA-MARKET-0042') }}({{ getLangLabel('DATA-COMMON-0082') }})</p>
        <div class="img-box-content" v-if="baseInfo.indexPcImg">
          <img :src="baseInfo.indexPcImg" style="border-radius: 12px;" alt="" />
        </div>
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
        <template v-else>
          <div class="no-data-container">
            <img src="@/assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
            <p>{{ getLangLabel('DATA-MARKET-0043') }}</p>
          </div>
        </template>
      </div>
    </template>


  </div>
</template>
<script lang="ts" setup>
/**
 * 基础信息详情组件
 *
 * 用于展示指标卡的详细信息，包括指标描述、属性、相关图片等内容
 * 支持收藏功能、权限控制、图片预览等操作
 */

import { getIndexDetailOnLineLang} from '@/api/dataIndex/index'; // 导入获取指标详情的API
import { UpdateCollect } from "@/api/dataMarket/dataMarket"; // 导入数据市场相关API
import useLanguage from "@/configs/language"; // 导入语言配置钩子
import { ref, computed, onMounted } from 'vue'; // 导入Vue Composition API
import { ElMessage, ElMessageBox } from 'element-plus'; // 导入Element Plus消息组件
import useHomeStore from '@/store/modules/home'; // 导入主页存储
import {addHomepageStatistics} from "@/api/marketManage/marketManage"; // 导入首页统计API
import { getDefaultHomePage, saveHomePage } from "@/api/system/home"; // 导入工作台API
import eventBus from "@/utils/eventBus" // 导入事件总线
import IndexCardDialog from '@/components/IndexCardDailog/IndexCardDailog' // 导入指标卡申请弹窗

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
  defaultCardIndex:{
    type: String,
    default: ''
  },
  cardId:{
    default:''
  }
})

// ============= 生命周期钩子 =============

/**
 * 组件挂载后执行
 * @description 组件初始化完成后的回调，如果有默认卡片索引则直接显示
 */
onMounted(() => {
  if(props.defaultCardIndex){
    show(props.defaultCardIndex);
  }
})

// ============= 响应式数据 =============

// 组件显示状态
const visible = ref(false);

// 基础信息对象
const baseInfo = ref<any>({});

// 指标列表数组
const indicatorList = ref<any>([]);

// 用户语言设置
const lang = localStorage.getItem('userLang')||'zh-cn';

// 指标列表显示状态
const indicatorShow = ref(false);

// 组件实例
let homeStore = useHomeStore();

// 布局信息计算属性
const layout = computed(() => {return homeStore.layout});

// 语言配置ID
const langConfigId = ref('')

// ============= 事件处理函数 =============

/**
 * 显示请求服务对话框
 * @description 根据权限状态决定是否显示申请服务对话框，使用 IndexCardDialog 统一申请逻辑
 */
const showRequest = async () => {
  // 如果不是bpm和市场管理页面，且不是只读状态
  if(props.from !=='bpm' && props.from != 'marketManage' && !props.status){
    // 如果权限状态既不是审批中(0)，也不是已授权(2)，则需要申请
    if(baseInfo.value.authFlag != '0' && baseInfo.value.authFlag != '2'){
      // 使用 IndexCardDialog 打开申请服务对话框，会先调用 checkIndexSuperior 接口检查用户是否为应用域负责人
      await reqService(baseInfo)
    }
  }
}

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
    // 根据权限状态决定是否显示申请服务对话框
    // showRequest()
  }
}

/**
 * 更新收藏状态
 * @description 切换指标的收藏/取消收藏状态
 * @param id - 指标的语言配置ID
 * @param ifCollect - 当前收藏状态
 */
const updateCollectChange = async (id:string,ifCollect:string) => {
  const { code } = await UpdateCollect({busiId:id,type:'3'})
  // 根据返回结果显示成功消息
  code === 200 && ElMessage({
    message: ifCollect == "0"?
      `${getLangLabel('DATA-MARKET-0026')}` :
      `${getLangLabel('DATA-MARKET-0027')}`,
    type: 'success'
  });
  // 更新本地收藏状态
  baseInfo.value.ifCollect = ifCollect == "0"?'1':'0';
}

/**
 * 申请服务
 * @description 使用 IndexCardDialog 打开申请服务对话框，会先调用 checkIndexSuperior 接口检查用户是否为应用域负责人
 * @param info - 指标信息对象
 */
const reqService = async (info:any) => {
  const { langConfigId, langType, indexName } = info.value || info

  // 如果来自指标卡页面，添加首页统计
  if(props.from === 'indexCard'){
    addHomepageStatistics({
      busiType:'2',
      opType:'23',
      busiId: langConfigId || '',
      anyDog:JSON.stringify({
        kpiId:props.cardId || '',
        homePage:homeStore.getDefaultId
      })
    })
  }

  try {
    await IndexCardDialog({
      indexInfo: {
        langConfigId,
        langType,
        indexName,
        origin: props.from === 'indexCard' ? 'indexCard-detail' : 'card-detail'
      }
    })
    // 申请成功后，按钮变成订阅审批中，且不可点击
    baseInfo.value.authFlag = '0'
  } catch {
    // 用户取消申请，不做处理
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
 * @param externalAuthFlag - 可选，外部传入的authFlag值，用于覆盖接口返回的authFlag
 */
const show = async (id: any, externalAuthFlag?: string) => {
  langConfigId.value = id;
  await getIndexConfigDetail(id);
  // 如果外部传入了authFlag，则优先使用外部值（解决不同接口返回authFlag不一致的问题）
  if (externalAuthFlag !== undefined && externalAuthFlag !== null) {
    baseInfo.value.authFlag = externalAuthFlag;
  }
  visible.value = true;
};

/**
 * 添加到工作台
 * @description 将指标添加到工作台，直接调用API保存而非仅发送事件
 * @param info - 指标信息对象
 */
const addToWorkbench = async (info: any) => {
  let homePageData: any = null; // 保存工作台数据到函数作用域
  try {
    // 获取默认工作台
    const res = await getDefaultHomePage();
    console.log('[addToWorkbench] getDefaultHomePage response:', res);

    if (!res?.data) {
      console.error('[addToWorkbench] 获取默认工作台失败，res.data 为空');
      ElMessage.error('获取默认工作台失败');
      return;
    }

    homePageData = res.data; // 保存到函数作用域变量

    // 解析原始内容，保留可能存在的其他字段
    let contentObj: any = {};
    try {
        contentObj = JSON.parse(homePageData?.content || "{}");
    } catch (e) {
        console.warn('[addToWorkbench] 解析 content 失败:', e);
    }
    const currentLayout = contentObj.layout || [];
    homeStore.setLayout(currentLayout);

    // 检查布局中是否已存在该指标卡
    const langConfigId = info.langConfigId || info.value?.langConfigId;
    const exists = currentLayout.findIndex((el: any) => el.id === langConfigId || el.langConfigId === langConfigId) !== -1;
    if (exists) {
      // 提示用户该组件已存在
      ElMessageBox.alert('该组件已存在，请勿重复添加！', '提示', {
        confirmButtonText: '确定',
        type: 'warning'
      });
      return;
    }

    // 添加指标卡到布局（等待完成）
    console.log('[addToWorkbench] 开始添加指标卡到布局, info:', info);
    await homeStore.addCardLayout(info);
    console.log('[addToWorkbench] 指标卡添加完成，当前布局:', homeStore.layout);

    // 保存工作台（直接调用，不使用 setTimeout）
    console.log('[addToWorkbench] 开始保存工作台...');
    // 更新 layout并将对象序列化
    contentObj.layout = homeStore.layout;

    const saveRes = await saveHomePage({
      ...homePageData,
      content: JSON.stringify(contentObj)
    });
    console.log('[addToWorkbench] 保存工作台完成, response:', saveRes);

    // 重新从保存结果中解析layout，确保前端状态与后端完全同步
    if (saveRes?.code === 200 && saveRes?.data?.content) {
      try {
        const savedContent = JSON.parse(saveRes.data.content);
        if (savedContent?.layout) {
          homeStore.setLayout(savedContent.layout);
          console.log('[addToWorkbench] 已更新homeStore layout:', savedContent.layout);
          
          // 发送刷新工作台事件，让工作台页面调用loadWorkBench更新state.layout
          eventBus.emit('refreshWorkbench', savedContent.layout);
          console.log('[addToWorkbench] 已发送refreshWorkbench事件');
        }
      } catch (e) {
        console.warn('[addToWorkbench] 解析保存后的content失败:', e);
      }
    }

    // 提示用户添加成功
    ElMessage.success(getLangLabel('WB-INDEX-0077') || '添加成功');

    // 同时发送事件，以便工作台页面实时更新（如果已加载）
    // 添加 success 标记，告知监听者这已经是一个添加成功的操作，无需再次验证存在性或尝试添加
    if (typeof info === 'object' && info !== null) {
        info.success = true;
    }
    eventBus.emit('addToWorkbench', info);
  } catch (error) {
    // 静默处理异常，只在控制台输出日志，不显示错误提示
    console.error('[addToWorkbench] 添加到工作台失败:', error);
  }
};

// ============= 暴露给父组件的方法 =============

defineExpose({
  show, // 显示详情对话框的方法
});
</script>
<style lang="scss">
.basic-info-dialog {
  margin-top: 20px;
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
  .small-title{
    font-family:'PingFangSC-Medium','PingFang SC Medium','PingFang SC';
    height: 20px;
    padding-left: 12px;
    border-left: 4px solid #009240;
    margin-bottom: 16px;
    line-height: 20px;
    font-weight: 600;
    font-size: 18px;
    color: #333;
  }
}
</style>
