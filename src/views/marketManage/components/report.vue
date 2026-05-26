<template>
  <div class="sub-title-sty">
    <i class="iconfont icon-xinxi-quan"></i>
    <span>支持对用户的上会报告上架、下架申请进行确认，并可对上会报告归属标签进行统一管控</span>
  </div>
  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <div class="search" v-show="showSearch">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
<!--        <el-form-item label="周期类型">
          <el-select v-model="queryParams.cycleType" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
            <el-option v-for="item in cycle_type" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>-->
<!--
        <custom-tag-tree type="2" parent-id="1" v-model:selected="queryParams.orgLabel" width="260" @change="handleQuery"></custom-tag-tree>
-->

        <custom-tag-tree type="2" parent-id="0" v-model:selected="queryParams.busiLabel" width="260" @change="handleQuery"></custom-tag-tree>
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
        <el-form-item label="报告名称">
          <el-input
            v-model="queryParams.reportName"
            placeholder="请输入名称关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.reportStatus" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
            <el-option v-for="dict in active_status" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="上架时间">
          <el-date-picker
            v-model="dateRangeOnShelf"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :disabled-date="disableDateFn"
            @change="handleQuery"
            style="width: 255px"
            :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
          ></el-date-picker>
        </el-form-item>
        <!-- <el-form-item class="form-btn">
          <el-button @click="handUpdateData">更新数据</el-button>
        </el-form-item> -->
      </el-form>
    </div>
  </transition>
  <el-card shadow="never">
    <el-table
      ref="contentFormRef"
      :height="440"
      v-loading="loading"
      tooltip-effect="dark myTooltips"
      :data="reportList"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
    >
      <el-table-column label="序号" width="60" type="index"></el-table-column>
      <el-table-column label="报告名称" prop="reportName" min-width="140px" show-overflow-tooltip></el-table-column>
      <el-table-column label="报告描述" prop="reportTitle" min-width="180px" show-overflow-tooltip />
<!--      <el-table-column :label="tag1" prop="orgLabelNameNoPath" min-width="180px">
        <template #default="scope">
          <span v-if="scope.row.orgLabelNameNoPath" v-for="(item,index) in scope.row.orgLabelNameNoPath.split(',')" :key="index">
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
          <span v-if="scope.row.busiLabelName" v-for="(item,index) in scope.row.busiLabelNameNoPath.split(',')" :key="index">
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
      <el-table-column label="上架时间" prop="onlineTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />
      <el-table-column label="owner" prop="createByName" min-width="100px" show-overflow-tooltip />
      <el-table-column fixed="right" label="操作" width="180">
        <template #default="scope">
          <el-button link type="primary" @click="handleShowBasic(scope.row)">标签管理</el-button>
          <el-button link type="primary" v-if="scope.row.reportStatus == '11' && scope.row.confirmStatus == '0'" @click="handleSureDialog(scope.row,'0')">上架确认</el-button>
          <el-button link type="primary" v-if="scope.row.reportStatus == '21' && scope.row.confirmStatus == '0'" @click="handleSureDialog(scope.row,'1')">下架确认</el-button>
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
  <!--标签管理弹窗-->
  <el-dialog
    title="标签管理"
    v-model="basicDialogVisible"
    @close="basicDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    width="560px"
  >
    <!-- <p>{{ basicForm.reportName }}</p> -->
    <el-form ref="basicFormRef" :model="basicForm" :rules="basicFormRules" label-width="100px">
