<template>
  <div class="com-reports">
    <!--操作按钮：在访问页面隐藏-->
    <div class="component-config" v-if="!isRedirectReport">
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
      <el-tab-pane v-for="(item, index) in tabList" :key="index" :name="item.name">
        <template #label>
          <span class="custom-tabs-label">
            <span>{{item.title.value}}</span>
            <el-button type="primary" size="small" @click="toAdd('')" v-if="!isRedirectReport">+ {{getLangLabel('WB-INDEX-RP-0001')}}</el-button>
          </span>
        </template>
        <div class="card-list">
          <div class="card-list-item" :style="{'width': compWidth}" v-for="(dataSource, index) in cardList">
            <div class="card-list_img-pos" @click="openReportUrl(dataSource)">
              <img src="@/assets/report/reportBg.png" />
              <span v-if="dataSource.newFlag == '1'"><img src="../../../../assets/images/tianhe/new.svg" /></span>
            </div>
            <div class="card-list_cont-pos">
              <p class="card-list_cot-title ellipsis" @click="openReportUrl(dataSource)">
                {{ dataSource.reportName }}
              </p>
              <p class="card-list_cot-subtit ellipsis">{{ dataSource.reportTitle }}</p>
              <div class="card-list_cot-text-pos">
                <p class="card-list_cot-text">{{getLangLabel('WB-INDEX-RP-0006')}}：<span>{{ dataSource.updateTime ? dataSource.updateTime?.substring(0,10):'--' }}</span></p>
                <p class="card-list_cot-text ellipsis" v-if="dataSource.reportType == '0'">{{getLangLabel('WB-INDEX-RP-0007')}}：<span>{{ dataSource.cycleValue ? dataSource.cycleValue : '--' }}</span></p>
              </div>
              <p class="card-list_cot-buttons">
                <template v-if="dataSource.editFlag === '1'">
                  <div v-if="dataSource.reportType==='1'&&dataSource.reportLangInfoList.length>1">
                    <el-button type="primary" size="small" v-for="(btnItem,k) in dataSource.reportLangInfoList" :key="k" @click="openVersionDialog(dataSource,btnItem)" >
                      {{getLangLabel('WB-INDEX-RP-0008')}}{{btnItem.langText}}
                    </el-button>
                  </div>
                  <el-button type="primary" size="small" @click="openVersionDialog(dataSource,null)" v-else>
                    {{getLangLabel('WB-INDEX-RP-0008')}}
                  </el-button>
                </template>
                  <el-button type="primary" v-if="dataSource.reportType==='1'&&dataSource.reportLangInfoList.length===1"  size="small" @click="openShareDialog(dataSource)">{{getLangLabel('WB-INDEX-RP-0009')}}</el-button>
                  <el-button type="primary" v-if="dataSource.reportType==='0' && dataSource.manageFlag === '1'" size="small" @click="openShareDialog(dataSource)">{{getLangLabel('WB-INDEX-RP-0009')}}</el-button>
                  <el-dropdown placement="right-end" popper-class="dropdown-menu" :teleported="false">
                  <el-button type="primary" v-if="dataSource.manageFlag === '1'" size="small">{{getLangLabel('WB-INDEX-0127')}}</el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click.stop="toAdd(dataSource,'newFile')"><el-button link type="primary">{{getLangLabel('DATA-WGY-WORKBENCH-020')}}</el-button></el-dropdown-item>
                      <el-dropdown-item @click.stop="toAdd(dataSource)" v-if="!(dataSource.reportStatus == '11' || dataSource.reportStatus == '21')"><el-button link type="primary">{{getLangLabel('WB-INDEX-RP-0019')}}</el-button></el-dropdown-item>
                      <el-dropdown-item @click.stop="UpDownDialog(dataSource,'1')" v-if="!(dataSource.onlineBtn == '0' || dataSource.reportStatus == '11' || dataSource.reportStatus == '21')">
                        <el-button link type="primary">{{getLangLabel('RP0001-108')}}</el-button>
                      </el-dropdown-item>
                      <el-dropdown-item @click.stop="handleCancelOffShelf(dataSource)" v-if="dataSource.reportStatus == '21'">
                        <el-button link type="primary">{{ getLangLabel('DATA-COMMON-0015') }}</el-button>
                      </el-dropdown-item>
                      <el-dropdown-item @click.stop="UpDownDialog(dataSource, '2')" v-if="dataSource.reportStatus == '12'">
                        <el-button link type="primary">{{getLangLabel('RP0001-109')}}</el-button>
                      </el-dropdown-item>
                      <el-dropdown-item v-if="dataSource.reportType==='1'&&dataSource.reportLangInfoList.length>1&&dataSource.manageFlag === '1'">
                        <el-button link size="small" @click="openShareDialog(dataSource)">{{getLangLabel('WB-INDEX-RP-0009')}}</el-button>
                      </el-dropdown-item>
                      <el-dropdown-item @click.stop="handleDel(dataSource)" v-if="!(dataSource.reportStatus == '12' || dataSource.reportStatus == '11' || dataSource.reportStatus == '21')">
                        <el-button link type="danger">{{getLangLabel('RP0001-47')}}</el-button>
                      </el-dropdown-item>

                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </p>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
    <!--新增/编辑报告信息配置-->
    <el-dialog v-model="reportInfoConfigVisable" @close="cancelReport" :title="getLangLabel('WB-INDEX-RP-0019')" append-to-body :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close width="760px">
      <el-form ref="basicFormRef" :model="reportInfoDada" label-suffix="" :rules="basicFormRules" label-width="180px" class="report-info-form">
        <el-form-item prop="defaultLangType" class="defalut-lang_set">
          <template #label>
            <span>{{getLangLabel('DATA-COMMON-0002')}}</span>
            <el-tooltip
              class="box-item"
              effect="dark"
              :content="getLangLabel('DATA-REPORT-1001')"
              placement="top"
            >
              <i class="iconfont icon-xinxi-quan" style="margin-left: 5px;"></i>
            </el-tooltip>
          </template>
          <el-checkbox-group v-model="langCheckList" :disabled="saveType == 'edit'">
            <el-checkbox v-for="langItem in allLangList" :label="langItem.langTitle" :value="langItem.langTitle" @change="(val:any)=>chooseLangVal(val,langItem.langTitle)"/>
          </el-checkbox-group>
          <span>
            {{getLangLabel('DATA-COMMON-0001')}}
            <el-tooltip
              class="box-item"
              effect="dark"
              :content="`${getLangLabel('DATA-COMMON-0004')}`"
              placement="top"
            >
              <i class="iconfont icon-xinxi-quan"></i>
            </el-tooltip>
          </span>
          <el-select v-model="reportInfoDada.defaultLangType" :placeholder="getLangLabel('DATA-MARKET-0002')" style="width: 120px" :disabled="saveType == 'edit'">
            <el-option v-for="item in langList" :key="item.langType" :label="item.langTitle" :value="item.langType" />
          </el-select>
        </el-form-item>
        <div class="lang-set-tabs">
          <el-tabs v-model="langVal" @tab-click="handleClick" class="index-langList">
            <el-tab-pane v-for="(el,key) in reportInfoDada.reportLangList" :key="el.langText" :label="el.langText" :name="el.langText">
              <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0020')}：`" :prop="'reportLangList.' + key + '.reportName'" :rules="basicFormRules.reportName">
                <el-input v-model="el.reportName" ></el-input>
              </el-form-item>
              <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0021')}：`" :prop="'reportLangList.' + key + '.reportDesc'" :rules="basicFormRules.reportDesc" class="tinymce-con">
                <Tinymce v-model:modelValue="el.reportDesc" :ref="`TinymceRef${formDataKey+1}`"></Tinymce>
