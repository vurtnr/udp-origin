<template>
  <div class="sub-title-sty">
    <i class="iconfont icon-xinxi-quan"></i>
    <span>支持对用户的数据报表上架、下架申请进行确认，并可对数据报表归属标签进行统一管控</span>
  </div>
  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <div class="search" v-show="showSearch">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="开发工具">
          <el-select v-model="queryParams.sourceType" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
            <el-option v-for="item in fromList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
          </el-select>
        </el-form-item>
        <el-form-item label="报表名称">
          <el-input
            v-model="queryParams.serviceName"
            placeholder="请输入名称关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
<!--        <el-form-item label="组织标签" class="custom-form">
          <el-tree-select
            v-model="queryParams.orgLabel"
            :data="treeOrgOption"
            :props="{ value: 'id', label: 'title', children: 'children' }"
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
        </el-form-item>-->
<!--
        <custom-tag-tree type="1" parent-id="1" v-model:selected="queryParams.orgLabel" width="260" @change="handleQuery"></custom-tag-tree>
-->
        <custom-tag-tree type="1" parent-id="0" v-model:selected="queryParams.busiLabel" width="260" @change="handleQuery"></custom-tag-tree>
<!--        <el-form-item label="业务标签" class="custom-form">
          <el-tree-select
            v-model="queryParams.busiLabel"
            :data="treeBusiOption"
            :props="{ value: 'id', label: 'title', children: 'children' }"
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
        <el-form-item label="状态">
          <el-select v-model="queryParams.serviceStatus" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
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
<!--        <el-form-item class="form-btn">-->
<!--          <el-button @click="handUpdateData">更新数据</el-button>-->
<!--        </el-form-item>-->
      </el-form>
    </div>
  </transition>
  <el-card shadow="never">
    <el-table
      ref="contentFormRef"
      v-loading="loading"
      :data="statementList"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
    >
      <el-table-column label="序号" width="60" type="index"></el-table-column>
      <el-table-column label="报表名称" prop="serviceName" min-width="400px">
        <template #default="scope">
          <span  @click="handleDetail(scope.row)"  style="color: var(--el-color-primary);cursor: pointer;">
            {{ scope.row.serviceName }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="开发工具" prop="sourceTypeText" min-width="100px" />
<!--      <el-table-column :label="tag1" prop="orgLabelNameNoPath" min-width="180">
        <template #default="scope">
          <template v-if="scope.row.orgLabelNameNoPath != null && scope.row.orgLabelName != null">
            <span v-for="(item,index) in scope.row.orgLabelNameNoPath.split(',')" :key="index">
              <el-tooltip placement="top" popper-class="anchor-tip">
                <template #content>
                  <p>{{scope.row.orgLabelName.split(',')[index]}}</p>
                </template>
                <span class="cell-tag">{{item}}<el-divider direction="vertical" v-show="index !== scope.row.orgLabelNameNoPath.split(',').length-1" /></span>
              </el-tooltip>
            </span>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>-->
      <el-table-column :label="tag2" prop="busiLabelNameNoPath" min-width="320">
        <template #default="scope">
          <template v-if="scope.row.busiLabelNameNoPath != null && scope.row.busiLabelName != null">
            <span v-for="(item,index) in scope.row.busiLabelNameNoPath.split(',')" :key="index">
              <el-tooltip placement="top" popper-class="anchor-tip">
                <template #content>
                  <p>{{scope.row.busiLabelName.split(',')[index]}}</p>
                </template>
                <span class="cell-tag">{{item}}<el-divider direction="vertical" v-show="index !== scope.row.busiLabelNameNoPath.split(',').length-1" /></span>
              </el-tooltip>
            </span>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="版本" prop="serviceVersion" min-width="140" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.serviceVersion }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="serviceStatus" width="100">
        <template #default="scope">
          <dict-tag :options="active_status" :value="scope.row.serviceStatus" />
        </template>
      </el-table-column>
      <el-table-column
        label="原报表更新时间"
        prop="originCreateTime"
        sortable="custom"
        :sort-orders="['ascending', 'descending', null]"
        min-width="180px"
      />
      <el-table-column label="上架时间" prop="onlineTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />
      <el-table-column label="开发者" prop="chargeName" min-width="160" show-overflow-tooltip />
      <el-table-column label="业务对接人" prop="originCreateName" min-width="160" show-overflow-tooltip />
      <el-table-column fixed="right" label="操作" width="180">
        <template #default="scope">
          <el-button link type="primary" :disabled="scope.row.confirmStatus == '0'" @click="handleShowBasic(scope.row)">标签管理</el-button>
          <el-button link type="primary" v-if="scope.row.serviceStatus == '11' && scope.row.confirmStatus == '0'" @click="handleSureDialog(scope.row,'0')">上架审核</el-button>
          <el-button link type="primary" v-if="scope.row.serviceStatus == '21' && scope.row.confirmStatus == '0'" @click="handleSureDialog(scope.row,'1')">下架审核</el-button>
          <!-- <el-button link type="primary" @click="handleUpdate(scope.row)" v-hasPermi="['system:role:edit']">编辑</el-button>
          <el-button
            link
            type="primary"
            @click="handleOnOffShelf(1,scope.row)"
            :disabled="scope.row.onlineBtn!='1' "
            v-hasPermi="['system:role:edit']"
            >上架</el-button
          >
          <el-button
            link
            type="primary"
            @click="handleOnOffShelf(0,scope.row)"
            :disabled="scope.row.serviceStatus!='12'"
            v-hasPermi="['system:role:edit']"
            >下架</el-button
          > -->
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
    <el-form ref="basicFormRef" :model="basicForm" :rules="basicFormRules" label-width="130px">
      <el-form-item :label="tag2" prop="busiLabelIds" required>
        <el-tree-select
          ref="busiRef"
          v-model="basicForm.busiLabelIds"
          :data="treeBusiData"
          :props="{ value: 'id', label: 'title', children: 'children' }"
          value-key="id"
          node-key="id"
          placeholder="请选择"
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
          style="width: calc(100% - 42px);margin-right: 10px;"
        ></el-tree-select>
        <span>({{ basicForm.busiLabelIds?.length }}/5)</span>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="basicDialogCancel">取 消</el-button>
        <el-button type="primary" @click="basicDialogSubmitForm">确 定</el-button>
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
      <p class="sure-title">
        {{ sureDialog.data.serviceName }}上架申请
        <el-button link type="primary" @click="handleDetail(sureDialog.data)">查看详情</el-button>
      </p>
      <p class="sure-title">
        <template v-if="sureDialog.data.langDetailList?.length > 0" v-for="(btnItem,j) in sureDialog.data.langDetailList" :key="j">
          <el-button link type="primary" @click="handleToView(btnItem.originLink)" v-if="btnItem.originLink">{{btnItem.langText}}PC端预览</el-button>
          <el-button link type="primary" @click="handleToView(btnItem.appOriginLink)" v-if="btnItem.appOriginLink">{{btnItem.langText}}APP端预览</el-button>
        </template>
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
        <el-form-item :label="tag2+'：'" prop="busiLabelIds" required>
          <el-tree-select
            ref="busiRef"
            v-model="sureDialog.data.busiLabelIds"
            :data="treeBusiData"
            :props="{ value: 'id', label: 'title', children: 'children' }"
            value-key="id"
            node-key="id"
            placeholder="请选择"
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
            style="width: calc(100% - 42px);margin-right: 10px;"
          ></el-tree-select>
          <span>({{ sureDialog.data.busiLabelIds?.length }}/5)</span>
        </el-form-item>
        <el-form-item label="审核结果：" prop="type">
          <el-radio-group v-model="sureDialog.data.type">
            <el-radio value="1">通过</el-radio>
            <el-radio value="0">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="sureDialog.data.type == '0'"  label=" " prop="desc" class="mar-10">
          <el-input v-model="sureDialog.data.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item v-else class="mar-10">
          <el-input v-model="sureDialog.data.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable />
        </el-form-item>
      </el-form>
    </template>
    <template v-if="sureDialog.flag == '1'">
      <p class="sure-title">{{ sureDialog.data.serviceName }}下架申请<el-button link type="primary" @click="handleDetail(sureDialog.data)">查看详情</el-button></p>
      <el-form ref="sureFormRef" :model="sureDialog.data" :rules="basicFormRules" label-width="130px">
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
        <el-form-item :label="tag2+'：'" prop="busiLabelIds" required>
          <el-tree-select
            ref="busiRef"
            v-model="sureDialog.data.busiLabelIds"
            :data="treeBusiData"
            :props="{ value: 'id', label: 'title', children: 'children' }"
            value-key="id"
            node-key="id"
            placeholder="请选择"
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
            style="width: calc(100% - 42px);margin-right: 10px;"
            disabled
          ></el-tree-select>
          <span>({{ sureDialog.data.busiLabelIds?.length }}/5)</span>
        </el-form-item>
        <el-form-item label="审核结果：" prop="type">
          <el-radio-group v-model="sureDialog.data.type">
            <el-radio value="1">通过</el-radio>
            <el-radio value="0">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="sureDialog.data.type == '0'"  label=" " prop="desc" class="mar-10">
          <el-input v-model="sureDialog.data.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item v-else class="mar-10">
          <el-input v-model="sureDialog.data.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable />
        </el-form-item>
      </el-form>
    </template>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="sureDialogCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirmShelf(sureDialog.flag, sureDialog.data)">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import {
  getDictList,
  updateData,
  getDgCategoryList,
  serviceManagerListLang,
  getApplyDetail, confirmServiceLang, editCateByIdLang, getDetailByIdLang
} from '@/api/marketManage/marketManage';
import {queryServiceTagList} from '@/api/dataReport/report';
import { ComponentInternalInstance } from 'vue';
import { ElForm, DateModelType } from 'element-plus';
import {openWindowInBrowser} from "@/utils";
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue";
import {
  onlineOrOffHomePage,
  saveHomePage
} from "@/api/system/home";
const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const statementList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const queryFormRef = ref(ElForm);
const contentFormRef = ref(ElForm);
const defaultSort = ref<any>({ prop: 'createTime', order: 'descending' }); // any - 默认排序配置对象，prop: 排序字段名, order: 排序方向 'ascending' | 'descending' | null
const treeOrgData = ref<any>([]); // any - 组织标签树数据
const treeBusiData = ref<any>([]); // any - 业务标签树数据
const treeOrgOption = ref<any>([]); // any - 组织标签选项
const treeBusiOption = ref<any>([]); // any - 业务标签选项
const basicDialogVisible = ref(false);
const basicFormRef = ref(ElForm);
const sureFormRef = ref(ElForm);
const orgRef = ref();
const busiRef = ref();
const basicForm = ref<any>({ // any - 表单对象
  reportId: '',
  reportName: '',
  reportDesc: '',
  cycleType: '',
  reportType: '0',
  busiLabelIds: [],
  busiLabelId: '',
  busiLabelName: '',
  type: '',
});
const tag1 = ref('');
const tag2 = ref('');
const basicFormRules = {
  busiLabelIds: [{ required: true, message: '不能为空' }],
  type: [{ required: true, message: '不能为空' }],
  desc: [{ required: true, message: '请输入驳回原因！', trigger: 'blur' }],
};
const lang = localStorage.getItem('userLang')||'zh-cn';
const sureDialog = ref<any>({ // any - 确认对话框配置对象
  flag: '',
  visible: false,
  title: '',
  data: {
    type:'1'
  }
})

