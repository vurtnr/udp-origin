<template>
  <!-- 数据指标配置页面容器 -->
  <div class="dataIndex-config">
    <!-- 步骤指示器组件，显示当前配置步骤 -->
    <my-steps :currentStep="stepIndex" />
    <!-- 表单容器，包含所有配置项 -->
    <el-form :model="formData" :rules="formRules" ref="addFormRef" label-width="160px" class="form-dom">
      <!-- 第一步：基本信息配置 -->
      <template v-if="stepIndex == 1">
        <div class="step-con01">

        <el-form-item label="数据市场展示名称" prop="indexName">
          <el-input v-model="formData.indexName" style="width: 570px" placeholder="请输入"/>
        </el-form-item>
        <el-form-item label="指标卡片上展示名称" prop="indexCardName">
          <el-input v-model="formData.indexCardName" style="width: 570px" placeholder="请输入"/>
        </el-form-item>
        <el-form-item label="指标卡介绍" prop="indexDesc">
          <el-input
            v-model="formData.indexDesc"
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 8 }"
            maxlength="200"
            show-word-limit
            placeholder="请输入"
            clearable
            style="width: 570px"
          />
        </el-form-item>
        <el-form-item label="指标卡类型" prop="indexCardType">
          <el-select
            v-model="formData.indexCardType"
            filterable
            collapse-tags
            collapse-tags-tooltip
            :max-collapse-tags="3"
            placeholder="请选择"
            style="width: 570px"
            :disabled = "formData.id && formData.id != ''"
          >
            <el-option v-for="item in index_card_type" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="指标卡样例">
          <div :class="`cardTypeBg cartTypeBg${formData.indexCardType}`"></div>
        </el-form-item>
        <el-form-item label="指标卡owner" prop="indexOwnerName">
          <el-autocomplete
            v-model="formData.indexOwnerName"
            :fetch-suggestions="searchOwner"
            :trigger-on-focus="false"
            value-key="nickName"
            clearable
            style="width: 570px"
            placeholder="请输入姓名或工号"
            @select="handleOwnerSelect"
            @blur="indexOwnerBlur"
        />
        </el-form-item>
        <el-form-item label="owner天讯号">
          <el-input v-model="formData.indexOwnerTx" style="width: 570px" placeholder="请输入"/>
        </el-form-item>
        <el-form-item :label="tag1" prop="orgLabelIds" required>
          <el-tree-select
            ref="orgRef"
            v-model="formData.orgLabelIds"
            :data="treeOrgData"
            :props="{ value: 'id', label: 'name', children: 'children' }"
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
            style="width: 528px;margin-right: 10px;"
          ></el-tree-select>
          <span>({{ formData.orgLabelIds.length }}/2)</span>
        </el-form-item>
        <el-form-item :label="tag2" prop="busiLabelIds" required>
          <el-tree-select
            ref="busiRef"
            v-model="formData.busiLabelIds"
            :data="treeBusiData"
            :props="{ value: 'id', label: 'name', children: 'children' }"
            node-key="id"
            placeholder="请选择"
            :teleported="false"
            clearable
            filterable
            multiple
            :multiple-limit="3"
            check-strictly
            :max-collapse-tags="3"
            collapse-tags
            collapse-tags-tooltip
            popper-class="tree-popper"
            @change="handleSelectBusi"
            style="width: 528px;margin-right: 10px;"
          ></el-tree-select>
          <span>({{ formData.busiLabelIds.length }}/3)</span>
        </el-form-item>
        <el-form-item label="密级" prop="secretLevel">
           <el-select v-model="formData.secretLevel" placeholder="请选择" clearable style="width: 570px">
             <el-option v-for="item in secretList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
           </el-select>
         </el-form-item>
        <el-form-item label="计算口径" prop="indexCaliber">
          <el-input
            v-model="formData.indexCaliber"
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 6 }"
            maxlength="1000"
            show-word-limit
            placeholder="请输入"
            clearable
            style="width: 570px"
          />
        </el-form-item>
        </div>
      </template>
      <!-- 第二步：数据项配置 -->
      <template v-if="stepIndex == 2">

        <div  class="step-con02">
          <div class="con-container">
            <h3>数据项示例</h3>
            <div class="con-bor">
              <div :class="`card-type-demo card-type-demo${formData.indexCardType}`"></div>
            </div>
          </div>
          <div class="con-container"  v-for="(dataItemList,index) in formData.dataItemList" :model="formData.dataItemList[index]" :key="index" >
            <h3>第{{index===0?'1':index+1}}个数据项</h3>
            <div class="con-bor">
              <el-form-item label="数据项名称" :prop="'dataItemList.' + index + '.itemName'" :rules="formRules.itemName">
                <el-input v-model="dataItemList.itemName" style="width: 570px" placeholder="请输入"/>
              </el-form-item>
              <el-form-item label="数据来源商品" :prop="'dataItemList.' + index + '.productName'" :rules="formRules.productName"  class="choose-info">
                <el-input v-model="dataItemList.productName" style="width: 570px" disabled placeholder="请选择"/>
                <el-button type="primary" @click="chooseTableName(dataItemList,index)">请选择</el-button>
              </el-form-item>
              <el-form-item label="指标" :prop="'dataItemList.' + index + '.thirdDataName'" :rules="formRules.thirdDataId">
                <el-select
                  v-model="dataItemList.thirdDataName"
                  filterable
                  collapse-tags
                  collapse-tags-tooltip
                  :max-collapse-tags="3"
                  placeholder="请选择"
                  style="width: 570px"
                  @change="(val) => getThirdDataId(val, index)"
                >
                  <el-option v-for="item in dataItemList.indexList" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="来源列"  :prop="'dataItemList.' + index + '.itemFieldName'" :rules="formRules.itemField">
                <el-select
                  v-model="dataItemList.itemFieldName"
                  filterable
                  collapse-tags
                  collapse-tags-tooltip
                  :max-collapse-tags="3"
                  placeholder="请选择"
                  style="width: 570px"
                  @change="(val) => getItemField(val, index)"
                >
                  <el-option v-for="item in dataItemList.sourceCols" :key="item.fieldCode" :label="item.fieldName" :value="item.fieldCode" />
                </el-select>
              </el-form-item>
              <el-form-item label="限制条件">
                <div class="limiters">
                  <el-table :data="dataItemList.itemConditionList" style="width:100%">
                    <el-table-column prop="field" label="关联列" width="140px"  >
                      <template #default="scope">
                        <el-select
                          v-model="dataItemList.itemConditionList[scope.$index].fieldName"
                          filterable
                          collapse-tags
                          collapse-tags-tooltip
                          :max-collapse-tags="3"
                          placeholder="请选择"
                          style="width: 100%"
                          @change="(val) => getItemCondition(val, index, scope.$index)"
                        >
                          <el-option v-for="item in dataItemList.sourceCols" :key="item.fieldCode" :label="item.fieldName" :value="item.fieldCode" />
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column prop="operator" label="类型" width="80" align="center">
                      <template #default="scope">
                        <div class="limiters-type" v-if="isFieldNumType(dataItemList.itemConditionList[scope.$index].field, index)">数值</div>
                        <div class="limiters-type" v-if="isFieldDateType(dataItemList.itemConditionList[scope.$index].field, index)">日期</div>
                        <div class="limiters-type" v-if="isFieldStringType(dataItemList.itemConditionList[scope.$index].field, index)">字符串</div>
                      </template>
                    </el-table-column>
                    <el-table-column prop="field" label="条件" width="120px">
                      <template #default="scope">
                      <el-select
                        v-model="dataItemList.itemConditionList[scope.$index].operator"
                        filterable
                        collapse-tags
                        collapse-tags-tooltip
                        :max-collapse-tags="3"
                        placeholder="请选择"
                        style="width: 100%"
                      >
                        <el-option v-for="item in condiations" :key="item.label" :label="item.label" :value="item.value" />
                      </el-select>
                      </template>

                    </el-table-column>

                    <el-table-column prop="value" label="值" >
                      <template #default="scope">
                       <el-input v-model="dataItemList.itemConditionList[scope.$index].value" style="width:130px" placeholder="请输入获取条件" />
                      <el-button @click="delConditionItem(index,scope.$index)" class="del-itemConditionList">删除</el-button>

                      </template>
                    </el-table-column>
                  </el-table>
                  <div class="add-limiter"><el-button @click="handleAddCondiation(index)">点此添加关联条件</el-button></div>
                </div>
              </el-form-item>
            </div>
          </div>
        </div>
      </template>
      <!-- 第三步：查询条件配置 -->
      <template v-if="stepIndex == 3">
        <div  class="step-con03">
        <div class="con-container"  v-for="(dataConditionList,index) in formData.dataConditionList" :model="formData.dataConditionList[index]" :key="index" >
          <h3 class="header-con"><span>查询条件{{index+1}}</span><div><el-button v-if="index+1===formData.dataConditionList.length" type="primary" plain icon="Plus" @click="handleAdd()">新增</el-button><el-button @click="handleDel(index)">删除</el-button></div></h3>
          <div class="con-bor">
          <el-form-item label="类型" :prop="'dataConditionList.' + index + '.conditionType'" :rules="formRules.conditionType">
            <el-select
              v-model="dataConditionList.conditionType"
              filterable
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="3"
              placeholder="请选择"
              style="width: 570px"
              @change="(val) => dataConditionTypeChange(val, index)"
            >
              <el-option v-for="item in conditionList()" @click.native='chooseConditionType(item,index)' :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="查询条件名称" :prop="'dataConditionList.' + index + '.conditionName'" :rules="formRules.conditionName">
            <el-input v-model="dataConditionList.conditionName" style="width: 570px" placeholder="请输入" :disabled="dataConditionList.conditionType !== '1' ? true : false" />
          </el-form-item>
            <el-form-item label="查询条件作用列" :prop="'dataConditionList.' + index + '.conditionField'" :rules="formRules.conditionField" v-if="dataConditionList.conditionType ==='1'">
                <el-select
                  v-model="dataConditionList.fieldCnName"
                  filterable
                  collapse-tags
                  collapse-tags-tooltip
                  :max-collapse-tags="3"
                  placeholder="请选择"
                  style="width: 570px"
                  @change="(val) => listConditionGroupValue(val, index)"
                >
                <el-option v-for="item in sourceCols" :key="item.fieldCode" :label="item.fieldName" :value="item.fieldCode" />
              </el-select>
            </el-form-item>

            <el-form-item label="枚举值" :prop="'dataConditionList.' + index + '.conditionName'" :rules="formRules.conditionName" v-if="dataConditionList.conditionType ==='1'">
               <ul class="enum-list">
                  <el-tag v-for="item in dataConditionList.conditionDictList" :key="index">{{item.label}}</el-tag>
               </ul>
            </el-form-item>
            <el-form-item label="支持周期类型" :prop="'dataConditionList.' + index + '.conditionDictList'" :rules="formRules.cycleList" v-if="dataConditionList.conditionType ==='0'">
              <el-checkbox-group v-model="dataConditionList.conditionDictList" @change="(val) => handleCycleCheck(val, index)">
                <el-checkbox v-for="(item, index) in cycle_type" :key="index" :label="item.label" :value="item"
                                    :checked="cycleChecked(dataConditionList.conditionDictList, item.value)"/>
              </el-checkbox-group>
            </el-form-item>
             <el-form-item label="支持比较维度" :prop="'dataConditionList.' + index + '.conditionDictList'" :rules="formRules.compareList" v-if="dataConditionList.conditionType ==='2'">
              <el-checkbox-group v-model="dataConditionList.conditionDictList" @change="(val) => handleCompareCheck(val, index)">
                 <el-checkbox v-for="(item, index) in compare_type" :key="index" :label="item.label" :value="item"
                                    :checked="compareChecked(dataConditionList.conditionDictList, item.value)"/>
              </el-checkbox-group>
            </el-form-item>
          </div>
        </div>
        </div>
      </template>
      <!-- 第四步：配置校验与预览 -->
      <template v-if="stepIndex == 4">
        <div  class="step-con03">
          <div class="con-container">
            <h3 class="header-con">配置效验</h3>
            <div class="con-bor">
              <p class="tipInfo">请配置校验参数（校验通过后才可上架）</p>
              <div class="search-wrap">
                <div class="left-con">
                  <div class="search-group" v-for="(dataConditionList,index) in formData.dataConditionList" :model="formData.dataConditionList[index]" :key="index">
                    <li v-if="dataConditionList.conditionType === '0'">
                     {{dataConditionList.conditionName}}：
                     <el-select v-model="dataConditionList.cycleChooseType" placeholder="请选择" @change="(val)=>chooseCycleType(val, index)" clearable style="width: 140px">
                       <el-option  v-for="item in dataConditionList.conditionDictList" :label="item.label" :value="item.value" :key="index"/>
                     </el-select>
                    </li>
                    <li class="cycle-con" v-if="dataConditionList.conditionType === '0'">
                      <span class="cycleName">{{dataConditionList.cycleChooseType}}：</span>
                      <div class="cycle-con-date">
                       <el-date-picker
                          v-model="dataConditionList.cycle_condition_type"
                          type="year"
                          value-format="YYYY"
                          format="YYYY年"
                          placeholder="请选择年份"
                          :clearable="false"
                          v-if="dataConditionList.cycleChooseType==='年度'"
                          @change="(val)=>changeCycle('0', index)"
                      />
                      <half-year-picker
                          ref="quarterPickerHRef"
                          v-model="dataConditionList.cycle_condition_type"
                          format="YYYY年q"
                          value-format="YYYY-Q"
                          :disabled-date="disabledHalfYear"
                          v-else-if="dataConditionList.cycleChooseType==='半年度'"
                          @change="(val)=>changeCycle('1', index)"
                      />
                      <quarter-picker
                          ref="quarterPickerQRef"
                          v-model="dataConditionList.cycle_condition_type"
                          format="YYYY年q"
                          value-format="YYYY-Q"
                          :disabled-date="disabledQuarter"
                          v-else-if="dataConditionList.cycleChooseType==='季度'"
                          @change="(val)=>changeCycle('2', index)"
                      />
                      <el-date-picker
                          v-model="dataConditionList.cycle_condition_type"
                          type="month"
                          value-format="YYYY-MM"
                          format="YYYY-MM"
                          placeholder="请选择月"
                          :clearable="false"
                          v-else
                          @change="(val)=>changeCycle('3', index)"
                      />
                      </div>
                    </li>

                    <li v-if="dataConditionList.conditionType === '1'">{{dataConditionList.conditionName}}：
                      <el-select v-model="dataConditionList.business_platform" placeholder="请选择" @change="(val)=>chooseBusinessPlatform(val, index)" clearable style="width: 140px">
                        <el-option  v-for="item in dataConditionList.conditionDictList" :label="item.label" :value="item.value" :key="index"/>
                      </el-select>
                    </li>

                    <li v-if="dataConditionList.conditionType === '2'">{{dataConditionList.conditionName}}：
                      <el-select v-model="dataConditionList.compareQueryValue" placeholder="请选择" @change="(val) => chooseCompareValue(val, index)" clearable style="width: 140px">
                        <el-option  v-for="item in dataConditionList.conditionDictList" :label="item.label" :value="item.value" :key="index"/>
                      </el-select>
                    </li>
                  </div>

                  <div class="execute-search-card"><el-button type="primary" @click="executeSearchCard">执行效验</el-button></div>
                </div>
                <div class="right-con">
                  <p class="preview">卡片预览</p>
                  <card v-if="el.dataConditionList && el.dataConditionList.length > 0"
                    ref="cardRef"
                    :showType="el.showType"
                    :title="el.name"
                    :indexSubDesc="el.indexSubDesc"
                    :dataItemList="el.dataItemList"
                    :dataConditionList="el.dataConditionList"
                    :cardInfo="el"
                    pageType="config"
                    @cardResult="executeSucOrFail"
                  />
               </div>
              </div>
              <p class="detail-desc" v-if="cardExecuteResult !== '0'"
                 :class="cardExecuteResult==='2' ? 'detail-fail':'detail-success'">{{ cardExecuteResult==='2'? '校验失败' : '校验通过' }}</p>
            </div>
          </div>

        </div>
      </template>
    </el-form>
    <div class="oper-btns">
      <el-button plain @click="handleCancel">取消</el-button>
      <el-button type="primary" plain @click="handleBefore" v-if="stepIndex !== 1">上一步</el-button>
      <el-button type="primary" plain @click="handleNext(stepIndex)" v-if="stepIndex !== 4">下一步</el-button>
      <el-button type="primary" @click="submitForm" v-if="stepIndex == 4" v-loading.fullscreen.lock="loading">保存</el-button>
    </div>
  <!-- 操作按钮区域 -->
    </div>
    <!-- 选择数据商品对话框 -->
    <Modal v-model:visible="chooseItemVisible" title="选择数据商品" :footer="null" centered :width="1000" destroyOnClose>
    <chooseTreeItem  @handleClose="handleClose" @selectRow="selectRow" :chooseIndex="chooseIndex"/>
  </Modal>
  <!-- 提交确认对话框 -->
  <Modal v-model:visible="submitFormVisible" :footer="null" centered :closable="false" :width="680" destroyOnClose :maskClosable="false" @cancel="handleCloseSubmit()">
    <div class="tipMessage">
      <p>提示</p>
      <div>
        <p>尚未执行配置校验，是否执行保存？</p>
        <el-button type="primary" @click="confirmSubmitForm">确定</el-button>
        <el-button @click="handleCloseSubmit">取消</el-button>
      </div>
    </div>
  </Modal>
