<!--资讯+数据 详情模版-->
<template>
  <div class="yonghong-detail">
    <div class="top">
      <h1>
        <el-button class="goback" @click="back" v-if="getDecryptRouteParam().path">
          <el-icon>
            <ArrowLeft />
          </el-icon>{{getLangLabel('WB-INDEX-0021')}}</el-button>
        <!-- <p :class="!getDecryptRouteParam().path && 'mar-l-20'">{{reportInfo.reportName}}</p> -->
        <p :class="!getDecryptRouteParam().path && 'mar-l-20'" class="p-line">
          {{nodePath.length !== 0 ? nodePath?.map(item =>item.title)?.join('>') : reportInfo.reportName}}
        </p>


        <!-- <span>
          <el-tag v-for="item in reportInfo.tags" :key="item">{{item}}</el-tag>
        </span> -->
        <!-- <span>
          开发者：
          <el-tooltip v-if="chargeName?.length > 20">
            <template #content>
              <span style="max-width:150px" v-html="chargeName" />
            </template>
            <span>{{chargeName.substring(0,20)}}...</span>
          </el-tooltip>
          <span v-else>{{chargeName || '-'}}</span>

          <a :href="dingtalkLink" v-if="dingtalkId" style="color: #1890ff;">【双击跳转天讯】</a>
          <a @click="showDingError" v-else style="color: #1890ff;">【双击跳转天讯】</a>
        </span> -->
      </h1>
      <div class="btns">
        <el-button type="primary" @click="copyNewWork">{{ getLangLabel('DATA-WGY-WORKBENCH-087') }}</el-button>
        <el-button type="primary" @click="pushWork">{{ getLangLabel('DATA-WGY-WORKBENCH-088') }}</el-button>
        <el-button type="primary" @click="relatedIndexCard">{{ getLangLabel('WB-INDEX-0073') }}</el-button>
        <el-button type="primary" @click="fullScreen">{{getLangLabel('RP0001-80')}}</el-button>
        <el-button type="primary" @click="goToLink">{{getLangLabel('RP0001-144')}}</el-button>
        <!-- <el-button type="primary" @click="showDialog">关键指标说明</el-button> -->
        <!-- <el-button type="primary" @click="handleOpenChooseUser">分享</el-button>-->
        <el-button type="primary" @click="showError">{{getLangLabel('WB-INDEX-RP-0005')}}</el-button>
      </div>
    </div>
    <div class="content">
      <div class="tree-panel" :class="isZk ? 'zk' : 'hide'">
        <div class="tree" v-if="isZk">
          <!-- 自定义标签页切换 -->
          <div class="custom-tabs">
            <span
              :class="['tab-item', tagId === '1' && 'active']"
              @click="handleClick('1')"
            >{{ getLangLabel('DATA-WGY-WORKBENCH-011') }}</span>
            <span
              :class="['tab-item', tagId === '0' && 'active']"
              @click="handleClick('0')"
            >{{ getLangLabel('WB-INDEX-RP-0003') }}</span>
          </div>
          <el-input v-model="filterText" style="width: 100%;margin-top: 12px;"
            :placeholder="getLangLabel('DATA-MARKET-0003')" />
          <el-tree ref="treeRef" class="filter-tree" :class="tagId == '1' && 'tag-tree'" :expand-on-click-node="false"
            :show-checkbox="false" :data="treeData" node-key="id" :props="defaultProps" highlight-current
            default-expand-all :indent="10" :filter-node-method="filterNode" v-loading="loading">
            <template #default="{ node,data }">
              <span class="custom-tree-node" :class="{ 'active': data.langConfigId === reportInfo.langConfigId }"
                @click="handleTreeNodeClick(data, node)">
                <el-tooltip effect="dark" v-if="node.label?.length > 40" :content="node.label" placement="top">
                  <p>
                    <span class="overHide">{{ node.label }}</span>
                    <!-- <span @click="openUrl(data.id)" v-if="data.biUrl"><el-icon><TopRight /></el-icon></span> -->
                  </p>
                </el-tooltip>
                <p v-else>
                  <span>{{ node.label }}</span>
                  <!-- <span @click="openUrl(data.id)" v-if="data.biUrl"><el-icon><TopRight /></el-icon></span> -->
                </p>
              </span>
            </template>
          </el-tree>
        </div>
        <span class="tree-panel__turn" :class="isZk ? 'on':'off'" @click="isZk = !isZk">
          <el-icon v-if="isZk">
            <DArrowLeft />
          </el-icon>
          <el-icon v-if="!isZk">
            <DArrowRight />
          </el-icon>
        </span>
      </div>
      <div class="content-panel">
        <workBenchesIndex v-if="ishowWorkBench" :homepageId="homepageId" :workbenchName="reportInfo.reportName"></workBenchesIndex>
        <iframe v-if="!ishowWorkBench && permissionObj.authFlag==='2' && permissionObj.yonghongAuthFlag!=='0' && permissionObj.yonghongAuthFlag!=='1' && permissionObj.jubaoAuthFlag!=='0'" :src="url" :key="iframeKey"
          width="100%" height="100%" frameborder="0" id="screenEle" @load="addFormStatisticsApi()"></iframe>
        <div v-if="permissionObj.authFlag === '99'&& permissionObj.authFlag!=='404'" class="no-auth">
          <img src="../../../assets/images/tianhe/disabled.png" width="128" height="128" alt="">
