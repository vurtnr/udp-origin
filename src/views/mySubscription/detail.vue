<template>
  <div class="detail-wrapper">
    <el-tabs v-model="langTypeVal" class="common-tabs top" v-loading="loading"
      :class="langDetailListLen===1 || langType ? 'hideTab':''">
      <el-tab-pane v-for="(item, index) in descInfo.langDetailList" :key="index" :label="item.langText"
        :name="item.langType">
        <div class="detail-card">
          <h1>
            <div class="head-top-list">
              {{ item.title }}
              <span @click="showUpdateRecord(item.langType)"><i class="iconfont icon-xinxi-quan"></i>{{
                item?.serviceVersion }}</span>
            </div>
            <el-button v-if="ifCollectStatus == '0' && route.query.from==='marketCombination'"
              @click="collectList(ifCollectStatus)"><img src="@/assets/images/tianhe/u160.svg"
                class="icon-star" />{{getLangLabel('DATA-MARKET-0032')}}</el-button>
            <el-button v-else-if="route.query.from==='marketCombination'" @click="collectList(ifCollectStatus)"><img
                src="@/assets/images/tianhe/u164.svg"
                class="icon-star" />{{getLangLabel('DATA-MARKET-0037')}}</el-button>
          </h1>
          <p>
          <p class="tag-list">
            {{ tag1 }}：
            <span v-if="item?.busiLabelNameNoPath?.split(',').length > 0">
              <el-tag v-for="labelItem in item?.busiLabelNameNoPath?.split(',')" :key="labelItem">
                <el-tooltip placement="top" v-if="labelItem?.length > 10">
                  <template #content>
                    <span>{{ labelItem }}</span>
                  </template>
                  <span>{{ labelItem}}</span>
                </el-tooltip>
                <span v-else>{{ labelItem }}</span>
              </el-tag>
            </span>
          </p>
          <!--            {{getLangLabel('RP0001-138')}}<nariTooltip :value="item?.description" :len="140" />-->
          <div class="report-intro" :class="lang == 'en' && 'lang-en'">{{getLangLabel('RP0001-138')}}
            <div v-html="item?.description" />
          </div>
          <div class="include-combination">
            {{ getLangLabel('DATA-COMMON-0091') }}：
            <el-button link type="primary" v-for="sitem in descInfo.refCombinationList" style="margin-right: 10px;"
              @click="combinationDeital(sitem)">
              {{sitem.combinationName}}
            </el-button>
          </div>
          </p>

          <el-descriptions title="" :column="3" class="column-3">
            <el-descriptions-item :label="`${getLangLabel('DATA-WGY-WORKBENCH-018')}：`">{{ item?.originCreateName || '-'
              }}</el-descriptions-item>
            <el-descriptions-item :label="`${getLangLabel('WB-INDEX-0047')}：`" :span="2">{{ item?.fromSys || '-'
              }}</el-descriptions-item>
            <el-descriptions-item :label="`${getLangLabel('DATA-MARKET-0065')}：`">{{ item?.serviceInterval || '-'
              }}</el-descriptions-item>
            <el-descriptions-item :label="`${getLangLabel('DATA-MARKET-0064')}：`" :span="2" width="66%"
              v-if="item?.dimNameList">
              <el-tooltip placement="top" v-if="item?.dimNameList?.toString().length > 50">
                <template #content>
                  <span style="display: inline-block;max-width: 400px;">{{ item?.dimNameList?.toString() }}</span>
                </template>
                <span>{{ item?.dimNameList?.toString().substring(0,50) }}...</span>
              </el-tooltip>
              <span v-else>{{ item?.dimNameList?.toString() }}</span>
            </el-descriptions-item>
            <!-- <el-descriptions-item :label="`${getLangLabel('RP0001-103')}：`">{{ item?.publishTime || '-' }}</el-descriptions-item> -->
          </el-descriptions>
          <el-button type="primary" v-if="descInfo.authFlag == '0' && fromPage == 'market'"
            disabled>{{getLangLabel('DATA-COMMON-0084')}}</el-button>
          <span v-else-if="fromPage === 'marketManage'"></span>
          <el-button type="primary" v-else-if="descInfo.authFlag == '2'&&fromPage !== 'comb'"
            @click="openReportUrl(descInfo?.langConfigId)">{{getLangLabel('DATA-MARKET-0015')}}</el-button>
          <span v-if="fromPage == 'market' && descInfo.configStatus == '12'" style="padding-left: 10px">
            <el-button v-if="descInfo.ifCollect == '1'"
              @click="updateCollectChange(descInfo?.langConfigId, descInfo.ifCollect)"><img
                src="../../assets/images/tianhe/u164.svg"
                class="icon-star" />{{getLangLabel('DATA-MARKET-0037')}}</el-button>
            <el-button v-else @click="updateCollectChange(descInfo?.langConfigId, descInfo.ifCollect)"><img
                src="../../assets/images/tianhe/u160.svg" class="icon-star" />{{getLangLabel('MC0001-1')}}</el-button>
          </span>

          <!-- <el-drawer v-model="drawer" title="关键指标说明" direction="rtl" :size="400" :close-on-click-modal="false" :close-on-press-escape="false" append-to-body>
            <p v-html="descInfo?.calcCaliber"></p>
            <template #footer>
              <div>
                <el-button plain @click="drawer = false">关闭</el-button>
              </div>
            </template>
          </el-drawer> -->
        </div>
        <div v-if="!props.showCheckbox && item.originLink">
        <iframe :src="item.originLink" v-if="item.authFlag === '2' && item.yonghongAuthFlag !== '0' && item.yonghongAuthFlag !== '1' && item.jubaoAuthFlag !== '0'" width="100%" height="680px" style="border-radius: 5px;"
            frameborder="0"></iframe>
          <div v-if="item.authFlag !== '2' && item.authFlag !== '404'" class="no-auth">
            <template v-if="item?.dszFileListPc && item?.dszFileListPc?.length > 0 && item?.dszFileListPc[0]?.fileUrl">
                 <el-image :src="item?.dszFileListPc[0]?.fileUrl" :preview-src-list="[item?.dszFileListPc[0]?.fileUrl]" style="border-radius: 12px;width: 100%;"></el-image>
            </template>
            <template v-else>
              <img src="@/assets/images/tianhe/disabled.png" width="128" height="128" alt="">
              <p>{{ getLangLabel('DATA-WGY-WORKBENCH-009') }}</p>
              <p>
                <span style="font-weight: 700;">【{{ item.title }}】</span>
                {{ getLangLabel('DATA-WGY-WORKBENCH-006') }}
              </p>
            </template>
          </div>
          <div v-if="item.authFlag == '2' && item.yonghongAuthFlag == '0'" class="no-auth">
            <p>
              <span style="font-weight: 700;">【{{ item.title }}】</span>
              {{ getLangLabel('DATA-WGY-WORKBENCH-007') }}
            </p>
          </div>
          <div v-if="item.authFlag == '2' && item.yonghongAuthFlag == '1'" class="no-auth">
            <p><span style="font-weight: 700;">
              【{{ item.title }}】</span>
              {{ getLangLabel('DATA-WGY-WORKBENCH-008') }}
            </p>
          </div>
          <div v-if="authFlag == '2' && jubaoAuthFlag == '0'" class="no-auth">
            <p>
              <span style="font-weight: 700;">【{{ item.title }}】</span>
              {{ getLangLabel('DATA-WGY-WORKBENCH-046') }}
            </p>
          </div>

        </div>
        <template v-else>
          <div class="img-box" v-if="item.dszFileListPc && item.dszFileListPc.length > 0">
            <p>{{getLangLabel('DATA-MARKET-0042')}}（{{getLangLabel('DATA-COMMON-0082')}}）</p>
            <div class="file-img">
              <!-- <div><img :src="item.dszFileListPc[0].fileUrl" alt="" style="border-radius: 12px;" /></div> -->
               <div>
                 <el-image :src="item.dszFileListPc[0].fileUrl" :preview-src-list="[item.dszFileListPc[0].fileUrl]" style="border-radius: 12px;width: 100%;"></el-image>
               </div>
            </div>
          </div>
          <div class="img-box" v-if="item.dszAppFileList && item.dszAppFileList.length > 0">
            <p>{{getLangLabel('DATA-MARKET-0042')}}（{{getLangLabel('DATA-COMMON-0083')}}）</p>
            <div class="file-img">
              <!-- <div><img :src="item.dszAppFileList[0].fileUrl" style="border-radius: 12px;" alt="" /></div> -->
               <div>
                 <el-image :src="item.dszAppFileList[0].fileUrl" :preview-src-list="[item.dszAppFileList[0].fileUrl]" style="border-radius: 12px;width: 100%;"></el-image>
               </div>
            </div>
          </div>
        </template>
        <!-- <div class="img-box no-data-container" v-else>
          <p>{{getLangLabel('DATA-MARKET-0042')}}
            <span v-if="!item.dszFileListPc&&item.dszAppFileList">{{getLangLabel('DATA-COMMON-0082')}}）</span>
            <span v-if="!item.dszAppFileList&&item.dszFileListPc">{{getLangLabel('DATA-COMMON-0083')}}）</span>
          </p>
          <img src="../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
          <p>{{getLangLabel('DATA-MARKET-0043')}}</p>
        </div> -->
        <IndexCardTable v-if="isShow" :reportId="reportId" :refServiceList="descInfo.refIndexCardList" @refresh="initDetailInfo()" origin="report" />

        <div class="img-box indicator" v-if="indicatorList?.length > 0">
          <p>{{getLangLabel('DATA-MARKET-0038')}}（{{ indicatorList.length }}）</p>
          <ul class="indicator-list" v-if="indicatorShow">
            <li v-for="(item, index) in indicatorList" :key="index">
              <p>{{ item.indName }}</p>
              <p><span><img src="@/assets/images/tianhe/u1901.svg" height="16"
                    width="16" />{{getLangLabel('DATA-MARKET-0039')}}：</span><span>{{ item.srcSys }}</span></p>
              <p><span><img src="@/assets/images/tianhe/u1900.svg" height="16"
                    width="16" />{{getLangLabel('DATA-MARKET-0040')}}：</span><span>{{ item.rspnDept }}</span></p>
              <p><span><img src="@/assets/images/tianhe/u1908.svg" height="16"
                    width="16" />{{getLangLabel('DATA-MARKET-0041')}}：</span><span>{{ item.indOwner }}</span></p>
            </li>
          </ul>
          <div class="show-hide-btn" @click="showHideList" :class="indicatorShow?'arrow-up':'arrow-down'">
            <span>{{indicatorShow?getLangLabel('DATA-COMMON-0080'):getLangLabel('DATA-COMMON-0081')}}<svg
                t="1753928419557" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg"
                p-id="2360" xmlns:xlink="http://www.w3.org/1999/xlink" width="200" height="200">
                <path
                  d="M992.01127 416.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 424.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z"
                  p-id="2361"></path>
                <path
                  d="M992.01127 159.3c-7.4 0-14.9 2.6-20.9 7.8l-417 360.8c-24 21-60.3 21-84.3 0l-0.1-0.1L52.91127 167.1c-13.4-11.6-33.6-10.1-45.1 3.3-11.6 13.4-10.1 33.6 3.3 45.1l416.7 360.6c23.3 20.4 53.2 31.6 84.2 31.6s60.9-11.2 84.2-31.6l416.7-360.6c13.4-11.6 14.8-31.8 3.3-45.1-6.3-7.4-15.2-11.1-24.2-11.1z"
                  p-id="2362"></path>
              </svg></span>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>


    <el-dialog v-model="applyVisible" @close="unReqService" :title="getLangLabel('WB-INDEX-RP-0013')"
      :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="500px">
      <el-form label-width="125px">
        <el-form-item :label="getLangLabel('RP0001-140')" class="mar-r-0">
          <el-input v-model="serviceInfo.name" disabled></el-input>
        </el-form-item>
        <el-form-item :label="getLangLabel('DATA-COMMON-0085')" prop="serviceDims"
          v-if="serviceDimsList  && serviceDimsList.length>0">
          <el-tree ref="treeRef" :data="serviceDimsList" show-checkbox default-expand-all node-key="code"
            highlight-current check-on-click-node :props="{ value: 'code', label: 'name', children: 'children' }" />
        </el-form-item>
        <el-form-item :label="getLangLabel('WB-INDEX-RP-0015')" class="mar-r-0" required>
          <el-input v-model="applyDesc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200"
            show-word-limit :placeholder="getLangLabel('WB-INDEX-RP-0016')" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="unReqService">{{ getLangLabel('DATA-MARKET-0024') }}</el-button>
          <el-button type="primary" @click="submitForm">{{getLangLabel('WB-INDEX-RP-0018')}}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 更新记录对话框 -->
    <el-dialog v-model="showRecordDialog" width="60%" :title="getLangLabel('RP0001-141')" @close="closeRecordDialog">
      <el-table ref="queryRecord" v-loading="loading" :data="updateRecordList" tooltip-effect="dark myTooltips"
        :height="440">
        <!-- 版本号列 -->
        <el-table-column :label="getLangLabel('RP0001-142')" prop="serviceVersion" min-width="50" />
        <!-- 更新描述列 -->
        <el-table-column :label="getLangLabel('RP0001-143')" prop="updateDesc" min-width="60" show-overflow-tooltip />
        <!-- 上线时间列 -->
        <el-table-column :label="getLangLabel('DATA-MARKET-0013')" prop="onlineDate" min-width="50" />
      </el-table>
      <!-- 分页组件：当总记录数大于0时显示 -->
      <pagination v-if="queryRecordTotal > 0" v-model:total="queryRecordTotal" v-model:page="queryRecordParams.pageNum"
        v-model:limit="queryRecordParams.pageSize" @pagination="queryUpdateRecord" :lang="lang" />
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
// 导入市场管理相关的API接口函数
import {
  listUpdateRecord,  // 查询更新记录列表
  getSubDimMeaTreeList,  // 获取订阅维度度量树形列表
  getDetailByIdLang,  // 根据ID和语言获取详情信息
} from "@/api/marketManage/marketManage";
// 导入数据市场相关的API接口函数
import { UpdateCollect,  // 更新收藏状态
         subService } from "@/api/dataMarket/dataMarket";
