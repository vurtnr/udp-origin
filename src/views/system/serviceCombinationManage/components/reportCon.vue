<template>
<div class="combination-report">
  <el-form :model="formData" :rules="formRules" ref="addFormRef" label-width="180px" class="form-dom">
    <div class="defalut-lang_set">
      <el-form-item label="支持语言：" required>
      <el-checkbox-group v-model="langCheckList">
        <el-checkbox  v-for="langItem in allLangList" :label="langItem.langTitle" :value="langItem.langTitle"  @change="(val:any)=>chooseLangVal(val,langItem.langTitle)"/>
      </el-checkbox-group>
      </el-form-item>
      <el-form-item label="默认语言">
        <el-tooltip
          class="box-item"
          effect="dark"
          content="当用户访问系统时指定的语言未配置时，将按默认语言进行显示！"
          placement="top"
        >
          <i class="iconfont icon-xinxi-quan"></i>
        </el-tooltip>

        <el-select v-model="formData.defaultLangType" placeholder="请选择" clearable style="width: 380px">
          <el-option v-for="item in langList" :key="item.langType" :label="item.langTitle" :value="item.langType" />
        </el-select>
      </el-form-item>
    </div>
      <div class="tab-lang-con">
        <el-tabs v-model="langVal"  class="index-langList">
          <el-tab-pane  v-for="(combinationLangList,key) in formData.combinationLangList" :label="combinationLangList.langText" :name="combinationLangList.langText">
              <el-form-item label="组合名称" :prop="'combinationLangList.'+key+'.combinationName'" :rules="formRules.combinationName">
                <el-input v-model="combinationLangList.combinationName" placeholder="请输入" maxlength="200" show-word-limit clearable style="width: 570px" />
              </el-form-item>
            <el-form-item label="组合介绍"  :prop="'combinationLangList.'+key+'.combinationDesc'"  :rules="formRules.combinationDesc"  class="tinymce-con">
              <Tinymce v-model:modelValue="combinationLangList.combinationDesc" :ref="`TinymceRef${key+1}`"></Tinymce>
<!--              <el-input-->
<!--                v-model="combinationLangList.combinationDesc"-->
<!--                type="textarea"-->
<!--                :autosize="{ minRows: 4, maxRows: 8 }"-->
<!--                maxlength="200"-->
<!--                show-word-limit-->
<!--                placeholder="请输入"-->
<!--                clearable-->
<!--                style="width: 570px"-->
<!--              />-->
            </el-form-item>
          </el-tab-pane>
        </el-tabs>
      </div>
    <el-form-item :label="labelList[0]?.title"  prop="busiLabel" :rules="[{required: true, message: labelList[0]?.title+'不能为空', trigger: 'blur'}]">
      <el-tree-select
        ref="busiRef"
        v-model="formData.busiLabel"
        :data="treeBusiData"
        :props="{ value: 'path', label: 'title', children: 'children' }"
        node-key="path"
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
        style="width: 528px;margin-right: 10px;"
      ></el-tree-select>
      <span>({{ formData.busiLabel.length }}/5)</span>
    </el-form-item>
    <el-form-item label="数据市场可见" prop="marketShow">
      <el-radio-group v-model="formData.marketShow">
        <el-radio label="0">默认可见</el-radio>
        <el-radio label="1">授权可见</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item label="是否需业务对接人审批" prop="needApprove">
      <el-tooltip
        class="box-item"
        effect="dark"
        content="注:无需业务对接人审批，bpm系统中将直接流转到系统管理员审批"
        placement="top"
      >
        <i class="iconfont icon-xinxi-quan mar10"></i>
      </el-tooltip>
      <el-radio-group v-model="formData.needApprove">
        <el-radio value="0">否</el-radio>
        <el-radio value="1">是</el-radio>
      </el-radio-group>
    </el-form-item>
    <div style="display: flex;">
      <el-form-item label="数据管家" prop="butlerName" >
        <el-autocomplete
          v-model="formData.butlerName"
          :fetch-suggestions="searchCharge"
          :trigger-on-focus="false"
          value-key="nickName"
          clearable
          style="width: 570px"
          placeholder="请输入姓名或工号"
          @select="handleChargeSelect"
        />
      </el-form-item>