<!--                <el-input-->
<!--                  v-model="el.reportDesc"-->
<!--                  type="textarea"-->
<!--                  :autosize="{ minRows: 4, maxRows: 8 }"-->
<!--                  maxlength="200"-->
<!--                  show-word-limit-->
<!--                  :placeholder="getLangLabel('WB-INDEX-RP-0016')"-->
<!--                  clearable-->
<!--                />-->
              </el-form-item>
            </el-tab-pane>
          </el-tabs>
        </div>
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
              :disabled="saveType=='edit'"
            >
            </el-switch>
          </div>
        </el-form-item>
        <el-form-item :label="tag1" prop="orgLabelIds" required>
          <el-tree-select
            ref="orgRef"
            v-model="reportInfoDada.orgLabelIds"
            :data="treeOrgData"
            :props="{ value: 'id', label: 'title', children: 'children' }"
            node-key="id"
            :placeholder="getLangLabel('DATA-MARKET-0002')"
            :teleported="false"
            filterable
            check-strictly
            popper-class="tree-popper"
            style="width: 100%;"
          ></el-tree-select>
      </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelReportInfo">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
          <el-button type="primary" @click="saveReport">{{getLangLabel('WB-INDEX-RP-0023')}}</el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog
      :title="getLangLabel('DATA-COMMON-0016')"
      class="publish-dialog"
      v-model="chooseLangDisable"
      @close="langModalCancel"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
      append-to-body
      width="560px"
    >

      <el-radio-group v-model="editLangVal">
        <el-radio v-for="item in reportInfoDada.reportLangList" :value="item.langType">{{item.langText}}</el-radio>
      </el-radio-group>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="langModalCancel">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
          <el-button type="primary" @click="langConfirm">{{getLangLabel('WB-INDEX-RP-0023')}}</el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog
      :title="upDownDialog.title"
      class="publish-dialog"
      v-model="upDownDialog.visible"
      @close="upDownDialogCancel"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
      width="560px"
    >
      <el-form ref="basicFormRefOnLine" :model="upDownDialog.formData" label-width="150px">
        <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0020')}：`" prop="reportName" >
          <el-input v-model="upDownDialog.data.reportName" :placeholder="getLangLabel('WB-INDEX-0084')" disabled />
        </el-form-item>
        <template v-if="upDownDialog.flag == '1'">
          <el-form-item label prop="type">
            <el-radio-group v-model="upDownDialog.formData.type">
              <el-radio value="0">{{getLangLabel('RP0001-115')}}</el-radio>
              <el-radio value="1">{{getLangLabel('RP0001-119')}}</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item :label="getLangLabel('RP0001-120')" prop="onShelfTime" v-if="upDownDialog.formData.type === '1'">
            <el-date-picker
              v-model="upDownDialog.formData.offShelfTime"
              type="date"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              :placeholder="getLangLabel('RP0001-120')"
              :disabled-date="disableDate"
              style="width: 160px;"
            />
          </el-form-item>
        </template>
        <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0015')}：`" prop="desc">
          <el-input v-model="upDownDialog.formData.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit :placeholder="getLangLabel('WB-INDEX-0084')" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="upDownDialogCancel">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
          <el-button type="primary" @click="handleOnOffShelf(upDownDialog.flag,upDownDialog.data)">{{getLangLabel('WB-INDEX-RP-0023')}}</el-button>
        </div>
      </template>
    </el-dialog>
    <select-user ref="selectRef" />
    <VersionDialog ref="versionRef" :reportInfo="currentReport" @openBasicDialog="toAdd" @refresh="init" />
  </div>
