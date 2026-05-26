<template>
  <!-- 系统服务组合管理页面 - 主容器组件 -->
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
        <!-- 状态筛选下拉框 - 服务组合状态 -->
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
            <el-option v-for="dict in active_status" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <!-- 上架人搜索框 - 上架操作人员搜索 -->
        <el-form-item label="上架人">
          <el-input
            v-model.trim="queryParams.onlineUserName"
            placeholder="请输入关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <!-- 上架时间范围选择器 - 上架时间区间筛选 -->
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
        <!-- 更新人搜索框 - 最后更新人员搜索 -->
        <el-form-item label="更新人">
          <el-input
            v-model.trim="queryParams.updateUserName"
            placeholder="请输入关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <!-- 创建人搜索框 - 创建人员搜索 -->
        <el-form-item label="创建人">
          <el-input
            v-model.trim="queryParams.createUserName"
            placeholder="请输入关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <!-- 更新时间范围选择器 - 最后更新时间区间筛选 -->
        <el-form-item label="更新时间">
          <el-date-picker
            v-model="updateRangeOnShelf"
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
    <!-- 卡片头部 - 操作按钮区域 -->
    <template #header>
      <el-row :gutter="10">
        <el-col :span="1.5">
          <!-- 新增服务组合按钮 -->
          <el-button type="primary" @click="handleAdd()" >
            <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
          </el-button>
        </el-col>
      </el-row>
    </template>
    <!-- 服务组合数据表格 - 主要数据展示区域 -->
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
          <span @click="handleDetail(scope.row)" style="color: var(--el-color-primary);cursor: pointer;">
            {{ scope.row.combinationName }}
          </span>
        </template>
      </el-table-column>
      <!-- 业务标签列 - 多标签展示 -->
      <el-table-column :label="tag2" prop="busiLabelNameNoPath" min-width="280">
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
      <!-- 状态列 - 服务组合当前状态 -->
      <el-table-column label="状态" prop="combinationStatus" width="100">
        <template #default="scope">
          <dict-tag :options="active_status" :value="scope.row.combinationStatus" />
        </template>
      </el-table-column>
      <!-- 更新人列 - 最后修改人员 -->
      <el-table-column label="更新人" prop="updateUserName"  width="180"></el-table-column>
      <!-- 创建人列 - 创建人员 -->
      <el-table-column label="创建人" prop="createUserName" width="180"></el-table-column>
      <!-- 更新时间列 - 支持排序 -->
      <el-table-column
        label="更新时间"
        prop="updateTime"
        sortable="custom"
        :sort-orders="['ascending', 'descending', null]"
        min-width="180px"
      />
      <!-- 上架人列 - 上架操作人员 -->
      <el-table-column label="上架人" prop="onlineUserName"  width="180"></el-table-column>
      <!-- 上架时间列 - 支持排序 -->
      <el-table-column label="上架时间" prop="onlineTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />
      <!-- 操作列 - 行内操作按钮 -->
      <el-table-column fixed="right" label="操作" width="240">
        <template #default="scope">
          <!-- 编辑按钮 - 编辑服务组合信息 -->
          <el-button link type="primary"
          @click="handleUpdate(scope.row)"
          :disabled="scope.row.combinationStatus=='11' || scope.row.combinationStatus=='21'"
          >编辑</el-button>
          <!-- 取消上架按钮 - 取消正在上架的组合 -->
          <el-button
            link
            type="primary"
            v-if="scope.row.combinationStatus == '11'"
            @click="handleCancelOffShelf(scope.row,'onLine')"
            :disabled="scope.row.combinationStatus!='11'"
          >取消上架</el-button>
           <!-- 上架按钮 - 申请服务组合上架 -->
          <el-button
            link
            v-else
            type="primary"
            :disabled="scope.row.onlineBtn == '0'"
            @click="UpDownDialog(scope.row,'0')"
            >上架</el-button>
          <!-- 取消下架按钮 - 取消正在下架的组合 -->
          <el-button
            link
            type="primary"
            v-if="scope.row.combinationStatus == '21'"
            @click="handleCancelOffShelf(scope.row,'offLine')"
            :disabled="scope.row.combinationStatus!='21'"
          >取消下架</el-button>
          <!-- 下架按钮 - 申请服务组合下架 -->
          <el-button
            link
            v-else
            type="primary"
            @click="UpDownDialog(scope.row,'1')"
            :disabled="scope.row.combinationStatus!='12'"
            >下架</el-button>
          <!-- 删除按钮 - 删除服务组合 -->
          <el-button link type="danger" :disabled="scope.row.combinationStatus == '12' || scope.row.combinationStatus == '11' || scope.row.combinationStatus == '21' " @click="handleDelete(scope.row)">删除</el-button>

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
  <!-- 上架下架申请对话框 -->
  <el-dialog
    :title="upDownDialog.title"
    v-model="upDownDialog.visible"
    @close="upDownDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="560px"
  >
    <!-- 申请表单 -->
    <el-form ref="basicFormRef" :model="upDownDialog.formData" label-width="100px">
      <!-- 组合名称显示 -->
      <div class="combination-name">{{upDownDialog.data.combinationName}}</div>
      <!-- 下架申请表单 - 包含下架方式和时间选择 -->
      <template v-if="upDownDialog.flag == '1'">
        <el-form-item label prop="type">
            <el-radio-group v-model="upDownDialog.formData.type">
              <el-radio value="0">立即下架</el-radio>
              <el-radio value="1">定时下架</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="下架时间" prop="onShelfTime" v-if="upDownDialog.formData.type === '1'">
            <el-date-picker
              v-model="upDownDialog.formData.offShelfTime"
              type="date"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              placeholder="请选择下架日期"
              :disabled-date="disableDate"
              style="width: 160px;"
            />
          </el-form-item>
      </template>
      <!-- 申请说明输入框 -->
      <el-form-item label="申请说明：" prop="desc">
        <el-input v-model="upDownDialog.formData.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable />
      </el-form-item>
    </el-form>
    <!-- 对话框底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="upDownDialogCancel">取消</el-button>
        <el-button type="primary" @click="handleOnOffShelf(upDownDialog.flag,upDownDialog.data)">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
