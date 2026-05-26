<template>
  <div class="com-reports">
    <!--操作按钮-->
    <div class="component-config">
      <el-button type="primary" size="small" @click="toAdd">+ {{getLangLabel('WB-INDEX-RP-0001')}}</el-button>
      <template v-if="activeTabName == 'common'">
        <span>{{getLangLabel('WB-INDEX-RP-0002')}}</span>
        <el-switch :model-value="isCanEdit" @change="changeStatus"></el-switch>
      </template>
      <span class="more-info" @click="goToMore">{{getLangLabel('WB-INDEX-RP-0003')}}<i class="iconfont icon-arrow-right-up-box-line"></i></span>
      <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" :teleported="true">
        <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-RP-0004')}}</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="showFeedback"><el-button link type="primary">{{getLangLabel('WB-INDEX-RP-0005')}}</el-button></el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <!--展示内容-->
    <el-tabs v-model="activeName" class="common-tabs">
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :label="item.title.value" :name="item.name">
        <el-tabs v-model="activeTabName" class="common-tabs child-tabs" v-loading="loading">
          <el-tab-pane v-for="(item, index) in myOperList" :key="index" :label="item.title.value" :name="item.name">
            <div class="card-list">
              <div class="card-list-item" :style="{'width': compWidth}" v-for="(dataSource, index) in cardList">
                <div class="card-list_img-pos">
                  <img src="@/assets/report/reportBg.png" />
<!--                  <template v-else>-->
<!--                    <img src="@/assets/report/defaultImg.png" alt="" v-if="theme == 'blue' || theme == 'black'" />-->
<!--                    <img src="@/assets/images/theme-green/defaultImg.png" alt="" v-if="theme == 'green'" />-->
<!--                    <img src="@/assets/images/theme-orange/defaultImg.png" alt="" v-if="theme == 'orange'" />-->
<!--                    <img src="@/assets/images/theme-red/defaultImg.png" alt="" v-if="theme == 'red'" />-->
<!--                  </template>-->
                  <span v-if="dataSource.newFlag == '1'"><img src="../../../../assets/images/tianhe/new.svg" /></span>
                </div>
                <div class="card-list_cont-pos">
                  <p class="card-list_cot-title ellipsis" >
                    {{ dataSource.reportName }}
                  </p>
                  <p class="card-list_cot-subtit ellipsis">{{ dataSource.reportTitle }}</p>
                  <div class="card-list_cot-text-pos">
                    <p class="card-list_cot-text">{{getLangLabel('WB-INDEX-RP-0006')}}：<span>{{ dataSource.updateTime ? dataSource.updateTime?.substring(0,10):'--' }}</span></p>
                    <p class="card-list_cot-text ellipsis" v-if="dataSource.reportType == '0'">{{getLangLabel('WB-INDEX-RP-0007')}}：<span>{{ dataSource.cycleValue ? dataSource.cycleValue : '--' }}</span></p>
                  </div>
                  <p class="card-list_cot-buttons">
                    <template v-if="activeTabName == 'common'">
                      <el-button type="primary" size="small" @click="openVersionDialog(dataSource)" v-if="dataSource.editFlag == '1'">{{getLangLabel('WB-INDEX-RP-0008')}}</el-button>
                      <el-button type="primary" size="small" @click="openShareDialog(dataSource)" v-if="dataSource.editFlag == '1'">{{getLangLabel('WB-INDEX-RP-0009')}}</el-button>
                      <el-button type="primary" size="small" @click="openReportUrl(dataSource)" v-if="dataSource.editFlag == '1'">{{getLangLabel('WB-INDEX-RP-0010')}}</el-button>
                      <el-button type="primary" size="small" @click="openReportUrl(dataSource)" v-else>{{getLangLabel('WB-INDEX-RP-0010')}}</el-button>
                    </template>
                    <template v-else>
                      <el-button v-if="dataSource.authFlag == '2'" type="primary" size="small" @click="openReportUrl(dataSource)">{{getLangLabel('WB-INDEX-RP-0010')}}</el-button>
                      <el-button v-if="dataSource.authFlag == '0'" type="primary" size="small">{{getLangLabel('WB-INDEX-RP-0011')}}</el-button>
                      <el-button v-if="dataSource.authFlag == '99'" type="primary" size="small" @click="applyReport(dataSource)">{{getLangLabel('WB-INDEX-RP-0012')}}</el-button>
                    </template>
                  </p>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-tab-pane>
    </el-tabs>
    <el-dialog v-model="applyVisible" @close="cancel" :title="getLangLabel('WB-INDEX-RP-0013')" append-to-body :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="500px">
      <el-form label-width="85px">
        <el-form-item :label="getLangLabel('WB-INDEX-RP-0014')" class="mar-r-0">
          <el-input v-model="reportInfo.reportName" disabled ></el-input>
        </el-form-item>
        <el-form-item :label="getLangLabel('WB-INDEX-RP-0015')" class="mar-r-0" required>
          <el-input
            v-model="applyDesc"
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 8 }"
            maxlength="200"
            show-word-limit
            :placeholder="getLangLabel('WB-INDEX-RP-0016')"
            clearable
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
          <el-button type="primary" @click="submitForm">{{getLangLabel('WB-INDEX-RP-0018')}}
          </el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="reportInfoConfigVisable" @close="cancel" :title="getLangLabel('WB-INDEX-RP-0019')" append-to-body :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="560px">
      <el-form ref="basicFormRef" :model="reportInfoDada" :rules="basicFormRules" label-width="150px" class="reportInfo">
        <div class="defalut-lang_set">
          <el-checkbox-group v-model="langCheckList">
            <el-checkbox  v-for="langItem in langList" :label="langItem.langTitle" :value="langItem.langTitle"/>
          </el-checkbox-group>
          <el-form-item label="默认语言">
            <el-tooltip
              class="box-item"
              effect="dark"
              content="当用户访问系统时指定的语言未配置时，将按默认语言进行显示！"
              placement="top"
            >
              <i class="iconfont icon-xinxi-quan"></i>
            </el-tooltip>

            <el-select v-model="reportInfoDada.defaultLangType" placeholder="请选择" clearable style="width: 205px">
              <el-option v-for="item in langList" :key="item.langType" :label="item.langTitle" :value="item.langType" />
            </el-select>
          </el-form-item>
        </div>

        <div class="lang-set-tabs">
          <el-tabs v-model="langVal" @tab-click="handleClick">

            <el-tab-pane  v-for="(reportLangList,key) in reportInfoDada.reportLangList" :label="reportLangList.langText" :name="reportLangList.langText">
                <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0020')}：`" :prop="'reportLangList.' + key + '.reportName'" :rules="basicFormRules.reportName">
                  <el-input v-model="reportLangList.reportName" ></el-input>
                </el-form-item>
                <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0021')}：`" :prop="'reportLangList.' + key + '.reportDesc'" :rules="basicFormRules.reportDesc">
                  <el-input
                    v-model="reportLangList.reportDesc"
                    type="textarea"
                    :autosize="{ minRows: 4, maxRows: 8 }"
                    maxlength="200"
                    show-word-limit
                    :placeholder="getLangLabel('WB-INDEX-RP-0016')"
                    clearable
                  />
                </el-form-item>
            </el-tab-pane>

          </el-tabs>
        </div>