<!--          <p>{{getLangLabel('DATA-WGY-WORKBENCH-009')}}</p>-->
          <p><span style="font-weight: 700;">【{{ reportInfo.reportName }}】</span>{{getLangLabel('DATA-WGY-WORKBENCH-006')}}</p>
          <el-button type="primary" @click="goToLink">{{getLangLabel('DATA-WGY-WORKBENCH-010')}} >></el-button>
        </div>
        <div v-if="permissionObj.authFlag === '100'&& permissionObj.authFlag!=='404'" class="no-auth">
          <img src="../../../assets/images/tianhe/disabled.png" width="128" height="128" alt="">
<!--          <p>{{getLangLabel('DATA-WGY-WORKBENCH-009')}}</p>-->
          <p><span style="font-weight: 700;">【{{ reportInfo.reportName }}】</span>{{getLangLabel('DATA-WGY-WORKBENCH-071')}}</p>
          <el-button type="primary" @click="goToLink">{{getLangLabel('DATA-WGY-WORKBENCH-010')}} >></el-button>
        </div>
        <div v-if="permissionObj.authFlag=='2' && permissionObj.yonghongAuthFlag=='0'" class="no-auth">
          <p><span style="font-weight: 700;">【{{ reportInfo.reportName
              }}】</span>{{getLangLabel('DATA-WGY-WORKBENCH-007')}}</p>
        </div>
        <div v-if="permissionObj.authFlag=='2' && permissionObj.yonghongAuthFlag=='1'" class="no-auth">
          <p><span style="font-weight: 700;">【{{ reportInfo.reportName
              }}】</span>{{getLangLabel('DATA-WGY-WORKBENCH-008')}}</p>
        </div>
        <div v-if="permissionObj.authFlag=='2' && permissionObj.jubaoAuthFlag=='0'" class="no-auth">
          <p><span style="font-weight: 700;">【{{ reportInfo.reportName
              }}】</span>{{getLangLabel('DATA-WGY-WORKBENCH-046')}}</p>
        </div>
        <div class="content-tags" :class="isZk ? 'on':'off'">
          <el-tag v-for="(tag,index) in reportList" :key="index" :class="activeIndex == index && 'active'" closable
            type="info" @close="handleClose(tag)" @click="changeUrl(tag,index)">{{ tag.name }}</el-tag>
        </div>
      </div>
    </div>
    <el-dialog title="查看关键指标说明" v-model="visible" width="550px" :close-on-click-modal="false">
      <div style="min-height: 150px;max-height: 200px;overflow-y: auto;">{{ reportInfo.calcCaliber }}</div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="visible = false;" style="width:76px;">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog :title="getLangLabel('RP0001-145')" v-model="errorVisible" width="600px">
      <el-input v-model="errorText" type="textarea" :rows="8" maxlength="500" show-word-limit
        :placeholder="getLangLabel('WB-INDEX-RP-0016')" clearable style="width: 560px" />
      <p style="margin: 12px 0 10px;">
        {{getLangLabel('RP0001-146')}}{{chargeName}}{{getLangLabel('RP0001-147')}}（{{chargeMail}}）</p>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="errorCancel" style="width:76px;">{{getLangLabel('DATA-MARKET-0024')}}</el-button>
          <el-button type="primary" @click="errorOk"
            style="width:76px;">{{getLangLabel('WB-INDEX-NEWS-0004')}}</el-button>
        </div>
      </template>
    </el-dialog>
    <select-user ref="selectUserRef" @submit="handleChooseUser" />
    <index-card-dialog ref="indexCardRef" from="stateView" />
  </div>
</template>

<script setup lang="ts">
import {
  getCategoryTreeNew,
  getCategoryTreeBy,
  errorCorrection,
  sendVisitLog, addFormStatistics,
  checkYongHongAuthFlag
} from "@/api/marketManage/marketManage";
import workbenches from "@/views/system/workbenches/workbenchesPage.vue"
import workBenchesIndex from '@/views/system/workbenches/index.vue'
import { getDgServiceOnlineDetailByIdLang } from "@/api/system/home";
import SelectUser from "./selectUser.vue";
import { ElMessage, ElTree } from "element-plus";
import useLanguage from "@/configs/language";
import {decrypt, encrypt} from "@/utils/jsencrypt";
import IndexCardDialog from "@/views/indexCard/components/comps/indexCardDialog.vue";
import chooseWorkBenchesDialog from '../workBenchesTableDialog'
import { openWindowInBrowser } from '@/utils';
import useHomeStore from '@/store/modules/home';
import { da } from "element-plus/es/locale";
const { getLangLabel } = useLanguage();