// ===== API接口导入 - 服务组合管理相关接口 =====
import {
  getCombinationInfoManage, // 获取服务组合信息管理列表
  OnOffShelfLang, // 上下架操作接口
  serviceOfflineRef, // 服务下架接口
  getDictList, // 获取字典列表
  updateData, // 更新数据
  cancelOffShelfLang, // 取消下架
  getDgCategoryList, // 获取分类列表
  getApplyDetail, // 获取申请详情
  uploadYonghongJar, // 上传文件
  delServiceLang, // 删除服务
  serviceOffLineRefLang, // 服务下架引用
  getDetailByIdLang, // 根据ID获取详情
  delCombinationInfo, // 删除组合信息
  combinationOnline, // 组合上架
  combinationOffline, // 组合下架
  getCombinationApplyDetails, // 获取组合申请详情
  cancelCombinationOffline, // 取消组合下架
  cancelCombinationOnline // 取消组合上架
} from '@/api/marketManage/marketManage';
import { queryServiceTagList} from '@/api/dataReport/report'; // 查询服务标签列表

// ===== 语言配置导入 =====
import useLanguage from "@/configs/language"; // 国际化语言配置
const { getLangLabel } = useLanguage();

// ===== Vue组件相关导入 =====
import { ComponentInternalInstance } from 'vue'; // Vue内部实例类型
import {ElForm, DateModelType, ElMessageBox, ElMessage} from 'element-plus'; // Element Plus UI组件类型
import {openWindowInBrowser} from "@/utils"; // 浏览器窗口打开工具
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue"; // 自定义标签树组件
const router = useRouter(); // 路由器实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // 当前组件实例代理