<!--        <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0020')}：`" prop="reportName">-->
<!--          <el-input v-model="reportInfoDada.reportName" ></el-input>-->
<!--        </el-form-item>-->
<!--        <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0021')}：`" prop="reportDesc">-->
<!--          <el-input-->
<!--            v-model="reportInfoDada.reportDesc"-->
<!--            type="textarea"-->
<!--            :autosize="{ minRows: 4, maxRows: 8 }"-->
<!--            maxlength="200"-->
<!--            show-word-limit-->
<!--            :placeholder="getLangLabel('WB-INDEX-RP-0016')"-->
<!--            clearable-->
<!--          />-->
<!--        </el-form-item>-->
        <el-form-item class="choose-version" prop="cycleValue">
          <template #label>
            <span> <!-- 保持原有样式类 -->
              {{getLangLabel('WB-INDEX-RP-0022')}}：
            </span>
          </template>
          <div>
            {{reportTypeName}}
            <el-switch
              v-model="reportInfoDada.reportType"
              active-value="0"
              inactive-value="1"
              active-color="#0070FF"
              inactive-color="#C2C2C2"
            >
            </el-switch>
          </div>
<!--          <el-input required v-model="reportInfoDada.cycleValue" :placeholder="getLangLabel('WB-INDEX-RP-0016')" maxlength="20" v-if="reportInfoDada.reportType === '0'" show-word-limit clearable />-->
        </el-form-item>
        <el-form-item class="choose-version" :label="`${getLangLabel('RP0001-150')}：`" prop="marketShow" required>
          <el-radio-group v-model="reportInfoDada.marketShow">
            <el-radio label="0">{{getLangLabel('RP0001-152')}}</el-radio>
            <el-radio label="1">{{getLangLabel('RP0001-153')}}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="owner：" prop="ownerByName" class="half-width" required>
          <el-autocomplete
            v-model="reportInfoDada.ownerByName"
            :fetch-suggestions="searchCharge"
            :trigger-on-focus="false"
            value-key="nickName"
            clearable
            style="width: 570px"
            placeholder="请输入姓名或工号"
            @select="handleOriginCreateSelect"
            @blur="indexOriginCreateBlur"
          />
        </el-form-item>
        <el-form-item :label="`${getLangLabel('RP0001-151')}：`"  prop="butlerByName" class="half-width">
          <el-autocomplete
            v-model="reportInfoDada.butlerByName"
            :fetch-suggestions="searchCharge"
            :trigger-on-focus="false"
            value-key="nickName"
            clearable
            style="width: 570px"
            placeholder="请输入姓名或工号"
            @select="handleChargeSelect"
            @blur="indexChargeBlur"
          />
        </el-form-item>