<!--      <el-form-item label="天讯号" prop="butlerTx" class="half-width">
        <el-input v-model="formData.butlerTx"  maxlength="50" show-word-limit clearable style="width: 570px" />
      </el-form-item>-->
    </div>
    <div style="display: flex;">
      <el-form-item label="业务对接人" prop="ownerName">
        <el-autocomplete
          v-model="formData.ownerName"
          :fetch-suggestions="searchCharge"
          :trigger-on-focus="false"
          value-key="nickName"
          clearable
          style="width: 570px"
          placeholder="请输入姓名或工号"
          @select="handleOriginCreateSelect"
        />
      </el-form-item>
<!--      <el-form-item label="天讯号" prop="ownerTx" class="half-width">
        <el-input v-model="formData.ownerTx"  maxlength="50" show-word-limit clearable style="width: 570px" />
      </el-form-item>-->
    </div>
    <el-form-item label="关联报表" prop="refBusiList" class="relate-report">
      <div class="draggable">
        <el-button type="primary" class="add-report" @click="openRelateReport">添加</el-button>
        <el-table
          ref="contentFormRef"
          :height="440"
          row-key="langConfigId"
          tooltip-effect="dark myTooltips"
          :data="formData.refBusiList"
        >
          <el-table-column label="报表名称" prop="busiName" min-width="180px" show-overflow-tooltip>
            <template #default="scope">
              <el-tooltip class="box-item" effect="dark" placement="top" v-if="scope.row.busiName && scope.row.busiName.length > 10">
                <template #content>
                  <span style="display: inline-block;max-width: 300px;">{{ scope.row.busiName }}</span>
                </template>
                <span @click="handleDetail(scope.row)" style="color: var(--el-color-primary);cursor: pointer;">
                {{ scope.row.busiName.slice(0, 10) + '...' }}
              </span>
              </el-tooltip>
              <span v-else @click="handleDetail(scope.row)" style="color: var(--el-color-primary);cursor: pointer;">
              {{ scope.row.busiName }}
            </span>
            </template>
          </el-table-column>
          <el-table-column label="原报表路径" prop="originPath" min-width="200px" show-overflow-tooltip>
            <template #default="scope">
              <span>{{!!scope.row.originPath?scope.row.originPath:'-'}}</span>
            </template>
          </el-table-column>
          <el-table-column label="开发工具" prop="sourceTypeText" />
          <el-table-column label="类型" prop="busiType" min-width="90px" >
            <template #default="scope">
              <span>{{scope.row.busiType==='0'?'报告':'报表'}}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" prop="serviceStatus" width="100">
            <template #default="scope">
              <dict-tag :options="active_status" :value="scope.row.busiStatus" />
            </template>
          </el-table-column>
          <el-table-column label="标签" prop="busiLabelNameNoPath" min-width="180" show-overflow-tooltip>
            <template #default="scope">
              <template v-if="scope.row.busiLabelNameNoPath != null && scope.row.busiLabel != null">
                <span v-for="(item,index) in scope.row.busiLabelNameNoPath.split(',')" :key="index">
                  <el-tooltip placement="top" popper-class="anchor-tip">
                    <template #content>
                      <p>{{scope.row.busiLabelNameNoPath.split(',')[index]}}</p>
                    </template>
                    <span>{{item}}<el-divider direction="vertical" v-show="index !== scope.row.busiLabelNameNoPath.split(',').length-1" /></span>
                  </el-tooltip>
                </span>
              </template>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="业务对接人" prop="ownerName" min-width="140" show-overflow-tooltip />
          <el-table-column label="更新人" prop="updateUserName" min-width="160" show-overflow-tooltip />
          <el-table-column label="上架时间" prop="onlineTime" min-width="180px" />
          <el-table-column fixed="right" label="操作">
            <template #default="scope">
            <div class="operate-btn">
              <el-button link type="danger" @click="delCombinationList(scope.row)">删除</el-button>
              <span class="icon iconfont icon-u1702"></span>
            </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-form-item>
  </el-form>
  <div class="reports-btn-group">
    <el-button @click="cancle">取消</el-button>
    <el-button type="primary" @click="confirmSave">确定</el-button>
  </div>
  <Modal v-model:visible="chooseReportVisible" title="关联报表" :footer="null" centered :width="1200" :bodyStyle="{'overflow-y':'auto'}" destroyOnClose :maskClosable="false">
    <related-reports @closeModal="closeModal" @selectedList="selectedList" :selectedItem="formData.refBusiList"/>
  </Modal>
