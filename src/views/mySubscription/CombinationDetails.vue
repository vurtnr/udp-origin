<template>
    <div class="c-d-cont">
      <div class="top" style="margin-left: -20px;" v-if="route.query.from ==='marketCombination'">
        <h1>
          <el-button @click="back"><el-icon>
              <ArrowLeft />
            </el-icon>{{ getLangLabel('DATA-MARKET-0053') }}</el-button>
          {{ getLangLabel('DATA-WGY-WORKBENCH-061') }}
        </h1>
      </div>
      <div class="c-d-dx">
        <el-tabs v-model="activeName" @tab-change="tabChange" :class="route.query.from==='marketCombination'?'hide-tabs':''">
          <el-tab-pane v-for="el in detailInfo.combinationLangList" :label="el.langText" :name="el.langType" :key="el.langType">
            <div>
              <!-- 组合名称和所有者信息 -->
              <h1>
                {{el.combinationName}}
                <p class="owenr-text">owner：<span>{{detailInfo.ownerName}}</span></p>
              </h1>
            </div>
            <!-- 分类标签列表：支持tooltip显示完整内容 -->
            <div class="tags-list">
              <span class="type-list-item active" v-for="item in detailInfo.typeList">
                <el-tooltip placement="top" v-if="item?.length > 10">
                  <template #content>
                    <span>{{ item }}</span>
                  </template>
                  <span>{{ item.substring(0,10) }}...</span>
                </el-tooltip>
                <span v-else>{{ item }}</span>
              </span>
            </div>
            <!-- 组合描述内容：支持HTML格式 -->
            <div>
              <p class="desc" v-html="el.combinationDesc" />
            </div>
          </el-tab-pane>
        </el-tabs>
        <div class="detail-link" v-if="route.query.from == 'marketCombination'">
          <el-button v-if="groupList.length > 0" type="primary" @click="applySubscription(detailInfo.langConfigId)" :disabled="noAuthData == 'all' || noAuthData == 'no-all'">{{ noAuthData == 'all' ? getLangLabel('WGY-DATA-MARKET-0001') : noAuthData == 'no-all' ? getLangLabel('DATA-COMMON-0084') : getLangLabel('DATA-MARKET-0062')}}</el-button>
          <!-- <el-button type="primary" @click="copyNewWork">{{ '应用为新的个人工作台' }}</el-button>
            <el-button type="primary" @click="pushWork">{{ '追加至现有工作台' }}</el-button> -->
        </div>
        <div class="c-d-switch">
          <span class="title"><h1>{{ getLangLabel('DATA-MARKET-0060') }}</h1></span>
          <span>
            <span>{{ getLangLabel('DATA-MARKET-0001') }}：</span>
            <el-radio-group v-model="authFlag" size="small" @change="chooeStatus">
              <el-radio-button :label="`${getLangLabel('DATA-MARKET-0008')}`" value="all"/>
              <el-radio-button :label="`${getLangLabel('DATA-MARKET-0009')}`" value="1"/>
            </el-radio-group>
          </span>
        </div>
        <div class="c-d-pan">
          <div class="c-d-group" v-loading="loadingList">
            <div v-for="i in groupList" :class="{'active': i.langConfigId === reportId}" @click="viewReport(i)">
              <div class="titleDiv">
              <el-tooltip ref="tooltip" effect="dark" :content="i.title" placement="top">
                <span class="overHide">{{ i.title }}</span>
              </el-tooltip>
              <!-- <div v-else >{{ i.title }}</div> -->
                <!-- <nariTooltip :value="i.title" :len="lang == 'en' ? 8:25" /> -->
              </div>
              <span>
                  <!-- 权限状态显示和操作按钮 -->
                   <!-- <span>{{ i.authFlag }}</span> -->
                  <span v-if="i.authFlag=='99'" class="notSubscribed">{{ getLangLabel('DATA-MARKET-0061') }}</span>
                  <span v-else-if="i.authFlag=='0'" class="notSubscribed">{{ getLangLabel('DATA-MARKET-0018') }}</span>
                  <el-button type="primary" size="small" @click="openReportUrl(i)" v-else>{{ getLangLabel('WB-INDEX-RP-0010') }}</el-button>
                  <el-button type="success" size="small" @click="showManage(i)" v-if="isYw">{{ getLangLabel('DATA-MARKET-0017') }}</el-button>

              </span>
            </div>
          </div>
          <div style="width: 100%; flex: 1;" v-if="busiType=='1'">
            <detail v-if="reportId" :key="reportId" from="comb" :langType="route.query.langType || activeName" :reportId="reportId" :opType="opType" :busiId="busiId"></detail>
          </div>
          <div style="width: 100%; flex: 1;" v-if="busiType=='0'">
            <reportDetail v-if="reportId" :key="reportId" from="comb" :langType="route.query.langType || activeName" :reportLangConfigId="reportId" :title="reportTitle" />
          </div>
        </div>
      </div>
      <Drawer></Drawer>
    </div>
