<template>
  <!-- 系统服务组合申请管理页面 - 主容器组件 -->
  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <!-- 搜索区域 - 条件搜索表单 -->
    <div class="search" v-show="showSearch">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <!-- 名称搜索框 - 组合名称关键字搜索 -->
        <el-form-item label="名称">
          <el-input
            v-model="queryParams.name"
            placeholder="请输入名称关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <!-- 业务标签搜索 - 自定义标签树组件 -->
        <custom-tag-tree type="4" parent-id="0" v-model:selected="queryParams.busiLabel" width="260" @change="handleQuery"></custom-tag-tree>
        <!-- 状态筛选下拉框 - 申请状态筛选 -->
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
            <el-option v-for="dict in active_status" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <!-- 申请人搜索框 - 申请人姓名搜索 -->
        <el-form-item label="申请人">
          <el-input
            v-model.trim="queryParams.applyUserName"
            placeholder="请输入关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <!-- 申请时间范围选择器 - 申请时间区间筛选 -->
        <el-form-item label="申请时间">
          <el-date-picker
            v-model="dateRangeApply"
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
      </el-form>
    </div>
  </transition>
  <!-- 主数据卡片容器 -->
  <el-card shadow="never">
    <!-- 申请列表数据表格 - 主要数据展示区域 -->
    <el-table
      ref="contentFormRef"
      v-loading="loading"
      :data="statementList"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
    >
      <!-- 序号列 - 行号显示 -->
      <el-table-column label="序号" width="60" type="index"></el-table-column>
      <!-- 组合名称列 - 可点击查看详情 -->
      <el-table-column label="名称" prop="combinationName" min-width="400px">
        <template #default="scope">
          <span @click="handleDetail(scope.row)"  style="color: var(--el-color-primary);cursor: pointer;">
            {{ scope.row.combinationName }}
          </span>
        </template>
      </el-table-column>
      <!-- 业务标签列 - 多标签展示 -->
      <el-table-column :label="tag2" prop="busiLabelNameNoPath" min-width="280">
        <template #default="scope">
          <!-- 标签信息展示处理 -->
          <template v-if="scope.row.busiLabelNameNoPath != null && scope.row.busiLabelName != null">
            <span v-for="(item,index) in scope.row.busiLabelNameNoPath.split(',')" :key="index">
              <el-tooltip placement="top" popper-class="anchor-tip">
                <template #content>
                  <p>{{scope.row.busiLabelName.split(',')[index]}}</p>
                </template>
                <span>{{item}}<el-divider direction="vertical" v-show="index !== scope.row.busiLabelNameNoPath.split(',').length-1" /></span>
              </el-tooltip>
            </span>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <!-- 状态列 - 申请当前状态 -->
      <el-table-column label="状态" prop="serviceStatus" width="100">
        <template #default="scope">
          <dict-tag :options="active_status" :value="scope.row.combinationStatus" />
        </template>
      </el-table-column>
      <!-- 申请人列 - 申请发起人员 -->
      <el-table-column label="申请人" prop="applyUserName" width="120" show-overflow-tooltip></el-table-column>
      <!-- 申请时间列 - 支持排序 -->
      <el-table-column label="申请时间" prop="applyTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />
      <!-- 操作列 - 行内操作按钮 -->
      <el-table-column fixed="right" label="操作" width="240">
        <template #default="scope">
          <!-- 标签管理按钮 - 标签编辑管理 -->
          <el-button
            link
            type="primary"
            @click="UpDownDialog(scope.row,'0')"
            :disabled="scope.row.combinationStatus==='21' || scope.row.combinationStatus==='11'"
            >标签管理</el-button
          >
          <!-- 审核按钮 - 上架/下架审批 -->
          <el-button
            v-if="scope.row.combinationStatus==='21' || scope.row.combinationStatus==='11'"
            link
            type="primary"
            @click="UpDownDialog(scope.row,'1')"
            >{{scope.row.combinationStatus==='21'?'下架审核':'上架审核'}}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页组件 - 数据分页导航 -->
    <pagination
      v-if="total > 0"
      v-model:total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-card>
  <!-- 标签管理/审批对话框 -->
  <el-dialog
    :title="upDownDialog.title"
    v-model="upDownDialog.visible"
    @close="upDownDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="660px"
  >
    <!-- 标签管理/审批表单 -->
    <el-form ref="basicFormRef" :model="formData" :rules="rules" label-width="110px">
      <!-- 审批表单内容 - 上架/下架审核 -->
      <template v-if="upDownDialog.flag == '1'">
        <!-- 组合名称标题 -->
        <p class="sure-title">{{ upDownDialog.data.combinationName }}<el-button link type="primary" @click="handleDetail(upDownDialog.data)">查看详情</el-button></p>
        <!-- 申请人信息展示 -->
        <el-form-item label="申请人：" class="mar-0">
          <span>{{ upDownDialog.data.applyUserName }}</span>
        </el-form-item>
        <!-- 申请时间信息展示 -->
        <el-form-item label="申请时间：" class="mar-0">
          <span>{{ upDownDialog.data.applyTime }}</span>
        </el-form-item>
        <!-- 申请说明信息展示 -->
        <el-form-item label="申请说明：" class="mar-10">
          <span style="line-height: 22px;">{{ upDownDialog.data.applyDesc }}</span>
        </el-form-item>
        <!-- 业务标签选择 - 标签管理 -->
        <el-form-item :label="tag2+'：'" prop="busiLabel" required>
          <el-tree-select
            ref="busiRef"
            v-model="formData.busiLabel"
            :data="treeBusiData"
            :props="{ value: 'path', label: 'title', children: 'children' }"
            :disabled="upDownDialog.data.combinationStatus==='21'"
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
            style="width: calc(100% - 42px);margin-right: 10px;"
          ></el-tree-select>
          <span>({{ formData.busiLabel.length }}/5)</span>
        </el-form-item>
        <!-- 审核结果选择 - 通过/驳回 -->
        <el-form-item label="审核结果：" prop="type">
          <el-radio-group v-model="formData.type">
            <el-radio value="1">通过</el-radio>
            <el-radio value="0">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 驳回原因输入框 - 条件显示 -->
        <el-form-item v-if="formData.type==='0'" label=" " prop="desc">
          <el-input v-model="formData.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable />
        </el-form-item>
        <!-- 审核意见输入框 - 通过时可选 -->
        <el-form-item v-else>
          <el-input v-model="formData.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable />
        </el-form-item>
      </template>
      <!-- 标签管理表单内容 -->
      <template v-if="upDownDialog.flag == '0'">
        <!-- 组合名称标题 -->
        <p class="sure-title">{{ upDownDialog.data.combinationName }}</p>
        <!-- 业务标签选择 - 标签编辑 -->
        <el-form-item :label="tag2+'：'" prop="busiLabel" required>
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
            style="width: calc(100% - 42px);margin-right: 10px;"
          ></el-tree-select>
          <span>({{ formData.busiLabel.length }}/5)</span>
        </el-form-item>
      </template>
    </el-form>
    <!-- 对话框底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="upDownDialogCancel">取消</el-button>
        <el-button type="primary" @click="sumbitApplyTag(upDownDialog.data)">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