<!--      <el-form-item :label="tag1" prop="orgLabelIds" required>
        <el-tree-select
          ref="orgRef"
          v-model="basicForm.orgLabelIds"
          :data="treeOrgData"
          :props="{ value: 'id', label: 'name', children: 'children' }"
          node-key="id"
          placeholder="请选择"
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
          style="width: calc(100% - 42px);margin-right: 10px;"
        ></el-tree-select>
        <span>({{ basicForm.orgLabelIds.length }}/2)</span>
      </el-form-item>-->
      <el-form-item :label="tag2+'：'" prop="busiLabelIds" required>
        <el-tree-select
          ref="busiRef"
          v-model="basicForm.busiLabelIds"
          :data="treeBusiData"
          :props="{ value: 'id', label: 'name', children: 'children' }"
          value-key="id"
          node-key="id"
          placeholder="请选择"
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
          style="width: calc(100% - 42px);margin-right: 10px;"
        ></el-tree-select>
        <span>({{ basicForm.busiLabelIds.length }}/3)</span>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="basicDialogCancel">取消</el-button>
        <el-button type="primary" @click="basicDialogSubmitForm">确定</el-button>
      </div>
    </template>
  </el-dialog>

  <!--上下架确认弹窗-->
  <el-dialog
    :title="sureDialog.title"
    v-model="sureDialog.visible"
    @close="sureDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    width="660px"
  >
    <template v-if="sureDialog.flag == '0'">
      <p class="sure-title">{{ sureDialog.data.reportName }}上架申请<!--<el-button link type="primary" @click="handleDetail(sureDialog.data)">查看详情</el-button>--></p>
      <p style="display: flex;align-items: flex-start;margin-bottom: 8px;">
        <img :src="sureDialog.data.homePage" alt="" v-if="!!sureDialog.data.homePage" style="width: 130px;height: 90px;"/>
        <img v-else src="../../../assets/report/defaultImg.png" alt="" style="width: 130px;height: 90px;"/>
        <span style="margin: 12px 0 0 10px;">
          <el-tooltip v-if="sureDialog.data.reportDesc.length > 100">
            <template #content>
              <span style="display: inline-block;max-width:300px;">{{ sureDialog.data.reportDesc }}</span>
            </template>
            <span>{{ sureDialog.data.reportDesc.substring(0,100) }}...</span>
          </el-tooltip>
          <span v-else>{{ sureDialog.data.reportDesc }}</span>
        </span>
      </p>
      <el-form ref="sureFormRef" :model="sureDialog.data" :rules="basicFormRules" label-width="130px">
        <el-form-item label="申请人：" class="mar-0">
          <span>{{ sureDialog.data.applyUser }}</span>
        </el-form-item>
        <el-form-item label="申请时间：" class="mar-0">
          <span>{{ sureDialog.data.applyTime }}</span>
        </el-form-item>
        <el-form-item label="申请说明：" class="mar-10">
          <span style="line-height: 22px;">{{ sureDialog.data.applyDesc }}</span>
        </el-form-item>
<!--        <el-form-item :label="tag1" prop="orgLabelIds" required>
          <el-tree-select
            ref="orgRef"
            v-model="sureDialog.data.orgLabelIds"
            :data="treeOrgData"
            :props="{ value: 'id', label: 'name', children: 'children' }"
            node-key="id"
            placeholder="请选择"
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
            style="width: calc(100% - 42px);margin-right: 10px;"
          ></el-tree-select>
          <span>({{ sureDialog.data.orgLabelIds?.length }}/2)</span>
        </el-form-item>-->
        <el-form-item :label="tag2+'：'" prop="busiLabelIds" required>
          <el-tree-select
            ref="busiRef"
            v-model="sureDialog.data.busiLabelIds"
            :data="treeBusiData"
            :props="{ value: 'id', label: 'name', children: 'children' }"
            value-key="id"
            node-key="id"
            placeholder="请选择"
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
            style="width: calc(100% - 42px);margin-right: 10px;"
          ></el-tree-select>
          <span>({{ sureDialog.data.busiLabelIds?.length }}/3)</span>
        </el-form-item>
      </el-form>
    </template>
    <template v-if="sureDialog.flag == '1'">
      <p class="sure-title">{{ sureDialog.data.reportName }}下架申请</p>
      <p style="display: flex;align-items: flex-start;margin-bottom: 8px;">
        <img :src="sureDialog.data.homePage" alt="" v-if="!!sureDialog.data.homePage" style="width: 130px;height: 90px;"/>
        <img v-else src="../../../assets/report/defaultImg.png" alt="" style="width: 130px;height: 90px;"/>
        <span style="margin: 12px 0 0 10px;">
          <el-tooltip v-if="sureDialog.data.reportDesc.length > 100">
            <template #content>
              <span style="display: inline-block;max-width:300px;">{{ sureDialog.data.reportDesc }}</span>
            </template>
            <span>{{ sureDialog.data.reportDesc.substring(0,100) }}...</span>
          </el-tooltip>
          <span v-else>{{ sureDialog.data.reportDesc }}</span>
        </span>
      </p>
      <el-form ref="sureFormRef" :model="sureDialog.data" label-width="100px">
        <el-form-item label="下架时间：" class="mar-0">
          <span>{{ sureDialog.data.offLineTime }}</span>
        </el-form-item>
        <el-form-item label="申请人：" class="mar-0">
          <span>{{ sureDialog.data.applyUser }}</span>
        </el-form-item>
        <el-form-item label="申请时间：" class="mar-0">
          <span>{{ sureDialog.data.applyTime }}</span>
        </el-form-item>
        <el-form-item label="申请说明：" class="mar-10">
          <span style="line-height: 22px;">{{ sureDialog.data.applyDesc }}</span>
        </el-form-item>
      </el-form>
    </template>
    <template #footer>
      <div class="dialog-footer">
        <!-- 取消按钮 -->
        <el-button @click="sureDialogCancel">取消</el-button>
        <!-- 确定按钮（动态文本） -->
        <el-button type="primary" @click="handleConfirmShelf(sureDialog.flag, sureDialog.data)">
          {{ sureDialog.flag == '0' ? '确认上架' : '确认下架' }}
        </el-button>
      </div>
    </template>
  </el-dialog>