</template>
<script setup lang="ts">
// 导入Element Plus组件
import { ElForm, ElMessage } from 'element-plus';
// 导入Vue核心API
import {ComponentInternalInstance, ref, watch} from "vue";
// 导入自定义组件
import MySteps from './components/mySteps.vue';
import chooseTreeItem from './components/chooseTreeItem.vue';
// 导入API函数
import {getListGroupByValue} from "@/api/dataIndex";
import {getDictList} from "@/api/marketManage/marketManage";
// 导入工具函数
import {isNumType, isDateType, isStringType} from "@/utils/fieldType";
// 导入数据指标相关API
import { GetIndexManageList,
  cancelOffIndex,
  updateIndexInfo,
  onlineOrOffIndex,
  getListUser,
  getIndexDetail,
  getScheduledInfo,
  calcConfigIndexValue,
  saveIndexInfo } from '@/api/dataIndex/index';
// 导入日期选择器组件
import QuarterPicker from '@/components/report/datePicker/QuarterPicker.vue';
import HalfYearPicker from '@/components/report/datePicker/HalfYearPicker.vue';
// 导入卡片组件
import card from '@/components/dataIndex/components/card.vue';
// 导入分类相关API
import { getIndexTree } from '@/api/classes/index';
// 导入验证函数
import { validAlphabets } from '@/utils/validate';
// 导入数据报告相关API
import { queryIndexTagList} from '@/api/dataReport/report';
// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
// 路由相关
const router = useRouter();
const route = useRoute();
// 标签名称
const tag1 = ref('');
const tag2 = ref('');
// 表单数据和验证规则
const data = reactive<any>({ 
  formData: {
    id: '', // 指标ID
    indexName:'', // 数据市场展示名称
    indexCardName:'', // 指标卡片上展示名称
    indexDesc:'', // 指标卡介绍
    indexCardType:'', // 指标卡类型
    indexOwner:'', // 指标卡owner ID
    indexOwnerName:'', // 指标卡owner姓名
    indexOwnerDeptId:'', // 指标卡owner部门ID
    indexOwnerTx: '', // 天讯号
    orgLabel:'', // 组织标签（字符串格式）
    busiLabel:'', // 业务标签（字符串格式）
    indexCaliber:'', // 计算口径
    dataItemList:[], // 数据项列表
    dataConditionList:[], // 查询条件列表
    serviceVersion: '', // 服务版本
    categoryId: '', // 分类ID
    pcImgId: '', // PC端图片ID
    appImgId: '', // APP端图片ID
    dszImgId: '', // 大数据端图片ID
    orgLabelId: '', // 组织标签ID
    orgLabelName: '', // 组织标签名称
    busiLabelId: '', // 业务标签ID
    busiLabelName: '', // 业务标签名称
    orgLabelIds: [], // 组织标签ID列表
    busiLabelIds: [], // 业务标签ID列表
    secretLevel: '', // 密级字段
    checkResult: '0' // 指标检验结果 0-未检验 1-通过 2-失败
  },
  // 表单验证规则
  formRules: {
    indexName: [{ required: true, message: '数据市场展示名称不能为空', trigger: 'blur' }],
    indexCardName: [{ required: true, message: '指标卡片上展示名称不能为空', trigger: 'blur' }],
    indexDesc: [{ required: true, message: '指标卡介绍不能为空' }],
    indexCardType: [{ required: true, message: '指标卡类型不能为空' }],
    indexOwner: [{ required: true, message: '指标卡owner不能为空' }],
    indexOwnerName: [{ required: true, message: '指标卡owner不能为空' }],
    orgLabelIds: [{ required: true, message: '组织标签不能为空' }],
    busiLabelIds: [{ required: true, message: '业务标签不能为空' }],
    indexCaliber:[{ required: true, message: '计算口径不能为空' }],
    itemName:[{ required: true, message: '数据项名称不能为空' }],
    productName:[{ required: true, message: '请选择数据来源商品' }],
    thirdDataId:[{ required: true, message: '指标不能为空' }],
    itemField:[{ required: true, message: '来源列不能为空' }],
    conditionType:[{ required: true, message: '类型不能为空' }],
    conditionName:[{ required: true, message: '查询条件名称不能为空' }],
    conditionField:[{ required: true, message: '查询条件作用列不能为空' }],
    secretLevel: [{ required: true, message: '密级不能为空' }],
    cycleList: [{required: true, message: '请至少选择一个周期类型', type: 'array'}],
    compareList: [{required: true, message: '请至少选择一个比较维度', type: 'array'}]
  },
});