<!--        <el-form-item :label="tag1" prop="orgLabelIds" required>
          <el-tree-select
            ref="orgRef"
            v-model="reportInfoDada.orgLabelIds"
            :data="treeOrgData"
            :props="{ value: 'id', label: 'title', children: 'children' }"
            node-key="id"
            placeholder="请选择"
            :teleported="false"
            clearable
            filterable
            multiple
            :multiple-limit="2"
            check-strictly
            :max-collapse-tags="2"
            collapse-tags
            collapse-tags-tooltip
            popper-class="tree-popper"
            @change="handleSelectOrg"
            style="width: 278px;margin-right: 10px;"
          ></el-tree-select>
          <span>({{ reportInfoDada.orgLabelIds.length }}/2)</span>
        </el-form-item>-->
        <el-form-item :label="tag2" prop="busiLabelIds" required>
          <el-tree-select
            ref="busiRef"
            v-model="reportInfoDada.busiLabelIds"
            :data="treeBusiData"
            :props="{ value: 'id', label: 'title', children: 'children' }"
            node-key="id"
            placeholder="请选择"
            :teleported="false"
            clearable
            filterable
            multiple
            :multiple-limit="5"
            check-strictly
            :max-collapse-tags="5"
            collapse-tags
            collapse-tags-tooltip
            popper-class="tree-popper"
            @change="handleSelectBusi"
            style="width: 278px;margin-right: 10px;"
          ></el-tree-select>
          <span>({{ reportInfoDada.busiLabelIds.length }}/5)</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelReportInfo">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
          <el-button type="primary" @click="saveReport">{{getLangLabel('WB-INDEX-RP-0023')}}
          </el-button>
        </div>
      </template>
    </el-dialog>
    <select-user ref="selectRef" />
    <VersionDialog ref="versionRef" :reportInfo="currentReport" @openBasicDialog="toAdd" @refresh="init" />
  </div>
</template>

<script setup lang="ts">
import { getCommonUseList } from "@/api/system/home";
import {GetMyCreateReport, queryServiceTagList, saveReportBasicInfoLang} from '@/api/dataReport/report';
import { subReport } from "@/api/dataMarket/dataMarket";
import {saveReportBasicInfo} from "@/api/dataReport/report";
import {onMounted, defineProps, ComponentInternalInstance, ref} from "vue";
import SelectUser from "./selectUser.vue";
import VersionDialog from "./versionDialog.vue";
import { ElForm } from "element-plus";
import eventBus from "@/utils/eventBus";
import useSettingsStore from '@/store/modules/settings'
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import useLanguage from "@/configs/language";
import {getListUser} from "@/api/dataIndex";
import {getDgCategoryList} from "@/api/marketManage/marketManage";
import {getAllLangCon} from "@/api/login";
const { getLangLabel } = useLanguage();
const props = defineProps({
  width: {
    type: Number,
    default: ''
  },
  info: {
    type: Object,
    default: () => {
      return {}
    }
  },
  parentRowHeight: {
    type: Number,
  },
  parentRowWidth: {
    type: Number,
  },
});
const emit = defineEmits(['delete','resizeComp']);
const router = useRouter();
const theme = computed(() => { return useSettingsStore().theme });
const activeName = ref('reports');
const activeTabName = ref('common');
const tabList = [
  {
    name: 'reports',
    title: computed(()=>getLangLabel('WB-INDEX-0010')),
  }
];
const myOperList = [
  {
    name: 'common',
    title: computed(()=>getLangLabel('WB-INDEX-RP-0032')),
    type: '0',
    url:'/dataProduct/udpReport/listHomePageReport?labelId=0&pageSize=20&pageNum=1'
  },
  {
    name: 'collect',
    title: computed(()=>getLangLabel('WB-INDEX-RP-0033')),
    type: '1',
    url:'/dataProduct/udpCollectInfo/getReportCollectList?isAsc=desc&pageSize=20&pageNum=1'
  }
];
const cardList = ref<any>([]);
const loading = ref(false);
const compWidth = ref('50%');
const feedbackVisible = ref(false);
const isCanEdit = ref(false);
const selectRef = ref(SelectUser);
const currentReport = ref<any>({});
const versionRef = ref(VersionDialog);
const applyVisible = ref(false);
const reportInfo = ref<any>({});
const applyDesc = ref('');
const applyReportId = ref('');
const reportInfoConfigVisable = ref(false);
const basicFormRef = ref(ElForm);