</template>
<script setup lang="ts">
import { GetUdpCategoryTree, GetMyCreateReportLang, queryServiceTagList, saveReportBasicInfoLang, delReportLang, cancelOffShelfLang, getApplyDetail, offLineLang, updateReportBasicInfoLang,copySingleAllReport} from '@/api/dataReport/report';
import { getReportBasicInfoLang } from '@/views/report/api';
import {onMounted, defineProps, ComponentInternalInstance, ref} from "vue";
import SelectUser from "./selectUser.vue";
import VersionDialog from "./versionDialog.vue";
import {ElForm, ElMessageBox} from "element-plus";
import eventBus from "@/utils/eventBus";
import useSettingsStore from '@/store/modules/settings'
import useLanguage from "@/configs/language";
import {getAllListOverallLanguageLang} from "@/api/login";
import { encrypt } from '@/utils/jsencrypt';
import Tinymce from "@/components/Tinymce/index.vue";
import {addReportStatistics} from "@/api/marketManage/marketManage";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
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
const emit = defineEmits(['delete','resizeComp']);   //事件
const router = useRouter();
const theme = computed(() => { return useSettingsStore().theme });  //主题
const activeName = ref('reports');
const tabList = [
  {
    name: 'reports',
    title: computed(()=>getLangLabel('WB-INDEX-0010')),  //标题
  }
];
const lang = localStorage.getItem('userLang')||'zh-cn';  //语言
const cardList = ref<any>([]);   //报表列表
const loading = ref(false);      //loading效果
const compWidth = ref('50%');    //每个报告长度占比
const selectRef = ref(SelectUser);  //分享弹窗
const currentReport = ref<any>({});   //当前报表数据
const versionRef = ref(VersionDialog);  //编辑弹窗元素
const reportInfoConfigVisable = ref(false);   //编辑弹窗
const basicFormRef = ref(ElForm);   //编辑弹窗表单

const treeOrgData = ref<any>([]);   //结构树
const treeBusiData = ref<any>([]);

const tag1 = ref('');
const tag2 = ref('');

const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex'; //报表详情页路由（只读模式）

//语言列表
const allLangList=ref<any>([]);
const langList=ref<any>([]);
const langVal=ref('');
const langCheckList=ref([lang === 'zh-cn'?'中文': 'Chinese']);