// 导入索引卡片表格组件
import IndexCardTable from '@/components/IndexCardTable/index.vue';
// 导入Vue Router的路由相关功能
import { useRouter } from 'vue-router';
// 导入报告相关的API接口函数
import {queryServiceTagList} from "@/api/dataReport/report";
// 导入语言配置相关功能
import useLanguage from "@/configs/language";
// 导入Vue的响应式引用功能
import {ref} from "vue";
// 导入Element Plus的消息提示组件
import { ElMessage } from "element-plus";
// 导入加密工具函数
import {encrypt} from "@/utils/jsencrypt";

// 获取语言标签配置
const { getLangLabel } = useLanguage();

// 导入浏览器窗口打开工具函数
import { openWindowInBrowser } from '@/utils';

// 获取路由器实例
const route = useRouter().currentRoute.value;
// 获取完整的路由器对象
const router = useRouter();

// 组件属性定义
const props = defineProps({
  // 报告ID
  reportId: {
    type: String,
    default: null,
  },
  // 来源页面标识
  from: {
    type: String,
    default: null,
  },
  // 操作类型
  optType: {
    type: String,
    default: null,
  },
  // 语言类型
  langType: {
    type: String,
    default: null,
  },
  // 业务ID
  busiId: {
    type: String,
    default: null,
  },
  // 是否显示复选框
  showCheckbox: {
    type: Boolean,
    default: true,
  },
  // 是否显示索引卡片
  isShow:{
    type: Boolean,
    default: true,
  }
});
console.log(props.isShow,'ishow111111111');