// ===== 响应式数据定义 - 页面状态管理 =====
const fileListJar = ref<any>([]); // 文件上传列表
const statementList = ref([]); // 服务组合数据列表
const loading = ref(true); // 加载状态
const showSearch = ref(true); // 搜索区域显示状态
const total = ref(0); // 数据总数
const queryFormRef = ref(ElForm); // 搜索表单引用
const contentFormRef = ref(ElForm); // 内容表格引用
const defaultSort = ref<any>({ prop: 'updateTime', order: 'descending' }); // 默认排序配置
const treeOrgData = ref<any>([]); // 组织树数据
const treeBusiData = ref<any>([]); // 业务标签树数据
const treeOrgOption = ref<any>([]); // 组织树选项
const treeBusiOption = ref<any>([]); // 业务标签树选项
const hideUploadBtnJar = ref(false); // 隐藏上传按钮状态
const tag1 = ref(''); // 标签1
const tag2 = ref(''); // 标签2

// ===== 搜索参数配置 =====
const queryParams = ref<any>({
  pageNum: 1, // 页码
  pageSize: 20, // 每页大小
  name: '', // 名称搜索关键字
  categoryId: '', // 分类ID
  orgLabel: '', // 组织标签
  busiLabel: '', // 业务标签
  status: '', // 状态筛选
  startOnlineDate: '', // 上架开始日期
  endOnlineDate: '', // 上架结束日期
  startUpdateDate: '', // 更新开始日期
  endUpdateDate: '', // 更新结束日期
  onlineUserName: '', // 上架人
  updateUserName: '', // 更新人
  createUserName: '', // 创建人
  orderByColumn: defaultSort.value.prop, // 排序列
  isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc' // 排序方向
});

