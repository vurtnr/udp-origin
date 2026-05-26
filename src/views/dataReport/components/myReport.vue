<template>
  <div class="sub-title-sty report">
    <i class="iconfont icon-xinxi-quan"></i>
    <span>{{getLangLabel('RP0001-101')}}</span>
  </div>
  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <div class="search" v-show="showSearch">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item :label="getLangLabel('WB-INDEX-RP-0014')">
          <el-input
            v-model="queryParams.reportName"
            :placeholder="getLangLabel('MS0001-5')"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item :label="getLangLabel('RP0001-102')" prop="reportStatus">
          <el-select v-model="queryParams.reportStatus" :placeholder="getLangLabel('MS0001-GL-1')" clearable style="width: 120px" @change="handleQuery">
            <!-- <el-option label="全部" value="" /> -->
            <el-option v-for="dict in active_status" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
<!--
        <custom-tag-tree type="2" parent-id="1" v-model:selected="queryParams.orgLabel" width="260" @change="handleQuery"></custom-tag-tree>
-->
<!--
        <custom-tag-tree type="2" parent-id="0" v-model:selected="queryParams.busiLabel" width="260" @change="handleQuery"></custom-tag-tree>
-->
        <!--        <el-form-item label="组织标签" class="custom-form">
                  <el-tree-select
                    v-model="queryParams.orgLabel"
                    :data="treeOrgOption"
                    :props="{ value: 'id', label: 'name', children: 'children' }"
                    value-key="id"
                    placeholder="请选择"
                    @change="handleQuery"
                    clearable
                    filterable
                    multiple
                    check-strictly
                    :max-collapse-tags="2"
                    collapse-tags
                    collapse-tags-tooltip
                    popper-class="tree-popper"
                    style="width: 260px"
                    :teleported="false"
                    append-to="body"
                  ></el-tree-select>
                </el-form-item>
                <el-form-item label="业务标签" class="custom-form">
                  <el-tree-select
                    v-model="queryParams.busiLabel"
                    :data="treeBusiOption"
                    :props="{ value: 'id', label: 'name', children: 'children' }"
                    value-key="id"
                    placeholder="请选择"
                    @change="handleQuery"
                    clearable
                    filterable
                    multiple
                    check-strictly
                    :max-collapse-tags="2"
                    collapse-tags
                    collapse-tags-tooltip
                    popper-class="tree-popper"
                    style="width: 300px"
                    :teleported="false"
                    append-to="body"
                  ></el-tree-select>
                </el-form-item>-->
        <!--        <el-form-item label="周期类型">
                  <el-select v-model="queryParams.cycleType" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
                    &lt;!&ndash; <el-option label="全部" value="" /> &ndash;&gt;
                    <el-option v-for="item in cycle_type" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>-->
        <el-form-item :label="getLangLabel('RP0001-103')">
          <el-date-picker
            v-model="dateRangeOnShelf"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            :start-placeholder="getLangLabel('RP0001-104')"
            :end-placeholder="getLangLabel('RP0001-105')"
            :disabled-date="disableDateFn"
            style="width: 255px"
            :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
            @change="getList"
          ></el-date-picker>
        </el-form-item>
        <el-form-item :label="getLangLabel('WB-INDEX-RP-0006')">
          <el-date-picker
            v-model="dateRangeUpdate"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            :start-placeholder="getLangLabel('RP0001-104')"
            :end-placeholder="getLangLabel('RP0001-105')"
            :disabled-date="disableDateFn"
            style="width: 255px"
            :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
            @change="getList"
          ></el-date-picker>
        </el-form-item>
      </el-form>
    </div>
  </transition>
  <el-card shadow="never">
    <template #header>
      <el-row :gutter="10">
        <el-col :span="1.5">
          <el-button type="primary" @click="handleShowBasic('')">
            <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />{{getLangLabel('RP0001-106')}}
          </el-button>
        </el-col>
      </el-row>
    </template>
    <el-table
      ref="contentFormRef"
      tooltip-effect="dark myTooltips"
      :height="440"
      v-loading="loading"
      :data="reportList"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
    >
      <!-- <el-table-column label="序号" width="60" type="index" align="center" hidden>
        <template #default="scope">
          <span>{{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}</span>
        </template>
      </el-table-column> -->
      <el-table-column :label="getLangLabel('MS0001-18')" width="60" type="index"></el-table-column>
      <el-table-column :label="getLangLabel('WB-INDEX-RP-0014')" prop="reportName" min-width="140px" show-overflow-tooltip>
        <template #default="scope">
          <el-button link type="primary" @click="handleViewCycle(scope.row)">{{ scope.row.reportName }}</el-button>
        </template>
      </el-table-column>
      <el-table-column :label="getLangLabel('WB-INDEX-RP-0021')" prop="reportDesc" min-width="180px" show-overflow-tooltip />
<!--           <el-table-column :label="tag1" prop="orgLabelNameNoPath" min-width="180px">
              <template #default="scope">
                <span v-if="!!scope.row.orgLabelNameNoPath" v-for="(item,index) in scope.row.orgLabelNameNoPath.split(',')" :key="index">
                  <el-tooltip placement="top" popper-class="anchor-tip">
                    <template #content>
                      <p>{{scope.row.orgLabelName.split(',')[index]}}</p>
                    </template>
                    <span class="cell-tag"
                      >{{item}}<el-divider direction="vertical" v-show="index !== scope.row.orgLabelNameNoPath.split(',').length-1"
                    /></span>
                  </el-tooltip>
                </span>
              </template>
            </el-table-column>-->
      <el-table-column :label="tag2" prop="busiLabelNameNoPath" min-width="280px">
        <template #default="scope">
          <span v-if="!!scope.row.busiLabelNameNoPath" v-for="(item,index) in scope.row.busiLabelNameNoPath.split(',')" :key="index">
            <el-tooltip placement="top" popper-class="anchor-tip">
              <template #content>
                <p>{{scope.row.busiLabelName.split(',')[index]}}</p>
              </template>
              <span class="cell-tag"
              >{{item}}<el-divider direction="vertical" v-show="index !== scope.row.busiLabelNameNoPath.split(',').length-1"
              /></span>
            </el-tooltip>
          </span>
        </template>
      </el-table-column>
      <!--      <el-table-column label="周期类型" prop="cycleType" min-width="100px">
              <template #default="scope">
                <dict-tag :options="cycle_type" :value="scope.row.cycleType" />
              </template>
            </el-table-column>-->
      <el-table-column :label="getLangLabel('MS0001-8')" prop="reportStatus" min-width="100px">
        <template #default="scope">
          <dict-tag :options="active_status" :value="scope.row.reportStatus" />
        </template>
      </el-table-column>
      <el-table-column :label="getLangLabel('WB-INDEX-RP-0006')" prop="updateTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />
      <el-table-column :label="getLangLabel('RP0001-103')" prop="onlineTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />
      <el-table-column fixed="right" :label="getLangLabel('WB-INDEX-RP-0029')" width="470">
        <template #default="scope">
          <div class="operate-btn">
          <template v-for="langItem in scope.row.reportLangInfoList">
            <el-button v-if="scope.row.reportType==='1'" link type="primary" @click="handleEdit(scope.row,langItem)">{{getLangLabel('WB-INDEX-RP-0008')}}{{langItem.langText}}</el-button>
          </template>
<!--          <el-button v-if="scope.row.reportType==='1'" link type="primary"  @click="handleEdit(scope.row)">{{getLangLabel('WB-INDEX-RP-0024')}}</el-button>-->
          <el-button v-if="scope.row.reportType==='0'" link type="primary" @click="handleViewCycle(scope.row)" >{{getLangLabel('RP0001-107')}}</el-button>
          <el-button link type="primary" @click="handleShowBasic(scope.row)" :disabled="scope.row.reportStatus == '11' || scope.row.reportStatus == '21'">{{getLangLabel('WB-INDEX-RP-0019')}}</el-button>
          <el-button link type="primary" :disabled="scope.row.onlineBtn == '0' || scope.row.reportStatus == '11' || scope.row.reportStatus == '21'" @click="UpDownDialog(scope.row,'1')">{{getLangLabel('RP0001-108')}}</el-button>
          <el-button
            link
            type="primary"
            v-if="scope.row.reportStatus == '21'"
            @click="handleCancelOffShelf(scope.row)"
            :disabled="scope.row.reportStatus!='21'"
          >{{getLangLabel('DATA-COMMON-0015')}}</el-button>
          <el-button
            link
            type="primary"
            @click="UpDownDialog(scope.row,'2')"
            v-else
            :disabled="scope.row.reportStatus!='12'"
          >{{getLangLabel('RP0001-109')}}</el-button>
<!--
          <el-button link type="primary" @click="handleShowSub(scope.row)" style="min-width: 70px;justify-content: flex-start;">{{getLangLabel('RP0001-110')}}<span v-if="scope.row.newSubReport == '1'" style="line-height:12px;color: #ff3300;"><el-icon><WarningFilled /></el-icon></span></el-button>
-->
          <el-button link type="primary" @click="handleViewShare(scope.row)" style="min-width: 70px;justify-content: flex-start;">{{getLangLabel('RP0001-111')}}</el-button>
          <el-button link type="danger" :disabled="scope.row.reportStatus == '12' || scope.row.reportStatus == '11' || scope.row.reportStatus == '21' " @click="handleDelete(scope.row)">{{getLangLabel('RP0001-47')}}</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-if="total > 0"
      v-model:total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-card>
  <!--基本信息弹窗-->
  <el-dialog
    :title="getLangLabel('RP0001-112')"
    class="publish-dialog"
    v-model="basicDialogVisible"
    @close="basicDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="560px"
  >
    <el-form ref="basicFormRef" :model="basicForm" :rules="basicFormRules" label-width="150px">

      <div class="defalut-lang_set">
        <el-checkbox-group v-model="langCheckList">
          <el-checkbox  v-for="langItem in langList" :label="langItem.langTitle" :value="langItem.langTitle"  @change="(val:any)=>chooseLangVal(val,langItem.langTitle)"/>
        </el-checkbox-group>
        <el-form-item :label="getLangLabel('DATA-COMMON-0001')">
          <el-tooltip
            class="box-item"
            effect="dark"
            :content="getLangLabel('DATA-COMMON-0004')"
            placement="top"
          >
            <i class="iconfont icon-xinxi-quan"></i>
          </el-tooltip>
          <el-select v-model="basicForm.defaultLangType" :placeholder="getLangLabel('MS0001-GL-1')" clearable style="width: 205px">
            <el-option v-for="item in langList" :key="item.langType" :label="item.langTitle" :value="item.langType" />
          </el-select>
        </el-form-item>
      </div>
      <div class="lang-set-tabs">
        <el-tabs v-model="langVal" @tab-click="handleClick">
          <el-tab-pane v-for="(reportLangList,key) in basicForm.reportLangList" :label="reportLangList.langText" :name="reportLangList.langText">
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
<!--      <el-form-item :label="`${getLangLabel('DATA-MARKET-0021')}:`" prop="reportName">-->
<!--        <el-input v-model="basicForm.reportName" :placeholder="getLangLabel('WB-INDEX-0084')" maxlength="50" show-word-limit clearable />-->
<!--      </el-form-item>-->
<!--      <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0021')}:`"  prop="reportDesc" label-width="150px">-->
<!--        <el-input v-model="basicForm.reportDesc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit :placeholder="getLangLabel('WB-INDEX-0084')" clearable />-->
<!--      </el-form-item>-->
      <el-form-item prop="cycleValue" class="choose-version">
        <template #label>
          <span> <!-- 保持原有样式类 -->
            {{getLangLabel('WB-INDEX-RP-0022')}}：
          </span>
        </template>
        <div>
          {{reportTypeName}}
          <el-switch
            v-model="basicForm.reportType"
            active-value="0"
            inactive-value="1"
            active-color="#0070FF"
            inactive-color="#C2C2C2"
            :disabled="flag==='edit'"
          >
          </el-switch>
        </div>
<!--        <el-input v-if="flag==='add' && basicForm.reportType === '0'" v-model="basicForm.cycleValue" :placeholder="getLangLabel('RP0001-113')" maxlength="20" show-word-limit clearable />-->
      </el-form-item>
<!--      <el-form-item label="数据市场可见：" prop="marketShow" required>
        <el-radio-group v-model="basicForm.marketShow">
          <el-radio label="0">默认可见</el-radio>
          <el-radio label="1">授权可见</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="owner：" prop="ownerByName" class="half-width" required>
        <el-autocomplete
          v-model="basicForm.ownerByName"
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
      <el-form-item label="管家" prop="butlerByName" class="half-width">
        <el-autocomplete
          v-model="basicForm.butlerByName"
          :fetch-suggestions="searchCharge"
          :trigger-on-focus="false"
          value-key="nickName"
          clearable
          style="width: 570px"
          placeholder="请输入姓名或工号"
          @select="handleChargeSelect"
          @blur="indexChargeBlur"
        />
      </el-form-item>-->
      <el-form-item :label="tag1" prop="orgLabelIds" required>
        <el-tree-select
          ref="orgRef"
          v-model="basicForm.orgLabelIds"
          :data="treeOrgData"
          :props="{ value: 'id', label: 'name', children: 'children' }"
          node-key="id"
          :placeholder="getLangLabel('MS0001-GL-1')"
          :teleported="false"
          clearable
          filterable
          multiple
          :multiple-limit="1"
          check-strictly
          :max-collapse-tags="1"
          collapse-tags
          collapse-tags-tooltip
          popper-class="tree-popper"
          @change="handleSelectOrg"
          style="width: 298px;margin-right: 10px;"
        ></el-tree-select>
        <span>({{ basicForm.orgLabelIds.length }}/1)</span>
      </el-form-item>
<!--      <el-form-item :label="tag2" prop="busiLabelIds" required>
        <el-tree-select
          ref="busiRef"
          v-model="basicForm.busiLabelIds"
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
          :max-collapse-tags="2"
          collapse-tags
          collapse-tags-tooltip
          popper-class="tree-popper"
          @change="handleSelectBusi"
          style="width: 298px;margin-right: 10px;"
        ></el-tree-select>
        <span>({{ basicForm.busiLabelIds.length }}/5)</span>
      </el-form-item>-->

    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="basicDialogCancel">{{getLangLabel('RP0001-36')}}</el-button>
        <el-button type="primary" @click="basicDialogSubmitForm('1')" v-if="flag == 'add'" v-loading="saveLoading">{{getLangLabel('RP0001-114')}}</el-button>
        <el-button type="primary" @click="basicDialogSubmitForm('0')" v-loading="saveLoading" v-reClick>{{getLangLabel('RP0001-1')}}</el-button>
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
    <el-form ref="basicFormRefOnLine" :model="upDownDialog.formData" label-width="130px">
      <el-form-item :label="`${getLangLabel('WB-INDEX-RP-0020')}：`" prop="reportName" >
        <el-input v-model="upDownDialog.data.reportName" :placeholder="getLangLabel('WB-INDEX-0084')" disabled />
      </el-form-item>
      <template v-if="upDownDialog.flag == '2'">
        <el-form-item label prop="type">
          <el-radio-group v-model="upDownDialog.formData.type">
            <el-radio value="0">{{getLangLabel('RP0001-115')}}</el-radio>
            <el-radio value="1">{{getLangLabel('RP0001-119')}}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="getLangLabel('RP0001-120')" prop="offLineTime" v-if="upDownDialog.formData.type === '1'">
          <el-date-picker
            v-model="upDownDialog.formData.offLineTime"
            type="date"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :placeholder="getLangLabel('RP0001-120')"
            :disabled-date="disableDate"
            style="width: 160px;"
          />
        </el-form-item>
      </template>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="upDownDialogCancel">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
        <el-button type="primary" @click="handleOnOffShelf(upDownDialog.flag,upDownDialog.data)">{{getLangLabel('WB-INDEX-RP-0023')}}</el-button>
      </div>
    </template>
  </el-dialog>
  <el-dialog
    :title="getLangLabel('RP0001-110')"
    class="sure-dialog"
    v-model="subDialogVisible"
    @close="subDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    :footer="false"
    width="860px"
  >
    <div class="search" >
      <el-form ref="subQueryFormRef" :model="subQueryForm" :inline="true">
        <el-form-item :label="getLangLabel('RP0001-121')" prop="applyUserName">
          <el-input v-model="subQueryForm.applyUserName" :placeholder="getLangLabel('MC0001-8')" clearable style="width: 160px" @blur="getSubList" />
        </el-form-item>
        <el-form-item :label="getLangLabel('WB-INDEX-0100')" prop="applyUserDeptName">
          <el-input v-model="subQueryForm.applyUserDeptName" :placeholder="getLangLabel('MC0001-8')" clearable style="width: 160px" @blur="getSubList" />
        </el-form-item>
      </el-form>
    </div>
    <el-table
      ref="subTableRef"
      tooltip-effect="dark myTooltips"
      :height="440"
      v-loading="subLoading"
      :data="subList"
    >
      <!-- <el-table-column label="序号" width="60" type="index"></el-table-column> -->
      <el-table-column :label="getLangLabel('RP0001-121')" prop="userName" min-width="140px" show-overflow-tooltip />
      <el-table-column :label="getLangLabel('WB-INDEX-0100')" prop="deptName" min-width="140px" show-overflow-tooltip />
      <el-table-column :label="getLangLabel('RP0001-122')" prop="createTime" min-width="180px" />
      <el-table-column :label="getLangLabel('WB-INDEX-RP-0015')" prop="approveDesc" min-width="150px" show-overflow-tooltip />
      <el-table-column :label="getLangLabel('MS0001-8')" width="120">
        <template #default="scope">
          <span @click.stop="">
            <el-switch
              v-model="scope.row.approveStatus"
              inline-prompt
              :active-text="getLangLabel('RP0001-123')"
              :inactive-text="getLangLabel('MS0001-GL-2')"
              active-value="2"
              inactive-value="1"
              @change="()=>handleSubOnOrOff(scope.row,scope.row.approveStatus)"
            />
          </span>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-if="subTotal > 0"
      v-model:total="subTotal"
      v-model:page="subQueryForm.pageNum"
      v-model:limit="subQueryForm.pageSize"
      @pagination="getSubList"
    />
  </el-dialog>

  <el-dialog
    :title="getLangLabel('DATA-COMMON-0016')"
    class="publish-dialog"
    v-model="chooseLangDisable"
    @close="langModalCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="560px"
  >
    <el-radio-group  v-model="editLangVal">
      <el-radio  v-for="item in basicForm.reportLangList" :value="item.langType">{{item.langText}}</el-radio>
    </el-radio-group>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="langModalCancel">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
        <el-button type="primary" @click="langConfirm">{{getLangLabel('WB-INDEX-RP-0023')}}</el-button>
      </div>
    </template>
  </el-dialog>

</template>
<script setup lang="ts">
import {
  GetUdpCategoryTree,
  cancelOffShelfLang,
  getApplyDetail,
  GetMyCreateReportLang,
  updateReportBasicInfoLang,
  saveReportBasicInfoLang,
  delReportLang,
  enableOrNotCycle,
  getApproveSubReport,
  changeSubReportStatus,
  getTagList,
  checkReportLock, queryServiceTagList, onlineOrOffReportLang,offLineLang
} from '@/api/dataReport/report';
import { getReportBasicInfoLang } from '@/views/report/api';
import {ComponentInternalInstance, ref} from 'vue';
import {DateModelType, ElForm, ElMessageBox} from 'element-plus';
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue";

import useLanguage from "@/configs/language";
import {getListUser} from "@/api/dataIndex";
import {delServiceLang, getDgCategoryList} from "@/api/marketManage/marketManage";
import {getAllLangCon} from "@/api/login";
import { encrypt } from '@/utils/jsencrypt';
import {decrypt} from "@/utils/jsencrypt";
const { getLangLabel } = useLanguage();

const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { cycle_type, report_category } = toRefs<any>(proxy?.useDict("cycle_type","report_category")); // any - 字典类型对象，包含周期类型和报告分类
const reportList = ref([]);
const loading = ref(true);
const subLoading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const queryFormRef = ref(ElForm);
const contentFormRef = ref(ElForm);
const defaultSort = ref<any>({ prop: '', order: null }); // any - 默认排序配置对象，包含排序字段和排序方向
const basicFormRef = ref(ElForm);
const orgRef = ref();
const busiRef = ref();
const flag = ref('add');
const tag1 = ref('');
const tag2 = ref('');
const route = useRoute();
const upDownDialog = ref<any>({
  flag: '',
  title: '',
  data: {},
  visible: false,
  formData: {}
}); // any - 上下架对话框配置对象，包含对话框状态、标题和表单数据

const chooseLangDisable=ref(false);

const active_status = ref([
  {
    value: '00',
    label: getLangLabel('DATA-COMMON-0056')
  },
  {
    value: '12',
    label: getLangLabel('RP0001-108')
  },
  {
    value: '11',
    label: getLangLabel('DATA-COMMON-0057')
  },
  {
    value: '22',
    label: getLangLabel('RP0001-109')
  },
  {
    value: '21',
    label: getLangLabel('DATA-COMMON-0058')
  }
]);
const reportTypeName = ref(getLangLabel('WB-INDEX-RP-0034'));
const basicForm = ref<any>({
  reportId: '',
  reportName: '',
  reportDesc: '',
  cycleType: '',
  reportType: '0',
  orgLabelIds: [],
  busiLabelIds: [],
  orgLabelId: '',
  busiLabelId: '',
  // cycleValue:'',
  marketShow:'',
  ownerByName:'',
  butlerByName:'',
  orgLabel:'',
  orgLabelName:'',
  busiLabel:'',
  busiLabelName:'',
  ownerBy:'',
  butlerBy:'',
  defaultLangType:'',
  reportLangList:[]
}); // any - 报告基本信息表单对象，包含报告名称、描述、类型等信息
const basicFormRules = reactive({
  reportName: [{ required: true, message: getLangLabel('WB-INDEX-RP-0035'), trigger: 'blur' }],
  reportDesc: [{ required: true, message: getLangLabel('WB-INDEX-RP-0036'), trigger: 'blur' }],
  marketShow: [{ required: true, message: getLangLabel('DATA-COMMON-0059'), trigger: 'blur'  }],
  ownerByName: [{ required: true, message: getLangLabel('DATA-COMMON-0060'), trigger: 'blur'  }],
  orgLabelIds: [{ required: true, message: getLangLabel('DATA-COMMON-0036') }],
  busiLabelIds: [{ required: true, message: getLangLabel('DATA-COMMON-0036') }]
  //cycleType: [{ required: true, message: '报告周期不能为空', trigger: 'blur' }],
  //cycleValue: [{ required: true, message: '版本名称不能为空', trigger: 'blur' }],
  //reportType: [{ required: true, message: '报告类型不能为空' }],
  //orgLabelIds: [{ required: true, message: '不能为空', trigger: 'blur' }],
  //busiLabelIds: [{ required: true, message: '不能为空', trigger: 'blur' }]
});

const queryParams = ref<any>({
  pageNum: 1,
  pageSize: 10,
  reportName: '',
  reportStatus: '',
  cycleType: '',
  startOnlineDate: '',
  endOnlineDate: '',
  startUpdateDate: '',
  endUpdateDate: '',
  orgLabel: '',
  busiLabel: '',
  orderByColumn: defaultSort.value.prop,
  isAsc: defaultSort.value.order === 'ascending' ? 'asc' : defaultSort.value.order === 'descending' ? 'desc' : null
}); // any - 查询参数对象，包含页码、每页条数、报告名称等过滤条件
const dateRangeUpdate = ref<[DateModelType, DateModelType]>(['', '']);
const dateRangeOnShelf = ref<[DateModelType, DateModelType]>(['', '']);
const treeOrgData = ref<any>([]); // any[] - 组织标签树数据
const treeBusiData = ref<any>([]); // any[] - 业务标签树数据
const treeOrgOption = ref<any>([]); // any[] - 组织标签选项数据
const treeBusiOption = ref<any>([]); // any[] - 业务标签选项数据
const basicDialogVisible = ref(false);
const subDialogVisible = ref(false);
const subTotal = ref(0);
const subQueryFormRef = ref(ElForm);
const subList = ref<any>([]); // any[] - 订阅列表数据
const subQueryForm = ref<any>({
  applyUserName: '',
  applyUserDeptName: '',
  pageNum: 1,
  pageSize: 10
}); // any - 订阅查询参数对象，包含申请人姓名、部门等过滤条件
const reportInfo = ref<any>({}); // any - 报告信息对象
const saveLoading = ref(false);

//语言列表
const langList=ref<any>([]); // any[] - 语言列表数据，包含各种语言的配置信息
const langVal=ref('');
const editLangVal=ref('');
const saveRerportInfo=ref();

const langCheckList=ref(['中文']);

watch(
  () => basicForm.value.reportType,
  (newVal) => {
    reportTypeName.value = newVal === '0' ? getLangLabel('WB-INDEX-RP-0034') : getLangLabel('WB-INDEX-RP-0044');
  },
  { deep: true }
);

/**
 * 取消下架弹确认框
 */
const handleCancelOffShelf = async (row: any) => { // row: any - 要取消下架的报告行数据对象
  try {
    // 初始化
    const result = await getApplyDetail({ reportLangConfigId:row.langConfigId });
    let msg = row.reportName + getLangLabel('DATA-COMMON-0061')+'?';
    if ( result.data.offLineTime) {
      msg = row.reportName + getLangLabel('DATA-COMMON-0062') + result.data.offLineTime + getLangLabel('DATA-COMMON-0063') + '?';
    }
    const res = await proxy?.$modal.confirm(msg);
    if (res) {
      const response = await cancelOffShelfLang({
        langConfigId: row.langConfigId
      });
      if (response.code === 200) {
        getList();
      }
    }
  } catch (error) {
    console.error('Error in handleCancelOffShelf:', error);
  }
};

/** 限制日期 */
const disableDateFn = (time:any) => { // time: any - 日期对象，用于禁用未来日期
  return time.getTime() > new Date().getTime();
}

const disableDate = (time:any) => { // time: any - 日期对象，用于禁用过去日期
  return time.getTime() <= new Date().getTime();
}

const handleShowSub = async (info:any) => { // info: any - 报告信息对象，包含 reportId 等属性
  reportInfo.value = info;
  /*  subQueryForm.value.applyUserName = info.applyUserName;
    subQueryForm.value.applyUserDeptName = info.applyUserName;*/
  subQueryForm.value.reportId = info.reportId;
  subDialogVisible.value = true;
  getSubList();
}

//解密路由参数
let decryptRoute:any = null; // any - 解密后的路由参数对象，包含 reportName 等属性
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

const subDialogCancel = () => {
  subDialogVisible.value = false;
  getList();
}

const getSubList = async() => {
  subLoading.value = true;
  let params = {};
  params = {
    ...subQueryForm.value,
  }
  await getApproveSubReport(params).then((res:any) => { // res: any - API 响应结果对象，包含 code、rows、total 等属性
    if (res.code == 200) {
      subList.value = res.rows;
      subTotal.value = res.total;
      subLoading.value = false;
    }
  }).catch(()=> {
    subLoading.value = false;
  });
}
const handleSubOnOrOff = async(row:any,status:string) => { // row: any - 订阅行数据对象；status: string - 审核状态
  let res = await changeSubReportStatus({
    approveId: row.approveId
  });
  if (res.code==200) {
    proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-RP-0043'));
  }
}

const handleOnOrOff = async(row:any,status:string) => { // row: any - 周期行数据对象；status: string - 启用/禁用状态
  let res = await enableOrNotCycle({
    cycleId: row.cycleId,
    cycleStatus: status
  });
  if (res.code==200) {
    getList();
    proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-RP-0043'));
  }
}

const UpDownDialog = async (row?: any, flag: string) => { // row: any - 报告行数据对象；flag: string - 上下架标志
  if(flag == '2') {
    //下架弹框
    upDownDialog.value.title = getLangLabel('RP0001-118');
    upDownDialog.value.flag = '2';
    upDownDialog.value.formData.type = '0';
    upDownDialog.value.data.reportName = row?.reportName;
    upDownDialog.value.data.langConfigId = row?.langConfigId;
    upDownDialog.value.visible = true;
  }else {
    await proxy?.$modal.confirm(getLangLabel('DATA-COMMON-0064'));
    await offLineLang({'confirmType':'1','langConfigId':row.langConfigId});
    getList();
    proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-0066'));
  }
}

const upDownDialogCancel = () => {
  upDownDialog.value.flag = '';
  upDownDialog.value.title = '';
  upDownDialog.value.data = {};
  upDownDialog.value.formData = {};
  upDownDialog.value.visible = false;
}

const basicDialogCancel = () => {
  basicDialogVisible.value = false;
};

const handleShowBasic = async(row: any) => { // row: any - 报告行数据对象，用于编辑基本信息

  flag.value = row !== '' ? 'edit' : 'add';
  //let obj = JSON.parse(JSON.stringify(row));
  let obj : any = {};
  if(row !== '') {
    let res = await getReportBasicInfoLang({langConfigId: row.langConfigId, queryType: '1'});
    if(res.code == 200) {
      obj = res.data;
    }
  }

  basicForm.value = {
    reportId: obj?.reportId,
    reportName: obj?.reportName,
    reportDesc: obj?.reportDesc,
    cycleType: obj?.cycleType,
    reportType: obj?.reportType,
    cycleValue:obj?.cycleValue,
    marketShow: obj?.marketShow,
    ownerByName: obj?.ownerByName,
    butlerByName: obj?.butlerByName,
    orgLabelIds:[],
    orgLabel:obj?.orgLabel,
    orgLabelName:obj?.orgLabelName,
    busiLabelIds:[],
    busiLabel:obj?.busiLabel,
    busiLabelName:obj?.busiLabelName,
    ownerBy:obj?.ownerBy,
    defaultLangType:obj?.defaultLangType,
    butlerBy:obj?.butlerBy,
    reportLangList:obj?.reportLangList,
  };
  if(flag.value=='add'){
    langCheckList.value=['中文'];
    basicForm.value.reportType = '0';
    addFromData(langCheckList.value)
  }
  if(flag.value=='edit'){
    basicForm.value.langConfigId=row.langConfigId;
    if(basicForm.value.reportLangList.length>0){
      let langCheckArray=[] as any;
      basicForm.value.reportLangList.forEach((item:any,key:number)=>{ // item: any - 报告语言配置项；key: number - 索引
        langCheckArray.push(item.langText);

      })

      nextTick(()=>{
        langCheckList.value=langCheckArray;
      })
    }
  }

  console.log('basicForm.value---',basicForm.value,'obj---',obj?.reportLangList)

  //获取语言内容
  getAllLanges(flag.value)
  basicForm.value.orgLabelIds = obj?.orgLabelId ? obj.orgLabelId.split(','):[];
  basicForm.value.busiLabelIds = obj?.busiLabelId ? obj.busiLabelId.split(','):[];

  basicDialogVisible.value = true;
};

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

const getList = async () => {
  queryParams.value.startUpdateDate = dateRangeUpdate.value?.[0] || '';
  queryParams.value.endUpdateDate = dateRangeUpdate.value?.[1] || '';
  queryParams.value.startOnlineDate = dateRangeOnShelf.value?.[0] || '';
  queryParams.value.endOnlineDate = dateRangeOnShelf.value?.[1] || '';
  loading.value = true;
  let params = {};
  params = {
    ...queryParams.value,
    orgLabel: queryParams.value.orgLabel.toString(),
    busiLabel: queryParams.value.busiLabel.toString()
  }
  await GetMyCreateReportLang(params).then((res:any) => {
    if (res.code == 200) {
      reportList.value = res.rows;
      total.value = res.total;
      loading.value = false;
    }
  }).catch(()=> {
    loading.value = false;
  });
};

/**
 * 搜索按钮操作
 */
const handleQuery = () => {
  // queryParams.value.pageNum = 1;
  getList();
};



const handleViewCycle = (row:any) => {
  if('1' == row.reportType){
    // 跳转到详情页
    const { reportId, cycleId,langConfigId } = row;
    const encryptParams:any = encrypt(JSON.stringify({ // any - 加密后的路由参数对象
      reportId: reportId,
      langConfigId,
      cycleId: cycleId,
      queryType: '0' ,
      from: 'myCreateReport'}));

    const href = router.resolve({
      path: `/viewReport/see`,
      query: { p: encryptParams}
    }).href;
    window.open(href, "_self");
  }else {
    const encryptParams:any = encrypt(JSON.stringify({
      reportId: row.reportId,
      reportName: row.reportName,
      type: row.cycleType,
      langConfigId:row.langConfigId}));
    router.push({ path: '/subscription/cycle-list',query: { p: encryptParams} });
  }
}
const handleViewShare = (row:any) => {
  const href = router.resolve({
    path: `/shareReport`,
    query: { reportLangConfigId: row.langConfigId }
  }).href;
  window.open(href, "_blank");
}
const handleSelectOrg = () => {
  if(basicForm.value.orgLabelIds.length > 1) {
    proxy?.$modal.msgError(getLangLabel('RP0001-134'));
    basicForm.value.orgLabelIds = basicForm.value.orgLabelIds.slice(0,1);
  }
}

const handleSelectBusi = () => {
  console.log(basicForm.value.busiLabelIds,'basicForm.value.busiLabelIds')
  if(basicForm.value.busiLabelIds.length > 5) {
    proxy?.$modal.msgError(getLangLabel('RP0001-135'));
    basicForm.value.busiLabelIds = basicForm.value.busiLabelIds.slice(0,5);
  }
}

//编辑基本信息提交
const basicDialogSubmitForm = async (type:string) => {
  basicFormRef.value.validate(async (valid: boolean) => {
    console.log('valid---',valid)
    if(!valid){
      saveLoading.value = false;
      ElMessage({
        message: getLangLabel('DATA-COMMON-0065'),
        type: 'warning',
      })
    }
    if (valid) {
      saveLoading.value = true;
      let org_nodes = basicForm.value.orgLabelIds;
      let busi_nodes = basicForm.value.busiLabelIds;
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
      basicForm.value.orgLabel = orgIdList?.toString();
      basicForm.value.orgLabelName = orgList?.toString();
      basicForm.value.busiLabel = busiIdList?.toString();
      basicForm.value.busiLabelName = busiList?.toString();
      basicForm.value.cycleLangType=basicForm.value.defaultLangType;


      const res = flag.value == 'edit' ? await updateReportBasicInfoLang(basicForm.value) : await saveReportBasicInfoLang(basicForm.value);
      if (res.code == 200) {
        proxy?.$modal.msgSuccess(getLangLabel('DATA-MARKET-0031'));
        saveLoading.value = false;
        basicDialogVisible.value = false;
        getList();

        if(type==='1'){
          chooseLangDisable.value=true;
          saveRerportInfo.value=res.data;
          editLangVal.value = basicForm.value.reportLangList[0].langType;
        }
        else{

        }
        //router.push({ path: `/report/edit`, query: {reportId: item.reportId, cycleId: item.cycleId,langType:item.langType,saveType:!!item.cycleId?'edit':'add',from: 'myCreateReport'}})
        //flag.value == 'edit' || type == '0' ? getList() : router.push({ path: `/report/edit`,query: {reportId: res.data.id, cycleId: res.data.cycleId,saveType:'add',from: 'myCreateReport'}})
      } else {
        saveLoading.value = false;
      }
    }
  })
};

/**
 * 下架操作
 * @param flag 操作类型（0-上架，1-下架，其他-取消下架）
 * @param row 报告数据行
 */
const handleOnOffShelf = async (flag: string, row?: any) => {
  // 根据操作类型显示不同确认信息（已注释）
  //flag == '0' ? await proxy?.$modal.confirm(`确认提交“${row.reportName}”上架申请？`) : flag == '1' ? await proxy?.$modal.confirm(`报告下架后数据市场将不再展现该报告，同时已订阅的报告也不可查看，确认下架吗？`) : await proxy?.$modal.confirm(`确认取消下架？`) ;
  
  // 调用下架API
  const res = await offLineLang({
    'langConfigId': row.langConfigId,
    'offLineTime': upDownDialog.value.formData.offLineTime,
    'confirmType': flag
  });
  
  // 操作成功后刷新列表并关闭对话框
  if (res.code == 200) {
    getList();
    // 根据操作类型显示不同成功消息（已注释）
    //flag == '0' ? proxy?.$modal.msgSuccess('上架成功') : flag == '1' ? proxy?.$modal.msgSuccess('下架成功') : proxy?.$modal.msgSuccess('取消下架成功') ;
    upDownDialogCancel();
  }
};

/**
 * 删除报告
 * @param row 报告数据行
 */
const handleDelete = async (row?: any) => {
  // 显示删除确认对话框（已注释）
  //await proxy?.$modal.confirm(`报告删除后无法恢复，是否确认删除：“${row.reportName}”报告？`);

  // 使用ElMessageBox显示删除确认
  await ElMessageBox.confirm(
    `${getLangLabel('RP0001-132')}“${row.reportName}”${getLangLabel('RP0001-133')}？`,
    getLangLabel('RP0001-131'),
    {
      confirmButtonText: getLangLabel('RP0001-92'),
      cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),
      type: 'warning'
    }
  );

  // 调用删除API
  await delReportLang({ langConfigId: row.langConfigId });
  
  // 刷新列表并显示成功消息
  getList();
  proxy?.$modal.msgSuccess(getLangLabel('RP0001-130'));
};