</template>
<script setup lang="ts">
// 导入组合详情API接口
import {
  getCombinationDetail,        // 获取组合详情信息
  getCombinationDetailReportLists  // 获取组合报告列表
} from "@/api/marketManage/marketManage";
import eventBus from "@/utils/eventBus";
import detail from "./detail.vue";
import Drawer from './components/drawer.vue'
import reportDetail from "@/components/dataReport/reportDetail/index.vue";
import nariTooltip from './components/nariTooltip.vue';

// 导入加密工具函数
import {encrypt} from "@/utils/jsencrypt";

// 导入语言配置Hook
import useLanguage from "@/configs/language";
import useUserStore from '@/store/modules/user'
import { ro } from "element-plus/es/locale";
import chooseWorkBenchesDialog from '@/views/redirect/workBenchesTableDialog'
const { getLangLabel } = useLanguage();
// 获取当前路由对象
const route = useRoute();

// 语言类型标识
const lang = localStorage.getItem('userLang') || 'zh-cn';

// 权限控制标志：'all'表示全部，'1'表示已订阅
const authFlag = ref('all');
const activeName=ref<any>('0');
const combinationName = ref('');
const groupList = ref<any>([]);
const reportId = ref<any>('');
const busiId = ref<any>('');
const reportTitle=ref('');
const noAuthData = ref();
const userStore = useUserStore()
const opType=ref(null)
const isYw = computed(()=>userStore.roles.indexOf('businessApproval')>-1)
const viewReport = (_i:any) => {
  console.log('_i--',_i);
  // 更新当前选中的报告信息
  reportId.value = _i.langConfigId;
  opType.value=_i.type;
  busiType.value=_i.busiType;
  busiId.value=_i.busiId;
  reportTitle.value=_i.title;
};

// 获取路由器实例
const router = useRouter();
//报表内容管理弹窗
const showManage = (data:object) => {
  console.log(data,'data');
  eventBus.emit('showReportManageDrawer',data)
}
const openReportUrl = (data:any)=>{
  console.log('打开的地址啊---',data)
  localStorage.setItem('visitWorkName',data.title)
  //报表详情页访问报表详细信息
  localStorage.setItem('reportObj',JSON.stringify(data))
  if(data.busiType == '1') {
    // 跳转到报表页面：加密传递参数
    const params:any = encrypt(JSON.stringify({ id: data.langConfigId+'',langType:data.langType,path:'1'}));
    const href = router.resolve({
      path: `/subscription/redirect-report`,
      query: { p: params}
    }).href;
    window.open(href, "_blank");
  } else {
    // 跳转到查看报告页面：加密传递参数
    const { reportId, cycleId,langConfigId, langType} = data;
    const params:any = encrypt(JSON.stringify({ reportId, cycleId, queryType: '1',form:'dataMark',langConfigId, saveType: 'see', langType }));

    const href = router.resolve({
      path: `/viewReport/see`,
      query: { p: params}
    }).href;
    window.open(href, "_blank");
  }
}

/**
 * 返回上一页
 */
const back = () => {
  router.push({ path: '/data-market', query: { type: '1' } });
}
const detailInfo=ref<any>({
  id:'',
  title:'',
  owenr:'',
  typeList:[],
  intro:'',
  //typeList:[ { "name": "SPBU" }, { "name": "营业收入" }, { "name": "成本管理" }, { "name": "品质管理" }, { "name": "仓储管理" } ],
});

// 列表加载状态
const loadingList=ref(false);
const busiType=ref();//报表还是报告类型
/**
 * 获取组合详情信息
 * 包括多语言版本、所有者信息、分类标签等
 */