// ===== API接口导入 - 服务组合申请管理相关接口 =====
import {
  getDictList, // 获取字典列表
  getDgCategoryList, // 获取分类列表
  getListCombinationApply, // 获取组合申请列表
  updateCombinationLabels, // 更新组合标签
  getCombinationApplyDetails, // 获取组合申请详情
  updateCombinationApprove // 更新组合审批结果
} from '@/api/marketManage/marketManage';
import { queryServiceTagList} from '@/api/dataReport/report'; // 查询服务标签列表

// ===== Vue组件相关导入 =====
import {ComponentInternalInstance, ref} from 'vue'; // Vue内部实例类型
import {ElForm, DateModelType} from 'element-plus'; // Element Plus UI组件类型
import {openWindowInBrowser} from "@/utils"; // 浏览器窗口打开工具
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue"; // 自定义标签树组件
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // 当前组件实例代理

// ===== 响应式数据定义 - 页面状态管理 =====
const statementList = ref([]); // 服务组合申请数据列表
const loading = ref(true); // 加载状态
const showSearch = ref(true); // 搜索区域显示状态
const total = ref(0); // 数据总数
const queryFormRef = ref(ElForm); // 搜索表单引用
const contentFormRef = ref(ElForm); // 内容表格引用
const defaultSort = ref<any>({ prop: 'applyTime', order: 'descending' }); // 默认排序配置
const treeOrgData = ref<any>([]); // 组织树数据
const treeBusiData = ref<any>([]); // 业务标签树数据
const treeOrgOption = ref<any>([]); // 组织树选项
const tag1 = ref(''); // 标签1
const tag2 = ref(''); // 标签2
const basicFormRef = ref(ElForm); // 基础表单引用

// ===== 搜索参数配置 =====
const queryParams = ref<any>({
  pageNum: 1, // 页码
  pageSize: 20, // 每页大小
  name: '', // 名称搜索关键字
  categoryId: '', // 分类ID
  orgLabel: '', // 组织标签
  busiLabel: '', // 业务标签
  status: '', // 状态筛选
  startApplyDate: '', // 申请开始日期
  endApplyDate: '', // 申请结束日期
  applyUserName: '', // 申请人
  orderByColumn: defaultSort.value.prop, // 排序列
  isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc' // 排序方向
});