/**
 * 排序触发事件
 * @param column 排序的列信息
 */
const handleSortChange = (column: any) => {
  // 设置排序字段
  queryParams.value.orderByColumn = column.prop;
  // 设置排序方向（升序/降序）
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  // 重新加载列表
  getList();
};

/**
 * 初始化树列表
 * @param id 父节点ID（0-业务标签，1-组织标签）
 */
const initTreeList = async (id: any) => {
  // 调用API获取UDP分类树
  const res = await GetUdpCategoryTree({ parentId: id });
  console.log(res, 'res');
  
  if (res.code == 200) {
    // 查询条件不需要限制根节点的选择
    if (id == '0') treeBusiOption.value = res.data; // 业务标签树
    if (id == '1') treeOrgOption.value = res.data; // 组织标签树
    
    // 目前最多三级还可以这么判断，层级多需要递归
    let newData = JSON.parse(JSON.stringify(res.data));
    
    // 节点禁用逻辑（已注释）
    // newData.forEach((item:any) => {
    //   item.disabled = true;
    //   if(item.children) {
    //     item.children.forEach((el:any)=> {
    //       if(el.children && el.children.length > 0) {
    //         el.disabled = true;
    //       }
    //     })
    //   }
    // })
    
    if (id == '0') treeBusiData.value = newData;
    if (id == '1') treeOrgData.value = newData;
  };
};