// 响应式数据定义
// 指标列表显示状态
const indicatorShow = ref(false);
// 收藏状态
const showHideList=()=>{
  indicatorShow.value=!indicatorShow.value;
}

const ifCollectStatus=ref('');
// 语言详情列表长度
const langDetailListLen=ref();
// 详情信息对象
const descInfo = ref<any>({}); // any - 详情信息对象
// 加载状态
const loading = ref(false);
// 大圣图片URL
const dszImgUrl = ref('');
// 来源页面标识
const fromPage = ref<any>(''); // any - 来源页面字符串
// 操作类型
const opType = ref<any>(''); // any - 操作类型字符串
// 服务信息对象
const serviceInfo = ref({ type: '', id: '', name: '' });
// 申请对话框显示状态
const applyVisible = ref(false);
// 申请描述内容
const applyDesc = ref('');
// 指标列表数组
const indicatorList = ref<any>([]); // any - 指标列表数组
// 标签1名称
const tag1 = ref('');
// 标签2名称
const tag2 = ref('');
// 树组件引用
const treeRef = ref<any>(null); // any - 树组件引用
// 更新记录对话框显示状态
const showRecordDialog = ref(false);
// 更新记录列表数组
const updateRecordList = ref<any>([]); // any - 更新记录列表数组
// 服务维度列表数组
const serviceDimsList = ref<any>([]); // any - 服务维度列表数组
// 查询记录总数量
const queryRecordTotal = ref(0);
// 查询记录参数对象
const queryRecordParams = ref<any>({ // any - 查询记录参数对象
  pageNum: 1,
  pageSize: 10
});