const treeOrgData = ref<any>([]);
const treeBusiData = ref<any>([]);

const tag1 = ref('');
const tag2 = ref('');

const route = useRoute();

//语言列表
const langList=ref<any>([]);
const langVal=ref('');
const langCheckList=ref(['中文']);


const reportInfoDada=ref<any>(
  {
    reportId:'',
    reportName:'',
    reportDesc:'',
    cycleType:'',
    reportType:'0',
    cycleId:'',
    //cycleValue:'',
    marketShow:'',
    ownerByName:'',
    butlerByName:'',
    orgLabelIds: [],
    busiLabelIds: [],
    defaultLangType:'',
    reportLangList:[]
  }
);
const reportTypeName = ref(`${getLangLabel('WB-INDEX-RP-0034')}`);//'有版本'
const basicFormRules = ref({
  reportName: [{ required: true, message: `${getLangLabel('WB-INDEX-RP-0035')}`, trigger: 'blur' }],
  reportDesc: [{ required: true, message: `${getLangLabel('WB-INDEX-RP-0036')}`, trigger: 'blur' }],
  reportType: [{ required: true, message: `${getLangLabel('WB-INDEX-RP-0037')}`, trigger: 'blur' }],
  //cycleValue: [{ required: true, message: `${getLangLabel('WB-INDEX-RP-0038')}`, trigger: 'blur' }],
  reportVersion2: [{ required: false, message: `${getLangLabel('WB-INDEX-RP-0039')}`, trigger: 'blur' }],
  marketShow: [{ required: true, message: '请选择数据市场可见', trigger: 'blur'  }],
  ownerByName: [{ required: true, message: '报告owner不能为空', trigger: 'blur'  }],
  orgLabelIds: [{ required: true, message: '不能为空' }],
  busiLabelIds: [{ required: true, message: '不能为空' }]
});

const init = async() => {
  loading.value = true;
  let obj = myOperList.find(item => item.name === activeTabName.value);
  let url = obj?.type == '0' ? obj?.url+'&isCanEdit='+isCanEdit.value : obj?.url;
  if(isCanEdit.value) {
    await GetMyCreateReport({'pageNum':1,'pageSize': 15}).then((res:any) => {
      cardList.value = res.rows;
    }).catch(err => {
      console.log(err);
    }).finally(() => {
      loading.value = false;
    });
  } else {
    getCommonUseList(url).then(res => {
    // let map = res.rows.map((item:any) => {
    //   return {
    //     reportTitle: item.reportTitle,
    //     busOrgName: item.busOrgName || item.orgAndBusiLabelNameNoPath.split(','),
    //     serviceId : item.serviceId,
    //     reportId: item.reportId,
    //     cycleId: item.cycleId
    //   }
    // });
    cardList.value = res.rows;
    }).catch(err => {
      console.log(err);
    }).finally(() => {
      loading.value = false;
    });
  }
}

const changeCompWidth = () => {
  const width = Number(props.width);
  console.log(width,'width======');
  if (width >= 11 && width <= 12) {
    compWidth.value = '33.33%';
  }
  if (width > 6 && width <= 10) {
    compWidth.value = '50%';
  }
  if (width <= 6) {
    compWidth.value = '100%';
  }
}

const handleDelete = () => {
  emit('delete',props.info.i);
}

const changeStatus = async(val: any) => {
  isCanEdit.value = val;
  if(val) {
    loading.value = true;
    await GetMyCreateReport({'pageNum':1,'pageSize': 15}).then((res:any) => {
      cardList.value = res.rows;
    }).catch(err => {
      console.log(err);
    }).finally(() => {
      loading.value = false;
    });
  } else {
    init();
  }
}