/**
 * 编辑报告
 * @param row 报告行数据对象
 * @param item 语言项数据对象
 */
const handleEdit = async (row: any, item: any) => {
  console.log("编辑报告row----", row);
  
  if (row) {
    // 准备检查锁定状态的参数
    //params={reportId:row.reportId,reportName:reportInfo.value.reportName,cycleType:reportInfo.value.cycleType,cycleId:row.cycleId,'cycleValue':row.cycleValue}
    let params = {
      reportId: item.reportId,
      cycleId: item.cycleId
    };
    
    // 检查报告锁定状态
    const res = await checkReportLock(params);
    
    if (res.code === 200) {
      console.log("编辑报告res----", res);
      
      // 如果报告可以编辑
      if (res.data.editOrNot == '1') {
        // 加密路由参数
        const encryptParams: any = encrypt(JSON.stringify({
          reportId: item.reportId,
          cycleId: item.cycleId,
          langType: item.langType,
          langConfigId: row.langConfigId,
          saveType: !!item.cycleId ? 'edit' : 'add',
          from: 'myCreateReport'
        }));
        
        // 跳转到报告编辑页面
        router.push({ path: `/report/edit`, query: { p: encryptParams } });
      } else if (res.data.editOrNot == '0') {
        // 如果报告被锁定，显示错误消息
        proxy?.$modal.msgError(`${getLangLabel('DATA-COMMON-0066')}“${res.data.userName}”${getLangLabel('DATA-COMMON-0067')}`);
      }
    }
  }
};
/**
 * 初始化标签名称
 */