interface Tree {
  [key: string]: any // any - 树节点的动态属性 (any)
}
const homeStore = useHomeStore();
const route = useRoute();
const router = useRouter();
const url = ref('');
const authFlag = ref('404');
const yonghongAuthFlag = ref('');
const jubaoAuthFlag = ref('');
const reportList = ref<any>([]); // any - 报表列表数据 (Array<{langConfigId: string, id: string, name: string, url: string, tags: string[], calcCaliber: string}>)
const reportInfo = ref<any>({
  langConfigId: '',
  reportId: '',
  reportName: '',
  tags: [],
  calcCaliber: ''
}); // any - 报表信息对象 (包含报表ID、名称、标签等属性的对象)
const isZk = ref(true);
const tagId = ref<any>('1'); // any - 标签ID字符串 (string)
const filterText = ref('')
const treeRef = ref<InstanceType<typeof ElTree>>()
const defaultProps = { value: 'id', label: 'title', children: 'children' };
const treeData = ref<any>([]); // any - 树结构数据数组 (Array<Tree>)
const activeIndex = ref(0);
const visible = ref(false);
const errorVisible = ref(false);
//展示工作台
const ishowWorkBench = ref(false)
const homepageId = ref('')
const errorText = ref('');
const serviceName = ref('');
const chargeName = ref('');
const chargeMail = ref('');
const dingtalkId = ref('');
const backUrl = ref<any>(''); // any - 返回URL或路由配置 (string | RouteLocationRaw)
const selectUserRef = ref(SelectUser);
let decryptRoute:any = null; // any - 解密后的路由参数对象 (包含id、path等属性的对象)
const iframeKey = ref(1);
const indexCardRef = ref(IndexCardDialog);
const nodePath = ref([])
const getDecryptRouteParam = () => {
  try{
    if(decryptRoute==null){
      const {p} = route.query;
      decryptRoute = JSON.parse(decrypt(p));
    }
    return decryptRoute;
  }catch (e){
    return route.query;
  }
}
const handleOpenChooseUser = () => {
  // console.log('selectUserRef.value', selectUserRef.value)
  selectUserRef.value.show();
}

const handleChooseUser = (chooseIds: any) => { // any - 选中的用户ID数组 (number[])
  console.log(chooseIds,'chooseIds')
  //选择分享人提交方法
}
const handleClick = async(tab: any) => {
  tagId.value = tab;
  filterText.value = '';
  await getTreeList();
}

// 计算属性，生成动态链接
const dingtalkLink = computed(() => {
  return `dingtalk://dingtalkclient/action/sendmsg?dingtalk_id=${dingtalkId.value}`;
});

const handleClose = (tag: string) => {
  reportList.value.splice(reportList.value.indexOf(tag), 1);
  activeIndex.value = reportList.value.length - 1;
  document.title = reportList.value[reportList.value.length - 1].name + getLangLabel('DATA-COMMON-0096');
  url.value = reportList.value[reportList.value.length - 1].url;
  reportInfo.value = {
    langConfigId: reportList.value[reportList.value.length - 1].langConfigId,
    serviceId: reportList.value[reportList.value.length - 1].serviceId,
    reportId: reportList.value[reportList.value.length - 1].id,
    langType: reportList.value[reportList.value.length - 1].langType,
    parentId: reportList.value[reportList.value.length - 1].parentId,
    reportName: reportList.value[reportList.value.length - 1].name,
    tags: reportList.value[reportList.value.length - 1].tags,
    calcCaliber: reportList.value[reportList.value.length - 1].calcCaliber
  };
}

/**
 * 显示钉钉错误提示
 * 当钉钉ID不存在时显示提示信息
 */
const showDingError = () => {
  ElMessage.info('暂无开发者天讯号信息');
}

/**
 * 显示错误报告对话框
 * 打开错误反馈输入界面
 */
const showError = () => {
  errorVisible.value = true;
}

/**
 * 取消错误报告
 * 清空输入内容并关闭对话框
 */
const errorCancel = () => {
  errorText.value = '';
  errorVisible.value = false;
}

/**
 * 确认提交错误报告
 * 提交用户输入的错误反馈信息
 */
const errorOk = async () => {
  //调用保存发送接口
  let res = await errorCorrection({ serviceName:serviceName.value,toUserMail: chargeMail.value, content: errorText.value });
  if(res.code == 200) {
    ElMessage.success('发送成功');
  } else {
    ElMessage.info('发送失败'+res.msg);
  }
  errorCancel();
}

/**
 * 显示关键指标说明对话框
 * 打开计算口径和指标说明查看界面
 */
const showDialog = () => {
  visible.value = true;
}

/**
 * 返回上一页
 * 根据返回URL配置进行路由跳转
 */
const back = () => {
  router.push(backUrl.value);
}

/**
 * 数据加载方法
 */

/**
 * 获取树形结构数据
 * 根据当前标签ID加载对应的分类树或标签树数据
 */
const loading = ref(false)
const getTreeList = async() => {
  treeData.value = [];  // 清空现有数据
  loading.value = true;
  if(tagId.value == '0') {
    // 加载标签树数据
    let res = {}
    try{
      res = await getCategoryTreeNew();
    }catch(err){

    }finally{
      loading.value = false;
    }
    if(res.code == 200) {
      treeData.value = res.data;
    }
  }

  if(tagId.value == '1') {
    // 加载分类树数据
    let res = {};
    try{
      res = await getCategoryTreeBy({langConfigId:getDecryptRouteParam().id});
    }catch(err){
    }finally{
      loading.value = false;
    }
    if(res.code == 200) {
      treeData.value = res.data;
    }
  }
}

/**
 * 树形节点搜索和路径处理方法
 */

/**
 * 递归查找节点及其所有父节点，返回完全扁平化的路径数组
 * 用于生成面包屑导航路径
 * @param treeData - 树形结构数据
 * @param targetId - 目标节点ID
 * @returns 扁平化的节点路径数组
 */