// 数据项类型1：单数据项模板
const dataItems01: dataItem[] = [
  {
    "itemConditionList": [ // 条件列表
      {
        "field": "", // 字段名
        "operator": "", // 操作符
        "value": "" // 值
      }
    ],
    "productName":"", // 数据来源商品名
    "itemField": "", // 数据项字段
    "itemName": "", // 数据项名称
    "tableName": "", // 表名
    "thirdDataId": "", // 指标ID
    "sourceCols":[], // 来源列
    "indexList":[] // 指标列表
  }
];

const dataItems02: dataItem[] = [
  {
    "itemConditionList": [
      {
        "field": "",
        "operator": "",
        "value": ""
      }
    ],
    "productName":"",
    "itemField": "",
    "itemName": "",
    "tableName": "",
    "thirdDataId": "",
    "sourceCols":[]
  },
  {
    "itemConditionList": [
      {
        "field": "",
        "operator": "",
        "value": ""
      }
    ],
    "productName":"",
    "itemField": "",
    "itemName": "",
    "tableName": "",
    "thirdDataId": "",
    "sourceCols":[]
  },
];

const dataItems03: dataItem[] = [
  {
    "itemConditionList": [
      {
        "field": "",
        "operator": "",
        "value": ""
      }
    ],
    "productName":"",
    "itemField": "",
    "itemName": "",
    "tableName": "",
    "thirdDataId": "",
    "sourceCols":[]
  },
  {
    "itemConditionList": [
      {
        "field": "",
        "operator": "",
        "value": ""
      }
    ],
    "productName":"",
    "itemField": "",
    "itemName": "",
    "tableName": "",
    "thirdDataId": "",
    "sourceCols":[]
  },
  {
    "itemConditionList": [
      {
        "field": "",
        "operator": "",
        "value": ""
      }
    ],
    "productName":"",
    "itemField": "",
    "itemName": "",
    "tableName": "",
    "thirdDataId": "",
    "sourceCols":[]
  },
];