const toAdd = (data?:any) => {
  if(data) {
    reportInfoDada.value = {
      reportId: data.reportId,
      // reportName: data.reportName,
      // reportDesc: data.reportTitle,
      cycleType: '',
      reportType: '0',
      cycleId: '',
      //cycleValue: '',
      marketShow:'',
      ownerByName:'',
      butlerByName:'',
      orgLabelIds: [],
      busiLabelIds: [],
      orgLabel:'',
      orgLabelName:'',
      busiLabel:'',
      busiLabelName:'',
      ownerBy:'',
      butlerBy:'',
      defaultLangType:''
    };
  }
  reportInfoConfigVisable.value = true;
  //获取所有语言
  getAllLanges();

}

const openShareDialog = (data:any) => {
  exitFullscreen();
  currentReport.value = data;
  selectRef.value.show(currentReport.value.reportId,'report');
}

const openVersionDialog = (data:any) => {
  currentReport.value = data;
  console.log('编辑返回来的data---',data)
  if ('1' === data.reportType) {
    //跳转编辑页面
    router.push({ path: `/report/edit`, query: {reportId: data.reportId, cycleId: data.cycleId,saveType:'edit',from: 'workspace'}})
  } else {
    exitFullscreen();
    versionRef.value.show();
  }
}

const openReportUrl = (data:any)=>{
  const { reportId,cycleId } = data;
  const href = router.resolve({
    path: `/viewReport/see`,
    query: { reportId: reportId, cycleId: cycleId,queryType: '1' ,from:'workspace'}
  }).href;
  window.open(href, "_self");
}
// 申请
const applyReport = (info:any) => {
  exitFullscreen();
  reportInfo.value = info;
  applyReportId.value = info.reportId;
  applyVisible.value = true;
}

const cancel = () => {
  reportInfo.value = {};
  applyReportId.value = '';
  applyVisible.value = false;
  applyDesc.value = ''
}

const submitForm = async () => {
  if(applyDesc.value == '') {
    proxy?.$modal.msgError(getLangLabel('WB-INDEX-RP-0040'));
    return;
  }
  // 调用提交订阅申请接口
  let params = {
    reportId: applyReportId.value,
    applyDesc: applyDesc.value
  };
  const result = await subReport(params);
  if (result.code == 200) {
    proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-RP-0043'));
    cancel();
    init();
  }
}

/**
 * 显示层级数据
 * @param tree {Array} 树数据
 * @param func {Function} 回调函数
 * @param key{String} 指定返回字段名称
 * @param path {Array} 路径数据
 * @returns {*[]|[]|*}
 */
const treeFindPath = (tree: any, func: (arg0: any) => any, key= "", path:any):any => {
  if (!tree) return []
  for (let data of tree) {
    key=== "" ? path.push(data) : path.push(data[key]);
    if (func(data)) return path
    if (data.children && data.children.length) {
      let findChildren:any = treeFindPath(data.children, func, key, path)
      if (findChildren.length) return findChildren
    }
    path.pop()
  }
  return []
}


const saveReport=()=>{
  // if (reportInfoDada.value.reportType !== '0') {
  //   basicFormRef.value.clearValidate(['cycleValue']);
  //   basicFormRules.value.cycleValue = [{ required: false, message: getLangLabel('WB-INDEX-RP-0041'), trigger: 'blur' }];
  // }

  basicFormRef.value.validate(async (valid: boolean) => {
    // console.log('valid---', valid)
    if (valid) {


      let org_nodes = reportInfoDada.value.orgLabelIds;
      let busi_nodes = reportInfoDada.value.busiLabelIds;
      let orgList:any = [];
      let orgIdList:any = [];
      let busiList:any = [];
      let busiIdList:any = [];
      org_nodes && org_nodes.forEach((item:any) => {
        let idPath = treeFindPath(treeOrgData.value, data => data.id === item, "id",['1']);
        let labelPath = treeFindPath(treeOrgData.value, data => data.id === item, "title",['经营组织']);
        orgIdList.push(idPath?.toString()?.replace(/,/g,'/'));
        orgList.push(labelPath?.toString()?.replace(/,/g,'/'));
      })
      busi_nodes && busi_nodes.forEach((item:any) => {
        let idPath = treeFindPath(treeBusiData.value, data => data.id === item, "id",['0']);
        let labelPath = treeFindPath(treeBusiData.value, data => data.id === item, "title",['业务域']);
        busiIdList.push(idPath?.toString()?.replace(/,/g,'/'));
        busiList.push(labelPath?.toString()?.replace(/,/g,'/'));
      })
      console.log(orgIdList,'orgIdList',busiIdList,'busiIdList')
      reportInfoDada.value.orgLabel = orgIdList?.toString();
      reportInfoDada.value.orgLabelName = orgList?.toString();
      reportInfoDada.value.busiLabel = busiIdList?.toString();
      reportInfoDada.value.busiLabelName = busiList?.toString();
      reportInfoDada.value.cycleLangType = reportInfoDada.value.defaultLangType;

      const res =  await saveReportBasicInfoLang(reportInfoDada.value);
      if (res.code == 200) {
        proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-RP-0042'));
        reportInfoConfigVisable.value = false;
        router.push({ path: `/report/add`,query: {reportId: res.data.id, cycleId: res.data.cycleId,saveType:'edit',from: 'workspace'}});

      }
    }
  })
}
const cancelReportInfo=()=>{
  reportInfoConfigVisable.value = false;
}
const goToMore = () => {
  if(activeTabName.value === 'common') {
    const href = router.resolve({
      path: '/data-market',
      query: { type: '1', busiType: '2' }
    }).href;
    window.open(href, "_blank");
  } else {
    const href = router.resolve({
      path: '/collect/myCollect',
      query: { type: 'report' }
    }).href;
    window.open(href, "_blank");
  }
}