// ===== 表单验证规则配置 =====
const rules = ref({
  busiLabel: [{ required: true, message: '标签不能为空', trigger: 'blur' }], // 标签验证规则
  type: [{ required: true, message: '不能为空', trigger: 'blur' }], // 审核结果验证规则
  desc: [{ required: true, message: '请输入驳回原因！', trigger: 'blur' }], // 驳回原因验证规则
});

// ===== 静态数据配置 =====
const fromList = ref<any>([]); // 来源类型列表
const dateRangeCreate = ref<[DateModelType, DateModelType]>(['', '']); // 创建时间范围
const dateRangeApply = ref<[DateModelType, DateModelType]>(['', '']); // 申请时间范围
const active_status = ref([ // 申请状态配置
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

// ===== 对话框配置 =====
const upDownDialog = ref<any>({
  flag: '', // 操作标识
  title: '', // 对话框标题
  data: {}, // 数据对象
  visible: false, // 显示状态
});

// ===== 表单数据配置 =====
const formData=ref(
  {
    busiLabel:[], // 业务标签数组
    langConfigId:'', // 语言配置ID
    approveId:'', // 审批ID
    type:'1', // 审核类型
    desc:'', // 审核说明
  }
)

// ===== 工具函数 =====

/* 限制日期 - 禁用未来日期 */
const disableDateFn = (time: any) => {
  return time.getTime() > new Date().getTime();
};

// ===== 对话框操作函数 =====

/**
 * 打开标签管理/审批对话框
 */
const UpDownDialog = (data:any,flag: any) => {
  // 重置表单验证
  nextTick(()=>{
    basicFormRef.value.resetFields();
  })
  upDownDialog.value.flag = flag;
  upDownDialog.value.title = flag == '0' ? '标签管理' : data.combinationStatus==='21'?'下架审核':'上架审核';
  upDownDialog.value.data = data;

  // 处理业务标签数据
  console.log('data---',data.busiLabel,typeof data.busiLabel)
  if(!!data.busiLabel){ formData.value.busiLabel =data.busiLabel.split(',')}

  // 获取组合申请详情
  getCombinationApplyDetail(data.langConfigId)
  if(flag == '1') {
    formData.value.type = '1'; // 默认通过
    formData.value.desc = ''; // 清空审核说明
  }
  upDownDialog.value.visible = true;
}

/**
 * 关闭对话框
 */
const upDownDialogCancel = () => {
  upDownDialog.value.flag = '';
  upDownDialog.value.title = '';
  upDownDialog.value.data = {};
  upDownDialog.value.formData = {};
  upDownDialog.value.visible = false;
}

// ===== 核心业务功能函数 =====

/**
 * 查询服务组合申请信息列表 - 主要数据获取功能
 */
const getList = async () => {
  // 设置搜索时间范围参数
  queryParams.value.createStartTime = dateRangeCreate.value?.[0] || '';
  queryParams.value.createEndTime = dateRangeCreate.value?.[1] || '';
  queryParams.value.startApplyDate = dateRangeApply.value?.[0] || '';
  queryParams.value.endApplyDate = dateRangeApply.value?.[1] || '';

  // 构建请求参数
  let params = {};
  params = {
    ...queryParams.value,
    orgLabel: queryParams.value.orgLabel.toString(),
    busiLabel: queryParams.value.busiLabel.toString()
  }
  loading.value = true;
  const res = await getListCombinationApply(params);
  if (res.code==200) {
    statementList.value = res.rows;
    total.value = res.total;
    loading.value = false;
  }
};

/**
 * 搜索按钮操作 - 触发数据查询
 */
const handleQuery = (e) => {
  e?.target?.blur()
  getList(); // 获取申请列表数据
};

/**
 * 查看详情操作 - 打开服务组合详情页面
 */
const handleDetail = (row?: any) => {
  openWindowInBrowser('/combinationDetails?langConfigId='+row.langConfigId+'&from=applyManage'+'&opType=1')
};

/**
 * 标签管理/审批提交操作 - 处理标签保存和审批结果
 */
const sumbitApplyTag=async (row?: any) =>{
  const{approveId,type,desc,busiLabel}=formData.value;
  basicFormRef.value.validate(async (valid:any) => {
    if (valid) {
       console.log('valid---',valid)
      if(upDownDialog.value.flag==='0'){
        // 标签管理提交
        const params={langConfigId:row.langConfigId,busiLabel:formData.value.busiLabel.join(",")}
        const res=await updateCombinationLabels(params);
        if(res.code==200){
          proxy?.$modal.msgSuccess("标签保存成功！");
          upDownDialog.value.visible = false;
          getList(); // 刷新申请列表数据
        }
      }
      if(upDownDialog.value.flag==='1'){
        // 审批结果提交
        const chooseType=upDownDialog.value.data.combinationStatus==='21'?'1':'0'
        const params={langConfigId:row.langConfigId,approveId,opType:chooseType,passOrNot:type,approveDesc:desc,busiLabel:busiLabel.join(",")}
        const res=await updateCombinationApprove(params);
        if(res.code==200){
          proxy?.$modal.msgSuccess("操作成功！");
          upDownDialog.value.visible = false;
          getList(); // 刷新申请列表数据
        }
      }
    }
    else{
      console.log('未通过验证的',valid)
    }
  })
}

/**
 * 排序触发事件处理 - 表格排序功能
 */
const handleSortChange = (column: any) => {
  queryParams.value.applyTime = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

// ===== 初始化数据函数 =====

/**
 * 初始化来源类型列表 - 获取开发工具类型
 */
const initFromList = async () => {
  const dict_type = 'developBI';
  const res = await getDictList({ dictType: dict_type });
  if (res.code == 200) fromList.value = res.rows;
};

/**
 * 初始化组织树数据 - 获取组织架构树
 */
const initTreeOrgData = async () => {
  const res = await getDgCategoryList({id:1});
  if (res.code == 200){
    treeOrgOption.value = res.data;
    let newData = JSON.parse(JSON.stringify(res.data));
    treeOrgData.value = newData;
  }
};

/**
 * 初始化业务标签树数据 - 获取业务标签分类树
 */
const initTreeBusiData = async () => {
  const res = await getDgCategoryList({id:0});
  if (res.code == 200){
    res.data.forEach(item => {
        item.disabled = true
      })
    treeBusiData.value = res.data;
  }
};

/**
 * 初始化标签名称 - 获取标签显示名称
 */
const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag2.value = '标签';
  }
};

/**
 * 获取组合审批详情 - 填充审批表单数据
 */
const getCombinationApplyDetail=async (langConfigId:string)=>{
   const chooseType=upDownDialog.value.data.combinationStatus==='21'?'1':'0'
   const res=await  getCombinationApplyDetails({langConfigId,opType:chooseType})
  if(res.code==200){
    const{applyDesc,langConfigId,approveId}=res.data;
    upDownDialog.value.data.applyDesc=applyDesc;
    formData.value.langConfigId=langConfigId;
    formData.value.approveId=approveId;
    console.log('获取审批详情呢--',res.data)
  }
}

// ===== 生命周期钩子 =====

/**
 * 组件挂载后初始化 - 页面加载完成后执行
 */
onMounted(() => {
  // 初始化标签名称
  initTagName();
  // 初始化来源类型列表
  initFromList();
  // 初始化组织树数据
  initTreeOrgData();
  // 初始化业务标签树数据
  initTreeBusiData();
  getList(); // 获取申请列表数据
  
  // 处理待办事项跳转
  let toDoData = localStorage.getItem('TO_DO_DATA');
  if(toDoData){
    let obj = JSON.parse(toDoData);
    obj.langConfigId = obj.busiId
    if(obj.actionType){
      obj.combinationStatus = "21"
    }else{
      obj.combinationStatus = "any"
    }
    obj.combinationName = obj.busiName
    obj.applyUserName = obj.startUserName
    obj.applyTime = obj.createDate

    UpDownDialog(obj,'1')
    localStorage.removeItem('TO_DO_DATA')
  }
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module';
// ===== 页面样式定义 =====

// 卡片内容区域样式调整
:deep(.el-card__body) {
  padding-bottom: 16px !important;
}

// 表单按钮区域样式
.form-btn {
  // 文件上传组件样式调整
  :deep(.el-upload) {
    margin-left: 16px;
    .el-upload-dragger {
      padding: 0;
      border: none;
      border-radius: 0;
    }
  }
  // 上传列表样式
  :deep(.el-upload-list) {
    margin: 0;
  }
}

// 信息图标样式
.iconfont.icon-xinxi-quan {
  margin: 0 5px;
  font-size: 14px;
  color: var(--el-color-primary);
}

// 发布对话框样式调整
.publish-dialog{
  .el-form{
    min-height: 300px;
  }
}

// 确认标题样式
.sure-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 500;
}

// 底部间距调整样式
.mar-0 {
  margin-bottom: 5px
}
.mar-10 {
  margin-bottom: 10px;
}
</style>