const initTagName = async () => {
  // 调用API查询服务标签列表
  const res = await queryServiceTagList({ id: -1 });
  console.log('res---查询到标签的值了吗--', res);
  
  if (res.code == 200 && res.data.length > 0) {
    tag1.value = res.data[1].title; // 设置第一个标签名称
    //tag2.value = res.data[0].title; // 设置第二个标签名称（已注释）
  }
};
/**
 * 获取所有语言
 * @param type 操作类型（'add'-添加，'edit'-编辑）
 */
const getAllLanges = async (type: string) => {
  // 调用API获取所有语言配置
  const res = await getAllLangCon();
  
  if (res.code == 200) {
    // 保存语言列表
    langList.value = res.data;
    console.log('res.data--', res.data);
    
    // 根据操作类型设置默认语言
    if (type === 'add') {
      // 添加时使用第一种语言作为默认语言
      langVal.value = res.data[0].langTitle;
      basicForm.value.defaultLangType = res.data[0].langType;
    } else {
      // 编辑时根据现有默认语言类型设置
      const current = langList.value.filter(item => item.langType === basicForm.value.defaultLangType);
      langVal.value = current[0].langTitle;
    }

    console.log('所有语言---', basicForm.value.defaultLangType, 'langType---', res.data[0].langType);
  }
};