const handleVisible = (visible:any) => {
  if (visible) {
    exitFullscreen();
  }
};

const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

const showFeedback = () => {
  eventBus.emit('showFeedbackDialog', {moduleId : '1'});
};

const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag1.value = res.data[1].title;
    tag2.value = res.data[0].title;
  }
};

watch(() => reportInfoDada.value.reportType, (newVal) => {
  reportTypeName.value = newVal === '0' ? getLangLabel('WB-INDEX-RP-0034') : getLangLabel('WB-INDEX-RP-0044');
  // if(newVal !== '0') {
  //   basicFormRef.value.clearValidate(['cycleValue']);
  //   basicFormRules.value.cycleValue = [{ required: false, message: getLangLabel('WB-INDEX-RP-0038'), trigger: 'blur' }];
  // }
}, { immediate: true } // 立即执行一次，初始化 reportTypeName
);

watch(() => props.width, () => {
  changeCompWidth();
})

watch(() => props.parentRowHeight, () => {
  //console.log('parentRowHeight', props.parentRowHeight);
  if(props.parentRowHeight) {
    if((props.parentRowHeight * 4 + 27) - 130 < 125) {
      let num = Math.floor(255 / (props.parentRowHeight + 9));
      num = (props.parentRowHeight * num + 27) - 130 < 125  ? num + 1 : num;
      emit('resizeComp', {h: num});
    }else {
      emit('resizeComp', {h: 4});
    }
  }
})

const handleOriginCreateSelect = (item: any) => {
  console.log("用户选择的：", item);
  reportInfoDada.value.ownerByName = item.nickName;
  reportInfoDada.value.ownerBy = item.userName;
}

const indexOriginCreateBlur = () => {
  reportInfoDada.value.ownerByName = reportInfoDada.value.ownerByName;
}

const handleChargeSelect = (item: any) => {
  console.log("用户选择的：", item);
  reportInfoDada.value.butlerBy = item.userName;
  reportInfoDada.value.butlerByName = item.nickName;
}

const indexChargeBlur = () => {
  reportInfoDada.value.butlerByName = reportInfoDada.value.butlerByName;
}

const searchCharge = async(queryString: string, cb: (args: []) => void) => {
  if (queryString) {
    getListUser({ name: queryString }).then((res: any) => {
      console.log("从后台查询数据", res);
      if (res && res.code === 200 && res.data) {
        const results = queryString
          ? res.data.filter((tmp: any) => {
            return tmp.nickName.toLowerCase().indexOf(queryString.toLowerCase()) != -1;
          })
          : res.data;
        cb(results);
      }
    });
  }
}


const initTreeOrgData = async () => {
  const res = await getDgCategoryList({id:1});
  console.log(res, 'res');
  if (res.code == 200){
    treeOrgData.value = res.data;
  }
};

const initTreeBusiData = async () => {
  const res = await getDgCategoryList({id:0});
  console.log(res, 'res');
  if (res.code == 200){
    treeBusiData.value = res.data;
  }
};

const handleSelectOrg = () => {
  if(reportInfoDada.value.orgLabelIds.length > 2) {
    proxy?.$modal.msgError('最多选择两个组织标签！');
    reportInfoDada.value.orgLabelIds = reportInfoDada.value.orgLabelIds.slice(0,2);
  }
}