const dataConditionList: dataConditionItem[]=[
  {
    "conditionType": '0',//类型 0下拉选 1周期类型 2比较维度
    "conditionName": '周期类型',//查询条件名称
    "conditionField": 'period',//查询条件作用列
    "conditionDictList":[]//查询条件作用列
  }
];

// 加载状态
const loading = ref(false);
// 表单引用
const addFormRef = ref(ElForm);
// 当前步骤索引
const stepIndex = ref(1);
// 组织树数据
const treeOrgData = ref<any>([]); 
// 业务树数据
const treeBusiData = ref<any>([]); 

// 选择数据商品对话框可见性
const chooseItemVisible=ref(false)
// 是否点击了执行按钮
const isClickExecuteBtn = ref(false);
// 提交确认对话框可见性
const submitFormVisible = ref(false);

// 查询类型
const queryType = ref();
// 卡片执行结果：0-未执行 1-通过 2-失败
const cardExecuteResult = ref("0");

// 组织选择器引用
const orgRef = ref();
// 业务选择器引用
const busiRef = ref();

// 当前选中的数据项索引
const chooseIndex=ref();

// 条件操作符列表
const condiations=[{label:'大于',value:'>'},{label:'小于',value:'<'},{label:'等于',value:'='},{label:'包含',value:'like'}]

const {  index_card_type } = toRefs<any>(proxy?.useDict("index_card_type")); // any - 指标卡类型字典数据

const { formData, formRules } = toRefs(data);

const { cycle_type } = toRefs<any>(proxy?.useDict("cycle_type")); // any - 周期类型字典数据
const { compare_type } = toRefs<any>(proxy?.useDict("compare_type")); // any - 比较维度字典数据
const secretList = ref<any>([]); // any[] - 密级列表数据


// 对数据项根据表名去重
const uniqueItemList = () => {
  let uniqueDataList = formData.value.dataItemList.filter((item, index, self) => {
    const firstIndex = self.findIndex((obj) => obj.tableName === item.tableName);
    return index === firstIndex;
  });
  return uniqueDataList;
}

const executeSucOrFail = (result: string) => {
  cardExecuteResult.value = result;
}

//判断周期类型是否应该选中
const cycleChecked = (dictList: [], value: string)=> {
   return !!dictList.find(item => item.value === value);
}

//判断比较维度是否选中
const compareChecked = (dictList: [], value: string)=> {
   return !!dictList.find(item => item.value === value);
}

//处理周期的checkBox
const handleCycleCheck = (val: [], index: number)=> {
   let newDict = val.filter((item, i, self) => {
      return !!item.elTagType;
   });
   formData.value.dataConditionList[index].conditionDictList = newDict;
}

//处理比较维度的checkBox
const handleCompareCheck = (val: [], index: number)=> {
   let newDict = val.filter((item, i, self) => {
      return !!item.elTagType;
   });
   formData.value.dataConditionList[index].conditionDictList = newDict;
}

// 获取查询条件类型列表
const conditionList=()=>{
  if(formData.value.indexCardType==='0'||formData.value.indexCardType==='1'){
     return [{'label':'周期类型','value':'0'},{'label':'下拉选（仅数据项来自同一张表时可选）','value':'1'}];
  } else if (formData.value.indexCardType === '2') {
    return [{'label':'周期类型','value':'0'},{'label':'下拉选（仅数据项来自同一张表时可选）','value':'1'},{'label':'比较维度','value':'2'}];
  } else if (formData.value.indexCardType === '3'){
    let conditionArr = [];
    conditionArr.push({'label':'周期类型','value':'0'});
    if(uniqueItemList().length === 1) {
      conditionArr.push({'label':'下拉选（仅数据项来自同一张表时可选）','value':'1'});
    }
    return conditionArr;
  } else {
    let conditionArr = [];
    conditionArr.push({'label':'周期类型','value':'0'}, {'label':'比较维度','value':'2'});
    if(uniqueItemList().length === 1) {
      conditionArr.push({'label':'下拉选（仅数据项来自同一张表时可选）','value':'1'});
    }
    return conditionArr;
  }
}