const queryParams = ref<any>({ // any - 查询参数对象
  pageNum: 1,
  pageSize: 20,
  serviceName: '',
  sourceType: '',
  categoryId: '',
  orgLabel: [],
  busiLabel: [],
  serviceStatus: '',
  onlineStartTime: '',
  onlineEndTime: '',
  orderByColumn: '',
  isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc'
});

const fromList = ref<any>([]); // any - 开发工具选项列表
const dateRangeCreate = ref<[DateModelType, DateModelType]>(['', '']);
const dateRangeOnShelf = ref<[DateModelType, DateModelType]>(['', '']);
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

/* 限制日期 */
const disableDateFn = (time: any) => {
  return time.getTime() > new Date().getTime();
};

const handleSureDialog = async(data:any,flag:string) => { // any - data: 报表数据对象, flag: 操作类型 '0' | '1'
  let rowData = JSON.parse(JSON.stringify(data));
  sureDialog.value.data = {...sureDialog.value.data,...rowData};
  sureDialog.value.flag = flag;
  sureDialog.value.data.type = '1';
  sureDialog.value.data.desc = '';
  sureDialog.value.title = flag == '0' ? '上架审核' : '下架审核';
  sureDialog.value.data.busiLabelIds = rowData.busiLabelIds ? rowData.busiLabelIds.split(','):[];
  if(flag == '0') {
    const res = await getDetailByIdLang(data.langConfigId, '1');
    sureDialog.value.data.langDetailList = res.data.langDetailList;
  }
  //查询申请详情
  getApplyDetail({serviceId:rowData.langConfigId}).then(res => {
    sureDialog.value.data.serviceId = rowData.langConfigId;
    sureDialog.value.data.applyUser = res.data.applyUser;
    sureDialog.value.data.applyTime = res.data.applyTime;
    sureDialog.value.data.applyDesc = res.data.applyDesc;
    sureDialog.value.data.approveId = res.data.approveId;
    sureDialog.value.data.offLineTime = res.data.offLineTime;
    sureDialog.value.visible = true;
  })

}

