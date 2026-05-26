<!--资讯+数据 详情模版-->
<template>
  <div class="com-states">
    <!--操作按钮-->
    <div class="component-config">
      <!-- 全屏显示按钮：指标卡(busiType='1')和报表(busiType='0')都显示，在报表访问页面也显示 -->
      <el-button
        type="primary"
        link
        @click="fullScreen"
        v-if="currentState.busiType == '1' || currentState.busiType == '0'"
        >{{getLangLabel('DATA-COMMON-0069')}}</el-button
      >
      <!-- 以下编辑控件仅在非报表访问页面显示 -->
      <template v-if="!isRedirectReport">
        <div class="component-config-rule" v-if="props.editFlag">
          <span>
            {{getLangLabel('RP0001-WZ-13')}}：
            <el-input-number v-model="widthInput" style="width: 80px;" :min="4" :max="12" controls-position="right" @change="inputChange" />
          </span>
          <span>
            {{getLangLabel('RP0001-WZ-14')}}：
            <el-input-number v-model="heightInput" style="width: 80px;" :min="6" :max="99" controls-position="right" @change="inputChange" />
          </span>
        </div>
        <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" :teleported="false">
          <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click.stop="handleDelete"
                ><el-button link type="danger">{{ getLangLabel('WB-INDEX-RP-0004') }}</el-button></el-dropdown-item
              >
              <el-dropdown-item @click.stop="relatedIndexCard" v-if="iframeSrc && currentState.busiType == '1'"
                ><el-button link type="primary">{{ getLangLabel('WB-INDEX-0073') }}</el-button></el-dropdown-item
              >
              <el-dropdown-item @click.stop="showFeedback"
                ><el-button link type="primary">{{ getLangLabel('WB-INDEX-RP-0005') }}</el-button></el-dropdown-item
              >
              <el-dropdown-item @click.stop="handleOpenChooseUser" v-if="currentState.busiType == '1'"
                ><el-button link type="primary">{{ getLangLabel('WB-INDEX-STATE-0004') }}</el-button></el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
    </div>
    <el-tabs v-model="activeName" class="common-tabs" v-loading="loading">
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :name="item.name">
        <template #label>
          <span class="custom-tabs-label">
            <span v-if="!editable">{{compTitle}}</span>
            <el-input
              v-model="compTitle"
              :placeholder="getLangLabel('WB-INDEX-RP-0016')"
              @blur="changeInput"
              @keyup.enter="changeInput"
              v-if="editable"
            />
            <i class="iconfont icon-mingchengbianji" @click="editable = !editable;" v-if="!isRedirectReport"></i>
          </span>
        </template>
        <div class="content">
          <div class="tree-panel" :class="isZk ? 'zk' : 'hide'">
            <div class="tree" v-if="isZk">
              <div class="tree-turn">
                <el-button type="primary" @click="showCombDialog" v-if="!isRedirectReport">{{getLangLabel('DATA-COMMON-0070')}}</el-button>
                <el-input v-model.trim="filterText" style="width: 130px;" :placeholder="getLangLabel('MS0001-5')" :prefix-icon="Search" />
              </div>
              <el-tree
                ref="treeRef"
                class="filter-tree"
                :expand-on-click-node="false"
                :show-checkbox="false"
                :data="treeData"
                node-key="langConfigId"
                :props="defaultProps"
                default-expand-all
                :indent="0"
                :filter-node-method="filterNode1"
                :draggable="!isRedirectReport"
                :allow-drop="allowDrop"
                @node-drop="handleDrop"
              >
                <template #default="{ node,data }">
                  <span class="custom-tree-node" :class="{ 'active': data.langConfigId === currentState.langConfigId }">
                    <el-tooltip
                      effect="dark"
                      class="box-item"
                      v-if="node.label?.length > 40"
                      :content="node.label"
                      placement="top"
                      popper-class="descModal"
                    >
                      <p style="margin-bottom: 0;">
                        <span @click="handleTreeNodeClick(data)" class="overHideLabel">{{ node.label }}</span>
                        <span v-if="!isRedirectReport">
                          <el-icon @click="handleDel(data)"><Delete /></el-icon>
                          <i class="iconfont icon-yidongduanyidong" v-if="node.isLeaf == false"></i>
                        </span>
                      </p>
                    </el-tooltip>
                    <p style="margin-bottom: 0;" v-else>
                      <span @click="handleTreeNodeClick(data)">{{ node.label }}</span>
                      <span v-if="!isRedirectReport">
                        <el-icon @click="handleDel(data)"><Delete /></el-icon>
                        <i class="iconfont icon-yidongduanyidong" v-if="node.isLeaf == false"></i>
                      </span>
                    </p>
                  </span>
                </template>
              </el-tree>
            </div>
            <span class="tree-panel__turn" :class="isZk ? 'on':'off'" @click="turnClick">
              <span class="arrow-right" v-if="!isZk">
                <span class="icon iconfont icon-arrow-right-white"></span>
              </span>
              <img src="@/assets/images/tianhe/u14601.png" alt="" v-if="isZk" />
            </span>
          </div>
          <div
            class="content-panel"
            :class="isZk ? 'on':'off'"
            v-if="!!iframeSrc && (currentState.busiStatus == '12' && currentState.authFlag == '2' && currentState.yonghongAuthFlag !== '0'
             && currentState.yonghongAuthFlag !== '1' && currentState.jubaoAuthFlag !== '0' && currentState.yonghongAuthFlag !== '3' )"
          >
            <!-- 全屏容器：包含标题栏和iframe -->
            <div class="fullscreen-container" :id="'fullscreenContainer'+iframeKey">
              <div class="fullscreen-header">
                <img src="@/assets/logo/Logo.png" class="fullscreen-header-logo" alt="logo" />
                <span class="fullscreen-header-title">{{ currentState.title }}</span>
              </div>
              <iframe
                :src="iframeSrc"
                :key="iframeKey"
                width="100%"
                height="100%"
                frameborder="0"
                :id="'iframeView'+iframeKey"
                @load="addFormStatisticsApi()"
              ></iframe>
            </div>
          </div>
          <div class="content-panel updown" :class="isZk ? 'on':'off'" v-if="currentState.busiStatus == '22'">
            <span>{{ currentState.title }}：{{getLangLabel('DATA-WGY-WORKBENCH-005')}}</span>
          </div>
          <div class="content-panel updown" :class="isZk ? 'on':'off'" v-if="currentState.authFlag == '99'">
            <span>{{getLangLabel('DATA-WGY-WORKBENCH-094')}}【{{ currentState.title }}】{{ getLangLabel('DATA-WGY-WORKBENCH-095') }}，
              {{getLangLabel('DATA-WGY-WORKBENCH-097')}}<span style="color: var(--el-color-primary);cursor: pointer;" @click="goToLink">{{ getLangLabel('DATA-WGY-WORKBENCH-096') }}</span>
            </span>
          </div>
          <div class="content-panel updown" :class="isZk ? 'on':'off'" v-if="currentState.authFlag == '100'">
            <span>{{getLangLabel('DATA-WGY-WORKBENCH-094')}}【{{ currentState.title }}】{{ getLangLabel('DATA-WGY-WORKBENCH-095') }}，
               {{getLangLabel('DATA-WGY-WORKBENCH-097')}}<span style="color: var(--el-color-primary);cursor: pointer;" @click="goToLink">{{ getLangLabel('DATA-WGY-WORKBENCH-096') }}</span>
            </span>
          </div>
          <div class="content-panel updown" :class="isZk ? 'on':'off'" v-if="currentState.authFlag == '2' && currentState.yonghongAuthFlag == '0'">
            <span class="text-font">
              <!--              {{baseInfo?.indexName}}{{getLangLabel('DATA-WGY-WORKBENCH-050')}}【<a @click="goToLink">{{currentState.title}}</a>】{{getLangLabel('DATA-WGY-WORKBENCH-051')}}-->
              {{getLangLabel('DATA-WGY-WORKBENCH-050')}}
            </span>
            <!-- <span class="text-font">{{getLangLabel('DATA-WGY-WORKBENCH-014')}}</span> -->
          </div>
          <div class="content-panel updown" :class="isZk ? 'on':'off'" v-if="currentState.authFlag == '2' && currentState.yonghongAuthFlag == '1'">
            <span class="text-font">{{getLangLabel('DATA-WGY-WORKBENCH-008')}}</span>
          </div>
          <div class="content-panel updown" :class="isZk ? 'on':'off'" v-if="currentState.authFlag == '2' && currentState.yonghongAuthFlag == '3'">
            <span class="text-font">{{getLangLabel('DATA-WGY-WORKBENCH-081')}}</span>
          </div>
          <div class="content-panel updown" :class="isZk ? 'on':'off'" v-if="currentState.authFlag == '2' && currentState.jubaoAuthFlag == '0'">
            <span class="text-font">{{getLangLabel('DATA-WGY-WORKBENCH-047')}}</span>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
    <select-user ref="selectRef" type="qx" />
    <el-dialog
      v-model="dialogVisible"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      append-to-body
      width="1220px"
      @close="closeDialog"
    >
      <template #header>
        <div class="dialog-title">
          <span>{{getLangLabel('DATA-COMMON-0008')}}</span>
          <el-button type="primary" link @click="goToMore">{{getLangLabel('DATA-COMMON-0071')}} >></el-button>
        </div>
      </template>
      <div class="report-wrap">
        <div class="search-input">
          <el-input v-model.trim="keyWords" style="width: 100%;" :placeholder="getLangLabel('MS0001-5')" :prefix-icon="Search" />
          <el-tree
            ref="dialogTreeRef"
            class="filter-tree"
            :expand-on-click-node="false"
            :show-checkbox="false"
            :data="combData"
            highlight-current
            node-key="langConfigId"
            :props="defaultPropsComb"
            :indent="4"
            :filter-node-method="filterNode2"
          >
            <template #default="{ node,data }">
              <span class="custom-tree-node node-w" :class="{ 'active': data.langConfigId === combinationLangConfigId }">
                <el-tooltip effect="dark" v-if="node.label?.length > 30" :content="node.label" placement="top">
                  <span @click="handleNodeClick(data)" class="overHide">{{ node.label }}</span>
                </el-tooltip>
                <span @click="handleNodeClick(data)" v-else>{{ node.label }}</span>
              </span>
            </template>
          </el-tree>
        </div>
        <div class="content-body" v-loading="chooseLoading">
          <el-button type="primary" @click="chooseReport()">{{getLangLabel('DATA-COMMON-0072')}}</el-button>
          <div class="content-body__list content-body__wrap">
            <div v-for="(item, index) in reportList" :key="index" class="card-list-item report-list-item">
              <div :class="['panel-highlight-service']">
                <h3>
                  <el-tooltip v-if="item.title?.length > 20">
                    <template #content>
                      <span class="high-text" style="max-width:300px" v-html="item.title" @click="showDetail(item)" />
                    </template>
                    <span class="long-text" @click="showDetail(item)">{{ item.title.slice(0, 20) + '...' }}</span>
                    <collect-start
                      @collect-change="updateCollectChange"
                      :type="item.busiType"
                      :if-collect="item.ifCollect "
                      :id="item.langConfigId"
                    ></collect-start>
                  </el-tooltip>
                  <span v-else class="long-text" v-html="item.title" @click="showDetail(item)" />
                  <collect-start
                    @collect-change="updateCollectChange"
                    :type="item.busiType"
                    :if-collect="item.ifCollect "
                    :id="item.langConfigId"
                  ></collect-start>
                </h3>
                <ol style="height: 24px;">
                  <li v-for="(lang, index) in item.languageList" :key="index" style="margin-right: 8px;">
                    <span class="tag-line tag-line__blue">{{ lang.langTypeTitle }}</span>
                    <span v-if="lang.devices" class="tag-line tag-line__blue">
                      <template v-for="(el, index) in lang.devices">
                        <i class="iconfont icon-diannaoduan" v-if="el == 'PC'"></i>
                        <i class="iconfont icon-yidongduan" v-if="el == 'APP'"></i>
                      </template>
                    </span>
                  </li>
                </ol>
                <div class="img-box">
                  <img :src="item.pcImgUrl" alt="" v-if="item.pcImgUrl" />
                  <template v-else>
                    <img src="@/assets/report/reportBg.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
                    <img src="@/assets/report/reportBg.png" alt="" v-if="theme == 'green'" />
                    <img src="@/assets/report/reportBg.png" alt="" v-if="theme == 'orange'" />
                    <img src="@/assets/report/reportBg.png" alt="" v-if="theme == 'red'" />
                  </template>
                </div>
                <div class="inner-content">
                  <p class="desc">
                    <el-tooltip v-if="item.desc?.length > 20" placement="top">
                      <template #content>
                        <div style="width: 300px;">
                          {{item.desc}}
                        </div>
                      </template>
                      <span>{{item.desc}}</span>
                    </el-tooltip>
                    <span v-else>{{item.desc}}</span>
                  </p>
                  <p class="desc-item" :class="lang==='en'?'desc-type-report':''">
                    <span class="desc-item-con" v-if="item.busiType == '0'">
                      <span>{{ getLangLabel('DATA-MARKET-0012') }}：</span>
                      <span>
                        <el-tooltip v-if="item.cycleValue?.length > 10">
                          <template #content>
                            <span style="max-width:150px" v-html="item.cycleValue" />
                          </template>
                          <span>{{item.cycleValue.substring(0,10)}}...</span>
                        </el-tooltip>
                        <span v-else>{{item.cycleValue || '-'}}</span>
                      </span>
                    </span>
                    <span class="desc-item-con" v-if="item.busiType == '0'">
                      <span>{{ getLangLabel('DATA-MARKET-0013') }}：</span>
                      <span>{{item.updateTime || '-'}}</span>
                    </span>
                  </p>
                </div>
                <div class="card-list-item__footer">
                  <el-button type="primary" class="add-report" @click="showDetail(item)">{{getLangLabel('DATA-MARKET-0014')}}</el-button>
                  <el-button
                    type="primary"
                    class="add-report"
                    @click="chooseReport(item)"
                    v-if="item.ifChoose == '0'"
                    >{{getLangLabel('DATA-COMMON-0008')}}</el-button
                  >
                  <el-button type="primary" class="add-report" disabled v-if="item.ifChoose == '1'">{{getLangLabel('DATA-COMMON-0073')}}</el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
    <basic-info-dialog ref="basicInfoRef" @updateCollectChange="updateCollectChange" @refresh="getTreeList" />
    <index-card-dialog ref="indexCardRef" from="state" />
  </div>