// 当前选择的语言
const langTypeVal=ref('');

// 当前语言设置
const lang = localStorage.getItem('userLang')||'zh-cn';

/**
 * 打开报告URL
 * @param id - 报告ID字符串
 */
const openReportUrl = (id: any)=>{ // any - 报告ID字符串
  // 加密参数
  const params:any = encrypt(JSON.stringify({ id: id, pageType: fromPage.value, opType: opType.value}));
  // 构建路由信息
  const href = router.resolve({
    path: `redirect-report`,
    query: { p: params}
  }).href;
  // 在新窗口中打开
  window.open(href, "_blank");
}

/**
 * 处理消息点击事件
 * @param field - 字段名（字符串或数字）
 */
const handleMsgClick = (field: string | number) => {
  // 调天讯个人主页
  console.log(descInfo.value[field],'descInfo=========')

  // 如果存在天讯号，则打开天讯应用
  if(descInfo.value[field]) {
    window.location.href = `dingtalk://dingtalkclient/action/sendmsg?dingtalk_id=${descInfo.value[field]}`
  } else {
    ElMessage.info('暂无天讯号信息');
  }
}

/**
 * 查询更新记录列表
 * @param langType - 语言类型字符串
 */
const queryUpdateRecord = async (langType: string) => {
  try {
    loading.value = true
    // 构建查询参数
    let params = {
      ...queryRecordParams.value,
      langConfigId: descInfo.value.langConfigId,
      langType: langType
    };
    // 调用查询更新记录接口
    const res = await listUpdateRecord(params)
    // 更新响应式数据
    updateRecordList.value = res.rows;
    queryRecordTotal.value = res.total;
  } finally {
    loading.value = false
  }
}