const sureDialogCancel = () => {
  sureDialog.value.data = {};
  sureDialog.value.flag = '';
  sureDialog.value.title = '';
  sureDialog.value.visible = false;
}
const basicDialogCancel = () => {
  basicDialogVisible.value = false;
};

const handleShowBasic = (row: any) => {
  console.log(row,'row======')
  let obj = JSON.parse(JSON.stringify(row));
  basicForm.value = {
    langConfigId: obj.langConfigId,
    reportName: obj.reportName,
    reportDesc: obj.reportTitle,
    cycleType: obj.cycleType,
    reportType: obj.reportType,
  };
  basicForm.value.busiLabelIds = obj.busiLabelIds ? obj.busiLabelIds.split(','):[];
  basicDialogVisible.value = true;
};
const handleSelectBusi = () => {
  if(basicForm.value.busiLabelIds.length > 5) {
    proxy?.$modal.msgError('最多选择五个业务标签！');
    basicForm.value.busiLabelIds = basicForm.value.busiLabelIds.slice(0,5);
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
const treeFindPath = (tree: any, func: (arg0: any) => any, key= "", path:any):any => { // any - tree: 树形数据, func: 查找函数, key: 字段名, path: 当前路径, 返回值: 查找路径数组
  if (!tree) return []
  for (let data of tree) {
    key=== "" ? path.push(data) : path.push(data[key]);
    if (func(data)) return path
    if (data.children && data.children?.length) {
      let findChildren:any = treeFindPath(data.children, func, key, path)
      if (findChildren?.length) return findChildren
    }
    path.pop()
  }
  return []
}

//编辑基本信息提交
const basicDialogSubmitForm = async () => {
  basicFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      let busi_nodes = basicForm.value.busiLabelIds;
      let busiList:any = []; // any - 业务标签路径列表
      let busiIdList:any = []; // any - 业务标签ID路径列表
      busi_nodes && busi_nodes.forEach((item:any) => { // any - 业务标签ID
        let idPath = treeFindPath(treeBusiData.value, data => data.id === item, "id",['0']);
        let labelPath = treeFindPath(treeBusiData.value, data => data.id === item, "title",['业务域']);
        busiIdList.push(idPath?.toString()?.replace(/,/g,'/'));
        busiList.push(labelPath?.toString()?.replace(/,/g,'/'));
      })
      basicForm.value.busiLabel = busiIdList?.toString();
      basicForm.value.busiLabelName = busiList?.toString();
      let res = await editCateByIdLang(basicForm.value);
      if (res.code == 200) {
        proxy?.$modal.msgSuccess("操作成功");
        basicDialogVisible.value = false;
        getList();
      }
    }
  })
};