const reportInfoDada=ref<any>(
  {
    langList: [],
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
    orgLabelIds: '',
    orgLabel: '',
    defaultLangType:'',
    reportLangList:[]
  }
);
const reportTypeName = ref(`${getLangLabel('WB-INDEX-RP-0034')}`);//'有版本'
const basicFormRules = ref({
  defaultLangType: [{ required: true, message: `${getLangLabel('DATA-COMMON-0003')}` }],
  reportName: [{ required: true, message: `${getLangLabel('WB-INDEX-RP-0035')}`, trigger: 'blur' }],
  reportDesc: [{ required: true, message: `${getLangLabel('WB-INDEX-RP-0036')}`, trigger: 'blur' }],
  reportType: [{ required: true, message: `${getLangLabel('WB-INDEX-RP-0037')}`, trigger: 'blur' }],
  //cycleValue: [{ required: true, message: `${getLangLabel('WB-INDEX-RP-0038')}`, trigger: 'blur' }],
  reportVersion2: [{ required: false, message: `${getLangLabel('WB-INDEX-RP-0039')}`, trigger: 'blur' }],
  orgLabelIds: [{ required: true, message: getLangLabel('DATA-COMMON-0036'),trigger: 'blur' }],
});  //表单校验

const upDownDialog = ref<any>({
  flag: '',
  title: '',
  data: {},
  visible: false,
  formData: {}
});
const saveLoading = ref(false);  //保存
const saveType = ref('');
const chooseLangDisable=ref(false);
const editLangVal=ref('');

/**禁用事件范围 */
const disableDate = (time:any) => {
  return time.getTime() <= new Date().getTime();
}
/**取报告管理列表的多语言版本 */
const init = async() => {
  loading.value = true;
  await GetMyCreateReportLang({'pageNum':1,'pageSize': 9999}).then((res:any) => {
    cardList.value = res.rows;
  }).catch(err => {
    console.log(err);
  }).finally(() => {
    loading.value = false;
  });
}
/**启用停用 */
const chooseLangVal= (val:any,title:string)=>{
  console.log(val,title,saveType.value,'==========chooseLangVal');
  if(saveType.value==='edit'){
    if(reportInfoDada.value.reportLangList.length>0){
      reportInfoDada.value.reportLangList.forEach((item:any,key:number)=>{
        if(!val){
          if(item.langText===title){

            // 有取消选中的项，弹出确认框
            ElMessageBox.confirm(getLangLabel('DATA-COMMON-0077'), getLangLabel('RP0001-33'), {
              confirmButtonText: getLangLabel('RP0001-92'),
              cancelButtonText: getLangLabel('RP0001-36'),
              type: 'warning'
            }).then(() => {
              // 用户点击确定，更新临时值
              reportInfoDada.value.reportLangList.splice(key,1);
              reportInfoDada.value.defaultLangType = reportInfoDada.value.reportLangList[reportInfoDada.value.reportLangList.length-1].langType;
            }).catch(() => {
              // 用户点击取消，恢复之前的选中状态
              langCheckList.value.push(item.langText);
              langList.value = [];
              langCheckList.value.forEach(item => {
                let obj = allLangList.value.find((el:any) => el.langTitle == item);
                langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
              })
            })
          }
        } else {
          edidFormData(title)
        }
      })
    } else {
      if(val){
        console.log('zou')
        edidFormData(title)
      }
    }
    //addFromData(newVal)
    return
  }
}