const selectRowlist=ref({})//选择的商品内容，any - 选中的商品数据对象
const sourceCols=ref([])//来源列，any[] - 数据来源列列表
const thirdDataId = ref();//指标code，any - 指标ID
const cycleChooseType = ref(""); //周期类型，any - 选择的周期类型
const cycle_condition_type = ref(); //周期值，any - 周期条件值
const business_platform = ref(); //下拉框的值，any - 业务平台值
const compareQueryValue = ref(); //比较维度的值，any - 比较维度值
const el = ref({}); // any - 卡片预览数据对象

const handleNext = async(index: any) => { // index: any - 当前步骤索引
  if(index==1){
    if(!formData.value.id || formData.value.id === '') {
      dataItems(formData.value.indexCardType);
    }
    await addFormRef.value.validate((valid: any, fields: any) => {
      console.log('valid--',valid)
      if (valid) {
        stepIndex.value = stepIndex.value + 1;
        window.scrollTo(0, 0);
        return;
      } else {
        console.log('error submit!', fields)
        ElMessage({ type: 'error', message: '请填写必填项内容再进行下一步！' });
        return;
      }
    })
  }
  if(index==2){
    await addFormRef.value.validate((valid: any, fields: any) => {
      console.log('valid--',valid)
      if (valid) {
        stepIndex.value = stepIndex.value + 1;
        window.scrollTo(0, 0);
        return;
      } else {
        console.log('error submit!', fields)
        ElMessage({ type: 'error', message: '请填写必填项内容再进行下一步！' });
        return;
      }
    })
  }
  if(index==3){
    await addFormRef.value.validate((valid: any, fields: any) => {
      console.log('valid--',valid)
      if (valid) {
        cardExecuteResult.value = '0';
        stepIndex.value = stepIndex.value + 1;
        window.scrollTo(0, 0);
        formData.value.dataConditionList.forEach((item, index, arr) => {
            let uniqueDataList = item.conditionDictList.filter((dict, index, self) => {
            const firstIndex = self.findIndex((obj) => obj.label === dict.label);
            return index === firstIndex;
         });
           item.conditionDictList = uniqueDataList;
           if(item.conditionType === '0') {
             chooseCycleType(item.conditionDictList[0].value, index);
           }
           item.cycle_condition_type = "";
           item.business_platform = "";
           item.compareQueryValue = "";
       })
        return;
      } else {
        console.log('error submit!', fields)
        ElMessage({ type: 'error', message: '请填写必填项内容再进行下一步！' });
        return;
      }
    })
  }
}
//返回上一页
const handleCancel = () => {
  router.push({ path: '/market-manage', query: { name: 'index' } });
};

//取消对话框
const handleCloseSubmit = () => {
  submitFormVisible.value = false;
}

//确认对话框
const confirmSubmitForm = () => {
  submitFormVisible.value = false;
  addFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      saveOrUpdateIndexConfig();
    }
  });
}

//上一步
const handleBefore = async () => {
  if (stepIndex.value == 1) {
    return;
  }
  stepIndex.value = stepIndex.value - 1;
}

/** 提交按钮 */
const submitForm = (type: string) => {
  addFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      if(!isClickExecuteBtn.value) {
        submitFormVisible.value = true;
      } else {
        saveOrUpdateIndexConfig();
      }
    }
  });
};

// 保存或者更新指标配置信息
const saveOrUpdateIndexConfig = async() => {
    loading.value = true;
    let org_nodes = formData.value.orgLabelIds;
    let busi_nodes = formData.value.busiLabelIds;
    let orgList:any = []; // any[] - 组织标签名称列表
    let orgIdList:any = []; // any[] - 组织标签ID列表
    let busiList:any = []; // any[] - 业务标签名称列表
    let busiIdList:any = []; // any[] - 业务标签ID列表
    org_nodes && org_nodes.forEach((item:any) => { // item: any - 组织标签ID
      let idPath = treeFindPath(treeOrgData.value, data => data.id === item, "id",['1']);
      let labelPath = treeFindPath(treeOrgData.value, data => data.id === item, "name",['经营组织']);
      console.log("-------------labelPath", labelPath);
      orgIdList.push(idPath?.toString()?.replace(/,/g,'/'));
      orgList.push(labelPath?.toString()?.replace(/,/g,'/'));
    })
    busi_nodes && busi_nodes.forEach((item:any) => { // item: any - 业务标签ID
      let idPath = treeFindPath(treeBusiData.value, data => data.id === item, "id",['0']);
      let labelPath = treeFindPath(treeBusiData.value, data => data.id === item, "name",['业务域']);
      busiIdList.push(idPath?.toString()?.replace(/,/g,'/'));
      busiList.push(labelPath?.toString()?.replace(/,/g,'/'));
    })
    formData.value.orgLabel = orgIdList?.toString();
    formData.value.orgLabelName = orgList?.toString();
    formData.value.busiLabel = busiIdList?.toString();
    formData.value.busiLabelName = busiList?.toString();

    formData.value.checkResult = cardExecuteResult.value;

    if(formData.value.id && formData.value.id !== '') {
      await updateIndexInfo(formData.value).then((res: any) => { // res: any - 更新指标配置的返回结果
      if(res.code == 200) {
        proxy?.$modal.msgSuccess('操作成功');
        loading.value = false;
        router.push({ path: '/market-manage', query: { name: 'index' } });
      }
    }).catch(() => {
        loading.value = false;
      })
    } else {
      await saveIndexInfo(formData.value).then((res: any) => { // res: any - 保存指标配置的返回结果
      if(res.code == 200) { 
        proxy?.$modal.msgSuccess('操作成功');
        loading.value = false;
        router.push({ path: '/market-manage', query: { name: 'index' } });
      }
      }).catch(() => {
        loading.value = false;
      })
    }
}

/**
 * 查找树节点路径
 * @param tree {Array} 树数据
 * @param func {Function} 回调函数，用于判断是否找到目标节点
 * @param key{String} 指定返回字段名称
 * @param path {Array} 路径数据
 * @returns {*[]|[]|*} 返回找到的节点路径
 */
 const treeFindPath = (tree: any, func: (arg0: any) => any, key= "", path:any):any => {
  if (!tree) return []
  for (let data of tree) {
    // 将当前节点添加到路径
    key=== "" ? path.push(data) : path.push(data[key]);
    // 如果当前节点是目标节点，返回路径
    if (func(data)) return path
    // 递归查找子节点
    if (data.children && data.children.length) {
      let findChildren:any = treeFindPath(data.children, func, key, path)
      if (findChildren.length) return findChildren
    }
    // 回溯，移除当前节点
    path.pop()
  }
  return []
}