/**
 * 编辑的语言内容
 * @param val 语言标题
 * @param k 语言索引
 */
const edidFormData = async (val: string, k: number) => {
  // 创建默认的语言表单数据
  const fromDefaultData = {
    reportName: '',
    reportDesc: '',
    langText: "",
    langType: ''
  };

  // 设置语言标题和类型
  fromDefaultData.langText = val;
  fromDefaultData.langType = (k - 1).toString();

  // 添加到语言列表中
  basicForm.value.reportLangList.push(fromDefaultData);

  console.log('basicForm.value.reportLangList--', basicForm.value);
};

/**
 * 选择语言值
 * @param val 选中状态
 * @param title 语言标题
 */
const chooseLangVal = (val: any, title: string) => {
  // 如果是编辑模式
  if (flag.value === 'edit') {
    // 如果已有语言列表
    if (basicForm.value.reportLangList.length > 0) {
      // 遍历语言列表
      basicForm.value.reportLangList.forEach((item: any, key: number) => {
        // 如果是取消选中
        if (!val) {
          if (item.langText === title) {
            // 有取消选中的项，弹出确认框
            ElMessageBox.confirm(
              `${getLangLabel('DATA-COMMON-0041')}${title}${getLangLabel('DATA-COMMON-0042')}`,
              getLangLabel('RP0001-33'),
              {
                confirmButtonText: getLangLabel('RP0001-92'),
                cancelButtonText: getLangLabel('RP0001-36'),
                type: 'warning'
              }
            ).then(() => {
              // 用户点击确定，从列表中移除该语言
              basicForm.value.reportLangList.splice(key, 1);
            }).catch(() => {
              // 用户点击取消，恢复之前的选中状态
              langCheckList.value.push(item.langText);
            });
          }
        } else {
          // 如果是选中，添加语言内容
          edidFormData(title, basicForm.value.reportLangList.length + 1);
        }
      });
    } else {
      console.log('进到添加了吗--');
      if (val) {
        console.log('zou');
        // 如果是选中且列表为空，添加语言内容
        edidFormData(title, basicForm.value.reportLangList.length + 1);
      }
    }
    return;
  }
};