//编辑的语言内容
const edidFormData=async (val:string)=>{

  const fromDefaultData= {
    reportName: '',
    reportDesc: '',
    langText: '',
    langType:'',
  }

  fromDefaultData.langText=val;
  fromDefaultData.langType=allLangList.value.find((el:any)=>el.langTitle==val)?.langType;
  reportInfoDada.value.reportLangList.push(fromDefaultData);
}
/**改变每个报表所占宽度的百分比 */
const changeCompWidth = () => {
  const width = Number(props.width);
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
// const getReporInfo=(list:any)=>{
//   let obj:any = {};
//   list && list.reportLangList?.forEach((item:any)=>{
//     if(item.langText === langVal.value){
//       obj = JSON.parse(JSON.stringify(item));
//     }
//   })
//   return obj
// }
const handleDelete = () => {
  newFileTag.value = '';
  emit('delete',props.info.i);
}
const newFileTag = ref('')
/**创建报告 */
const toAdd = async(data:any,newFile = '') => {
  reportInfoDada.value.reportLangList = [];
  newFileTag.value = newFile || ''
  saveType.value = data !== '' ? 'edit':'add';
  console.log(saveType.value,'saveType.value')
  let obj : any = {};

  if(data) {
    let res = await getReportBasicInfoLang({langConfigId: data.langConfigId, queryType: '1'});
    if(res.code == 200) {
      obj = JSON.parse(JSON.stringify(res.data));
      reportInfoDada.value = {
        reportId: obj?.reportId,
        reportName: obj?.reportName,
        reportDesc: obj?.reportDesc,
        cycleType: obj?.cycleType,
        reportType: obj?.reportType,
        cycleValue:obj?.cycleValue,
        marketShow: obj?.marketShow,
        ownerByName: obj?.ownerByName,
        butlerByName: obj?.butlerByName,
        orgLabelIds: obj?.orgLabelIds,
        orgLabel: obj?.orgLabel,
        ownerBy:obj?.ownerBy,
        defaultLangType:obj?.defaultLangType,
        butlerBy:obj?.butlerBy,
        reportLangList:obj?.reportLangList,
      };
    }
  }

  if(saveType.value=='add'){
    reportInfoDada.value.reportType = '0';
    reportInfoDada.value.defaultLangType = '0';
    langCheckList.value = [lang === 'zh-cn'?'中文': 'Chinese'];
    langVal.value=langCheckList.value[0];
    langList.value = [];
    langCheckList.value.forEach(item => {
      let obj = allLangList.value.find((el:any) => el.langTitle == item);
      langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
    })
    addFromData(langCheckList.value)
  }
  if(saveType.value=='edit'){
    reportInfoDada.value.langConfigId= data.langConfigId;
    if(reportInfoDada.value.reportLangList.length>0){
      let langCheckArray=[] as any;
      reportInfoDada.value.reportLangList.forEach((item:any,key:number)=>{
        langCheckArray.push(item.langText);
      })

      nextTick(()=>{
        langCheckList.value=langCheckArray;
        langVal.value=langCheckList.value[0];
        langList.value = [];
        langCheckList.value.forEach(item => {
          let obj = allLangList.value.find((el:any) => el.langTitle == item);
          langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
        })
        console.log('langCheckList.value[0]---',langCheckList.value[0],'langVal.value--',langVal.value)
      })
    }
  }

  console.log('basicForm.value---',reportInfoDada.value,obj)
  reportInfoDada.value.orgLabelIds = obj?.orgLabelId ? obj.orgLabelId:'';
  reportInfoDada.value.orgLabel = obj?.orgLabel ? obj.orgLabel:'';
  reportInfoConfigVisable.value = true;

  //记录操作日志
  addReportStatistics({busiId:'',cycleId:'',opType:'1'});
}

/**上架 */
const UpDownDialog = async (row: any, flag: any) => {
  newFileTag.value = ''
  if(flag == '2') {
    //下架弹框
    // upDownDialog.value.title = '报告下架';
    // upDownDialog.value.flag = '2';
    // upDownDialog.value.formData.type = '0';
    // upDownDialog.value.data.reportName = row?.reportName;
    // upDownDialog.value.data.langConfigId = row?.langConfigId;
    // upDownDialog.value.visible = true;
    //await proxy?.$modal.confirm(getLangLabel('DATA-COMMON-0078'));

    ElMessageBox.confirm(
      getLangLabel("DATA-COMMON-0078"),
      getLangLabel("RP0001-131"),
      {
        confirmButtonText: getLangLabel("RP0001-92"), // 修改确定按钮的文字
        cancelButtonText:getLangLabel("RP0001-36"), // 修改取消按钮的文字
        closeOnClickModal: false,
      }
    )
      .then(async () => {
        await offLineLang({'confirmType':'2','langConfigId':row.langConfigId});
        init();
        proxy?.$modal.msgSuccess(getLangLabel('DATA-COMMON-0079'));
      })
      .catch(() => {
        // catch error
      })


  }else {
    //await proxy?.$modal.confirm(getLangLabel('DATA-COMMON-0064'));

    ElMessageBox.confirm(
      getLangLabel("DATA-COMMON-0064"),
      getLangLabel("RP0001-131"),
      {
        confirmButtonText: getLangLabel("RP0001-92"), // 修改确定按钮的文字
        cancelButtonText:getLangLabel("RP0001-36"), // 修改取消按钮的文字
        closeOnClickModal: false,
      }
    )
      .then(async () => {
        await offLineLang({'confirmType':'1','langConfigId':row.langConfigId});
        init();
        proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-0066'));
      })
      .catch(() => {
        // catch error
      })


  }
}
/**商家弹窗关闭 */
const upDownDialogCancel = () => {
  upDownDialog.value.flag = '';
  upDownDialog.value.title = '';
  upDownDialog.value.data = {};
  upDownDialog.value.formData = {};
  upDownDialog.value.visible = false;
}
// 上下架操作
const handleOnOffShelf = async (flag: string, row?: any) => {
  //flag == '0' ? await proxy?.$modal.confirm(`确认提交“${row.reportName}”上架申请？`) : flag == '1' ? await proxy?.$modal.confirm(`报告下架后数据市场将不再展现该报告，同时已订阅的报告也不可查看，确认下架吗？`) : await proxy?.$modal.confirm(`确认取消下架？`) ;
  const res =  await offLineLang({
    'langConfigId': row.langConfigId,
    'offLineTime': upDownDialog.value.formData.offLineTime,
    'confirmType': flag
  });
  if (res.code==200) {
    init();
    //flag == '0' ? proxy?.$modal.msgSuccess('上架成功') : flag == '1' ? proxy?.$modal.msgSuccess('下架成功') : proxy?.$modal.msgSuccess('取消下架成功') ;
    upDownDialogCancel();
  }
};
/**取消下架*/
const handleCancelOffShelf = async (row: any) => {
  newFileTag.value = ''
  try {
    // 初始化
    const result = await getApplyDetail({ reportLangConfigId:row.langConfigId });
    let msg = row.reportName + getLangLabel('DATA-COMMON-0061')+'?';
    if ( result.data.offLineTime) {
      msg = row.reportName + getLangLabel('DATA-COMMON-0062') + result.data.offLineTime + getLangLabel('DATA-COMMON-0063')+'?';
    }
    const res = await proxy?.$modal.confirm(msg);
    if (res) {
      const response = await cancelOffShelfLang({
        langConfigId: row.langConfigId
      });
      if (response.code === 200) {
        init();
      }
    }
  } catch (error) {
    console.error('Error in handleCancelOffShelf:', error);
  }
};
// 删除
const handleDel = async (row?: any) => {
  await ElMessageBox.confirm(`${getLangLabel('RP0001-132')}“${row.reportName}”${getLangLabel('RP0001-133')}？`, getLangLabel('RP0001-131'), {
    confirmButtonText:getLangLabel('RP0001-92'),
    cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),
    type: 'warning'
  })
  await delReportLang({langConfigId: row.langConfigId});
  init();
  proxy?.$modal.msgSuccess(getLangLabel('RP0001-130'));
};
const openShareDialog = (data:any) => {
  newFileTag.value = ''
  exitFullscreen();
  currentReport.value = data;
  selectRef.value.show(currentReport.value.langConfigId,'report');

  //记录操作日志
  // addReportStatistics({busiId:currentReport.value.langConfigId,cycleId:'',opType:'3'});
}
/**编辑 */
const openVersionDialog = (data:any,currentList:any) => {
  console.log('编辑返回来的data---',data,currentList)
  if ('1' === data.reportType) {
    currentReport.value = currentList ? currentList : data.reportLangInfoList[0];
    const encryptParams:any = encrypt(JSON.stringify({
      reportId: currentReport.value.reportId,
      cycleId: currentReport.value.cycleId,
      langConfigId: data.langConfigId,
      saveType:'edit',
      langType: currentReport.value.langType,
      from: 'workspace'
    }));
    //记录操作日志
    addReportStatistics({busiId:data.langConfigId,cycleId:'',opType:'2'});
    router.push({ path: `/report/edit`, query: { p: encryptParams}})
  } else {
    currentReport.value = data;
    exitFullscreen();
    versionRef.value.show();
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
/**保存报告 */
const saveReport=()=>{
  if(langCheckList.value.length==0) {
    proxy?.$modal.msgError(getLangLabel('DATA-COMMON-0054'));
    return;
  }

  reportInfoDada.value.labelList = langCheckList.value;
  basicFormRef.value.validate(async (valid: boolean) => {
    if(!valid){
      proxy?.$modal.msgError(getLangLabel('DATA-COMMON-0076'));
      saveLoading.value = false;
    }

    if (valid) {
      saveLoading.value = true;
      let org_nodes = reportInfoDada.value.orgLabelIds;
      let orgIdList:any = [];
      let idPath = treeFindPath(treeOrgData.value, data => data.id === org_nodes, "id",['1']);
      orgIdList.push(idPath?.toString()?.replace(/,/g,'/'));
      reportInfoDada.value.orgLabel = orgIdList?.toString();
      reportInfoDada.value.cycleLangType = reportInfoDada.value.defaultLangType;

      if(saveType.value == 'add' && langCheckList.value.length > 1) {
        saveLoading.value = false;
        reportInfoConfigVisable.value = false;
        chooseLangDisable.value=true;
        editLangVal.value = reportInfoDada.value.reportLangList[0].langType;
      } else {
        const res = newFileTag.value === 'newFile' ? await copySingleAllReport(reportInfoDada.value) : (saveType.value == 'edit' ? await updateReportBasicInfoLang(reportInfoDada.value) : await saveReportBasicInfoLang(reportInfoDada.value));
        if (res.code == 200) {
          proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-RP-0042'));
          saveLoading.value = false;
          reportInfoConfigVisable.value = false;
          init();
          if(saveType.value == 'add') {
            const {langConfigId,cycleLangId,id,cycleId} = res.data;
            const encryptParams:any = encrypt(JSON.stringify({
              reportId: id,
              cycleId,
              langConfigId,
              saveType:'edit',
              cycleLangId,
              langType:reportInfoDada.value.reportLangList[0].langType,
              reportType: reportInfoDada.value.reportType,
              from: 'workspace'
            }));
            router.push({ path: `/report/edit`, query: { p: encryptParams}})
          }
        } else {
          init()
          saveLoading.value = false;
        }
      }
    }
  });
}
/**新增编辑保存 */
const langConfirm=async()=>{
  reportInfoDada.value.cycleLangType = editLangVal.value;
  const res = await saveReportBasicInfoLang(reportInfoDada.value);
  if (res.code == 200) {
    init();
    const {langConfigId,cycleLangId,id,cycleId} = res.data;
    const encryptParams:any = encrypt(JSON.stringify({
      reportId: id,
      cycleId,
      langConfigId,
      saveType:'edit',
      cycleLangId,
      langType:editLangVal.value,
      reportType: reportInfoDada.value.reportType,
      from: 'workspace'
    }));
    router.push({ path: `/report/edit`, query: { p: encryptParams}})
  }
}
/**新增编辑取消 */
const langModalCancel=()=>{
  chooseLangDisable.value=false;
}
/**新增编辑弹窗关闭 */
const cancelReport = () => {
  reportInfoConfigVisable.value = false;
}
/**新增编辑取消 */
const cancelReportInfo=()=>{
  reportInfoConfigVisable.value = false;
}
const handleVisible = (visible:any) => {
  if (visible) {
    exitFullscreen();
  }
};
/**退出全屏 */
const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}
/**反馈 */
const showFeedback = () => {
  eventBus.emit('showFeedbackDialog', {moduleId : '1'});
};
/**标题头 */
const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag1.value = res.data[1].title;
    tag2.value = res.data[0].title;
  }
};