// 根据列编码获取列类型
const getFieldType = (fieldCode: string, index: number) => {
  let type = "";
  formData.value.dataItemList[index].sourceCols.forEach((item:any) =>{ // item: any - 来源列对象，包含字段编码和字段类型
     if(item.fieldCode === fieldCode) {
       type = item.fieldType;
     }
  })
  return type;
};

// 判断字段是否为数字类型
const isFieldNumType=(fieldCode: string, index: number)=>{
  let type = getFieldType(fieldCode, index);
  return isNumType(type);
};

// 判断字段是否为日期类型
const isFieldDateType=(fieldCode: string, index: number)=>{
  let type = getFieldType(fieldCode, index);
  return isDateType(type);
};

// 判断字段是否为字符串类型
const isFieldStringType=(fieldCode: string, index: number)=>{
  let type = getFieldType(fieldCode, index);
  return isStringType(type);
};

// 初始化组织标签树数据
const initTreeOrgData = async () => {
  const res = await getIndexTree({parentId:1});
  console.log(res, 'res');
  if (res.code == 200){
    let newData = JSON.parse(JSON.stringify(res.data))[0].children;
    treeOrgData.value = newData;
  }
};

// 初始化业务标签树数据
const initTreeBusiData = async () => {
  const res = await getIndexTree({parentId:0});
  console.log(res, 'res');
  if (res.code == 200){
    let newData = JSON.parse(JSON.stringify(res.data))[0].children;
    treeBusiData.value = newData;
  }
};

const handleSelectOrg = () => {
  if(formData.value.orgLabelIds.length > 2) {
    proxy?.$modal.msgError('最多选择两个组织标签！');
    formData.value.orgLabelIds = formData.value.orgLabelIds.slice(0,2);
  }
}

const handleSelectBusi = () => {
  if(formData.value.busiLabelIds.length > 3) {
    proxy?.$modal.msgError('最多选择三个业务标签！');
    formData.value.busiLabelIds = formData.value.busiLabelIds.slice(0,3);
  }
}

//数据项结构
const dataItems=(val:string)=>{
  let dataItem=[]
  if(val==='0'||val==='1'||val==='2'){
    dataItem=[...dataItems01];
  }
  else if(val==='3'){
    dataItem=[...dataItems02];
  }
  else{
    dataItem=[...dataItems03];
  }
  formData.value.dataItemList=dataItem;
}

const dataConditionItems=()=>{
  let dataItem=[];
  dataItem=[...dataConditionList];
  formData.value.dataConditionList=dataItem;
}

// 选择数据来源商品
const chooseTableName=(item:any,key:number)=>{
  console.log('选择商品内容--',item)
  chooseItemVisible.value=true;
  chooseIndex.value=key;
}

// 计算属性：指标类型
const indexCardType=computed(() => formData.value.indexCardType)
// 计算属性：数据来源商品名
const productName=computed(() => formData.value.productName)

// 计算属性：数据项
const dataItemList=computed(() => formData.value.productName)

const handleClose=(val:any)=>{ // val: any - 对话框可见状态，布尔值
  chooseItemVisible.value=val
}

// 处理选择的数据商品信息
const selectRow=(row:any)=>{
  console.log('传递过来的选中内容--',row)

  formData.value.dataItemList[row.key].thirdDataName = "";
  formData.value.dataItemList[row.key].itemFieldName = "";
  formData.value.dataItemList[row.key].itemConditionList = [];

  const rowList=row.currentList;

  formData.value.dataItemList[row.key].productName = rowList.productName;
  formData.value.dataItemList[row.key].tableName = rowList.schema + "." + rowList.tableName;
  formData.value.dataItemList[row.key].sourceCols = rowList.fieldList;
  formData.value.tableName=rowList.schema + "." + rowList.tableName;

  selectRowlist.value=formData.value.dataItemList[row.key];
  sourceCols.value=rowList.fieldList;

  console.log('sourceCols.value---',sourceCols.value)
  getItemNameList(rowList,row.key)
}

// 获取指标下拉列表
const getItemNameList=async (row:any,key:number)=>{
  const tableName=row.schema+'.'+row.tableName;
  const res=await getListGroupByValue({tableName})
  if(res.code===200){
    formData.value.dataItemList[key].indexList=res.data
  }

  console.log('selectRowlist.value---',selectRowlist.value,'res---',res)
}

const getThirdDataId=(dataId: string, index: number) => {
   thirdDataId.value = dataId;
   formData.value.dataItemList[index].thirdDataId = dataId;
}

const getItemField=(fieldCode: string, index: number) => {
   formData.value.dataItemList[index].itemField = fieldCode;
}

const getItemCondition=(fieldCode: string, index: number, conditionIndex: number) => {
   formData.value.dataItemList[index].itemConditionList[conditionIndex].field = fieldCode;
}

const listConditionGroupValue = async (val: string, index: number) => {
   const param = {
     'tableName': selectRowlist.value.tableName,
     'fieldName': val,
     'indicatorCode': thirdDataId.value
   };

   formData.value.dataConditionList[index].conditionField = val;
   const res = await getListGroupByValue(param);
   if(res.code===200){
    formData.value.dataConditionList[index].conditionDictList = res.data;
   } else {
    formData.value.dataConditionList[index].conditionDictList = [];
   }
}

//删除限定条件
const delConditionItem=(index:number,key:number)=>{
    console.log('删除限定条件---',key)
  formData.value.dataItemList[index].itemConditionList.splice(key,1)
}

// 添加关联条件
const handleAddCondiation=(key:number)=>{
  const item={
    "field": "", // 字段名
    "operator": "", // 操作符
    "value": "" // 值
  };
  if(formData.value.dataItemList[key].itemConditionList) {
    formData.value.dataItemList[key].itemConditionList.push(item);
  } else {
    formData.value.dataItemList[key].itemConditionList = [{
      "field": "",
      "operator": "",
      "value": ""
    }];
  }
}

// 选择查询条件类型
const  chooseConditionType=(item:any,key:number)=>{
  if(formData.value.dataConditionList[key].conditionType !== '1') {
    formData.value.dataConditionList[key].conditionName=item.label;
    if(formData.value.dataConditionList[key].conditionType === '0') {
      formData.value.dataConditionList[key].conditionField="period";
    }
  } else {
    formData.value.dataConditionList[key].conditionName="";
  }
}

// 清空查询条件相关值
const dataConditionTypeChange=(val: string, index: number)=>{
   formData.value.dataConditionList[index].fieldCnName = "";
   formData.value.dataConditionList[index].conditionName = "";
   formData.value.dataConditionList[index].conditionDictList = [];
}

const handleAdd=()=>{
   const item = {
     "conditionType": '0',//类型 0下拉选 1周期类型 2比较维度
     "conditionName": '周期类型',//查询条件名称
     "conditionField": '',//查询条件作用列
     "conditionDictList":[]//查询条件作用列
   };
   formData.value.dataConditionList.push(item);
}

const handleDel = (index: number) => {
  formData.value.dataConditionList.splice(index, 1);
}

const disabledHalfYear = (val: Date) => {
    if (val <= new Date()) return false;
    return true;
};