const getCombinationDetails=async ()=>{
  // 从路由参数获取必要信息
  const {langConfigId,from,langType, opType}=route.query;
  const params={langConfigId,opType:opType}
  
  // 调用组合详情API
  const res=await  getCombinationDetail(params);
  if(res.code == 200){
    // 获取组合标题（多语言版本）
    let comName = getTitle(res.data.combinationLangList, res.data.defaultLangType);
    
    // 设置页面标题
    document.title = comName + getLangLabel('DATA-COMMON-0096');
    
    // 存储详情信息
    detailInfo.value=res.data;
    // 处理分类标签列表
    detailInfo.value.typeList=(res.data.busiLabelNameNoPath || '').split(',');
    
    const{combinationLangList}=detailInfo.value;
    
    // 如果来自市场组合页面，过滤语言版本
    if(from==='marketCombination'){
      if(combinationLangList.length>0){
        // 根据当前语言设置默认激活标签页
        let langType = lang == "zh-cn" ? '0' : '1';
        let newLangCon=combinationLangList.filter((item:any)=>{return item.langType===langType});
        activeName.value = langType;
        
        // 如果当前语言版本不存在，使用默认语言版本
        if(!newLangCon || newLangCon.length == 0) {
          newLangCon=combinationLangList.filter((item:any)=>{return item.langType===res.data.defaultLangType});
          activeName.value = res.data.defaultLangType;
        }
        
        // 更新显示的语言版本列表
        detailInfo.value.combinationLangList=newLangCon;
        combinationName.value = comName;
        document.title = combinationName.value + getLangLabel('DATA-COMMON-0096');
      }
    }
  }
}

/**
 * 获取组合报告列表
 * 根据权限状态过滤报告
 */
const getCombinationDetailReportList=async()=>{
  loadingList.value=true;
  
  const {langConfigId, opType}=route.query;
  let params = {};
  
  // 根据不同来源设置不同的查询参数
  if(route.query.from == 'manage') {
    params={langConfigId,authFlag:authFlag.value,langType: activeName.value, opType}
  } if(route.query.from == 'applyManage') {
    params={langConfigId,authFlag:authFlag.value, opType}
  } else {
    params={langConfigId,authFlag:authFlag.value}
  }

  // 调用组合报告列表API
  const res = await  getCombinationDetailReportLists(params);
  if(res.code == 200){
    loadingList.value=false;
    groupList.value=res.data;

    // 检查权限状态：99-未订阅，0-无权限，1-有权限
    noAuthData.value = groupList.value.findIndex((item:any) => (item.authFlag == '99'));
    console.log('noAuthData',noAuthData.value);
    let homepageIdList = [];
    res.data.forEach(v=>{
      if(v.homepageId){
        homepageIdList.push(v.homepageId)
      }
    })
    localStorage.setItem('homepageIdList',JSON.stringify(homepageIdList))
    localStorage.setItem('combIdList',JSON.stringify(res.data.map(v=>v.langConfigId)))
    if(noAuthData.value == -1) {
      // 如果没有未订阅的报告，检查是否有无权限的报告
      if(groupList.value.findIndex((item:any) => (item.authFlag == '0')) !== -1) {
        noAuthData.value = 'no-all';
      }else {
        noAuthData.value = 'all';
      }
    }
    
    // 如果没有指定positionId，默认显示第一个报告
    if(!route.query.positionId) {
      reportId.value=groupList.value[0]?.langConfigId;
      busiType.value=groupList.value[0]?.busiType;
      busiId.value=groupList.value[0]?.busiId;
      reportTitle.value=groupList.value[0]?.title;
    }
    
    // 如果指定了positionId，显示指定的报告
    if(route.query.positionId) {
      let obj = groupList.value.find((item:any) => item.langConfigId == route.query.positionId);
      reportId.value = route.query.positionId;
      busiType.value=obj?.busiType;
      busiId.value=obj?.busiId;
      reportTitle.value=obj?.title;
    }
  } else{
    loadingList.value=false;
  }
}
//追加至现有工作台
const pushWork = async() => {
  let id = route.query.id
  //把需要追加的报表id添加到loaclStorage
  // localStorage.setItem('pushWorkId',id)
  let res =  await chooseWorkBenchesDialog({pageId:id})
  router.push({path:'/index',query:{id:res.id,isZjBb:true,langConfigId:route.query.langConfigId,homeType:res.homeType}})
}
//应用为新的个人工作台
const copyNewWork = () => {
  router.push({path:'/index',query:{isNewWorkBb:true,langConfigId:route.query.langConfigId}})
}
//申请订阅
const applySubscription=(id:string)=>{
  const href = router.resolve({
    path: `/system/combinationSub`,
    query: { langConfigId:id ,combinationName:combinationName.value,langType: activeName.value}
  }).href;
  window.open(href, "_blank");
}