const initTreeList = async (id:any) => {
  const res = await GetUdpCategoryTree({parentId: id});
  console.log(res, 'res');
  if (res.code == 200) {
    //目前最多三级还可以这么判断 层级多需要递归
    let newData = JSON.parse(JSON.stringify(res.data));
    if(id == '0') treeBusiData.value = newData;
    if(id == '1') treeOrgData.value = newData;
  };
};
//切换语言tab
const handleClick=(tab:any, event:any)=> {
  console.log('切换语言tab---',tab, event);
}
const addFromData=(newVal:any)=>{
  //reportInfoDada.value.reportLangList=[];
  // 勾选后又取消勾选 把不存在的语言项删除 只保留目前勾选的数据
  reportInfoDada.value.reportLangList.forEach((item:any,key:any)=>{
    if(!newVal.includes(item.langText)) {
      reportInfoDada.value.reportLangList.splice(key,1);
    }
  });
  newVal.forEach((item:any,k:number)=>{
    //添加的from内容 根据选中语言选择
    const fromDefaultData= {
      reportName: '',
      reportDesc: '',
    }
    if(reportInfoDada.value.reportLangList.findIndex((el:any)=>el.langText==item)==-1) {
      reportInfoDada.value.reportLangList.push(fromDefaultData);
    }
    reportInfoDada.value.reportLangList[k].langText=item;
    reportInfoDada.value.reportLangList[k].langType=allLangList.value.find((el:any)=>el.langTitle==item)?.langType;
  })

  console.log('reportInfoDada.value.reportLangList---!!!!!!!',reportInfoDada.value.reportLangList);
}
const getAllLanges=async()=>{
  const res = await getAllListOverallLanguageLang();
  if(res.code==200){
    allLangList.value=res.data;
  }
}
/**报表地址 */
const openReportUrl = (data:any) => {
  const { reportId, cycleId, cycleValue, langConfigId, langType } = data;
  const params = encrypt(JSON.stringify({
    reportId: reportId,
    cycleId: cycleId,
    cycleValue: cycleValue,
    langConfigId: langConfigId,
    queryType: '1',
    langType: langType,
    saveType:'see',
    form:'dataMark'
  }));
  const href = router.resolve({
    path: `/viewReport/see`,
    query: { p: params}
  }).href;
  window.open(href, "_blank");
};