const chooseCycleType=(val:string, index: number)=>{
    formData.value.dataConditionList[index].cycle_condition_type = "";
    switch (val) {
      case '0':
      formData.value.dataConditionList[index].cycleChooseType = '年度';
        break;
      case '1':
      formData.value.dataConditionList[index].cycleChooseType = '半年度';
        break;
      case '2':
      formData.value.dataConditionList[index].cycleChooseType = '季度';
        break;
      case '3':
      formData.value.dataConditionList[index].cycleChooseType = '月';
        break;
    }
}

const changeCycle = async(type:string, index: number) => {
    if(type==='1'){
      formData.value.dataConditionList[index].cycle_condition_type =
      formData.value.dataConditionList[index].cycle_condition_type.slice(0,4)+'-H'+formData.value.dataConditionList[index].cycle_condition_type.slice(5,6);
    }
    if(type==='2'){
      formData.value.dataConditionList[index].cycle_condition_type =
      formData.value.dataConditionList[index].cycle_condition_type.slice(0,4)+'-Q'+formData.value.dataConditionList[index].cycle_condition_type.slice(5,6);
    }
}

 //选择业务平台
 const chooseBusinessPlatform = (item:string, index: number) => {
    formData.value.dataConditionList[index].business_platform = item;
}

//选择对比维度
const chooseCompareValue = (item:string, index: number) => {
    formData.value.dataConditionList[index].conditionField = item;
}
const cardRef = ref(null)
// 执行指标配置校验
const executeSearchCard = async() => {
  // const param = {
  //    'indexCardType': formData.value.indexCardType,
  //    'cycle_type': cycle_condition_type.value,
  //    'business_platform': business_platform.value,
  //    'compareQueryValue': compareQueryValue.value,
  //    'dataItemList': formData.value.dataItemList,
  //    'dataConditionList': formData.value.dataConditionList
  //  };

  //  const res = await calcConfigIndexValue(param);
  //  if(res.code===200) {
  //    console.log("指标配置获取指标值的返回值是：", res.data);
  //  }
   if(formData.value.indexCardType === '1') {
     el.value.indexSubDesc = formData.value.dataItemList[0].itemName;
   }
   el.value.showType = formData.value.indexCardType;
   el.value.name = formData.value.indexCardName;
  //  el.value.cycle_type = cycle_condition_type.value;
  //  el.value.business_platform = business_platform.value;
  //  el.value.compareQueryValue = compareQueryValue.value;
   el.value.dataItemList = formData.value.dataItemList;
   el.value.dataConditionList = formData.value.dataConditionList;
   nextTick(()=>{
     cardRef.value.getDataIndexValueExpose();
   })
   isClickExecuteBtn.value = true;
}

// 初始化密级列表
const initMijiList = async () => {
  const dict_type = 'secret_level';
  const res = await getDictList({ dictType: dict_type });
  console.log(res, 'res');
  if (res.code == 200) secretList.value = res.rows;
}

// 搜索指标卡owner
const searchOwner = async(queryString: string, cb: (args: []) => void) => {
  if (queryString) {
    getListUser({ name: queryString }).then(res => {
		console.log("从后台查询数据", res);
		if (res && res.code === 200 && res.data) {
			const results = queryString
				? res.data.filter((tmp: any) => { // tmp: any - 用户数据对象，用于筛选匹配的用户
						return tmp.nickName.toLowerCase().indexOf(queryString.toLowerCase()) != -1;
				  })
			: res.data;
			cb(results);
		}
	});
  }
}

// 处理选择的owner
const handleOwnerSelect = (item: any) => {
  console.log("用户选择的：", item);
  formData.value.indexOwner = item.userId;
  formData.value.indexOwnerDeptId = item.deptId;
  formData.value.nickName = item.nickName;
}

const indexOwnerBlur = () => {
  formData.value.indexOwnerName = formData.value.nickName;
}

//获取指标配置详情
const getIndexConfigDetail = async(id: number, type: string) => {
  let res = await getIndexDetail({id: id, queryType: type});
  if(res && res.code === 200 && res.data) {
    formData.value = res.data;
    formData.value.orgLabelIds = res.data.orgLabelIds ? res.data.orgLabelIds.split(','):[];
    formData.value.busiLabelIds = res.data.busiLabelIds ? res.data.busiLabelIds.split(','):[];

    selectRowlist.value = res.data.dataItemList[0];
    sourceCols.value = res.data.dataItemList[0].sourceCols;
    thirdDataId.value = res.data.dataItemList[0].thirdDataId;
  }
}

watch(productName, (val) => {
  console.log('数据商品来源名称',val)
  //数据项
  //formData.value.productName=val;
})

watch(indexCardType, (val) => {
  console.log('卡片类型啊val',val)
  //数据项
  //dataItems(val);
})


//监听数据项
watch(dataItemList, (val) => {
  console.log('监听数据项---',val)
  //数据项
  // formData.value.dataItemList=val
})
const initTagName = async () => {
  const res = await queryIndexTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag1.value = res.data[0].title;
    tag2.value = res.data[1].title;
  }
};

onMounted(() => {
  //初始化标签名称
  initTagName();
  //初始化组织标签
  initTreeOrgData();
  //初始化业务标签
  initTreeBusiData();
  //查询条件
  dataConditionItems();
  //初始化秘级列表
  initMijiList();

  queryType.value = route.query.queryType;
  formData.value.id = route.query.indexId;
  if(formData.value.id && formData.value.id !== '') {
     getIndexConfigDetail(formData.value.id, queryType.value);
  }
});
</script>
<style lang="scss">
@import '@/assets/styles/variables.module.scss';
.dataIndex-config{
  position: relative;
  width: 1440px;
  height: 100%;
  margin: 10px auto 0 auto;
  background: #fff;
  height: calc(100vh - 70px);
  .my-steps{
    margin-bottom: 20px;
    border-bottom:1px solid rgba(228, 228, 228, 1);
    ul{
      width: 90%;
      margin: 0 auto;
      padding:15px 0;
    }
    ul li{
      width: 33.3%;
      &:last-child{
        width: 200px;
      }
        .my-step__line{width: calc(100% - 120px)}

    }
  }
  .form-dom{
   height: calc(100% - 150px);
    overflow: scroll;
  }
  .oper-btns{
    position: absolute;
    left:0;
    bottom:10px;
    width: 100%;
    text-align: center;
    .el-button{
      min-width: 85px;
    }
    .el-button.el-button--primary.is-plain{
      background-color: var(--el-color-bg-light);
      &:hover{
        background: var(--el-color-primary);
        color:#fff;
      }
    }
  }

  .cycle-con{
    display: flex;
    align-items: center;
    .cycle-con-date{
      width: 140px;
      padding-top: 15px;
      padding-left: 5px;
      .el-input{width: 100%!important}
    }
    .cycleName{
      width: 68px;
      text-align: right;
      padding-top: 15px;
    }
    .el-input{
      width: 140px;
    }
  }
}
.step-con01{
  width: 800px;
  margin:0 auto;
}
.step-con02{
  width: 1000px;
  margin:0 auto;
}
.step-con03{
  width: 1200px;
  margin:0 auto;
}
.con-container{
  h3{
    padding-left: 8px;
    font-size: 16px;
    font-weight: bold;
    color:#333;
    border-left:3px solid var(--el-color-primary);
  }
  .con-bor{
    padding: 20px 20px;
    margin: 10px 0 25px 0;
    border-radius:5px;
    border: 1px solid #d9d9d9;
  }
}
.cardTypeBg{
  min-width: 344px;
  min-height: 148px;
}
.cartTypeBg0,.cartTypeBg1,.cartTypeBg2,.cartTypeBg3{
  width: 332px;
  height: 174px;
}
.cartTypeBg0{
  background: url("../../assets/report/config/card-type0.png") left top no-repeat;
}
.cartTypeBg1{
  background: url("../../assets/report/config/card-type1.png") left top no-repeat;
}
.cartTypeBg2{
  background: url("../../assets/report/config/card-type2.png") left top no-repeat;
}
.cartTypeBg3{
  background: url("../../assets/report/config/card-type3.png") left top no-repeat;
}
.cartTypeBg4{
  width: 466px;
  height: 174px;
  background: url("../../assets/report/config/card-type4.png") left top no-repeat;
}