</div>
</template>
<script setup lang="ts">
import { getAllLangCon } from '@/api/login';
import {ElForm, ElMessage, ElMessageBox} from "element-plus";
import Sortable from 'sortablejs';
import {getIndexRootCategory, getListUser} from "@/api/dataIndex";
import {ComponentInternalInstance, ref} from "vue";
import {getIndexTree} from "@/api/classes";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import relatedReports from "./relatedReports.vue"
import {openWindowInBrowser} from "@/utils";
import {addCombinationInfo, updateCombinationInfo,queryServiceTagList} from "@/api/dataReport/report"

import _ from 'lodash';

const route = useRoute();
import router from '@/router';
import {delCombinationInfo, getCombinationDetail, getDgCategoryList} from "@/api/marketManage/marketManage";
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue";
import Tinymce from "@/components/Tinymce/index.vue";
const props = defineProps(['manageData'])
const emits = defineEmits(['closeDrawer'])
//语言列表
const allLangList=ref<any>([]);
const langList=ref<any>([]);
const langVal=ref('');
const langCheckList=ref(['中文']);

const lang = localStorage.getItem('userLang')||'zh-cn';

const labelList = ref<any>([]);//选择的标签
const treeBusiData = ref<any>([]);//标签树的内容

const addFormRef= ref(ElForm);

const active_status = ref([
  {
    value: '00',
    label: '未上架'
  },
  {
    value: '12',
    label: '上架'
  },
  {
    value: '11',
    label: '上架中'
  },
  {
    value: '22',
    label: '下架'
  },
  {
    value: '21',
    label: '下架中'
  }
]);

//添加关联报表弹窗
const chooseReportVisible=ref(false)

const data = reactive<any>({
  formData:{
    defaultLangType:'',//默认语言
    combinationLangList:[],//多语言列表
    chargeBy:'',
    chargeDept:'',
    butlerId:'',//管家
    originCreateBy:'',
    originCreateDept:'',
    ownerName: '',
    butlerName:'',
    ownerId:'',//报表ower
    ownerTx:'',//报表ower 天讯号
    butlerTx:'',//管家 天讯号
    marketShow:'',//数据市场是否可见
    busiLabel:[],
    needApprove:'',//是否需要owner审批
    refBusiList:[],//关联的报表
  },
  formRules: {
    combinationName: [{ required: true, message: '组合名称不能为空', trigger: 'blur' }],
    combinationDesc: [{ required: true, message: '组合介绍不能为空', trigger: 'blur' }],
    ownerName:[{ required: true, message: 'owner不能为空' }],
    marketShow:[{ required: true, message: '数据市场可见不能为空', trigger: 'blur' }],
    refBusiList:[{ required: true, message: '关联报表不能为空', trigger: 'blur' }],
    needApprove: [{ required: true, message: '请选择是否需owner审批' }],
  },
});
const { formData, formRules } = toRefs(data);

//管家选择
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
const handleChargeSelect = (item: any) => {
  console.log("用户选择的：", item);
  formData.value.chargeName = item.nickName;
  formData.value.chargeDept = item.deptId;
  formData.value.butlerId = item.userId;
}
// const indexChargeBlur = () => {
//   formData.value.butlerName = formData.value.chargeName;
//   formData.value.butlerId = formData.value.butlerId;
// }

//报表ower
const handleOriginCreateSelect = (item: any) => {
  console.log("用户选择的：", item);
  formData.value.nickName = item.nickName;
  formData.value.originCreateDept = item.deptId;
  formData.value.ownerId = item.userId;
}
const indexOriginCreateBlur = () => {
  formData.value.ownerName = formData.value.nickName;
  formData.value.ownerId = formData.value.ownerId;
}