const handleSelectBusi = () => {
  if(reportInfoDada.value.busiLabelIds.length > 5) {
    proxy?.$modal.msgError('最多选择5个标签！');
    reportInfoDada.value.busiLabelIds = reportInfoDada.value.busiLabelIds.slice(0,3);
  }
}

watch(activeTabName, (val) => {
  cardList.value = [];
  isCanEdit.value = false;
  init();
});

//切换语言tab
const handleClick=(tab:any, event:any)=> {
  console.log('切换语言tab---',tab, event);

}

const addFromData=(newVal:any)=>{


  reportInfoDada.value.reportLangList=[];

  newVal.forEach((item:any,k:number)=>{
    //添加的from内容 根据选中语言选择
    const fromDefaultData= {
      reportName: '',
      reportDesc: '',
    }

    reportInfoDada.value.reportLangList.push(fromDefaultData);
    reportInfoDada.value.reportLangList[k].langText=item;
    reportInfoDada.value.reportLangList[k].langType=k.toString();

  })
}

//监听选择几种语言
watch(()=>langCheckList.value,(newVal,oldVal)=>{
  console.log('建东到变化了langCheckList吗',newVal)
  langCheckList.value=newVal;
  addFromData(newVal)
  langVal.value=newVal[0]

}, { immediate: true, deep: true })

watch(()=>reportInfoConfigVisable.value,()=>{
  addFromData(langCheckList.value)
})


//获取所有语言
const getAllLanges=async()=>{
  const res = await getAllLangCon();
  if(res.code==200){
    langList.value=res.data;
    console.log('res.data--',res.data)
    langVal.value=res.data[0].langTitle;

    reportInfoDada.value.defaultLangType=res.data[0].langType;

    console.log('所有语言---',reportInfoDada.value.defaultLangType,'langType---',res.data[0].langType)

  }

}


onMounted(() => {
  init();
  //初始化标签名称
  initTagName();

  //初始化组织标签
  initTreeOrgData();
  //初始化业务标签
  initTreeBusiData();
  if(props.parentRowHeight) {
    if((props.parentRowHeight * 4 + 27) - 130 < 125) {
      let num = Math.floor(255 / (props.parentRowHeight + 9));
      num = (props.parentRowHeight * num + 27) - 130 < 125  ? num + 1 : num;
      emit('resizeComp', {h: num});
    }else {
      emit('resizeComp', {h: 4});
    }
  }
  changeCompWidth();
})
</script>
<style lang="scss">
@import '@/assets/styles/variables.module.scss';
.dropdown-menu {
  width: 160px;
  border: none !important;
  border-radius: 5px;
  box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.16) !important;
  .el-dropdown-menu__item {
    &:hover {
      background-color: #f9fafd !important;
      .el-button--primary {
        color: var(--el-color-primary) !important;
      }
      .el-button--danger {
        color: #eb5b74 !important;
      }
    }
    .el-button {
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      font-size: 14px;
      color: #333 !important;
      &.el-button--primary {
        background-color: transparent;
        border-color: transparent;
      }
    }
  }
  .el-popper__arrow, .el-popper__arrow:before {
    height: 0;
    width: 0;
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.choose-version {
  :deep(.el-form-item__content) {
    display: flex;
    .el-input{ width: calc(100% - 96px); margin-left: 10px}
    .el-switch {
      height: 30px;
      vertical-align: top;
      margin-top: 1px;
      .el-switch__core {
        background-color: #c2c3c6;
        .el-switch__action {
          background-color: #fff;
        }
      }
      &.is-checked .el-switch__core {
        background-color: var(--el-color-primary);
      }
    }
    .el-form-item__error {
      padding-left: 96px;
    }
  }
}
.com-reports {
  position: relative;
  z-index: 1000;
  height: 100%;
  overflow: hidden;
  padding: 20px 20px 0;
  background: #fff;
  //background: linear-gradient(0deg, #ffffff 0%, #ffffff 89%, #f3f8ff 100%, #f3f8ff 100%);
  box-sizing: border-box;
  //border: 1px solid #e6e6e6;
  border-radius: 12px;
  //box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);

  :focus-visible {
    outline: none !important;
  }

  .opr-btns-cont {
    position: absolute;
    z-index: 1000;
    right: 0;
    top: 0;
  }

  // .el-button--primary {
  //   background-color: #2e7ce8;
  //   border-color: #2e7ce8;
  // }
}

.el-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
    margin-left: 0;
    box-shadow: none;
  }

  :deep(.el-tabs__content) {
    margin-top: 0;
    background: #fff;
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

  :deep(.el-tabs__item.is-active) {
    background: transparent !important;
    color: #333;
  }
  :deep(.el-tabs__item:hover) {
    background: transparent !important;
  }

  :deep(.el-tabs__active-bar) {
    height: 0;
  }
}