const chooeStatus=(val:any)=>{
  console.log('是否订阅状态---',val)
  // 重新获取报告列表
  getCombinationDetailReportList();
}

const tabChange = (tab: any) => {
  //activeName.value = tab;
  // 重新获取报告列表
  getCombinationDetailReportList();
};

const getTitle = (data:any, defaultLangType: string) => {
  let title='';
  // let langTypeVal = lang.value || route.query.langType || activeName.value || data.defaultLangType;
  
  // 根据当前语言设置语言类型
  let langType = lang == "zh-cn" ? '0' : '1';
  let obj = data.find(item => item.langType == langType);
  
  // 如果当前语言版本不存在，使用默认语言版本
  if(!obj) {
    obj = data.find(item => item.langType == defaultLangType);
  }
  
  return obj?.combinationName;
  // data.forEach((item:any)=>{
  //   if(item.langType===langTypeVal) {
  //     title = item.combinationName;
  //   }
  // })
}

/**
 * 组件挂载后的生命周期钩子
 */
onMounted(async() => {
  // 如果路由中有语言类型参数，设置当前激活的标签页
  if(route.query.langType) {
    activeName.value = lang == "zh-cn" ? '0' : '1';
  }
  //在报表详情页先存储一下组合报表外壳的langConfigId
  localStorage.setItem('combId',route.query.langConfigId)
  //获取内容详情
  await getCombinationDetails()
  // 获取组合报告列表
  await getCombinationDetailReportList();
})
</script>

<style scoped lang="scss">
// 导入样式变量文件
@import '@/assets/styles/variables.module.scss';

// 组合详情页面主容器样式
.c-d-cont {
  margin: 20px 0; // 页面上下边距
  // background: #fff;

  // 顶部导航区域样式
  .top {
    margin: 0 0 20px;
    padding-left: 20px;

    // 标题和段落样式重置
    h1,
    p {
      margin: 0;
    }

    // 主标题样式
    h1 {
      display: flex;              // 使用Flexbox布局
      align-items: center;        // 垂直居中对齐
      gap: 10px;                 // 元素间距
      line-height: 32px;         // 行高
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 600;          // 字体粗细
      font-size: 20px;           // 字体大小
      color: #171A1D;            // 字体颜色
    }

    // 描述段落样式
    p {
      font-size: 14px;
      color: rgba(23, 26, 29, 0.8)
    }
  }
  
  // 主体内容区域样式
  .c-d-dx{
    background: #fff;           // 白色背景
    padding:10px 20px;          // 内边距
    border-radius: 6px;         // 圆角边框

    // 标签页组件样式覆盖
    :deep(.el-tabs){
      padding: 0;              // 清除内边距
      h1{
        margin: 10px  0 0 0;    // 标题上边距
        font-weight: 600;       // 字体粗细
        font-size: 28px;        // 字体大小
        color: #000;            // 字体颜色
        display: flex;          // 使用Flexbox布局
        align-items: baseline;  // 基准线对齐
      }
    }

    // 内容区域样式
    > div {
      padding: 10px;            // 内边距

      // 第一个内容区域特殊样式
      &:first-child {
        > h1 {
          font-size: 28px;      // 字体大小
          margin-bottom: unset; // 清除底部边距
        }
      }
    }

    // 标签列表样式
    .tags-list{
      margin: 10px 0;          // 上下边距
      .type-list-item {
        font-size: 12px;       // 字体大小
        margin-right: 10px;    // 右外边距
      }
    }

    // 段落样式重置
    p {
      margin-bottom: unset;    // 清除底部边距
    }
  }
}

// 分类标签项样式
.type-list-item {
  margin-right: 5px;          // 右外边距
  padding: 1px 8px;           // 内边距

  &.active {
    color: var(--el-color-primary);                    // 主色调字体
    background-color: var(--el-color-bg-light);       // 浅色背景
    border:1px solid  var(--el-color-bg-light);       // 边框
    border-radius: 4px;       // 圆角边框
  }
}