/**
 * 添加动态语言配置内容
 * @param newVal 选中的语言列表
 */
const addFromData = (newVal: any) => {
  // 清空现有语言列表
  basicForm.value.reportLangList = [];

  // 遍历选中的语言列表
  newVal.forEach((item: any, k: number) => {
    // 添加的表单内容，根据选中语言选择
    const fromDefaultData = {
      reportName: '',
      reportDesc: ''
    };

    // 添加到语言列表
    basicForm.value.reportLangList.push(fromDefaultData);
    // 设置语言标题
    basicForm.value.reportLangList[k].langText = item;
    // 设置语言类型
    basicForm.value.reportLangList[k].langType = langList.value.length > 0 
      ? langList.value.filter(lang => lang.langTitle === item)[0].langType 
      : '0';
  });

  console.log('formData.value.reportLangList---', basicForm.value.reportLangList);
};


/**
 * 切换语言tab
 * @param tab 标签页对象
 * @param event 事件对象
 */
const handleClick = (tab: any, event: any) => {
  console.log('切换语言tab---', tab, event);
};

/**
 * 关闭语言选择
 */
const langModalCancel = () => {
  // 启用语言选择
  chooseLangDisable.value = false;
};

/**
 * 打开选择语音
 * @param data 语言数据对象
 */