//获取所有语言
const getAllLanges=async()=>{
  const res = await getAllLangCon();
  if(res.code==200){
    allLangList.value=res.data;
    console.log('获取路由--',route.params.id)
  }
}

//添加中英文选择对应内容
const addFromData=async (newVal:any)=>{
  formData.value.combinationLangList.forEach((item:any,key:any)=>{
    if(!newVal.includes(item.langText)) {
      formData.value.combinationLangList.splice(key,1);
    }
  });
  newVal.forEach((item:any,k:number)=>{
    //添加的from内容 根据选中语言选择
    const fromDefaultData= {
      combinationName: '',
      combinationDesc:''
    }
    if(formData.value.combinationLangList.findIndex((el:any)=>el.langText==item)==-1) {
      formData.value.combinationLangList.push(fromDefaultData);
    }
    formData.value.combinationLangList[k].langText = item;
    formData.value.combinationLangList[k].langType = allLangList.value.find((el:any)=>el.langTitle==item)?.langType;
  })
}

//监听选择几种语言
watch(()=>langCheckList.value,(newVal,oldVal)=>{
  langList.value = [];
  langCheckList.value=newVal;
  langVal.value=newVal[0];
  langCheckList.value.forEach(item => {
    let obj = allLangList.value.find((el:any) => el.langTitle == item);
    langList.value.push({langType: obj?.langType, langTitle: obj?.langTitle});
  })
  if(langList.value.length == 0){
    formData.value.defaultLangType = '';
  }
  if(!!route.query.langConfigId){
    langVal.value = langCheckList.value[0];
  } else {
    formData.value.defaultLangType = allLangList.value.find((el:any) => el.langTitle == langVal.value)?.langType;
  }
  if(!route.query.langConfigId) {
    addFromData(newVal)
  }
}, { immediate: true, deep: true })

//编辑的语言内容
const edidFormData=async (val:string)=>{
  console.log('编辑添加的val和k====',val)

  const fromDefaultData= {
    defaultLangType:'',//默认语言
    combinationLangList:[],//多语言列表
    chargeBy:'',
    chargeDept:'',
    butlerId:'',//管家
    originCreateBy:'',
    originCreateDept:'',
    butlerName:'',
    ownerId:'',//报表ower
    ownerTx:'',//报表ower 天讯号
    butlerTx:'',//管家 天讯号
    marketShow:'',//数据市场是否可见
    busiLabel:[],
    needApprove:'',//是否需要ower审批
    refBusiList:[],//关联的报表
    langText:"",
    langType:'',
  };
  fromDefaultData.langText=val;
  fromDefaultData.langType = allLangList.value.find((el:any)=>el.langTitle==val)?.langType;
  formData.value.combinationLangList.push(fromDefaultData);
}

//选择语言逻辑处理
const chooseLangVal= (val:any,title:string)=>{
  if(route.params.type==='edit'){
    if(formData.value.combinationLangList.length>0){
      formData.value.combinationLangList.forEach((item:any,key:number)=>{
        if(!val){
          if(item.langText===title){
            // 有取消选中的项，弹出确认框
            ElMessageBox.confirm(`删除后，该语言下配置的报告内容将同步删除，是否确定删除？`, '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
              // 用户点击确定，更新临时值

              formData.value.combinationLangList.splice(key,1);
              formData.value.defaultLangType = formData.value.combinationLangList[formData.value.combinationLangList.length-1].langType;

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
        }
        else{
          edidFormData(title)
        }
      })
    }
    else{
      console.log('进到添加了吗--')
      if(val){
        edidFormData(title)
      }
    }
    //addFromData(newVal)
    return
  }
}

//标签
const initLabelList = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    labelList.value = res.data;
  }

};

//标签树内容
const initTreeBusiData = async () => {
  const res = await getDgCategoryList({id:0});
  console.log(res, 'res');
  if (res.code == 200){
    //let newData = JSON.parse(JSON.stringify(res.data))[0].children;
    res.data.forEach(item => {
      item.disabled = true
    })
    treeBusiData.value = res.data;
  }
};