</template>
<script setup lang="ts">
import {
  GetUdpCategoryTree,
  getListReportManageLang,
  getApplyDetail,
  confirmServiceLang,
  getTagList, updateReportBasicInfoLang
} from '@/api/dataReport/report';
import { ComponentInternalInstance } from 'vue';
import { DateModelType, ElForm } from 'element-plus';
import {openWindowInBrowser} from "@/utils";
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue";

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { cycle_type } = toRefs<any>(proxy?.useDict("cycle_type")); // any - 周期类型字典
const reportList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const queryFormRef = ref(ElForm);
const contentFormRef = ref(ElForm);
const defaultSort = ref<any>({ prop: '', order: null }); // any - 默认排序配置对象，prop: 排序字段名, order: 排序方向 'ascending' | 'descending' | null
const basicFormRef = ref(ElForm);
const sureFormRef = ref(ElForm);
const orgRef = ref();
const busiRef = ref();
const tag1 = ref('');
const tag2 = ref('');
const basicForm = ref<any>({ // any - 报告表单对象
  reportId: '',
  reportName: '',
  reportDesc: '',
  cycleType: '',
  reportType: '0',
  orgLabelIds: [],
  busiLabelIds: [],
  orgLabelId: '',
  orgLabelName: '',
  busiLabelId: '',
  busiLabelName: ''
});
const active_status = ref([
  {
    value: '12',
    label: '上架'
  },
  {
    value: '11',
    label: '上架中'
  },
  {
    value: '21',
    label: '下架中'
  }
]);
const basicFormRules = {
  orgLabelIds: [{ required: true, message: '不能为空' }],
  busiLabelIds: [{ required: true, message: '不能为空' }]
};

const queryParams = ref<any>({ // any - 查询参数对象
  pageNum: 1,
  pageSize: 10,
  reportName: '',
  cycleType: '',
  startOnlineDate: '',
  endOnlineDate: '',
  orgLabel: '',
  busiLabel: '',
  orderByColumn: defaultSort.value.prop,
  isAsc: defaultSort.value.order === 'ascending' ? 'asc' : defaultSort.value.order === 'descending' ? 'desc' : null
});
const dateRangeOnShelf = ref<[DateModelType, DateModelType]>(['', '']); // DateModelType - 上架时间范围
const treeOrgData = ref<any>([]); // any - 组织标签树数据
const treeBusiData = ref<any>([]); // any - 业务标签树数据
const treeOrgOption = ref<any>([]); // any - 组织标签选项
const treeBusiOption = ref<any>([]); // any - 业务标签选项
const basicDialogVisible = ref(false);
const sureDialog = ref<any>({ // any - 确认对话框配置对象
  flag: '',
  visible: false,
  title: '',
  data: {}
})
/** 限制日期 */
const disableDateFn = (time:any) => { // any - 时间参数，用于日期禁用判断
  return time.getTime() > new Date().getTime();
}

const basicDialogCancel = () => {
  basicDialogVisible.value = false;
};

const handleShowBasic = (row: any) => { // any - 报告数据行对象
  console.log(row,'row======')
  let obj = JSON.parse(JSON.stringify(row));
  basicForm.value = {
    reportId: obj.reportId,
    reportName: obj.reportName,
    reportDesc: obj.reportDesc,
    cycleType: obj.cycleType,
    reportType: obj.reportType,
  };
  basicForm.value.orgLabelIds = obj.orgLabelId ? obj.orgLabelId.split(','):[];
  basicForm.value.busiLabelIds = obj.busiLabelId ? obj.busiLabelId.split(','):[];
  basicDialogVisible.value = true;
};

const handleSelectOrg = () => {
  if(basicForm.value.orgLabelIds.length > 2) {
    proxy?.$modal.msgError('最多选择两个组织标签！');
    basicForm.value.orgLabelIds = basicForm.value.orgLabelIds.slice(0,2);
  }
}