const openLangModa = (data: any) => {
  // 打开选择语音功能（待实现）
};

/**
 * 语言确认
 */
const langConfirm = () => {
  // 启用语言选择
  chooseLangDisable.value = false;
  console.log('saveRerportInfo.value---', saveRerportInfo.value);
  
  // 获取报告信息
  const { langConfigId, cycleLangId, id, cycleId } = saveRerportInfo.value;
  
  // 加密路由参数
  const encryptParams: any = encrypt(JSON.stringify({
    reportId: id,
    cycleId: cycleId,
    langConfigId: langConfigId,
    saveType: 'edit',
    cycleLangId: cycleLangId,
    langType: editLangVal.value,
    from: 'myCreateReport'
  }));
  
  // 跳转到编辑报告页面
  router.push({ path: `/report/edit`, query: { p: encryptParams } });
};

watch(()=>basicDialogVisible.value,()=>{
  //addFromData(langCheckList.value)
})

//监听选择几种语言
watch(()=>langCheckList.value,(newVal,oldVal)=>{
  console.log('监听到langCheckList吗---',newVal)
  langCheckList.value=newVal;
  langVal.value=newVal[0]
  if(flag.value==='edit'){
    return
  }
    addFromData(newVal)
}, { immediate: true, deep: true })


/**
 * 组件挂载后初始化
 */