/**
 * 显示更新记录对话框
 * @param langType - 语言类型字符串
 */
const showUpdateRecord=(langType: string)=> {
  // 显示对话框
  showRecordDialog.value = true;
  // 查询更新记录
  queryUpdateRecord(langType);
}

/**
 * 关闭更新记录对话框
 */
const closeRecordDialog=()=>{
  // 隐藏对话框
  showRecordDialog.value = false;
}

/**
 * 更新收藏状态
 * @param id - 收藏ID字符串
 * @param ifCollect - 收藏状态字符串
 */
const updateCollectChange = async (id: any,ifCollect: string) => { // any - 收藏ID字符串
  console.log( id,ifCollect)
  // 调用更新收藏接口
  const { code } = await UpdateCollect({busiId:id,type:'1'})
  // 显示成功消息
  code === 200 && ElMessage({ message: ifCollect == "1"?getLangLabel('DATA-MARKET-0027'):getLangLabel('DATA-MARKET-0026'), type: 'success' });
  // 更新详情信息中的收藏状态
  descInfo.value.ifCollect = ifCollect == "0"?'1':'0';
}

/**
 * 为树节点数组添加禁用状态标记
 * @param arr - 树节点数组
 */
const addFlag = (arr:any) => { // any - 树节点数组
  for(const i in arr) {
    // 如果节点被禁用，则设置选中状态
    if(arr[i].disabled == true) {
      treeRef.value.setCheckedKeys([arr[i].code],true);
    }
    // 递归处理子节点
    if(arr[i].children && arr[i].children.length > 0) {
      addFlag(arr[i].children)
    }
  }
}

/**
 * 取消申请订阅服务
 */
const unReqService = () => {
  // 清空服务信息
  serviceInfo.value.id = ''
  serviceInfo.value.name = ''
  serviceInfo.value.type = ''
  // 清空申请描述
  applyDesc.value = ''
  // 隐藏对话框
  applyVisible.value = false
}

/**
 * 提交订阅申请表单
 */