const handleSelectBusi = () => {
  if(basicForm.value.busiLabelIds.length > 3) {
    proxy?.$modal.msgError('最多选择三个业务标签！');
    basicForm.value.busiLabelIds = basicForm.value.busiLabelIds.slice(0,3);
  }
}
const handleSureDialog = (data:any,flag:string) => { // any - data: 报告数据对象, flag: 操作类型 '0' | '1'
  let rowData = JSON.parse(JSON.stringify(data));
  sureDialog.value.data = rowData;
  sureDialog.value.flag = flag;
  sureDialog.value.title = flag == '0' ? '上架确认' : '下架确认';
  sureDialog.value.data.orgLabelIds = rowData.orgLabelIds ? rowData.orgLabelIds.split(','):[];
  sureDialog.value.data.busiLabelIds = rowData.busiLabelIds ? rowData.busiLabelIds.split(','):[];
  //查询申请详情
  getApplyDetail({reportId:rowData.langConfigId}).then(res => {
    sureDialog.value.data.serviceId = rowData.serviceId;
    sureDialog.value.data.applyUser = res.data.applyUser;
    sureDialog.value.data.applyTime = res.data.applyTime;
    sureDialog.value.data.applyDesc = res.data.applyDesc;
    sureDialog.value.data.homePage = res.data.homePage;
    sureDialog.value.data.approveId = res.data.approveId;
    sureDialog.value.data.offLineTime = res.data.offLineTime;
    sureDialog.value.visible = true;
  })

}


const sureDialogCancel = () => {
  sureDialog.value.data = {};
  sureDialog.value.flag = '';
  sureDialog.value.title = '';
  sureDialog.value.data.serviceId = '';
  sureDialog.value.data.applyUser = '';
  sureDialog.value.data.applyTime = '';
  sureDialog.value.data.applyDesc = '';
  sureDialog.value.data.approveId = '';
  sureDialog.value.visible = false;
}
const handleDetail = (row?: any) => { // any - 报告数据行对象
  //console.log(row);
  openWindowInBrowser('/subscription/detail?id='+row.reportId+'&pageType=marketManage'+'&opType=1')
  //router.push({ path: '/subscription/detail', query: { id: row.serviceId, pageType: 'marketManage' } })
};
/**
 * 显示层级数据
 * @param tree {Array} 树数据
 * @param func {Function} 回调函数
 * @param key{String} 指定返回字段名称
 * @param path {Array} 路径数据
 * @returns {*[]|[]|*}
 */