</template>
<script setup lang="ts">
import {addFormStatistics, addHomepageStatistics, sendVisitLog} from "@/api/marketManage/marketManage";
import { getHomePageServList, delHomePageComRel, getSubCom, getSubComService, saveHomePageComRel, saveComTreeSort } from "@/api/system/home";
import { UpdateCollect } from "@/api/dataMarket/dataMarket";
import { ElMessage, ElMessageBox, ElTree } from "element-plus";
import { Search } from '@element-plus/icons-vue'
import SelectUser from "./selectUser.vue";
import { onMounted, defineProps, ComponentInternalInstance } from "vue";
import eventBus from '@/utils/eventBus';
import useSettingsStore from '@/store/modules/settings';
import useHomeStore from '@/store/modules/home';
import useLanguage from "@/configs/language";
import collectStart from '../../../dataMarket/components/collectStart.vue';
import BasicInfoDialog from "../components/basicInfoDialog.vue";
import {encrypt} from "@/utils/jsencrypt";
import router from "@/router";
import IndexCardDialog from "@/views/indexCard/components/comps/indexCardDialog.vue";

const lang = localStorage.getItem('userLang')||'zh-cn';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

interface Tree {
  [key: string]: any
}

const props = defineProps({
  editFlag: {
    type: Boolean,
    default: false
  },
  width: {
    type: Number,
    default: 0
  },
  height: {
    type: Number,
    default: 0
  },
  info: {
    type: Object,
    default: () => {
      return {}
    }
  },
  id: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['delete','change']);  //自定义事件
const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex'; //报表详情页路由（只读模式）
const homeStore = useHomeStore();
const { getLangLabel } = useLanguage();
const theme = computed(() => { return useSettingsStore().theme });   //主题
const activeName = ref('stateNew');    //
const loading = ref(false);
const tabList = [
  {
    name: 'stateNew',
    title: computed(() => getLangLabel('WB-INDEX-0009')),
  }
];
const compTitle = ref('');       //报表标题
const editable = ref(false);    //是否处于编辑状态
const isZk = ref(true);         //侧边栏收缩
const filterText = ref('')      //侧边栏报表名称搜索
const treeRef = ref<any>()      //侧边栏报表数
const defaultProps = { value: 'langConfigId', label: 'title', children: 'children' };   //侧边栏报表数默认属性
const defaultPropsComb = { value: 'langConfigId', label: 'title'};        //侧边栏报表数自定义属性
const treeData = ref<any>([]);      //侧边栏数据
const selectRef = ref(SelectUser);   //分享报表弹窗
const currentState = ref<any>({});   //当前报表组件数据
const iframeSrc = ref('');        //iframe地址
const iframeKey = ref(1);         //iframe唯一key
const iframeLangConfigId = ref('');
const dialogVisible = ref(false);    //添加报表弹窗
const dialogTreeRef = ref<InstanceType<typeof ElTree>>()   //添加报表弹窗侧边栏元素
const keyWords = ref('');     //添加报表弹窗侧边栏筛选值
const widthInput = ref(props.width)   //宽
const heightInput = ref(props.height) //高

const combData = ref<any>([]);     //添加报表弹窗侧边栏数据
const reportList = ref<any>([]);   //添加报表弹窗数据
const combinationLangConfigId = ref('');
const basicInfoRef = ref(BasicInfoDialog);
const chooseLoading = ref(false);
const indexCardRef = ref(IndexCardDialog);


const inputChange = (type) => {
  const info = {
    ...props.info,
    w: Number(widthInput.value),
    h: Number(heightInput.value),
  }
  emit('sizeChange', info);
}
/**input值变化 */
const changeInput = (e:any) => {
  console.log(e.target.value,'input===============');
  editable.value = false;
  props.info.title = e.target.value;
  emit('change',props.info);
};

/**侧边栏收缩 */
const turnClick = () => {
  isZk.value = !isZk.value;
  const iframeDom:any = document.getElementById('iframeView'+iframeKey.value);
  iframeDom.src = iframeSrc.value;
};
/**删除组件 */
const handleDelete = () => {
  emit('delete',props.info.i);
}
/**反馈 */
const showFeedback = () => {
  eventBus.emit('showFeedbackDialog', {moduleId : '0', busiId: currentState.value.langConfigId, type: '1'});
};
/**分享 */
const handleOpenChooseUser = () => {
  if(!currentState.value.langConfigId) {
    ElMessageBox.alert(`${getLangLabel('DATA-COMMON-0074')}`, `${getLangLabel('WB-INDEX-0054')}`, {
      confirmButtonText: getLangLabel('RP0001-92'),
      type: 'warning',
      closeOnClickModal: false,
      closeOnPressEscape: false,
    });
    return;
  }
  exitFullscreen();
  selectRef.value.show(currentState.value.langConfigId,'state',currentState.value.langConfigId,currentState.value.parentId);
}
/**全屏 */
const fullScreen = () => {
  // 全屏目标改为容器，以便显示标题头部
  const element = document.getElementById('fullscreenContainer'+iframeKey.value) as HTMLElement;
  if(element) {
    let full = document.fullscreenElement;
    if(!full) {
      element.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
}
/**退出全屏 */
const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

const getTreeList = async() => {
  treeData.value = [];
  // 使用 homeStore 中存储的 homeType，该值来自 getHomePageInfo 或 getDgHomePageInfo 接口返回
  const currentHomeType = homeStore.getHomeType || '1';
  let res = await getHomePageServList({homePageId: homeStore.id, componentId: props.info.id, homeType: currentHomeType});

  // 对接口返回的数据进行去重处理：同一组合下的报表按 langConfigId 去重
  if(res.data && Array.isArray(res.data)) {
    res.data.forEach((combination: any) => {
      if(combination.children && Array.isArray(combination.children)) {
        // 使用 Map 按 langConfigId 去重，保留第一个出现的报表
        const uniqueMap = new Map();
        combination.children.forEach((child: any) => {
          if(!uniqueMap.has(child.langConfigId)) {
            uniqueMap.set(child.langConfigId, child);
          }
        });
        combination.children = Array.from(uniqueMap.values());
      }
    });
  }

  treeData.value = res.data;
  currentState.value = treeData.value[0]?.children[0] || {};
}
const handleTreeNodeClick = (data:any) => {
  if(data.busiType == '3') return;
  currentState.value = data;
  addHomepageStatistics({busiType:'1',opType:'11',busiId:data.langConfigId,anyDog:JSON.stringify({comId:data.parentId || '',homePage:homeStore.getDefaultId})})
};
/**拖拽时判定目标节点能否成为拖动目标位置 */
const allowDrop = (draggingNode:any, dropNode:any, type:string) => {
  if (draggingNode.level === dropNode.level && draggingNode.isLeaf == false) {
    if (draggingNode.data.pid === dropNode.data.pid) {
      return type === 'prev' || type === 'next';
    }
  } else {
    return false;
  }
}
/**拖拽成功完成时触发的事件 */
const handleDrop = (draggingNode:any, dropNode:any) => {
  let list = [];
  // 获取子级id
  for (let item of dropNode.parent.childNodes) {
    list.push(item.data.langConfigId);
  }
  // 将该节点排序后的子级id传给后端
  funGetDragSort(list);
}

const funGetDragSort = async(val:any) => {
  console.log('val--', val);
  let params = {
    ids: val,
    id: props.info.id
  };
  await saveComTreeSort(params);
}

const filterNode1 = (value: string, data: Tree) => {
  if (!value) return true
  return data.title.includes(value)
}

const filterNode2 = (value: string, data: Tree) => {
  if (!value) return true
  return data.title.includes(value)
}
/**添加报表 */
const showCombDialog = async() => {
  let res1 = await getSubCom();
  combData.value = res1.rows;
  combinationLangConfigId.value = res1.rows[0]?.langConfigId;
  await getRightReports(res1.rows[0]?.langConfigId);
  dialogVisible.value = true;
}
/**关闭弹窗 */
const closeDialog = () => {
  keyWords.value = '';
  dialogVisible.value = false;
  //getTreeList();
};

const getRightReports = async(langConfigId:any) => {
  // 使用 homeStore 中存储的 homeType
  const currentHomeType = homeStore.getHomeType || '1';
  let res2 = await getSubComService({combinationLangConfigId: langConfigId,homePageId: homeStore.id, componentId: props.info.id, homeType: currentHomeType});
  reportList.value = res2.rows;
};

const handleDel = async(data:any) => {
  // await proxy?.$modal.confirm(getLangLabel('DATA-COMMON-0075'));
  await ElMessageBox.confirm(getLangLabel('DATA-COMMON-0075'), getLangLabel('RP0001-131'), {
    confirmButtonText:getLangLabel('RP0001-92'),
    cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),
    type: 'warning'
  });
  if(data.children && data.children.length > 0) {
    delete data.children;
  }
  const res = await delHomePageComRel(data);
  if(res.code == 200){
    proxy?.$modal.msgSuccess(getLangLabel('RP0001-130'));
    getTreeList();
  }
};

const handleNodeClick = async(node:any) => {
  console.log(node,'node')
  combinationLangConfigId.value = node.langConfigId;
  await getRightReports(node.langConfigId);
};

// 收藏操作
const updateCollectChange = async ({id, ifCollect, type} : any) => {
  console.log(id, ifCollect, type);
  try {
    const { code } = await UpdateCollect({busiId: id, type: type});
    if(code === 200){
      ElMessage({
        message: ifCollect == "0" ? `${getLangLabel('DATA-MARKET-0026')}` : `${getLangLabel('DATA-MARKET-0027')}`,
        type: 'success'
      });
      let k = reportList.value.findIndex((item:any) => item.langConfigId === id);
      reportList.value[k].ifCollect = ifCollect == "0" ? '1' : '0';
    } else {
      ElMessage({
        message: `${getLangLabel('DATA-MARKET-0028')}`,
        type: 'error'
      });
    }
  } catch (error) {
    ElMessage({
      message: `${getLangLabel('DATA-MARKET-0029')}`,
      type: 'error'
    });
  }
}
/**展示详情 */
const showDetail = (data:any) => {
  //console.log(data,'data')
  basicInfoRef.value.show(data);
};
/**选择全部 */
const chooseReport = async(data?:any) => {
  console.log(data,'datassssssssssssssssssssssssssssssss');

  chooseLoading.value = true;
  // if(route.name === 'Index' && homeStore.isSelfHomePage == '0') {
  //   emit('change',props.info.info);
  // }
  setTimeout(async() => {
    // 使用 homeStore 中存储的 homeType
    const currentHomeType = homeStore.getHomeType || '1';
    let params = data ? {
      combinationLangConfigId: combinationLangConfigId.value,
      homePageId: homeStore.id,
      reportLangConfigId: data.langConfigId,
      busiType: data.busiType || data.serviceType,
      componentId: props.info.id,
      homeType: currentHomeType,
    } : {
      combinationLangConfigId: combinationLangConfigId.value,
      homePageId: homeStore.id,
      componentId: props.info.id,
      homeType: currentHomeType,
    };
    await saveHomePageComRel(params).then(() => {
      ElMessage.success(getLangLabel('WB-INDEX-RP-0043'));
      getRightReports(combinationLangConfigId.value);
      getTreeList();
      chooseLoading.value = false;
    }).catch(() => {
      chooseLoading.value = false;
    });
  }, 1000);
  if(data){
    addHomepageStatistics({busiType:'1',opType:'1',busiId:data.langConfigId,anyDog:JSON.stringify({comId:combinationLangConfigId.value || '',homePage:homeStore.getDefaultId})})
  }else{
    for(let item of reportList.value){
      addHomepageStatistics({busiType:'1',opType:'1',busiId:item.langConfigId,anyDog:JSON.stringify({comId:combinationLangConfigId.value || '',homePage:homeStore.getDefaultId})})
    }
  }

  //记录操作日志

};
/**查看更多 */
const goToMore = () => {
  const href = router.resolve({
    path: '/data-market',
    query: { type: '1' }
  }).href;
  window.open(href, "_blank");
}
/**关联指标卡 */
const relatedIndexCard = () => {
  exitFullscreen();
  indexCardRef.value.show(currentState.value);
}
/**进行申请 */
const goToLink = () => {
  const href = router.resolve({
    path: '/combinationDetails',
    query: { langConfigId: currentState.value.parentId || currentState.value.langConfigId,langType:currentState.value.langType,from:'marketCombination', pageType: 'market', opType: '0' },
  }).href;
  window.open(href, "_blank");
}

const handleVisible = (visible:any) => {
  if (visible) {
    exitFullscreen();
  }
};
watch(() => props.width, (val) => {
  widthInput.value = val
})
watch(() => props.height, (val) => {
  heightInput.value = val
})

watch(filterText, (val) => {
  treeRef.value.forEach(tree => {
    tree?.filter(val);
  });
})

watch(keyWords, (val) => {
  dialogTreeRef.value!.filter(val)
})

watch(() => currentState.value, (newVal) => {
  if(newVal) {
    if(newVal.busiType == '0') {
      //报告
      const { reportId, cycleId, langConfigId, cycleValue, langType} = newVal;
      const params:any = encrypt(JSON.stringify({ reportId, cycleId, cycleValue, langType, queryType: '1',form: 'stateboard',langConfigId, saveType: 'see' }));
      let url = `/udp-platform-web/viewReport/see?reportId=${reportId}&cycleId=${cycleId}&cycleValue=${cycleValue}&langConfigId=${langConfigId}&langType=${langType}&from=stateboard&saveType=see&queryType=1`;
      iframeSrc.value = url;
      iframeKey.value++;
    } else {
      iframeSrc.value = newVal.pcOriginUrl;
      iframeKey.value++;
      iframeLangConfigId.value = newVal.langConfigId;
    }
  }
});

onMounted(async()=> {
  // 先获取现有的报表树数据，用于去重检查
  await getTreeList();

  //将报表应用为新的个人工作台 || 追加至现有工作台
  if(route.query.isNewWorkBb || route.query.isZjBb){
    let compIdList = JSON.parse(localStorage.getItem('combIdList'))
    if(compIdList && compIdList.length){
      let comId = route.query.langConfigId;
      combinationLangConfigId.value = comId
      let combObjList = compIdList.map(v=>{
        return {langConfigId:v}
      })
      chooseReport()
      localStorage.setItem('combIdList','[]')
    }

  }else if((route.query.isCopyNew || route.query.isZj) && route.query.isWork == 'false'){//在报表详情页  访问某个报表   将该报表应用为新的个人工作台
    // let comId = localStorage.getItem('combId')
    let reportNodePath = JSON.parse(localStorage.getItem('reportNodePath'))
    // 防止重复添加：检查 reportNodePath 是否有效
    if(reportNodePath && reportNodePath.length >= 2) {
      const targetCombinationId = reportNodePath[0].langConfigId
      const targetReportId = reportNodePath[1].langConfigId

      // 检查报表是否已存在于树中，避免重复添加
      // 注意：只检查报表ID，不检查组合ID，因为两个数据源的组合ID来自不同上下文
      let reportExists = false
      if(treeData.value && treeData.value.length > 0) {
        for(const combination of treeData.value) {
          if(combination.children && combination.children.length > 0) {
            const existingReport = combination.children.find(
              (child: any) => child.langConfigId === targetReportId
            )
            if(existingReport) {
              reportExists = true
              console.log('报表已存在，跳过添加', targetReportId)
              break
            }
          }
        }
      }

      // 仅在报表不存在时才添加
      if(!reportExists) {
        combinationLangConfigId.value = targetCombinationId
        let reportObj = reportNodePath[1]
        chooseReport(reportObj)
      }

      // 使用后立即清除 localStorage，防止下次再处理
      localStorage.removeItem('reportNodePath')
    }
  }

  // 如果上面的逻辑添加了新报表，需要重新获取树数据
  // 注意：chooseReport 内部已经会调用 getTreeList，这里不需要再调用

  compTitle.value = props.info.title;
  widthInput.value = props.width
  heightInput.value = props.height
  nextTick(() => {
    sendLog();
  });
})
// 发送日志请求的函数
const sendLog = async () => {
  if(route.params.id){
    sendVisitLog({type:'1',busiId:route.params.id});
  }
};
/**iframe资源加载完成触发接口调用 */
const addFormStatisticsApi = async () => {
  addFormStatistics({opType:'2',busiId:iframeLangConfigId.value})
};
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.dialog-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-right: 30px;
}
.com-states {
  position: relative;
  z-index: 1000;
  height: 100%;
  overflow: hidden;
  padding: 20px;
  background: #fff;
  //background: linear-gradient(0deg, #ffffff 0%, #ffffff 89%, #f3f8ff 100%, #f3f8ff 100%);
  box-sizing: border-box;
  //border: 1px solid #e6e6e6;
  border-radius: 12px;
  //box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);
  .content {
    position: relative;
    height: 100%;
    width: 100%;
    overflow: hidden;
    display: flex;
    align-items: flex-start;
    .tree-panel {
      position: relative;
      height: 100%;
      width: 450px;
      margin-right: 16px;
      &.hide {
        position: absolute;
        width: unset;
        z-index: 9999;
      }
      .tree-turn {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .tree {
        height: 100%;
        width: 100%;
        padding: 10px;
        background-color: #f9fafd;
        box-sizing: border-box;
        border: 1px solid #e5e5e6;
        border-radius: 5px;
        text-align: left;
        .el-tree {
          height: calc(100% - 50px);
          overflow-y: auto;
          margin-top: 8px;
          background-color: transparent;
          .custom-tree-node {
            width: 100%;
            >p {
              display: flex;
              align-items: center;
              justify-content: space-between;
              >span:nth-child(1) {
                width: calc(100% - 40px);
              }
              >span:nth-child(2) {
                display: flex;
                align-items: center;
                gap: 5px;
                width: 40px;
                .iconfont {
                  font-size: 14px;
                }
              }
            }
            &.active {
              color: var(--el-color-primary);
              font-weight: 600;
            }
          }
        }
      }
      .tree-panel__turn {
        position: absolute;
        top: 46%;
        cursor: pointer;
        &.on {
          position: absolute;
          right: -8px;
        }
        &.off {
          position: fixed;
          left: 0;
          .arrow-right{
            width:8px;
            height: 83px;
            display: flex;
            align-items: center;
            justify-content: center;
            background:var(--el-color-primary);
            border-top-right-radius: 6px;
            border-bottom-right-radius: 6px;
          }
          .icon{
            color:#fff
          }
        }
        >img {
          width: 8px;
          height: 83px;
        }
      }
    }
    .content-panel {
      position: relative;
      height: 100%;
      width: calc(100% - 300px);
      border: 1px solid #e5e5e6;
      border-radius: 5px;
      &.off {
        width: 100%;
      }
      &.updown {
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
      }
    }
  }
}
.text-font{
  width: 100%;
  white-space: normal;
}
.el-tabs {
  height: 100%;
  :deep(.el-tabs__header) {
    margin-bottom: 0;
    margin-left: 0;
    //border: 2px solid #fff;
    box-shadow: none;
  }

  :deep(.el-tabs__content) {
    margin-top: 20px;
    background: #fff;
    //border-radius: 6px;
  }

  :deep(.el-tab-pane) {
    height: 100%;
  }

  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;
  }

  :deep(.el-tabs__item) {
    height: 32px;
    font-family: PingFangSC-Medium, "PingFang SC Medium", "PingFang SC";
    font-weight: 500;
    font-size: 16px;

    &:nth-child(2) {
      padding-left: 0 !important;
    }

    &:last-child {
      padding-right: 20px !important;
    }
  }

  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    background-color: transparent;
    color: #333;
  }

  :deep(.el-tabs__active-bar) {
    height: 0;
  }
}
.custom-tabs-label {
  .el-input {
    height: 25px;
    margin-right: 10px;
  }
}
.common-tabs {
  height: 100%;
  >:deep(.el-tabs__header) {
    margin-top: 0;
    .el-tabs__item {
      height: 25px;
      padding: 0 !important;
      margin-right: 10px;
      font-size: 18px;
      font-family: Arial, Arial-Bold;
      font-weight: Bold;
      color: #333;
      line-height: 21px;
      letter-spacing: 2.61px;
      cursor: default;
      border: unset !important;
      background: unset !important;
    }
    .el-tabs__nav-wrap:after {
      height: 0;
    }
  }
}