const findFlattenedNodeAndParents = (treeData, targetId) => {
  // 存储结果的数组
  const result = [];

  // 递归搜索函数
  const search = (nodes, parents = []) => {
    for (const node of nodes) {
      // 创建当前节点的副本，移除children属性实现完全扁平化
      const flatNode = {...node};
      delete flatNode.children;

      // 构建当前路径（父节点 + 当前节点）
      const currentPath = [...parents, flatNode];

      // 检查是否找到目标节点
      if (node.langConfigId === targetId) {
        return currentPath; // 返回完整路径
      }

      // 如果有子节点，继续递归搜索
      if (node.children && node.children.length > 0) {
        const foundPath = search(node.children, currentPath);
        if (foundPath) {
          return foundPath;
        }
      }
    }
    return null; // 未找到
  };

  // 执行搜索
  const path = search(treeData);

  return path || [];
};

/**
 * 处理树形节点点击事件
 * 切换到被点击的报表或更新当前报表信息
 * @param data - 被点击的树节点数据对象
 */
const permissionObj = ref({})
const handleTreeNodeClick = async (data:any) => { // any - 树节点数据对象 (Tree)
   ishowWorkBench.value = false
  console.log(data,ishowWorkBench.value,'data------------>>>>>>>')
  let result = await checkYongHongAuthFlag({
    langConfigId:data.langConfigId,
    authFlag:data.authFlag,
    sourceType:data.sourceType,
    originId:data.originId || '',
    originUrl:data.originUrl || ''
  })
  if(result.code === 200){
    permissionObj.value = result.data
  }
  // 构建新的路由参数并更新浏览器地址栏
  const newPParam = `?p={"id":"${data.langConfigId}","langType":"${data.langType}","path":"2"}`
  const newUrl = window.location.origin  + window.location.pathname + newPParam
  window.history.pushState({}, '', newUrl)

  // 更新面包屑导航路径
  nodePath.value = findFlattenedNodeAndParents(treeData.value, data.langConfigId);

  // 更新负责人信息
  chargeMail.value = data?.chargeMail;
  chargeName.value = data?.chargeName;
  //重复拦截
  if(data.originUrl){//原来的逻辑
    ishowWorkBench.value = false
    console.log(reportList.value,'reportListreportListreportList');

    if(reportList.value.length > 0 && reportList.value.findIndex((el:any) => el.langConfigId == data.langConfigId) !== -1) { // any - 报表列表项对象 (包含langConfigId等属性的对象)
    //url.value = reportList.value.filter((el:any) => el.url == node.biUrl).url;

    document.title = data.title + getLangLabel('DATA-COMMON-0096');
    url.value = data.originUrl;
    authFlag.value = data.authFlag;
    yonghongAuthFlag.value = data.yonghongAuthFlag;
    jubaoAuthFlag.value = data.jubaoAuthFlag;

    reportInfo.value = {
      langConfigId: data.langConfigId,
      reportId: data.langConfigId,
      reportName: data.title,
      langType: data.langType,
      parentId: data.parentId,
      serviceId: data.serviceId,
      serviceType:data.serviceType,
      homepageId:data.homepageId,
      tags: data.labelList,
      calcCaliber: data.calcCaliber
    };

    // 设置激活索引为已存在报表的位置
    activeIndex.value = reportList.value.findIndex((el:any) => el.langConfigId == data.langConfigId);
  } else {
    // 如果报表不在列表中，添加到列表
    reportList.value.push({langConfigId: data.langConfigId,id: data.langConfigId,name:data.title,url: data.originUrl,tags:data.labelList,calcCaliber: data.calcCaliber});

    document.title = data.title + getLangLabel('DATA-COMMON-0096');
    url.value = data.originUrl;
    authFlag.value = data.authFlag;
    yonghongAuthFlag.value = data.yonghongAuthFlag;
    jubaoAuthFlag.value = data.jubaoAuthFlag;

    reportInfo.value = {
      langConfigId: data.langConfigId,
      reportId: data.langConfigId,
      reportName: data.title,
      langType: data.langType,
      parentId: data.parentId,
      tags: data.labelList,
      serviceId: data.serviceId,
      calcCaliber: data.calcCaliber
    };

    // 长度拦截：限制最多显示10个标签
    if(reportList.value.length > 10) {
      reportList.value = reportList.value.slice(1,11);
    }

    // 设置新添加的标签为激活状态
    activeIndex.value = reportList.value.length - 1;

    // 等待DOM更新后设置树形节点高亮并定位
    nextTick(() => {
      treeRef.value?.setCurrentKey(data.langConfigId);
      locateNode(data.langConfigId);
    })
  }
  }else if(data.serviceType == '3'){//工作台逻辑
    setTimeout(()=>{
      homepageId.value = data.homepageId
      ishowWorkBench.value = true
      reportInfo.value = {
        langConfigId: data.langConfigId,
        reportId: data.langConfigId,
        reportName: data.title,
        langType: data.langType,
        parentId: data.parentId,
        serviceId: data.serviceId,
        serviceType:data.serviceType,
        homepageId:data.homepageId,
        tags: data.labelList,
        calcCaliber: data.calcCaliber
      };
    },100)
  }

};

/**
 * 定位并高亮指定的树节点
 * 滚动到指定节点并设置当前选中状态
 * @param key - 节点唯一标识
 */