const submitForm = async () => {
  // 验证申请描述是否为空
  if(applyDesc.value == '') {
    ElMessage.info(getLangLabel('WB-INDEX-RP-0040'));
    return;
  }
  
  // 获取选中的度量项
  let subMeas = [];
  if(!!treeRef.value) {
    console.log(treeRef.value!.getCheckedKeys(false))
    subMeas = treeRef.value.getCheckedKeys(false);
  }

  // 构建提交参数
  let params = {
    serviceId: serviceInfo.value.id,
    subMeas: subMeas,
    applyDesc: applyDesc.value
  };
  
  // 调用提交订阅申请接口
  const result = await subService(params);
  // 处理响应结果
  if (result.code == 200) {
    ElMessage.success('操作成功');
    // 重置表单并关闭对话框
    unReqService();
    // 更新详情信息中的权限状态
    descInfo.value.authFlag = '0'
  }
}

/**
 * 组件挂载前的生命周期钩子
 */
onBeforeMount(()=>{
  // 设置详情信息ID
  descInfo.value.id = props.reportId || router.currentRoute.value.query.id;
  // 设置来源页面
  fromPage.value = props.from||router.currentRoute.value.query.pageType;
  // 设置操作类型
  opType.value = props.optType||router.currentRoute.value.query.optType||router.currentRoute.value.query.opType;
})

/**
 * 初始化标签名称
 */
const initTagName = async () => {
  // 查询服务标签列表
  const res = await queryServiceTagList({id:-1});
  // 设置标签名称
  if(res.code == 200 && res.data.length > 0) {
    tag1.value = res.data[0].title;
    tag2.value = res.data[1].title;
  }
};

/**
 * 获取服务维度列表
 */
const getServDimList = async () => {
  // 调用获取订阅维度度量树形列表接口
  const res = await getSubDimMeaTreeList(descInfo.value.id);
  console.log(res, 'res');
  // 设置服务维度列表
  if (res.code == 200) serviceDimsList.value = res.data;
};

/**
 * 根据语言类型获取标题
 * @param data - 标题数据数组
 * @returns 匹配的标题字符串
 */
const getTitle=(data:any)=>{ // any - 标题数据数组
  let title='';
  // 遍历数据查找匹配的语言类型
  data.forEach((item:any)=>{
    if(item.langType===langTypeVal.value)  {
      title= item.title
    }
  })
  return title
}

/**
 * 初始化详情信息
 */
const initDetailInfo=async()=>{
  //console.log('descInfo.value.id---',descInfo.value.id,props.reportId)
  // 调用获取详情信息接口
  let res = await getDetailByIdLang(descInfo.value.id||props.reportId,opType.value ,props.busiId);
  // 更新详情信息
  descInfo.value = JSON.parse(JSON.stringify(res.data));
  
  // 处理语言类型设置
  if(props.langType) {
    langTypeVal.value=props.langType;
    langDetailListLen.value = 1;
    // 如果指定的语言类型不存在于详情列表中，则使用默认语言类型
    if(descInfo.value.langDetailList.findIndex((item:any)=>item.langType==props.langType) == -1) {
      langTypeVal.value = descInfo.value.defaultLangType;
    }
  } else {
    langTypeVal.value = descInfo.value.defaultLangType;
    langDetailListLen.value=descInfo.value.langDetailList.length;
  }

  // 过滤语言详情列表（市场和工位台页面）
  if(fromPage.value === 'market' || fromPage.value === 'workbench') {
    descInfo.value.langDetailList = descInfo.value.langDetailList.filter((item:any) => item.langType === langTypeVal.value);
    langDetailListLen.value=descInfo.value.langDetailList.length;
  }

  // 设置收藏状态
  ifCollectStatus.value=descInfo.value.ifCollect;

  // 处理成功响应
  if(res.code == 200){
    // 非组合页面时设置页面标题
    if(props.from !== 'comb') {
      document.title = getTitle(res.data.langDetailList) + getLangLabel('DATA-COMMON-0096');
    }
    
    // 处理附件文件信息
    if(res.data.attachFileRefVos && res.data.attachFileRefVos.length >0){
      console.log(res.data.attachFileRefVos);
      res.data.attachFileRefVos.forEach((item: any) => {
        if(item.fileType == 'dsz'){
          dszImgUrl.value = item.fileUrl;
        }
      })
    }
    
    // 设置指标列表
    indicatorList.value = res.data.refIndicatorList;
  }
}

/**
 * 跳转到组合详情页面
 * @param info - 组合详情信息对象
 */