.component-config {
  position: absolute;
  right: 20px;
  top: 22px;
  z-index: 99999;
  //width: calc(100% - 180px);
  display: flex;
  justify-content: flex-end;
  .el-dropdown {
    margin-top: 3px;
    >img {
      outline: none;
    }
  }
  .el-button {
    margin-right: 12px;
  }
}
::-webkit-scrollbar-thumb {
  background-color: rgb(144 147 153 / 20%);
}

.report-wrap {
  position: relative;
  height: 722px;
  display: flex;
  align-items: flex-start;
  .search-input {
    width: 300px;
    height: 100%;
    .el-tree {
      width: 100%;
      height: calc(100% - 45px);
      overflow-y: auto;
      :deep(.el-tree-node__expand-icon.is-leaf) {
        display: none;
      }
    }
  }
  .content-body {
    width: calc(100% - 210px);
    height: 100%;
    margin-left: 10px;
    &__list {
      display: flex;
      flex-wrap: wrap;
      height: calc(100% - 50px);
      overflow-y: auto;
      margin: 12px -10px 0;
      .card-list-item {
        .img-box {
          height: 155px;
        }
        .desc-item {
          justify-content: space-between;
        }
        .tag-line {
          display: inline-block;
          width: unset;
          margin-right: 0;
          padding: 0 6px;
          border-radius: 0;
          &:nth-child(2) {
            border-left: unset;
            background-color: transparent;
            .icon-yidongduan {
              color: #de692b;
            }
          }
          .iconfont + .iconfont {
            margin-left: 6px;
          }
        }
      }
    }
  }
  .inner-content {
    .desc-item {
      height: 28px;
    }
  }
}