const locateNode = (key:any) => {
  const node = treeRef.value?.getNode(key)
  if (node) {
    treeRef.value?.setCurrentKey(key)
    // 滚动到可见区域
    document.querySelector('.is-current')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    })
  }
}

/**
 * 切换报表标签页
 * 切换到指定的报表标签并更新显示内容
 * @param info - 报表信息对象
 * @param index - 标签索引
 */
const changeUrl = (info:any,index:any) => { // any - 报表信息对象和索引值 (报表对象, number)
  document.title = info.name + getLangLabel('DATA-COMMON-0096');
  activeIndex.value = index;
  url.value = reportList.value[index].url;
  reportInfo.value = {
    langConfigId: info.langConfigId,
    reportId: info.id,
    reportName: info.name,
    parentId: info.parentId,
    serviceId: info.serviceId,
    langType: info.langType,
    tags: info.tags,
    calcCaliber: info.calcCaliber
  };
}

/**
 * 全屏显示控制
 * 切换报表iframe的全屏显示状态
 */
const fullScreen = () => {
  const element = document.getElementById('screenEle') as HTMLElement;
  const workBnechDiv = document.querySelector('.home-index') as HTMLElement;
  if(reportInfo.value.serviceType == '3'){//工作台全屏
    if(workBnechDiv) {
    let full = document.fullscreenElement;
    if(!full) {
      workBnechDiv.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
    return
  }
  if(element) {
    let full = document.fullscreenElement;
    if(!full) {
      // 发送统计信息
      addFormStatistics({opType:'13',busiId:reportInfo.value.langConfigId,anyDog:JSON.stringify({comId:reportInfo.value.parentId || ''})});
      element.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
}

/**
 * 树形节点过滤方法
 * 根据搜索关键词过滤树形节点
 * @param value - 搜索关键词
 * @param data - 树节点数据对象
 * @returns boolean - 节点是否匹配搜索条件
 */
const filterNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.title.includes(value)
}

/**
 * 跳转相关链接
 * 打开组合详情页面或其他相关链接
 */
const goToLink = () => {
  openWindowInBrowser('/combinationDetails?langConfigId='+reportInfo.value.parentId+'&from=marketCombination'+'&opType=0'+'&langType='+reportInfo.value.langType+'&positionId='+reportInfo.value.langConfigId)
}
//追加至现有工作台
const pushWork = async() => {
  let {p} = route.query
  let id = JSON.parse(p).id
  let res =  await chooseWorkBenchesDialog({pageId:id, titleKey: 'DATA-WGY-WORKBENCH-093'})
  console.log(res,reportInfo.value,'resssssssssssssssssssss11');
  localStorage.setItem('reportInfo',JSON.stringify(reportInfo.value))
  // 设置 reportNodePath，与 copyNewWork 保持一致，供 stateNew.vue 使用
  localStorage.setItem('reportNodePath',JSON.stringify(nodePath.value))
  router.push({path:'/index',query:{id:res.id,isZj:true,homeType:res.homeType,isWork:reportInfo.value.serviceType=='3'}})
}
//应用为新的个人工作台
const copyNewWork = () => {
  let {p} = route.query
  let id = JSON.parse(p).id
  console.log(reportInfo.value,p,nodePath.value,'reportInfo');
  //记录报表外壳及报表的信息  添加到新的个人工作台的时候用
  localStorage.setItem('reportNodePath',JSON.stringify(nodePath.value))
  if(reportInfo.value.serviceType == '3'){
    homeStore.setPageTitle(reportInfo.value.reportName)
  }else{
    homeStore.setPageTitle(nodePath.value[0].title)
  }

  router.push({path:'/index',query:{id:reportInfo.value.homepageId||id,isCopyNew:true,isWork:reportInfo.value.serviceType=='3'}})
}
const relatedIndexCard = () => {
  indexCardRef.value.show(reportInfo.value);
  // 延迟更新页面标题，确保对话框正常显示
  setTimeout(() => {
    document.title = reportInfo.value.reportName + getLangLabel('DATA-COMMON-0096');
  }, 500);
}

// 预留的外部链接打开方法（已注释）
// const openUrl = (id: string) => {
//   const params:any = encrypt(JSON.stringify({ id: id+'',path:'1'}));
//   const href = router.resolve({
//     path: `subscription/redirect-report`,
//     query: { p: params}
//   }).href;
//   window.open(href, "_blank");
// }

/**
 * 响应式监听器
 */

/**
 * 监听搜索关键词变化
 * 实时过滤树形节点
 */
watch(filterText, (val) => {
  treeRef.value!.filter(val)
});

/**
 * 监听URL变化
 * 当报表URL变化时，强制重新加载iframe
 */
watch(() => url.value, (newVal) => {
  iframeKey.value++;
});

/**
 * 组件生命周期钩子
 */

/**
 * 组件挂载后执行的初始化操作
 * 加载报表数据、树形结构，并设置相关状态
 */
onMounted(async()=> {
  // 如果存在路由参数中的ID，获取报表详情
  if(getDecryptRouteParam().id) {
    let res = await getDgServiceOnlineDetailByIdLang({langConfigId: getDecryptRouteParam().id, langType: getDecryptRouteParam().langType});
    if(res.code == 200) {
      // 更新页面标题
      document.title = res.data.title + getLangLabel('DATA-COMMON-0096');
      // 设置iframe源地址和权限状态
      url.value = res.data.originLink;
      authFlag.value = res.data.authFlag;
      yonghongAuthFlag.value = res.data.yonghongAuthFlag;
      jubaoAuthFlag.value = res.data.jubaoAuthFlag;
      homepageId.value = res.data.homepageId
      ishowWorkBench.value = res.data.sourceType == '3' ? true : false
      console.log(ishowWorkBench.value,'1111111111111');

      reportInfo.value = {
        langConfigId: res.data.langConfigId,
        reportId: res.data.langConfigId,
        reportName: res.data.title,
        serviceId: res.data.id,
        serviceType:res.data.serviceType,
        homepageId:res.data.homepageId,
        langType: res.data.langType,
        parentId: res.data.parentId,
        tags: res.data.busiLabelNameNoPath?.split(','),
        calcCaliber: res.data.calcCaliber
      };

      // 设置服务名称和负责人信息
      serviceName.value = res.data.title;
      dingtalkId.value = res.data.chargeByTianxun;
      chargeMail.value = res.data.chargeMail;
      chargeName.value = res.data.chargeName;

      // 将报表添加到标签页列表
      reportList.value.push({langConfigId: res.data.langConfigId,id: res.data.langConfigId,name:res.data.title,url: res.data.originLink,tags:res.data.busiLabelNameNoPath?.split(','),calcCaliber: res.data.calcCaliber});

      // 等待DOM更新后设置树形节点高亮并定位
      nextTick(() => {
        treeRef.value?.setCurrentKey(res.data.langConfigId);
        locateNode(res.data.langConfigId);
      })
    }
  }

  // 加载树形结构数据
  await getTreeList();

  // 生成面包屑导航路径
  nodePath.value = findFlattenedNodeAndParents(treeData.value, reportInfo.value.langConfigId);
  console.log(nodePath,67676767)

let result = await checkYongHongAuthFlag({
    langConfigId: nodePath.value[nodePath.value.length -1].langConfigId,
    authFlag: nodePath.value[nodePath.value.length -1].authFlag,
    sourceType: nodePath.value[nodePath.value.length -1].sourceType,
    originId: nodePath.value[nodePath.value.length -1].originId || '',
    originUrl: nodePath.value[nodePath.value.length -1].originUrl || ''
  })
  console.log(result,444444)
  if(result.code === 200){
    permissionObj.value = result.data
  }


  // 从路径中获取负责人信息
  const data = treeData.value.find(item => item.langConfigId === reportInfo.value.langConfigId)
  chargeMail.value = nodePath.value[nodePath.value.length -1]?.chargeMail;
  chargeName.value = nodePath.value[nodePath.value.length -1]?.chargeName;
  reportInfo.value.parentId = nodePath.value[nodePath.value.length -1]?.parentId;

  // 根据路由参数设置返回地址
  switch(getDecryptRouteParam().path) {
    case '1':
      backUrl.value = { path: '/data-market', query: {type: '1'}};
      break;
    case '2':
      backUrl.value =  { path: '/subscription/detail', query: {id: getDecryptRouteParam().id, pageType: route.query.pageType, opType: route.query.opType }};
      break;
    case '3':
      // backUrl.value = { path: '/subscription/report', query: { name: 'first' } };
      backUrl.value = { path: '/subscription/my-report', query: {type:'sheet', name: 'first' } };
      break;
    case '4':
      backUrl.value = { path: '/index' };
      break;
    default:
      backUrl.value = '';
      break;
  }

  // 等待DOM更新后发送访问日志
  nextTick(() => {
    sendLog();
  });
})

/**
 * 统计和日志方法
 */

/**
 * 发送访问日志
 * 记录用户访问报表的行为日志
 */
const sendLog = async () => {
  if(getDecryptRouteParam().id){
    sendVisitLog({type:'1',busiId:getDecryptRouteParam().id});
  }
};

/**
 * 添加表单统计信息
 * 记录用户查看报表的统计行为
 */
const addFormStatisticsApi = async () => {
  addFormStatistics({opType:'1',busiId:reportInfo.value.langConfigId})
};
</script>

<style lang="scss" scoped>
/* 导入全局样式变量 */
@import '@/assets/styles/variables.module.scss';

/* 全局样式重置：移除默认边距和内边距 */
* {
  margin: 0;
  padding: 0;
}

/* 内容标签区域样式：隐藏内容标签显示（全局样式覆盖） */
:deep(.content-tags) {
  display: none;
}

/* 永洪详情页面主容器样式 */
.yonghong-detail {
  position: relative;              // 相对定位，作为子元素的定位基准
  margin-top: 20px;               // 顶部外边距
  padding: 30px 60px;             // 内边距（已被下方样式覆盖）
  margin: 0 -260px;               // 负外边距，使内容区域扩展到视口边缘
  padding: 0;                     // 移除内边距
  height: calc(100vh - 66px);     // 高度为视口高度减去头部高度
  background-color: #fff;         // 白色背景
  border-radius: 4px;             // 4px圆角
  /* 页面顶部区域样式 */
  .top {
    display: flex;                // 弹性布局
    align-items: center;          // 垂直居中对齐
    justify-content: space-between; // 两端对齐分布

    /* 标题区域样式 */
    h1 {
      display: flex;              // 弹性布局
      align-items: center;        // 垂直居中对齐
      gap: 10px;                  // 子元素间距
      line-height: 56px;          // 行高
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC'; // 字体系列
      font-weight: 600;           // 字体粗细
      font-size: 18px;            // 字体大小
      color: #171A1D;             // 文字颜色

      /* 左偏移样式类：当无返回路径时应用 */
      .mar-l-20 {
        margin-left: 20px;        // 左边距
      }

      /* 返回按钮样式：使用背景图片实现特殊效果 */
      .el-button {
        height: 44px;             // 按钮高度
        width: 96px;              // 按钮宽度
        padding: 0;               // 移除内边距
        border: none;             // 移除边框
        background: url(../../../assets/images/tianhe/u1500.png) no-repeat; // 背景图片
        background-size: 100% 100%; // 背景图片尺寸
      }

      /* 按钮悬浮状态样式 */
      .el-button:hover {
        color: var(--el-color-primary); // 使用主题色
        border: none;             // 移除边框
        // 预留的悬浮状态背景图片（已注释）
        // background: url(../../../assets/images/tianhe/u1500_mouseOver.png) no-repeat;
        // background-size: 100% 100%;
      }

      /* 标签样式：用于显示报表标签 */
      .el-tag {
        display: inline-block;     // 行内块级元素
        height: 24px;             // 标签高度
        padding: 0 12px;          // 标签内边距
        line-height: 22px;        // 行高
        // 预留的标签样式（已注释）
        // background-color: var(--el-color-primary);
        // border: none;
        border-radius: 4px;       // 圆角
        font-size: 12px;          // 字体大小
        //color: #fff;             // 文字颜色（已注释）
      }

      /* 标签间距：多个标签之间的间距 */
      .el-tag + .el-tag {
        margin-left: 10px;        // 左边距
      }

      /* 最后的span元素样式：用于显示开发者信息等 */
      >span:last-of-type {
        margin-left: 10px;        // 左边距
        font-size: 14px;          // 字体大小
        font-weight: 400;         // 字体粗细
        font-family: "PingFangSC-Light", "PingFang SC Light", "PingFang SC"; // 字体系列
        color: #171A1D;           // 文字颜色

        /* 按钮在span内的样式 */
        .el-button {
          margin: 0 16px;         // 按钮外边距
        }
      }
    }

    /* 顶部操作按钮组样式 */
    .btns {
      padding-right: 20px;        // 右侧内边距
      .el-button {
        padding: 0 16px;          // 按钮内边距
      }
    }
  }

  /* 主内容区域样式 */
  .content {
    position: relative;           // 相对定位
    height: calc(100vh - 120px);  // 高度为视口高度减去顶部高度
    width: 100%;                  // 宽度100%
    overflow: hidden;             // 隐藏溢出内容
    display: flex;                // 弹性布局
    align-items: flex-start;      // 顶部对齐

    /* 左侧树形面板样式 */
    .tree-panel {
      position: relative;         // 相对定位
      height: 100%;              // 高度100%
      width: 420px;              // 固定宽度

      /* 隐藏状态样式 */
      &.hide {
        position: absolute;       // 绝对定位
        width: unset;            // 宽度unset
        z-index: 9999;           // 高层级
      }

      /* 树形结构容器样式 */
      .tree {
        height: 100%;           // 高度100%
        width: 100%;            // 宽度100%
        padding: 0 20px;        // 内边距
        background-color: #fff; // 白色背景
        text-align: left;       // 文字左对齐

        /* 自定义标签页样式 */
        .custom-tabs {
          display: flex;
          align-items: center;

          .tab-item {
            padding: 12px 20px;
            font-size: 16px;
            color: #333;
            cursor: pointer;
            border-bottom: 2px solid transparent;
            transition: all 0.3s ease;

            /* 悬浮效果 */
            &:hover {
              color: var(--el-color-primary);
            }

            /* 激活状态 */
            &.active {
              color: var(--el-color-primary);
              border-bottom-color: var(--el-color-primary);
            }
          }
        }

        /* 树形组件样式 */
        .el-tree {
          height: calc(100% - 110px);  // 高度减去标签和搜索框高度
          overflow-y: auto;            // 垂直滚动
          margin-top: 8px;             // 顶部外边距

          /* 自定义树节点样式 */
          .custom-tree-node {
            width: 100%;               // 宽度100%
            padding-right: 8px;        // 右侧内边距

            /* 段落元素样式 */
            >p {
              display: flex;           // 弹性布局
              justify-content: space-between; // 两端对齐

              /* 图标样式 */
              .el-icon {
                vertical-align: text-bottom; // 图标垂直对齐
                //color: var(--el-color-primary); // 主题色（已注释）
                font-size: 18px;       // 字体大小
              }
            }

            /* 激活状态样式 */
            &.active {
              color: var(--el-color-primary); // 主题色
              font-weight: 600;       // 字体粗细
            }
          }

          /* 标签树样式特殊处理 */
          &.tag-tree {
            :deep(.el-tree-node__content) {
              padding-left: 5px !important; // 左侧内边距
            }
            // 预留的叶子节点隐藏样式（已注释）
            // :deep(.el-tree-node__expand-icon.is-leaf) {
            //   display: none;
            // }
          }
        }
      }

      /* 树形面板折叠/展开切换按钮样式 */
      .tree-panel__turn {
        position: absolute;          // 绝对定位
        top: 46%;                   // 垂直居中偏上
        width: 22px;                // 宽度
        height: 56px;               // 高度
        line-height: 60px;          // 行高
        background-color: #fff;     // 白色背景
        cursor: pointer;            // 鼠标指针
        text-align: center;         // 文字居中
        border: 1px solid #fff;     // 白色边框
        border-radius: 0 6px 6px 0; // 右侧圆角
        font-size: 18px;            // 字体大小
        color: #333;                // 文字颜色

        /* 打开状态样式 */
        &.on {
          z-index: 9;               // 高层级
          right: 0;                 // 右对齐
          position: absolute;       // 绝对定位
        }

        /* 关闭状态样式 */
        &.off {
          left: 0;                  // 左对齐
        }
      }
    }

    /* 右侧内容面板样式 */
    .content-panel {
      position: relative;           // 相对定位
      height: 100%;                // 高度100%
      width: 100%;                 // 宽度100%
      overflow-y: auto;            // 允许垂直滚动
    }

    /* 报表标签页区域样式 */
    .content-tags {
      position: absolute;           // 绝对定位
      bottom: 0;                   // 底部对齐，确保滚动条可见
      width: 100%;                 // 宽度100%
      height: 48px;                // 增加高度以容纳滚动条
      line-height: 32px;           // 行高
      border: unset;               // 移除边框
      text-align: left;            // 文字左对齐
      white-space: nowrap;         // 防止换行
      overflow-x: auto;            // 允许水平滚动
      overflow-y: hidden;          // 隐藏垂直滚动

      /* 隐藏滚动条但保留滚动功能 (可选，视需求而定，这里保留默认滚动条以便用户感知) */
      /* &::-webkit-scrollbar { display: none; } */

      /* 打开状态下的样式 */
      &.on {
        :deep(.el-tag__content) {
          max-width: 7vw !important; // 最大宽度为视口宽度的7%
        }
      }

      /* 标签样式 */
      .el-tag.el-tag--info {
        height: 32px;              // 标签高度
        line-height: 32px;         // 行高
        padding: 0 6px 0 12px;     // 内边距
        border-bottom: unset;      // 移除底部边框
        border-radius: 12px 12px 0 0; // 上方圆角
        //background-color: #fff;   // 白色背景（已注释）
        font-size: 14px;           // 字体大小
        color: #171A1D;            // 文字颜色
        cursor: pointer;           // 鼠标指针
        display: inline-flex;      // 使用 flex 布局以更好地控制内部元素
        align-items: center;       // 垂直居中
        vertical-align: top;       // 顶部对齐

        /* 标签内容样式 */
        :deep(.el-tag__content) {
          max-width: 10vw;         // 最大宽度为视口宽度的10%
          overflow: hidden;        // 隐藏溢出
          word-break: keep-all;    // 单词断行方式
          text-overflow: ellipsis  // 文本溢出显示省略号
        }

        /* 激活状态样式 */
        &.active {
          //background-color: rgba(0.1); // 半透明背景（已注释）
          color: var(--el-color-primary); // 主题色
          background-color: var(--el-color-bg-light); // 浅色背景
          border-color: var(--el-color-bg-light); // 边框颜色

          /* 关闭按钮样式 */
          :deep(.el-tag__close) {
            color: var(--el-color-primary); // 主题色

            /* 悬浮状态 */
            &:hover {
              background-color: var(--el-color-primary); // 主题色背景
              color: #fff;           // 白色文字
            }
          }
        }
      }
    }

    /* 无权限显示区域样式 */
    .no-auth {
      width: 100%;                 // 宽度100%
      height: 100%;               // 高度100%
      padding-top: 15%;           // 顶部内边距
      text-align: center;         // 文字居中

      /* 图片样式 */
      >img {
        margin-bottom: 40px;      // 底部外边距
      }

      /* 段落样式 */
      >p {
        margin-bottom: 20px;      // 底部外边距

        /* 第一个段落样式：标题 */
        &:first-of-type {
          font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC'; // 字体系列
          font-weight: 650;       // 字体粗细
          font-size: 20px;        // 字体大小
          color: rgba(23, 26, 29, 0.6); // 半透明文字颜色
        }

        /* 第二个段落样式：说明文字 */
        &:nth-of-type(2) {
          font-family: 'PingFangSC-Regular', 'PingFang SC'; // 字体系列
          font-size: 16px;        // 字体大小
          color: rgba(23, 26, 29, 0.6); // 半透明文字颜色
          line-height: 28px;      // 行高
        }
      }

      /* 按钮样式 */
      >.el-button {
        width: 128px;             // 按钮宽度
      }
    }
  }
}

/* 单行文本样式：用于标题文本单行显示 */
.p-line{
  // width: calc(100vw - 900px); // 预留的宽度计算（已注释）
  white-space: nowrap;          // 文本不换行
  overflow: hidden;            // 隐藏溢出
  text-overflow: ellipsis      // 文本溢出显示省略号
}

/* 文本溢出隐藏样式：用于树节点标签显示 */
.overHide{
  width: 280px;                // 固定宽度
  display: inline-block;       // 行内块级元素
  white-space: nowrap;         // 文本不换行
  overflow: hidden;            // 隐藏溢出
  text-overflow: ellipsis      // 文本溢出显示省略号
}
</style>