//选择标签提示 最多可以选择5个
const handleSelectBusi = (val:any) => {
  console.log('val---',val)
  if(formData.value.busiLabel.length > 5) {
    proxy?.$modal.msgError('最多选择5个标签！');
    formData.value.busiLabel = formData.value.busiLabel.slice(0,5);
  }
}

//表格行拖拽
const rowDrop = () => {
  // 要拖拽元素的父容器 tbody
  const tbody = document.querySelector('.draggable .el-table__body-wrapper tbody')
  Sortable.create(tbody, {
    //  可被拖拽的子元素
    draggable: ".draggable .el-table__row",
    onEnd({ newIndex, oldIndex }: { newIndex: number; oldIndex: number }) {
      // newIndex 拖动到的新的索引
      // oldIndex 没拖动前的索引
      const currRow = formData.value.refBusiList.splice(oldIndex, 1)[0]
      formData.value.refBusiList.splice(newIndex, 0, currRow)
    }
  });
};

//报名名称点击详情
const handleDetail = (row?: any) => {
  if(row.busiType == '1') {// 报表
    openWindowInBrowser('/subscription/detail?id='+row.langConfigId+'&pageType=marketManage'+'&opType=0')
  } else {
    // 报告
    openWindowInBrowser('/subscription/report-detail?id='+row.langConfigId+'&title='+row.busiName+'&pageType=marketManage'+'&opType=0')
  }
};

//打开选择关联报表弹窗
const openRelateReport=()=>{
  chooseReportVisible.value=true
}

const closeModal=(val:boolean)=>{
  chooseReportVisible.value=val
}

const selectedList=(list:any)=>{

  formData.value.refBusiList=[...formData.value.refBusiList,...list];
  const uniqueChooseData = formData.value.refBusiList.reduce((acc, current) => {
    if (!acc.some(item => item.langConfigId === current.langConfigId)) { // 检查是否已存在相同id的项
      acc.push(current);
    }
    return acc;
  }, []);
  formData.value.refBusiList=uniqueChooseData;

  chooseReportVisible.value=false;
}
//取消新增
const cancle=()=>{
  //router.go(-1);
  if(route.name == 'DataMarket'){
    emits('closeDrawer')
    return
  }
  router.push({ path: '/marketManage/service/serviceCombinationManage' })
}

//保存新增
const confirmSave=async ()=>{
  if(langCheckList.value.length==0) {
    proxy?.$modal.msgError("请选择语言！");
    return;
  }
  addFormRef.value.validate(async (valid: boolean) => {
     console.log('valid---',valid)

    if(!valid){
      chooseReportVisible.value = false;
      ElMessage({ type: 'error', message: '请检查所选择支持的语言，对应的必填项信息是否填写！' });
    }
    if (valid) {
      chooseReportVisible.value = false;
      formData.value.busiLabel=(formData.value.busiLabel).join(",")
      const res=(route.params.type=='edit' || !route.params.type)?await updateCombinationInfo(formData.value):await addCombinationInfo(formData.value);
      if(res.code==200){
        proxy?.$modal.msgSuccess("保存成功");
        if(!route.params.type){
          emits('closeDrawer')
          return
        }
        router.push({ path: '/marketManage/service/serviceCombinationManage' })
        console.log('保存的formData.value---',formData.value,res)
      }

    }

  })
}