.level-title {
  line-height: 32px;
  font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
  font-weight: 500;
  color: #171A1D;
}

.content-body__search {
  padding-bottom: 10px;
  border-bottom: 1px solid #e9eaeb;
  >p {
    line-height: 40px;
  }
}

.content-body__search > p > span:last-of-type .el-tag.selected {
  background-color: #e8f3ff;
  color: var(--el-color-primary);
  border: 1px solid var(--el-color-primary);
}

.content-body__search > p > span:last-of-type .el-tag {
  cursor: pointer;
  display: inline-block;
  height: 24px;
  line-height: 24px;
  padding: 0 8px;
  border: none;
  border-radius: 3px;
  background-color: #f7f8f9;
  font-size: 14px;
  font-family: "PingFangSC-Regular", "PingFang SC";
  color: rgba(23, 26, 29, 0.8);
  &+.el-tag {
    margin-left: 8px;
  }
}

.node-w {
  width: 100%;
  &.active {
    color: var(--el-color-primary);
    font-weight: 600;
  }
  span {
    display: inline-block;
    width: 100%;
  }
}
.report-wrap .inner-content .desc-item.desc-type-report{
  display: block;
  height: auto;
  .desc-item-con{
    display: block;
  }
}

.overHide{
  width: 310px !important;
  display: inline-block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.overHideLabel{
    width: 280px !important;
    display: inline-block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.descModal{
    width: 300px;
    display: inline-block;
}
.component-config-rule{
  padding-right: 8px;
  font-size: 14px;
  position: relative;
  display: flex;
  gap: 10px;
  line-height: 23px;
}
/* 全屏容器样式 */
.fullscreen-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.fullscreen-header {
  display: none;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  padding: 8px 16px;
  align-items: center;
}
.fullscreen-header-title {
  font-weight: 500;
  font-size: 16px;
  color: #303133;
}
.fullscreen-header-logo {
  height: 35px;
  margin-right: 12px;
}
.fullscreen-container:fullscreen .fullscreen-header {
  display: flex;
}
.fullscreen-container:fullscreen iframe {
  flex: 1;
}
</style>