.card-type-demo0,.card-type-demo1,.card-type-demo2{
  width: 496px;
  height: 174px;
}
.card-type-demo0{
  background: url("../../assets/report/config/card-type-demo0.png") left top no-repeat;
}
.card-type-demo1{
  background: url("../../assets/report/config/card-type-demo1.png") left top no-repeat;
}
.card-type-demo2{
  background: url("../../assets/report/config/card-type-demo2.png") left top no-repeat;
}
.card-type-demo3{
  width: 790px;
  height: 174px;
  background: url("../../assets/report/config/card-type-demo3.png") left top no-repeat;
}
.card-type-demo4{
  width: 726px;
  height: 174px;
  background: url("../../assets/report/config/card-type-demo4.png") left top no-repeat;
}
.choose-info{
  .el-input{
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }
  .el-button{
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }

}
.card-type-demo{
  margin: 15px auto;
}

.limiters{
  overflow: hidden;
  width: 570px;
}
.del-itemConditionList{
  border:0;
  text-indent: -5000px;
  background: url("../../assets/report/config/icoDel.png")  center center no-repeat;
  background-size: 16px 16px;
}
.limiters-type{
  text-align: center;
}
.add-limiter{
  text-align: center;
  margin-top: 15px;
  .el-button{
    padding-left: 22px;
    border: 0;
    color: var(--el-color-primary);
    background: url("../../assets/report/config/icoAdd.svg") left center no-repeat;
  }
}
.enum-list{
  width: 570px;
  align-items: center;
  border:1px solid #DCDFE6;
  border-radius: 3px;
  min-height:32px;
  .el-tag{ margin:0 0 0 5px; }
  li{
    background: var(--el-color-bg-light);
    border-radius: 4px;
    margin:5px 5px;
    padding:0 8px;
    color: var(--el-color-primary);
  }
}
.header-con{
  display: flex;
  justify-content: space-between;
}
.tipInfo{
  padding:6px 30px;
  border:1px solid var(--el-color-bg-light);
  border-radius: 3px;
  color: rgba(23, 26, 29, 0.6);
  background:  var(--el-color-bg-light) url("../../assets/report/config/tip.png") 10px center no-repeat;
  background-size: 15px 15px;
}
.search-group{
  margin-bottom: 20px;
  .name-search{
    width: 106px;
    display: inline-block;
  }
}
.search-wrap{
  display: flex;
  justify-content: space-between;
  .el-select{width: 78%!important}
  .left-con{width:60%;border-right:1px solid #ddd; margin-right: 20px;}
  .right-con{
    width:40%;
    background-color: rgba(247, 249, 255, 1);

    .preview{
      margin-top:25px;
      text-align: center;
      color: #333333;
      &:before,&:after{content: ""; display: inline-block; width: 45px; height: 10px; }
      &:after{
        margin-left: 10px;
        background: linear-gradient(90deg, rgba(144, 183, 250, 1) 0%, rgba(144, 183, 250, 1) 0%, rgba(247, 249, 255, 1) 99%, rgba(247, 249, 255, 1) 100%);
        border: none;
        border-radius: 80px;
        border-top-right-radius: 0px;
        border-bottom-right-radius: 0px;

      }
      &:before{
        margin-right: 10px;
        background: linear-gradient(90deg, rgba(144, 183, 250, 1) 0%, rgba(144, 183, 250, 1) 0%, rgba(247, 249, 255, 1) 99%, rgba(247, 249, 255, 1) 100%);
        border: none;
        border-radius: 80px;
        border-top-right-radius: 0px;
        border-bottom-right-radius: 0px;
        transform: rotate(180deg);
      }

    }

    .card-item{
      height: 154px;
      width: 90%;
      margin: 0 auto;
      border-left: 4px solid var(--el-color-primary);
      border-top: 1px solid #dfdfdf;
      border-right: 1px solid #dfdfdf;
      border-bottom: 1px solid #dfdfdf;
      box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.15);
      border-radius: 5px;
      .card-title.card-title-0{
        padding: 18px 0 30px 16px;

      }
      .no-card-data.card-noData-0{
        margin-top: -10px;
      }
      .no-card-data{
        padding-top:0
      }
      .card-type-3{
        padding-top: 0;
      }
      .indexLabel3{
        margin-bottom: 0;
      }
    }

  }
}
.card{
  height: 140px;
  margin:10px 20px;
  .card-title{
    margin: 0;
    padding-top: 10px;
    text-align: center;
    font-size: 18px;
    color: #666666;
  }
  border:1px solid #EBEBEB;
  box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.0784313725490196);
  background: linear-gradient(180deg, rgba(228, 237, 255, 1) 0%, rgba(228, 237, 255, 1) 0%, rgba(255, 255, 255, 1) 56%, rgba(255, 255, 255, 1) 100%);
  .card-con{
    text-align: center;
  }
  .node-data{
    font-weight: 650;
    font-style: normal;
    font-size: 36px;
  }
}
.execute-search-card{
  text-align: right;
  margin: 20px 20px 0 0;
}
.tipMessage{
  div{text-align: center;}
}

.detail-desc {
    display: flex;
    align-items:center;
    padding: 16px;
    margin: 30px 0 0 0;
    border-radius: 5px;
    text-align: left;
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-weight: 400;
    font-size: 16px;
    color: #333;
    &:before{
      content:"";
      width: 20px;
      height:20px;
      display: inline-block;
      margin-right: 10px;
    }
    &.detail-fail{
      background-color: rgba(255, 242, 240, 1);
      &::before{
        background:url(../../assets/report/config/fail.svg) left center no-repeat;
        background-size:100%;
      }
    }
    &.detail-success{
      background-color: rgba(242, 253, 242, 1);
      &::before{
        background:url(../../assets/report/config/sucess.svg) left center no-repeat;
        background-size:100%;
      }
    }
  }
</style>
