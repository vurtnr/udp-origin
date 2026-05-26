<template>
  <!-- 内容管理主页面容器 -->
  <div class="index-page-data">
    <!-- 标题卡片组件，显示页面标题 -->
    <!-- <TitleCard use-title="内容管理" title-desc="平台内容管理，可为内容中心的资讯新增资讯数据、编辑资讯内容、查询资讯内容"></TitleCard> -->
    <!-- <div class="top">
      <h1>内容管理</h1>
    </div> -->
    <TitleCard :use-title="route.meta.title" title-desc=""></TitleCard>
    <!-- 用户表格和操作面板容器 -->
    <div class="user-table merge-panel">
      <!-- 副标题和功能说明 -->
      <div class="sub-title-sty">
        <i class="iconfont icon-xinxi-quan"></i>
        <span>平台内容管理，可为内容中心的资讯新增资讯数据、编辑资讯内容、查询资讯内容</span>
      </div>
      <!-- 搜索区域（带动画效果） -->
      <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
        <div class="search" v-show="showSearch">
          <!-- 查询表单 -->
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <!-- 内容标题搜索输入框 -->
            <el-form-item label="内容标题" prop="activityTitle">
              <el-input v-model="queryParams.activityTitle" placeholder="请输入名称关键字" clearable style="width: 160px" @blur="handleQuery" @keyup.enter="handleQuery" />
            </el-form-item>
            <!-- 栏目选择下拉框 -->
            <el-form-item label="栏目" prop="activityType">
              <el-select v-model="queryParams.activityType" placeholder="请选择" clearable style="width: 120px" @change="handleQuery">
                <el-option v-for="dict in assetsClassesData" :key="dict.id" :label="dict.columnName" :value="dict.id" />
              </el-select>
            </el-form-item>
            <!-- 状态选择下拉框 -->
            <el-form-item label="状态" prop="activityStatus">
              <el-select v-model="queryParams.activityStatus" placeholder="请选择" clearable style="width: 120px" @change="handleQuery">
                <el-option v-for="dict in active_status" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <!-- 创建时间范围选择 -->
            <el-form-item label="创建时间">
              <el-date-picker
                v-model="dateRangeCreate"
                value-format="YYYY-MM-DD"
                type="daterange"
                range-separator="-"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :disabled-date="disableDateFn"
                style="width: 255px"
                :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
                @change="handleQuery"
              ></el-date-picker>
            </el-form-item>
            <!-- 上架时间范围选择 -->
            <el-form-item label="上架时间">
              <el-date-picker
                v-model="dateRangeOnShelf"
                value-format="YYYY-MM-DD"
                type="daterange"
                range-separator="-"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :disabled-date="disableDateFn"
                style="width: 255px"
                :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
                @change="handleQuery"
              ></el-date-picker>
            </el-form-item>
          </el-form>
        </div>
      </transition>
      <!-- 内容列表卡片 -->
      <el-card shadow="never">
        <!-- 卡片头部（操作按钮区域） -->
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <!-- 新增内容按钮 -->
              <el-button type="primary" @click="handleAdd()" >
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
              </el-button>
            </el-col>
            <!-- <right-toolbar v-model:showSearch="showSearch" :search="false" @queryTable="getList"></right-toolbar> -->
          </el-row>
        </template>
        <!-- 内容列表表格 -->
        <el-table
          ref="contentFormRef"
          v-loading="loading"
          :data="contentList"
          :default-sort="defaultSort"
          @sort-change="handleSortChange"
          :height="440"
        >
          <!-- 序号列（已注释的是自定义序号，当前使用默认序号） -->
          <!-- <el-table-column label="序号" width="60" type="index" align="center">
            <template #default="scope">
              <span>{{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}</span>
            </template>
          </el-table-column> -->
          <el-table-column label="序号" width="60" type="index"></el-table-column>
          <!-- 内容标题列 -->
          <el-table-column label="内容标题" prop="activityTitle" min-width="180" show-overflow-tooltip />
          <!-- 栏目列 -->
          <el-table-column label="栏目" prop="activityTypeName" min-width="140" show-overflow-tooltip />
          <!-- 状态列（使用字典标签显示） -->
          <el-table-column label="状态" prop="activityStatus" min-width="100">
            <template #default="scope">
              <dict-tag :options="active_status" :value="scope.row.activityStatus" />
            </template>
          </el-table-column>
          <!-- 创建时间列（可排序） -->
          <el-table-column label="创建时间" prop="createTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="160" />
          <!-- 上架时间列（可排序） -->
          <el-table-column label="上架时间" prop="onShelfTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="160" />
          <!-- 操作列（固定在右侧） -->
          <el-table-column fixed="right" label="操作" width="260">
            <template #default="scope">
              <!-- 详情按钮 -->
              <el-button link type="primary" @click="goToDetail(Number(scope.row.activityType),scope.row.id)"
                >详情</el-button
              >
              <!-- 编辑按钮 -->
              <el-button link type="primary" @click="handleAdd(scope.row)" >编辑</el-button>
              <!-- 上架按钮 -->
              <el-button
                link
                type="primary"
                :disabled="scope.row.onlineBtn == '0'"
                @click="handleOnOffShelf(1,scope.row)"
                >上架</el-button
              >
              <!-- 下架按钮 -->
              <el-button
                link
                type="primary"
                :disabled="scope.row.activityStatus == '00' || scope.row.activityStatus == '22'"
                @click="handleOnOffShelf(0,scope.row)"
                >下架</el-button
              >
              <!-- 删除按钮 -->
              <el-button
                link
                type="danger"
                :disabled="scope.row.activityStatus == '12'"
                @click="handleDelete(scope.row)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <!-- 分页组件 -->
        <pagination
          v-if="total > 0"
          v-model:total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-card>
      <!-- 内容上架对话框 -->
      <el-dialog title="内容上架" class="publish-dialog" v-model="onShelfDialogVisible" @close="onShelfDialogCancel" width="500px">
        <!-- 上架表单 -->
        <el-form ref="roleFormRef" label-width="auto" :model="OnOffShelfForm" :rules="rules">
          <!-- 发布类型选择（立即发布/定时发布） -->
          <el-form-item label prop="publishType">
            <el-radio-group v-model="OnOffShelfForm.publishType">
              <el-radio value="1">立即发布</el-radio>
              <el-radio value="2">定时发布</el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- 定时发布时间选择（只有定时发布时显示） -->
          <el-form-item label="上架时间" prop="onShelfTime" v-if="OnOffShelfForm.publishType === '2'">
            <!-- 上架日期选择器 -->
            <el-date-picker
              v-model="OnOffShelfForm.onShelfTime"
              type="date"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              placeholder="请选择上架日期"
              :editable="false"
              :disabled-date="disableDate"
              :disabled-hours="disabledHour"
              :disabled-minutes="disabledMinute"
              :disabled-seconds="disabledSecond"
              style="width: 160px;"
              @change="changeDate"
            />
            <!-- 上架时间选择器 -->
            <el-select
              v-model="OnOffShelfForm.selectTime"
              placeholder="请选择时间"
              style="width: 140px;margin-left: 10px;"
              :disabled="!OnOffShelfForm.onShelfTime"
            >
              <el-option v-for="item in timeOptions" :key="item.value" :label="item.label" :value="item.value" :disabled="item.disabled" />
            </el-select>
          </el-form-item>
        </el-form>
        <!-- 对话框底部按钮 -->
        <template #footer>
          <div class="dialog-footer">
            <!-- 取消按钮 -->
            <el-button @click="onShelfDialogCancel">取 消</el-button>
            <!-- 确定按钮 -->
            <el-button type="primary" @click="onShelfDialogSubmitForm">确 定</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup name="ContentManage" lang="ts">
// 导入事件总线（用于组件间通信）
import bus from '@/utils/eventBus';
// 导入工具函数（用于在浏览器中打开新窗口）
import { openWindowInBrowser } from '@/utils';
// 导入自定义钩子函数（用于生成详情页URL）
import { useGenerateDetailUrl } from '@/hooks/useContent';
// 导入内容管理相关API接口
import { GetContentsList, OnOffShelf, DelContent } from '@/api/content/manage';
// 导入栏目相关API接口
import { getColumnList } from '@/api/column/index';
// 导入Vue组件内部实例类型
import { ComponentInternalInstance } from 'vue';
// 导入Element Plus组件类型
import { ElForm, DateModelType } from 'element-plus';

// 导入Vue组合式API
import { ref, reactive, onMounted, watch,getCurrentInstance } from 'vue';
import { useRouter, useRoute } from 'vue-router';
// 导入自定义组件

// 获取路由实例
const router = useRouter();
// 获取当前路由
const route = useRoute();
// 获取组件实例代理
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 响应式数据定义
// 内容列表数据
const contentList = ref([]);
// 加载状态
const loading = ref(true);
// 是否显示搜索区域
const showSearch = ref(true);
// 分页参数 - 总记录数
const total = ref(0);
// 默认排序规则
const defaultSort = ref<any>({ prop: 'onShelfTime', order: null });
// 上架表单引用
const roleFormRef = ref(ElForm);
// 查询表单引用
const queryFormRef = ref(ElForm);
// 内容表格引用
const contentFormRef = ref(ElForm);
// 查询参数对象（包含分页参数）
const queryParams = ref<any>({
  pageNum: 1, // 当前页码
  pageSize: 10, // 每页记录数
  activityTitle: '', // 内容标题搜索
  activityType: '', // 栏目ID筛选
  activityStatus: '', // 内容状态筛选
  createStartTime: '', // 创建开始时间
  createEndTime: '', // 创建结束时间
  onShelfStartTime: '', // 上架开始时间
  onShelfEndTime: '', // 上架结束时间
  orderByColumn: 'create_time', // 排序字段
  isAsc: 'desc' // 排序方式（升序/降序）
});
/**
 * 搜索按钮操作
 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}
// 上下架表单数据对象
const OnOffShelfForm = reactive<any>({
  id: '', // 内容ID
  publishType: '1', // 发布类型：1-立即发布，2-定时发布
  onShelfTime: '', // 上架日期
  selectTime: '' // 上架时间
});

// 表单验证规则
const rules = {
  onShelfTime: [
    { required: true, message: "上架时间不能为空" }
  ],
};
// 内容状态选项（用于筛选和显示）
const active_status = ref([
  { value: '00', label: '未上架' },
  { value: '12', label: '上架' },
  { value: '22', label: '下架' }
]);
// 时间选项数组（用于定时发布时选择具体时间）
const timeOptions = ref<any>([
  { value: 0, label: '00:00:00' },
  { value: 1, label: '01:00:00' },
  { value: 2, label: '02:00:00' },
  {
    value: 3,
    label: '03:00:00'
  },
  {
    value: 4,
    label: '04:00:00'
  },
  {
    value: 5,
    label: '05:00:00'
  },
  {
    value: 6,
    label: '06:00:00'
  },
  {
    value: 7,
    label: '07:00:00'
  },
  {
    value: 8,
    label: '08:00:00'
  },
  {
    value: 9,
    label: '09:00:00'
  },
  {
    value: 10,
    label: '10:00:00'
  },
  {
    value: 11,
    label: '11:00:00'
  },
  {
    value: 12,
    label: '12:00:00'
  },
  {
    value: 13,
    label: '13:00:00'
  },
  {
    value: 14,
    label: '14:00:00'
  },
  {
    value: 15,
    label: '15:00:00'
  },
  {
    value: 16,
    label: '16:00:00'
  },
  {
    value: 17,
    label: '17:00:00'
  },
  {
    value: 18,
    label: '18:00:00'
  },
  {
    value: 19,
    label: '19:00:00'
  },
  {
    value: 20,
    label: '20:00:00'
  },
  {
    value: 21,
    label: '21:00:00'
  },
  {
    value: 22,
    label: '22:00:00'
  },
  {
    value: 23,
    label: '23:00:00'
  },
]);
const assetsClassesData = ref<any>([]); // any[] - 内容分类数据数组
const dateRangeCreate = ref<[DateModelType, DateModelType]>(['', '']);
const dateRangeOnShelf = ref<[DateModelType, DateModelType]>(['', '']);

const onShelfDialogVisible = ref(false);

const currentHour = (() => {
  return new Date().getHours();
});
const currentDate = (() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
})

const changeDate = (val:any) => { // val: any - 日期值，用于判断当前选择的日期是否为今天
  console.log(val,'val=====')
  if(val == currentDate()) {
    timeOptions.value.forEach((item:any) => { // item: any - 时间选项对象，用于设置是否禁用
      if(item.value < currentHour() + 1) {
        item.disabled = true;
      } else {
        item.disabled = false;
      }
    })
  } else {
    timeOptions.value.forEach((item:any) => { // item: any - 时间选项对象，用于设置是否禁用
      item.disabled = false;
    })
  }
}

const onShelfDialogCancel = () => {
  roleFormRef.value.resetFields();
  onShelfDialogVisible.value = false;
};

// 获取内容分类数据
const getContentClassesApi = async () => {
  const { data } = await getColumnList();
  assetsClassesData.value = data;
};

/* 限制日期 */
const disableDateFn = (time: any) => { // time: any - 日期对象，用于限制搜索的日期范围
  return time.getTime() > new Date().getTime();
};


/* 限制天 */
const disableDate = (time:any) => { // time: any - 日期对象，用于限制可选择的日期范围
  return time.getTime() < Date.now() - 8.64e7;
}

/* 限制小时 */
const disabledHour = () => {
  const arrs = []
  for (let i = 0; i < 24; i++) {
     if (new Date().getHours() <= i) continue;
     arrs.push(i)
  }
  return arrs;
}

/* 限制分 */
const disabledMinute = () => {
  const arrs = []
  for (let i = 0; i < 60; i++) {
     if (new Date().getMinutes() <= i) continue;
     arrs.push(i)
  }
  return arrs;
}

/* 限制秒 */
const disabledSecond = () => {
  const arrs = []
  for (let i = 0; i < 60; i++) {
     if (new Date().getSeconds() <= i) continue;
     arrs.push(i)
  }
  return arrs;
}

/**
 * 查询内容信息列表
 */
const getList = async () => {
  // 将日期范围转换为查询参数
  queryParams.value.createStartTime = dateRangeCreate.value?.[0] || '';
  queryParams.value.createEndTime = dateRangeCreate.value?.[1] || '';
  queryParams.value.onShelfStartTime = dateRangeOnShelf.value?.[0] || '';
  queryParams.value.onShelfEndTime = dateRangeOnShelf.value?.[1] || '';

  // 设置加载状态
  loading.value = true;
  // 调用API获取内容列表
  const res = await GetContentsList(queryParams.value);
  // 更新内容列表数据
  contentList.value = res.rows;
  // 更新总记录数
  total.value = res.total;
  // 关闭加载状态
  loading.value = false;
};

/**
 * 上架提交操作
 */
const onShelfDialogSubmitForm = async () => {
  // 验证定时发布时间是否填写
  if(OnOffShelfForm.publishType === '2' && (!OnOffShelfForm.onShelfTime || !OnOffShelfForm.selectTime)) {
    proxy?.$modal.msgError('请选择定时上架时间！');
    return;
  }
  // 构造完整的上架时间字符串
  let time = timeOptions.value.find((el: any) => el.value == OnOffShelfForm.selectTime)?.label || '';
  let onShelfTime = OnOffShelfForm.onShelfTime.concat(' ' + time);
  
  // 如果是立即发布，则不设置上架时间
  if('1' === OnOffShelfForm.publishType){
    onShelfTime = ''
  }
  
  // 调用API执行上架操作
  await OnOffShelf({
    id: OnOffShelfForm.id, // 内容ID
    flag: 1, // 操作类型：1-上架
    onShelfType: OnOffShelfForm.publishType, // 发布类型
    onShelfTime: onShelfTime // 上架时间
  });
  
  // 关闭对话框并重置表单
  onShelfDialogCancel();
  // 重新加载内容列表
  getList();
  // 显示成功消息
  proxy?.$modal.msgSuccess('上架成功');
};
/**
 * flg:0 下架 | 1上架
 * 内容上下架操作
 *  */
const handleOnOffShelf = async (flag: 0 | 1, row?: any) => { // row: any - 内容行数据对象，包含内容的详细信息
  const id = row?.id; // || ids.value[0];
  if (flag === 1) {
    OnOffShelfForm.id = id;
    if(row.planOnlineTime) {
      OnOffShelfForm.publishType = '2';
      OnOffShelfForm.onShelfTime = row.planOnlineTime?.split(' ')[0];
      OnOffShelfForm.selectTime = timeOptions.value.find((el: any) => el.label == row.planOnlineTime?.split(' ')[1])?.value || '';
    }
    //console.log(row.planOnlineTime,row.planOnlineTime?.split(' ')[0],'row.planOnlineTime')
    onShelfDialogVisible.value = true;
  } else {
    await proxy?.$modal.confirm('是否确认下架该活动？');
    await OnOffShelf({
      id: id,
      flag: 0
    });
    onShelfDialogVisible.value = false;
    getList();
    proxy?.$modal.msgSuccess('下架成功');
  }
};
/**删除按钮操作 */
const handleDelete = async (row?: any) => { // row: any - 内容行数据对象，包含要删除的内容信息
  await proxy?.$modal.confirm('删除后无法恢复，是否确定删除？');
  await DelContent(row.id);
  getList();
  proxy?.$modal.msgSuccess('删除成功');
};

/** 排序触发事件 */
const handleSortChange = (column: any) => { // column: any - 排序列对象，包含排序字段和排序方向
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

/** 添加 */
const handleAdd = (row?: any) => { // row: any - 内容行数据对象，用于编辑操作时传递数据
  if (row) {
    router.push({ path: `/content-manage/edit/${row.id}` });
  } else {
    router.push({ path: '/content-manage/add' });
  }
};

// 跳转到详情页
const goToDetail = (type: number, id: string | number) => {
  bus.emit('monitorGoToDetail');
  const url = useGenerateDetailUrl(type, id,'1');
  openWindowInBrowser(url);
};

// watch(
//   queryParams.value,
//   () => {
//     getList();
//   },
//   { immediate: true, deep: true }
// );
watch(
  OnOffShelfForm,
  () => {
    if(OnOffShelfForm.publishType == '1') {
      OnOffShelfForm.onShelfTime = '';
      OnOffShelfForm.selectTime = '';
    }
  },
  { immediate: true, deep: true }
);

onMounted(() => {
  getContentClassesApi(); //内容分类
  getList(); //内容列表
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.index-page-data {
  padding-top: 0;
}
:deep(.title-card) {
  width: unset;
  height: 80px;
  margin: 0 -260px;
  padding: 0 260px;
  background-image: unset !important;
  background-position-x: -100px;

  h5 {
    //margin: 0;
    //margin-top: -50px;
    margin: 0;
    line-height: 32px;
    font-size: 20px;
    font-weight: 650;
    color: #171A1D;
  }

  p {
    font-size: 14px;
    color: rgba(23, 26, 29, 0.8);
  }
}
:deep(.publish-dialog) {
  .el-dialog__body {
    min-height: 200px;
  }
}
.iconfont.icon-xinxi-quan {
  margin: 0 5px;
  font-size: 14px;
  color: var(--el-color-primary);
}
</style>