//监听选择几种语言
watch(()=>langCheckList.value,(newVal,oldVal)=>{
  console.log('监听到变化了langCheckList吗',newVal,'saveType.value--',saveType.value)
  langList.value = [];
  langCheckList.value = newVal;
  langVal.value = newVal[0];
  langCheckList.value.forEach(item => {
    let obj = allLangList.value.find((el:any) => el.langTitle == item);
    langList.value.push({langType: obj?.langType, langTitle: obj?.langTitle});
  })
  if(langList.value.length == 0){
    reportInfoDada.value.defaultLangType = '';
  }
  if(saveType.value==='add') {
    reportInfoDada.value.defaultLangType = allLangList.value.find((el:any) => el.langTitle == langVal.value)?.langType;
  }
  if(saveType.value==='edit'){
    return;
  }
  if(saveType.value==='add') {
    addFromData(newVal)
  }
}, { immediate: true, deep: true })

watch(() => reportInfoDada.value.reportType, (newVal) => {
  reportTypeName.value = newVal === '0' ? getLangLabel('WB-INDEX-RP-0034') : getLangLabel('WB-INDEX-RP-0044');
  // if(newVal !== '0') {
  //   basicFormRef.value.clearValidate(['cycleValue']);
  //   basicFormRules.value.cycleValue = [{ required: false, message: getLangLabel('WB-INDEX-RP-0038'), trigger: 'blur' }];
  // }
}, { immediate: true });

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