/**
 * 查询内容信息列表
 */
const getList = async () => {
  queryParams.value.createStartTime = dateRangeCreate.value?.[0] || '';
  queryParams.value.createEndTime = dateRangeCreate.value?.[1] || '';

  queryParams.value.onlineStartTime = dateRangeOnShelf.value?.[0] || '';
  queryParams.value.onlineEndTime = dateRangeOnShelf.value?.[1] || '';


  let params = {};
  params = {
    ...queryParams.value,
    orgLabel: queryParams.value.orgLabel.toString(),
    busiLabel: queryParams.value.busiLabel.toString()
  }
  loading.value = true;
  const res = await serviceManagerListLang(params);
  if (res.code==200) {
    for(let item of res.rows){
      item.sourceTypeText = parseStr(item.sourceTypeText)
    }
    statementList.value = res.rows;
    total.value = res.total;
    loading.value = false;
  }
};

/**
 * 搜索按钮操作
 */
const handleQuery = (e) => {
   queryParams.value.pageNum = 1;
  e?.target?.blur()
  getList();
};
const handUpdateData = async () => {
  await proxy?.$modal.confirm(`您确定要更新数据么`);
  loading.value = true;
  await updateData();
  getList();
  proxy?.$modal.msgSuccess('更新成功');
  loading.value = false;
};
const handleDetail = (row?: any) => {
  // console.log(row);
  //openWindowInBrowser('/subscription/detail?id='+row.serviceId+'&pageType=marketManage'+'&opType=1')
  openWindowInBrowser('/subscription/detail?id='+row.langConfigId+'&pageType=marketManage'+'&opType=0');
  //router.push({ path: '/subscription/detail', query: { id: row.serviceId, pageType: 'marketManage' } })
};

/**
 * flg:0  上架| 1下架
 * 内容上下架操作
 *  */