// ===== 静态数据配置 =====
const fromList = ref<any>([]); // 来源类型列表
const dateRangeCreate = ref<[DateModelType, DateModelType]>(['', '']); // 创建时间范围
const dateRangeOnShelf = ref<[DateModelType, DateModelType]>(['', '']); // 上架时间范围
const updateRangeOnShelf = ref<[DateModelType, DateModelType]>(['', '']); // 更新时间范围
const active_status = ref([ // 服务组合状态配置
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

// ===== 上下架对话框配置 =====
const upDownDialog = ref<any>({
  flag: '', // 操作标识
  title: '', // 对话框标题
  data: {}, // 数据对象
  visible: false, // 显示状态
  formData: {} // 表单数据
});

// ===== Props定义 =====
const props = defineProps({
  counter: {
    default: 0,
    type:Number
  }
})

// ===== 监听器 - 页面计数器变化处理 =====
watch(()=> props.counter,(newVal) => {
  let fromRoute:any = router.options.history.state.back || '';
  if(!fromRoute.startsWith('/report/combination-report/add') && !fromRoute.startsWith('/report/combination-report/edit?')){
    // 重置搜索参数
    queryParams.value = {
      pageNum: 1,
      pageSize: 20,
      name: '',
      categoryId: '',
      orgLabel: '',
      busiLabel: '',
      status: '',
      startOnlineDate: '',
      endOnlineDate: '',
      startUpdateDate: '',
      endUpdateDate: '',
      onlineUserName: '',
      updateUserName: '',
      createUserName: '',
      orderByColumn: defaultSort.value.prop,
      isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc'
    }
    queryParams.value.pageNum = 1;
    getList();
  }else{
    getList();
  }
})

// ===== 工具函数 - 日期限制处理 =====
/* 限制日期 - 禁用未来日期 */
const disableDateFn = (time: any) => {
  return time.getTime() > new Date().getTime();
};

/* 限制日期 - 禁用当前日期及之前日期 */
const disableDate = (time:any) => {
  return time.getTime() <= new Date().getTime();
}

// ===== 对话框操作函数 =====
/* 打开上下架对话框 */
const UpDownDialog = (data:any,flag: any) => {
  upDownDialog.value.flag = flag;
  upDownDialog.value.title = flag == '0' ? '申请上架' : '申请下架';
  upDownDialog.value.data = data;
  if(flag == '1') {
    upDownDialog.value.formData.type = '0';
  }
  upDownDialog.value.visible = true;
}

/* 关闭对话框 */
const upDownDialogCancel = () => {
  upDownDialog.value.flag = '';
  upDownDialog.value.title = '';
  upDownDialog.value.data = {};
  upDownDialog.value.formData = {};
  upDownDialog.value.visible = false;
}

// ===== 核心业务功能函数 =====

/**
 * 查询服务组合信息列表 - 主要数据获取功能
 */
const getList = async () => {
  // 设置搜索时间范围参数
  queryParams.value.createStartTime = dateRangeCreate.value?.[0] || '';
  queryParams.value.createEndTime = dateRangeCreate.value?.[1] || '';

  queryParams.value.startOnlineDate = dateRangeOnShelf.value?.[0] || '';
  queryParams.value.endOnlineDate = dateRangeOnShelf.value?.[1] || '';

  queryParams.value.startUpdateDate = updateRangeOnShelf.value?.[0] || '';
  queryParams.value.endUpdateDate = updateRangeOnShelf.value?.[1] || '';

  // 构建请求参数
  let params = {};
  params = {
    ...queryParams.value,
    orgLabel: queryParams.value.orgLabel.toString(),
    busiLabel: queryParams.value.busiLabel.toString()
  }

  // 设置加载状态并发起请求
  loading.value = true;
  const res = await getCombinationInfoManage(params);
  if (res.code==200) {
    statementList.value = res.rows;
    total.value = res.total;
    loading.value = false;
  }
};

/**
 * 搜索按钮操作 - 触发数据查询
 */
const handleQuery = () => {
  getList();
};

/**
 * 更新数据操作 - 刷新服务组合数据
 */
const handUpdateData = async () => {
  await proxy?.$modal.confirm(`您确定要更新数据么`);
  loading.value = true;
  await updateData({type:'0'}).then(() => {
      loading.value = false;
      proxy?.$modal?.msgSuccess('更新成功');
      getList();
    })
    .catch((error) => {
      loading.value = false;
      console.error('更新失败:', error);
    });
};

/**
 * 删除服务组合操作 - 删除确认和数据删除
 */
const handleDelete = async (row?: any) => {
  await proxy?.$modal.confirm(`删除后无法恢复，是否确认删除？`);
  await delCombinationInfo({langConfigIds:row.langConfigId});
  getList();
  proxy?.$modal.msgSuccess('删除成功');
};

/**
 * JAR文件上传处理 - 文件上传和验证
 */
const jarTMHandleChange = async(file: any, fileList: void[]) => {
  // 文件格式验证
  if (!/\.(jar)$/.test(file.name)) {
    fileListJar.value = [];
    ElMessage.info('请上传jar格式文件！');
    return false
  } else if (file.size / 1024 / 1024 > 20) {
    fileListJar.value = [];
    ElMessage.info('文件大小不能超过20M！')
    return false
  }

  console.log(file, 'file');
  let formData1 = new FormData();
  formData1.append('file', file.raw);
  // 上传JAR文件
  await uploadYonghongJar(formData1).then((res) => {
    console.log(res, 'res');
    if (res.code == 200 && res.data) {
      if('1' == res.data.level){
        ElMessage.success('上传成功');
      }else {
        ElMessage.info('上传失败:', res.data.message);
      }
    }
    fileListJar.value = [];
  });
};

/**
 * 查看详情操作 - 打开服务组合详情页面
 */
const handleDetail = (row?: any) => {
  openWindowInBrowser('/combinationDetails?langConfigId='+row.langConfigId+'&from=manage'+'&opType=1')
};

/**
 * 取消上下架操作 - 取消正在进行的上下架申请
 */
const handleCancelOffShelf = async (row: any,type:string) => {
  try {
    console.log('row.langConfigId---',row)
    // 获取申请详情
    const result = await getCombinationApplyDetails({ langConfigId: row.langConfigId,opType:type=='offLine'?'1':'0' });
   console.log('row.combinationName---',row.combinationName);
   const resMessage=type=='onLine'?',确认取消上架？':`,确认取消下架？`
    let msg = row.combinationName + resMessage;

    // 检查是否可以取消
    if ('1' == result.data.confirmStatus && '1' == result.data.offLineType) {
      msg = '系统管理员已确认'+row.combinationName + '于' + result.data.offLineTime + type==='onLine'?'上架，无法取消':'下架，无法取消';
      ElMessageBox.alert(msg, getLangLabel('RP0001-131'));
      return;
    }else if ('1' === result.data.offLineType) {
      msg = row.combinationName + '已设置' + result.data.offLineTime + '定时下架，确认取消下架？';
    }

    const res = await proxy?.$modal.confirm(msg);
    if (res) {
      // 根据类型执行取消操作
      if(type=='offLine'){
        const response = await cancelCombinationOffline({
          langConfigId: row.langConfigId,
          approveId: result.data.approveId
        });
        if (response.code === 200) {
          getList();
        }
      }
      else{
        const response = await cancelCombinationOnline({
          langConfigId: row.langConfigId,
          approveId: result.data.approveId
        });
        if (response.code === 200) {
          getList();
        }
      }
    }
  } catch (error) {
    console.error('Error in handleCancelOffShelf:', error);
  }
};

/**
 * 执行上下架操作 - 处理上架下架申请提交
 */
const handleOnOffShelf = async (flag: string, row?: any) => {
  // 显示确认对话框
  flag == '0' ? await proxy?.$modal.confirm(`确认提交"${row.combinationName}"上架申请？`) : flag == '1' ? await proxy?.$modal.confirm(`报表下架后数据市场将不再展现该报表，同时已订阅的报表也不可查看，确认下架吗？`) : await proxy?.$modal.confirm(`确认取消下架？`) ;

  // 根据标识执行不同操作
  const res = flag == '0' ?  await combinationOnline({
    langConfigId: row.langConfigId,
    applyDesc: upDownDialog.value.formData.desc,
  }): await combinationOffline({
    langConfigId: row.langConfigId,
    offLineType: upDownDialog.value.formData.type,
    offLineTime: upDownDialog.value.formData.offShelfTime,
    applyDesc: upDownDialog.value.formData.desc
  });

  if (res.code==200) {
    getList();
    flag == '0' ? proxy?.$modal.msgSuccess('上架成功') : flag == '1' ? proxy?.$modal.msgSuccess('下架成功') : proxy?.$modal.msgSuccess('取消下架成功') ;
    upDownDialogCancel();
  }
};

/**
 * 排序触发事件处理 - 表格排序功能
 */
const handleSortChange = (column: any) => {
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

/**
 * 新增服务组合 - 跳转到新增页面
 */
const handleAdd = () => {
  router.push(`/report/combination-report/add`);
};

/**
 * 修改服务组合 - 跳转到编辑页面
 */
const handleUpdate = (row: any) => {
  console.log(row, 'row');
  router.push({path:`/report/combination-report/edit`,query:{langConfigId:row.langConfigId,opType:'1'}});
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
    treeBusiOption.value = res.data;
    let newData = JSON.parse(JSON.stringify(res.data));
    treeBusiData.value = newData;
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
  // 获取服务组合列表数据
  getList();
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

.combination-name{
  margin: 0 0 20px 20px ;
}

// 组合名称显示样式
.combination-name {
  width: 250px;
  display: inline-block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