// 权限控制区域样式
.c-d-switch {
  display: flex;               // 使用Flexbox布局
  justify-content: space-between; // 两端对齐
  align-items: center;         // 垂直居中对齐
  gap: 30px;                  // 元素间距
  width: fit-content;         // 自适应宽度

  // 第二个子元素样式
  :nth-child(2) {
    display: flex;            // 使用Flexbox布局

    // 第一个子元素样式
    :first-child {
      margin-right: 0;        // 清除右边距
    }
  }

  // 标题区域样式
  .title {
    border-left: 3px solid var(--el-color-primary); // 左边框
    padding-left: 10px;      // 左内边距

    h1 {
      font-size: 18px;       // 字体大小
      margin-bottom: unset;  // 清除底部边距
    }
  }
}

// 报告列表容器样式
.c-d-group {
  width: 350px;              // 固定宽度
  max-height: calc(100vh - 350px); // 最大高度
  overflow-y: auto;          // 垂直滚动
  margin-right: 15px;        // 右外边距
  background: #fff;          // 白色背景
  padding: 10px;             // 内边距

  // 报告项样式
  > div {
    width: 100%;             // 全宽
    padding: 8px 3px;        // 内边距
    display: flex;           // 使用Flexbox布局
    justify-content: space-between; // 两端对齐
    margin-bottom:5px;       // 底部外边距
    
    // 悬停效果
    &:hover {
      background: var(--el-color-bg-light); // 浅色背景
      cursor: pointer;       // 鼠标指针
    }
  }
  .titleDiv{
    width: 65%;
  }
  .active {
    background: var(--el-color-bg-light); // 浅色背景
    cursor: pointer;       // 鼠标指针
  }
}

// 详情面板样式
.c-d-pan {
  display: flex;           // 使用Flexbox布局
  min-height: calc(100vh - 350px); // 最小高度
  background:#F2F2F6;
  // 详情包装器样式
  .detail-wrapper {
    height: 100%;          // 全高
    margin: unset;         // 清除外边距
    padding: unset;        // 清除内边距
  }
}

// 描述文本样式
.desc{
  font-family: PingFangSC-Regular, "PingFang SC";
  font-weight: 400;       // 字体粗细
  font-size: 14px;        // 字体大小
  color: #171a1d;         // 字体颜色
  
  // 嵌套段落样式
  :deep(>p) {
    margin: 0;            // 清除边距
  }
}

// 所有者文本样式
.owenr-text{
  font-size: 14px;       // 字体大小
  font-weight: normal;   // 正常字体粗细
  color: #333;           // 字体颜色
  margin-left: 20px;     // 左外边距
  
  span{
    color: #666;         // 嵌套span颜色
  }
}

// 详情链接区域样式
.detail-link{
  margin-bottom: 20px;   // 底部外边距
}

// 未订阅状态样式
.notSubscribed{
  color: #FF3399;        // 粉红色字体
}

// 隐藏标签页样式
.hide-tabs{
  :deep(.el-tabs__header){
    display: none        // 隐藏标签页头部
  }
}

// Element Plus标签页项样式覆盖
:deep(.el-tabs__item) {
  padding: 0 20px !important; // 内边距
  
  &.is-active {
    background: rgba(255, 255, 255, 0) !important; // 透明背景
    border-radius: 0;         // 取消圆角
    border-bottom: 2px solid var(--el-color-primary) !important; // 底部边框
  }
}

// 标签页项样式调整（底部标签页）
:deep(.el-tabs--bottom>.el-tabs__header .el-tabs__item:nth-child(2)), 
:deep(.el-tabs--top>.el-tabs__header .el-tabs__item:nth-child(2)){
  padding-left: 20px;     // 左内边距
}

// 标签页项样式调整（最后一项）
:deep(.el-tabs--bottom>.el-tabs__header .el-tabs__item:last-child), 
:deep(.el-tabs--top>.el-tabs__header .el-tabs__item:last-child){
  padding-right: 20px;    // 右内边距
}

// 文本截断样式
.overHide{
  width: 216px;           // 固定宽度
  display: inline-block;  // 行内块元素
  white-space: nowrap;    // 禁止换行
  overflow: hidden;       // 隐藏溢出内容
  text-overflow: ellipsis; // 显示省略号
}
</style>