//获取组合详情
const getDetailList=async()=>{
  // const{langConfigId,opType}=route.query;
  // console.log(props,route,'props');
  
  let langConfigId = 0,opType = 0
  if(route.query.langConfigId){
    langConfigId = route.query.langConfigId
    opType = route.query.opType
  }else{
    langConfigId = props.manageData.langConfigId
    opType = props.manageData.opType
  }
  const params={langConfigId,opType}
  const res=await getCombinationDetail(params)
  if(res.code==200){

    const obj=res.data;
    formData.value.langConfigId=obj.langConfigId;
    formData.value.defaultLangType=obj.defaultLangType;
    formData.value.marketShow=obj.marketShow;
    formData.value.needApprove=obj.needApprove;
    formData.value.combinationLangList=[...obj.combinationLangList];
    formData.value.chargeName=obj.butlerName;
    formData.value.butlerId=obj.butlerId;
    formData.value.butlerName=obj.butlerName;
    formData.value.butlerTx=obj.butlerTx;
    formData.value.nickName = obj.ownerName;
    formData.value.ownerName=obj.ownerName;
    formData.value.ownerId=obj.ownerId;
    formData.value.ownerTx=obj.ownerTx;
    for(let item of obj.refBusiList){
      item.sourceTypeText = parseStr(item.sourceTypeText)
    }
    formData.value.refBusiList=obj.refBusiList;
    formData.value.busiLabel=(obj.busiLabel).split(",");

    if(formData.value.combinationLangList.length>0){
      let langCheckArray=[] as any;
      formData.value.combinationLangList.forEach((item:any,key:number)=>{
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
      })
    }

    console.log('formData.value.busiLabel---',formData.value.busiLabel)
  }
}
/**处理异常返回 */
const parseStr =  (str:string) => { try { return JSON.parse(str)[lang] } catch { return str } };

//删除选择的关联报表
const delCombinationList=async (row:object)=>{
  const {refBusiList}=formData.value;
  await proxy?.$modal.confirm('是否确认删除"' + row.busiName + '"的关联报表？');
   refBusiList.forEach((item:any,index:number)=>{
    if(item.langConfigId === row.langConfigId){

      refBusiList.splice(index,1)
    }
  })
}

watch(()=>formData.value,(newVal)=>{
  formData.value=newVal
})
watch((()=>props.manageData),(curr)=>{
  console.log(curr,'curr');
  
  // route.query = curr
  getDetailList()
},{
  deep:true,
  immediate:true
})
onMounted(async() => {
  //获取所有语言
  await getAllLanges();
  //获取标签
  initLabelList();
  //标签树
  initTreeBusiData();
  nextTick(()=>{
    //拖拽加载
    rowDrop();
  })

  //编辑详情
  if(route.query.langConfigId){
    getDetailList()
  }
  if(!route.query.langConfigId){
    formData.value.defaultLangType = '0';
    langCheckList.value = ['中文'];
    langVal.value=langCheckList.value[0];
    langList.value = [];
    langCheckList.value.forEach(item => {
      let obj = allLangList.value.find((el:any) => el.langTitle == item);
      langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
    })
    addFromData(langCheckList.value)
  }
})

</script>
<style lang="scss">
@import '@/assets/styles/variables.module';
.myTooltips {
  max-width: 400px;
}
.combination-report{
  margin: 10px;
  .defalut-lang_set{
    display: flex;
    .iconfont{
      color: var(--el-color-primary);
      margin: 0 5px 0 -5px;
    }
  }
  .tab-lang-con{
    margin:0 10px;
    .el-form-item__label{
      width: 80px!important;
    }
  }

  .el-form-item.relate-report{
    display: block;
    position: relative;

    .add-report{
      position: absolute;
      top:-40px;
      right: 0;
    }
    .el-table{
      margin-top: 10px;
    }
    .el-form-item__content{
      width: calc(100% - 94px);
      margin-left: 94px;
      display: block;
    }
  }
  .half-width {
    width: 35%;
    margin-right: -12px;
  }
  .operate-btn{
    display: flex;
    align-items: center;
  }
}
.reports-btn-group{
  display: flex;
  justify-content: center;
  background: #fff;
  padding-bottom: 10px;
}
.icon-xinxi-quan{
  margin-right: 10px;
  font-size: 14px;
  color: var(--el-color-primary);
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
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module';
:deep(.el-tabs__item) {
  padding: 0 20px !important;
  &.is-active {
    background: rgba(255, 255, 255, 0) !important;
    border-radius: 0;
    border-bottom: 2px solid var(--el-color-primary) !important;
  }
}
.index-langList{
  :deep(.el-tabs__content){
    padding: 0 60px!important;
    margin:10px 0;
    background: #fdfdfd;
    padding-top: 20px;
    border-bottom: 1px solid #f4f4f4;
  }
  :deep(.el-tabs__header){
    margin: 0;
  }
}

</style>