const handleConfirmShelf = async (flag: 0 | 1, row?: any) => { // any - row: 报表数据对象
  // return
  if (flag == 0) {
    sureFormRef.value.validate(async (valid: boolean) => {
      if(valid) {
        row.type == '1' && await proxy?.$modal.confirm(`是否确认上架？`);
        let busi_nodes = sureDialog.value.data.busiLabelIds;
        let busiList:any = [];
        let busiIdList:any = [];
        busi_nodes && busi_nodes.forEach((item:any) => {
          let idPath = treeFindPath(treeBusiData.value, data => data.id === item, "id",['0']);
          let labelPath = treeFindPath(treeBusiData.value, data => data.id === item, "title",['业务域']);
          busiIdList.push(idPath?.toString()?.replace(/,/g,'/'));
          busiList.push(labelPath?.toString()?.replace(/,/g,'/'));
        })
        if(sureDialog.value.data.type == '1' && row.sourceType == '3'){//天机工作台上架审核通过
         
          await saveHomePage({
            id: row.homepageId,
            homeStatus:'31',
            homeType:'0'
          })
        }
        let data = {
          langConfigId: row.serviceId,
          approveId: row.approveId,
          busiLabel: busiIdList?.toString(),
          busiLabelName: busiList?.toString(),
          confirmType: '1',
          passOrNot: row.type,
          approveDesc: row.desc
        }
        if(sureDialog.value.data.type == 1 && row.sourceType == 3){//天机工作台上架审核通过
          data.serviceType = '3'
        }
        const res = await confirmServiceLang(data);

        if (res.code==200) {
          sureDialogCancel();
          getList();
          row.type == '1' && proxy?.$modal.msgSuccess('确认上架成功');
        }
      }
    })
  } else {
    sureFormRef.value.validate(async (valid: boolean) => {
      if(valid) {
        row.type == '0' && await proxy?.$modal.confirm(`报表下架后不可订阅或使用，确认下架"${row.serviceName}"报表？`);
        const res =  await confirmServiceLang({
          langConfigId: row.serviceId,
          serviceStatus: row.serviceStatus,
          approveId: row.approveId,
          confirmType: '2',
          passOrNot: row.type,
          approveDesc: row.desc
        });

        if (res.code==200) {
          sureDialogCancel();
          getList();
          row.type == '0' && proxy?.$modal.msgSuccess('下架成功');
        }
      }
    })
  }
};

/** 排序触发事件 */
const handleSortChange = (column: any) => { // any - 表格列对象
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

/** 修改内容 */
const handleUpdate = (row: any) => { // any - 报表数据对象
  console.log(row, 'row');
  router.push(`/market-manage/edit/${row.serviceId}`);
};
const initFromList = async () => {
  const dict_type = 'developBI';
  const res = await getDictList({ dictType: dict_type });
  if (res.code == 200){
    for(let item of res.rows){
      item.dictLabel = parseStr(item.dictLabel)
    }
    fromList.value = res.rows;
  }
};
const parseStr =  (str:string) => { try { return JSON.parse(str)[lang] } catch { return str } };
const initTreeOrgData = async () => {
  const res = await getDgCategoryList({id:1});
  if (res.code == 200){
    // 查询条件不需要限制根节点的选择
    treeOrgOption.value = res.data;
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
    // });
    treeOrgData.value = newData;
  }
};

const initTreeBusiData = async () => {
  const res = await getDgCategoryList({id:0});
  if (res.code == 200){
    // 查询条件不需要限制根节点的选择
    treeBusiOption.value = res.data;
    //目前最多三级还可以这么判断 层级多需要递归
    let newData = JSON.parse(JSON.stringify(res.data));
    newData.forEach(item => {
      item.disabled = true
    })
    // newData.forEach((item:any) => {
    //   item.disabled = true;
    //   if(item.children) {
    //     item.children.forEach((el:any)=> {
    //       if(el.children && el.children.length > 0) {
    //         el.disabled = true;
    //       }
    //     })
    //   }
    // });
    treeBusiData.value = newData;
  }
};
const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag1.value = res.data[1].title;
    tag2.value = res.data[0].title;
  }
};

const handleToView = (url:string) => {
  window.open(url, '_blank')
};
watch(()=>sureDialog.flag,(curr)=>{
  sureDialog.value.data.type = '1'
})
onMounted(() => {
  //初始化标签名称
  initTagName();
  //初始化来源下来框
  initFromList();
  //初始化组织标签
  initTreeOrgData();
  //初始化业务标签
  initTreeBusiData();
  getList(); //数据报表列表
  let toDoData = localStorage.getItem('TO_DO_DATA');
  if(toDoData){
    let obj = JSON.parse(toDoData);
    obj.langConfigId = obj.busiId
    if(obj.actionType === '1'){
      handleSureDialog(obj,'0')
    }else{
      handleSureDialog(obj,'1')
    }
    localStorage.removeItem('TO_DO_DATA')
  }
});
</script>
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