const combinationDeital=(info:any)=>{ // any - 组合详情信息对象
  openWindowInBrowser('/combinationDetails?langConfigId='+info.langConfigId+'&from=marketCombination'+'&opType=0'+'&langType='+info.langType+'&positionId='+descInfo.value.langConfigId)
}

/**
 * 收藏操作
 * @param status - 收藏状态字符串
 */
const collectList=async (status:string)=>{
  // 调用更新收藏接口
  const { code } = await UpdateCollect({busiId: props.reportId, type: '1'});
  // 处理响应结果
  if(code === 200){
    console.log('收藏成功了吗')
    ElMessage({
      message: status == "0" ? '收藏成功！' : '取消收藏成功！',
      type: 'success'
    });
    // 重新加载详情信息
    nextTick(()=>{
      initDetailInfo();
    })
  }
}

/**
 * 监听语言类型属性变化
 */
watch(() => props.langType, (newVal) => {
  // 重新初始化详情信息
  initDetailInfo();
})

/**
 * 组件挂载后的生命周期钩子
 */
onMounted(()=> {
  // 初始化标签名称
  initTagName();
  // 获取服务维度列表
  getServDimList();
  // 初始化详情信息
  initDetailInfo();
})
</script>
<!-- 工具提示样式 -->
<style lang="scss">
.myTooltips {
  max-width: 400px;
}
</style>
<!-- 作用域样式 -->
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
// 无数据容器样式重置
.no-data-container {
  min-height: unset !important;
}

// 树形组件样式调整
.el-tree {
  margin-top: 0;
}

// 无数据容器最后段落样式
.no-data-container p:last-of-type {
  text-align: center !important;
  font-size: 16px !important;
  color: #666;
  &::before {
    display: none !important;
  }
}