const treeFindPath = (tree: any, func: (arg0: any) => any, key= "", path:any):any => { // any - tree: 树形数据, func: 查找函数, key: 字段名, path: 当前路径, 返回值: 查找路径数组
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
  queryParams.value.startOnlineDate = dateRangeOnShelf.value?.[0] || '';
  queryParams.value.endOnlineDate = dateRangeOnShelf.value?.[1] || '';
  loading.value = true;
  let params = {};
  params = {
    ...queryParams.value,
    orgLabel: "",
    busiLabel: "",
    orgLabelIds: queryParams.value.orgLabel.toString(),
    busiLabelIds: queryParams.value.busiLabel.toString()
  }
  console.log(params,'params')
  await getListReportManageLang(params).then((res:any) => { // any - API响应结果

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
 * flg:0  上架| 1下架
 * 内容上下架操作
 *  */
const handleConfirmShelf = async (flag: 0 | 1, row?: any) => { // any - row: 报告数据对象
  if (flag == 0) {
    sureFormRef.value.validate(async (valid: boolean) => {
      if(valid) {
        await proxy?.$modal.confirm(`上架后，将在数据市场进行展示，是否确认上架？`);
        let org_nodes = sureDialog.value.data.orgLabelIds;
        let busi_nodes = sureDialog.value.data.busiLabelIds;
        let orgList:any = []; // any - 组织标签路径列表
        let orgIdList:any = []; // any - 组织标签ID路径列表
        let busiList:any = []; // any - 业务标签路径列表
        let busiIdList:any = []; // any - 业务标签ID路径列表
        org_nodes && org_nodes.forEach((item:any) => { // any - 组织标签ID
          let idPath = treeFindPath(treeOrgData.value, data => data.id === item, "id",['1']);
          let labelPath = treeFindPath(treeOrgData.value, data => data.id === item, "name",['经营组织']);
          orgIdList.push(idPath?.toString()?.replace(/,/g,'/'));
          orgList.push(labelPath?.toString()?.replace(/,/g,'/'));
        })
        busi_nodes && busi_nodes.forEach((item:any) => { // any - 业务标签ID // any - 业务标签ID
          let idPath = treeFindPath(treeBusiData.value, data => data.id === item, "id",['0']);
          let labelPath = treeFindPath(treeBusiData.value, data => data.id === item, "name",['业务域']);
          busiIdList.push(idPath?.toString()?.replace(/,/g,'/'));
          busiList.push(labelPath?.toString()?.replace(/,/g,'/'));
        })

        const res =  await confirmServiceLang({ // any - API响应结果
          langConfigId: row.langConfigId,
          approveId: row.approveId,
          orgLabel: orgIdList?.toString(),
          orgLabelName: orgList?.toString(),
          busiLabel: busiIdList?.toString(),
          busiLabelName: busiList?.toString(),
          confirmType: '1'
        });

        if (res.code==200) {
          sureDialogCancel();
          getList();
          proxy?.$modal.msgSuccess('确认上架成功');

        }
      }
    })
  } else {
    await proxy?.$modal.confirm(`报告下架后不可订阅或使用，确认下架“${row.reportName}”报告？`);
    const res =  await confirmServiceLang({
      langConfigId: row.langConfigId,
      serviceStatus: row.serviceStatus,
      approveId: row.approveId,
      confirmType: '2'
    });

    if (res.code==200) {
      sureDialogCancel();
      getList();
      proxy?.$modal.msgSuccess('下架成功');
    }

  }
};
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

//编辑基本信息提交
const basicDialogSubmitForm = async () => {
  basicFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      let org_nodes = basicForm.value.orgLabelIds;
      let busi_nodes = basicForm.value.busiLabelIds;
      let orgList:any = []; // any - 组织标签路径列表
      let orgIdList:any = []; // any - 组织标签ID路径列表
      let busiList:any = []; // any - 业务标签路径列表
      let busiIdList:any = []; // any - 业务标签ID路径列表
      org_nodes && org_nodes.forEach((item:any) => { // any - 组织标签ID
        let idPath = treeFindPath(treeOrgData.value, data => data.id === item, "id",['1']);
        let labelPath = treeFindPath(treeOrgData.value, data => data.id === item, "name",['经营组织']);
        orgIdList.push(idPath?.toString()?.replace(/,/g,'/'));
        orgList.push(labelPath?.toString()?.replace(/,/g,'/'));
      })
      busi_nodes && busi_nodes.forEach((item:any) => {
        let idPath = treeFindPath(treeBusiData.value, data => data.id === item, "id",['0']);
        let labelPath = treeFindPath(treeBusiData.value, data => data.id === item, "name",['业务域']);
        busiIdList.push(idPath?.toString()?.replace(/,/g,'/'));
        busiList.push(labelPath?.toString()?.replace(/,/g,'/'));
      })
      basicForm.value.orgLabel = orgIdList?.toString();
      basicForm.value.orgLabelName = orgList?.toString();
      basicForm.value.busiLabel = busiIdList?.toString();
      basicForm.value.busiLabelName = busiList?.toString();
      basicForm.value.queryType = '1';
      let res = await updateReportBasicInfoLang(basicForm.value); // any - API响应结果
      if (res.code == 200) {
        proxy?.$modal.msgSuccess("操作成功");
        basicDialogVisible.value = false;
        getList();
      }
    }
  })
};

/** 排序触发事件 */
const handleSortChange = (column: any) => { // any - 表格列对象
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

const initTreeList = async (id:any) => { // any - 树ID参数 '0' | '1'
  const res = await GetUdpCategoryTree({parentId: id});
  console.log(res, 'res');
  if (res.code == 200) {
    // 查询条件不需要限制根节点的选择
    if(id == '0') treeBusiOption.value = res.data;
    if(id == '1') treeOrgOption.value = res.data;
    //目前最多三级还可以这么判断 层级多需要递归
    let newData = JSON.parse(JSON.stringify(res.data));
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
    if(id == '0') treeBusiData.value = newData;
    if(id == '1') treeOrgData.value = newData;
  };
};

// watch(queryParams.value, ()=>{
//   getList();
// }, { immediate: true, deep: true })
const initTagName = async () => {
  const res = await getTagList();
  if(res.code == 200 && res.data.length > 0) {
    //tag2.value = res.data[0].name;
    tag1.value = res.data[0].name;
    tag2.value = res.data[1].name;
  }
};

onMounted(async() => {
  //初始化标签名称
  initTagName();
  await initTreeList('0');
  await initTreeList('1');
  getList();
});
</script>
<style lang="scss">
.myTooltips {
  max-width: 400px;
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
:deep(.custom-form .el-form-item__content) {
  z-index: 999999 !important;
}
.sure-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 500;
}
.iconfont.icon-xinxi-quan {
  margin: 0 5px;
  font-size: 14px;
  color: var(--el-color-primary);
}
.mar-0 {
  margin-bottom: 5px
}
.mar-10 {
  margin-bottom: 10px;
}
</style>