onMounted(async () => {
  // 获取解密后的路由参数
  const { reportName } = getDecryptRouteParam();
  
  // 初始化标签名称
  initTagName();
  
  // 初始化所属会议场景（已注释）
  //initTreeOrgData();
  
  // 初始化业务标签（已注释）
  //initTreeBusiData();

  // 初始化业务标签树（已注释）
  //await initTreeList('0');
  
  // 初始化所属会议场景树
  await initTreeList('1');
  
  // 如果有报告名称参数，设置到查询条件中
  if (reportName) {
    queryParams.value.reportName = reportName as string;
  }
  
  // 加载报告列表
  getList();
});
</script>
<style lang="scss">
@import '@/assets/styles/variables.module.scss';
.choose-version{
  .el-form-item__content{
    display: flex;
    .el-input{ width: calc(100% - 97px); margin-left: 10px}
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
.tree-popper {
  .el-tree {
    width: 100% !important;
  }
}
.myTooltips {
  max-width: 400px;
}
.sure-dialog {
  .el-dialog__body {
    height: 580px;
  }
  .search {
    padding: 0;
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
:deep(.el-card__body) {
  padding-bottom: 16px !important;
}
.cell-tag:hover {
  color: var(--el-color-primary);
}
.el-button {
  outline: unset !important;
}

:deep(.custom-form .el-form-item__content) {
  z-index: 999999 !important;
}
.sub-title-sty.report {
  height: unset;
  line-height: unset;
  display: flex;
  align-items: baseline;
  padding: 5px 0;
  >.iconfont {
    position: relative;
    margin: 0 5px;
    font-size: 14px;
    color: var(--el-color-primary);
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
.edit-lang{
  li{
    cursor: pointer;
    padding: 5px;
    color: var(--el-color-primary);
    &:hover{
      background: #f5f5f5;
    }
  }
}
.operate-btn{
  display: flex;
  align-items: center;
  ul{
    display: flex;
    align-items: center;
    line-height: 14px;
      margin-bottom: 0;
      padding-bottom: 0;
  }
}
</style>