.common-tabs {
  height: 100%;
  >:deep(.el-tabs__header) {
    margin-top: 0;
    .el-tabs__item {
      height: 25px;
      padding: 0 !important;
      font-size: 18px;
      font-family: Arial, Arial-Bold;
      font-weight: Bold;
      color: #333333;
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
  &.child-tabs {
    :deep(.el-tabs__header) {
      border-bottom: 2px solid #dee2e6;
    }
    :deep(.el-tabs__active-bar) {
      height: 2px;
      background-color: var(--el-color-primary);
    }
    :deep(.el-tabs__item) {
      height: unset;
      margin-top: 12px;
      padding: 10px 0 7px !important;
      margin-right: 16px;
      font-size: 14px !important;
      font-weight: 400;
      cursor: pointer;
    }
    :deep(.el-tabs__item.is-active) {
      color: var(--el-color-primary);
    }
  }
  .card-list {
    height: calc(100% - 16px);
    overflow-y: auto;
    overflow-x: hidden;
    .card-list-item {
      display: inline-block;
      height: 125px;
      padding: 0;
      margin-top: 16px;

      .card-list_img-pos {
        position: relative;
        width: 220px;
        height: 124px;
        display: inline-block;
        vertical-align: top;
        background-color: #EDF2F5;
        border: none;
        border-radius: 4px;

        >img {
          width: 100%;
          height: 100%;
          border-radius: 8px;
          object-fit: scale-down;
        }
        >span {
          position: absolute;
          top: 0;
          left: 0;
        }
      }

      .card-list_cont-pos {
        width: calc(100% - 230px);
        display: inline-block;
        vertical-align: top;
        padding-right: 10px;
        margin-left: 10px;
        .card-list_cot-title {
          height: 20px;
          font-size: 14px;
          font-family: PingFang SC, PingFang SC-Medium;
          font-weight: 500;
          color: #333333;
          line-height: 20px;
        }

        .card-list_cot-subtit {
          height: 20px;
          margin: 8px 0;
          font-size: 14px;
          font-family: PingFang SC, PingFang SC-Regular;
          color: #676f7e;
          line-height: 20px;
        }
        .card-list_cot-buttons {
          margin: 6px 0;
        }
      }
      .card-list_cot-text-pos {
        height: 34px;
        margin-bottom: 8px;
        .card-list_cot-text {
          height: 18px;
          font-size: 12px;
          font-family: PingFang SC, PingFang SC-Regular;
          color: #5e6f82;
          line-height: 18px;
        }
      }
    }
  }

  .ellipsis {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.component-config {
  position: absolute;
  right: 20px;
  top: 21px;
  z-index: 99999;
  width: calc(100% - 115px);
  text-align: right;
  .el-dropdown {
    margin-top: 3px;
  }
  >span {
    color: #676f7e;
    font-size: 14px;
  }
  .el-switch {
    margin: -3px 16px 0 5px;
    &.is-checked {
      :deep(.el-switch__core) {
        background-color: var(--el-color-primary);
        border-color: var(--el-color-primary);
      }
      :deep(.el-switch__action) {
        left: calc(100% - 18px);
      }
    }
    :deep(.el-switch__core) {
      min-width: 36px;
      height: 20px;
      background-color: #c2c2c2;
    }
    :deep(.el-switch__action) {
      height: 16px;
      width: 16px;
      background-color: #fff;
    }
  }
  >.el-button {
    position: absolute;
    left: 76px;
    top: -2px;
  }
}
.more-info {
  margin-right: 12px;
  cursor: pointer;
  color: var(--el-color-primary) !important;
  >.iconfont {
    margin-left: 2px;
    vertical-align: middle;
  }
}
.mar-r-0 {
  margin-right: 0;
}
.lang-set-tabs{
  :deep(.el-tabs .el-tabs__active-bar){height: 2px!important;}
  :deep(.el-tabs__content){
    margin-top: 15px;
  }
}
.defalut-lang_set{
  display: flex;
  margin-left: 44px;


  :deep(.el-form-item__label){
    margin-left: 20px;
    width: auto!important;
  }
  .iconfont{
    color: var(--el-color-primary);
    margin: 0 5px 0 -5px;
  }
}
</style>