onMounted(async() => {
  initTagName();
  await initTreeList('1');
  if(props.parentRowHeight) {
    if((props.parentRowHeight * 4 + 27) - 130 < 125) {
      let num = Math.floor(255 / (props.parentRowHeight + 9));
      num = (props.parentRowHeight * num + 27) - 130 < 125  ? num + 1 : num;
      emit('resizeComp', {h: num});
    }else {
      emit('resizeComp', {h: 4});
    }
  }
  await getAllLanges();
  init();
  changeCompWidth();
})
</script>
<style lang="scss">
@import '@/assets/styles/variables.module.scss';
.dropdown-menu {
  min-width: 100px;
  border: none !important;
  border-radius: 5px;
  box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.16) !important;
  .el-dropdown-menu__item {
    padding: 5px 16px !important;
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
.tinymce-con{
  .tox-tinymce{
    height: 90px!important;
  }
  .el-form-item__content{
    div:nth-child(1){
      width:100%;
    }
  }
  .tox-editor-header{
    display: none;
  }
  .tox-edit-area{
    height: 100%;
  }
  iframe body{
    font-size:14px;
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.el-dropdown {
  vertical-align: middle;
  margin-left: 8px;
}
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
    height: calc(100% - 32px);
    overflow-y: auto;
    overflow-x: hidden;
    margin-top: 16px;
    .card-list-item {
      display: inline-block;
      height: 125px;
      padding: 0;
      margin-top: 16px;
      &:first-child {
        margin-top: 0;
      }

      // 卡片图片区域
      .card-list_img-pos {
        position: relative;
        width: 220px;
        height: 124px;
        display: inline-block;
        vertical-align: top;
        background-color: #EDF2F5;
        border: none;
        border-radius: 4px;
        cursor: pointer;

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

      // 卡片内容区域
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
          cursor: pointer;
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
          display: flex;
          align-items: center;
          margin: 6px 0;
          .el-button+.el-button {
            margin-left: 8px;
          }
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
  top: 18px;
  z-index: 99999;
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

.lang-set-tabs {
  :deep(.el-tabs .el-tabs__active-bar){height: 2px!important;}
  :deep(.el-tabs__content){
    margin-top: 15px;
  }
  :deep(.el-tabs__item) {
    padding: 0 20px !important;
  }
}

.defalut-lang_set{
  display: flex;

  :deep(.el-form-item__label){
    margin-left: 20px;
    width: auto!important;
  }
  .iconfont{
    color: var(--el-color-primary);
    margin: 0 5px 0 0px;
  }
  .el-checkbox:last-of-type {
    margin-right: 30px;
  }
}

.custom-tabs-label {
  .el-button {
    margin-left: 12px;
  }
}

.report-info-form {
  :deep(.el-tabs__item) {
  padding: 0 20px !important;
  &.is-active {
    background: rgba(255, 255, 255, 0) !important;
    border-radius: 0;
    border-bottom: 2px solid var(--el-color-primary) !important;
  }
}
}

.index-langList{
  :deep(.el-tabs__content){
    margin-bottom:10px;
    background: #fdfdfd;
    padding-top: 20px;
  }
  :deep(.el-tabs__header){
    margin: 0;
  }
}
</style>