// 详情页面主容器样式
.detail-wrapper {
  margin: 0 -260px;
  padding: 20px 260px;
  
  // 隐藏标签页样式
  .hideTab{
    :deep(.el-tabs__header){
      display: none;
    }
  }
  
  // 详情卡片样式
  .detail-card {
    padding: 20px 20px 16px;
    margin-bottom: 20px;
    border-radius: 5px;
    background-color: rgba($color: #fff, $alpha: 0.9);
    
    // 标题和段落样式重置
    h1,p {
      margin: 0 0 10px 0;
    }
    
    // 主标题样式
    h1 {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 600;
      font-size: 28px;
      color: #000;
      
      // 标题中的span样式
      span {
        display: inline-flex;
        align-items: center;
        
        // 第一个span（版本信息）
        &:first-of-type {
          font-size: 14px;
          color: var(--el-color-primary);
          cursor: pointer;
          .iconfont {
            margin:0 5px 0 15px;
            font-size: 14px;
          }
        }
        
        // 最后一个span（按钮区域）
        &:last-child {
          .el-tag {
            display: inline-block;
            height: 24px;
            padding: 0 12px;
            line-height: 24px;
            border-color: var(--el-color-bg-light);
            border-radius: 2px;
            font-size: 12px;
          }
          // 标签间距
          .el-tag + .el-tag {
            margin-left: 10px;
          }
        }
      }
    }
    
    // 段落样式
    >p {
      line-height: 22px;
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171A1D;
      
      // 链接按钮样式
      .el-button.is-link {
        padding: 0;
        margin-left: 10px;
      }
      
      // 按钮内部span样式
      :deep(.el-button >span) {
        font-size: 14px;
        text-decoration: underline;
      }
      
      // 标签样式
      .el-tag {
        margin-right: 8px;
        background-color: var(--el-color-bg-light);
        border-color: var(--el-color-bg-light);
      }
    }
    
    // 三列描述列表样式
    .column-3 {
      :deep(.el-descriptions__body) {
        background-color: transparent;
      }
      :deep(.el-descriptions__cell) {
        width: 33.33%;
        display: inline-flex;
        vertical-align: top;
        padding-bottom: 10px;
        
        // 标签样式
        .el-descriptions__label {
          margin-right: 6px;
          font-size: 14px;
          font-family: 'PingFangSC-Regular', 'PingFang SC';
          color: #171A1D;
        }
        
        // 内容样式
        .el-descriptions__content {
          max-width: calc(100% - 95px);
          font-family: 'PingFangTC-Regular', 'PingFang TC';
          font-size: 14px;
          color: rgba(23, 26, 29, 0.8);
        }
      }
    }
    
    // 收藏图标样式
    .icon-star {
      width: 16px;
      height: 16px;
      vertical-align: middle;
      margin: -2px 8px 0 0;
    }
  }
  
  // 图片盒子样式
  .img-box {
    position: relative;
    width: 100%;
    min-height: calc(100vh - 300px);
    padding: 20px;
    border-radius: 6px;
    box-shadow: 0px 4px 16px rgba(0, 0, 0, 0.078);
    background-color: #fff;
    text-align: center;
    
    // 标题样式
    >p {
      text-align: left;
      font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
      font-weight: 500;
      font-size: 16px;
      
      // 标题前的装饰线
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
    
    // 图片样式
    >img {
      width: 100%;
      height: fit-content;
    }
    
    // 指标列表样式
    .indicator-list {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      margin: 0;
      
      // 指标项样式
      >li {
        width: calc(33.33% - 20px);
        padding: 16px;
        text-align: left;
        border: 1px solid #e9eaeb;
        border-radius: 5px;
        
        // 段落样式
        >p {
          margin: 0;
          
          // 第一段（指标名称）
          &:first-child {
            margin-bottom: 20px;
            font-size: 20px;
            color: #171a1d;
            font-family: PingFangSC-Semibold, "PingFang SC Semibold", "PingFang SC";
            font-weight: 650;
          }
          
          // 非第一段（其他信息）
          &:not(:first-child) {
            margin-top: 10px;
            font-size: 14px;
            
            // span样式
            >span {
              line-height: 20px;
              color: #171a1d;
              font-family: 'PingFangSC-Regular', 'PingFang SC';
              font-weight: 400;
              
              // 第一个span（标签）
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
    
    // 指标区域特殊样式
    &.indicator {
      min-height: unset;
    }
    
    // 相邻图片盒子间距
    & + .img-box {
      margin-top: 20px;
    }
  }
}

// 文件图片容器样式
.file-img {
  padding: 10px;
  
  >div {
    margin-bottom: 20px;
    
    >p {
      text-align: left;
    }
    
    >img {
      width: 100%;
      height: fit-content;
    }
  }
}

// 标签列表样式
.tag-list{
  padding-top: 10px;
  display: flex;
  align-items: center;
}

// 顶部标题列表样式
.head-top-list{
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

// 显示/隐藏按钮样式
.show-hide-btn{
  display:flex;
  align-items: center;
  margin-top: 20px;
  cursor: pointer;
  color: var(--el-color-primary);
  
  // 向上箭头样式
  &.arrow-up{
    svg{transform: rotate(-180deg);}
  }
  
  // SVG图标样式
  svg{width: 12px;height: 12px; margin-left: 12px; fill: var(--el-color-primary);}
  
  // 文字span样式
  span{
    width: 10%;
    display: flex;
    align-items: center;
    justify-content: center;
    svg{ margin-top: 3px}
  }
  
  // 前后装饰线
  &:before,&:after{
    content:"";
    display: block;
    width:45%;
    height: 1px;
    background: #e3e2e2;
  }
}

// 标签页项样式重写
:deep(.el-tabs__item) {
  padding: 0 20px !important;
  
  &.is-active {
    background: rgba(255, 255, 255, 0) !important;
    border-radius: 0;
    border-bottom: 2px solid var(--el-color-primary) !important;
  }
}

// 报告介绍样式
.report-intro{
  display: flex;
  margin-bottom: 0!important;
  
  // 英文语言特殊样式
  &.lang-en {
    >div {
      width: calc(100% - 140px);
      margin-left: 10px;
    }
  }
  
  // 内容区域样式
  >div {
    width: calc(100% - 80px);
    min-height: 22px;
    
    :deep(>p) {
      margin: 0;
    }
  }
}

// 包含组合样式
.include-combination{
  margin-bottom:0!important;
  display: flex;
  align-items: center;
  
  div{margin-bottom:0!important}
  
  // 按钮样式重写
  :deep(.el-button){
    margin: 5px 12px 5px 0;
    span{
      font-weight: normal;
      font-size:14px!important;
    }
  }
  
  // 第一个按钮样式
  .el-button:first-child{ margin-left: 0  }
}

// 无权限样式
.no-auth{
  width: 100%;
  height: 100%;
  background-color: #fff;
  padding: 20px;
  min-height: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
