<template>
  <div class="sub-title-sty">
    <i class="iconfont icon-xinxi-quan"></i>
    <span>支持将BI工具中开发的数据报表进行信息补充封装后发布到数据市场，对用户开放使用。可对数据报表进行上架、下架操作。</span>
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
<!--
        <custom-tag-tree type="1" parent-id="1" v-model:selected="queryParams.orgLabel" width="260" @change="handleQuery"></custom-tag-tree>
-->
        <custom-tag-tree type="1" parent-id="0" v-model:selected="queryParams.busiLabel" width="260" @change="handleQuery"></custom-tag-tree>
<!--        <el-form-item label="组织标签">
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
          ></el-tree-select>
        </el-form-item>
        <el-form-item label="业务标签">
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
        <el-form-item label="管家">
          <el-input
            v-model.trim="queryParams.chargeName"
            placeholder="请输入关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="owner">
          <el-input
            v-model.trim="queryParams.originCreateName"
            placeholder="请输入关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="创建人">
          <el-input
            v-model.trim="queryParams.createUserName"
            placeholder="请输入创建人"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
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
        <el-form-item class="form-btn">
<!--          <el-button @click="handUpdateData">更新数据</el-button>-->
          <el-upload
            class="upload-demo"
            drag
            action="#"
            :limit="1"
            :auto-upload="false"
            list-type="text"
            :file-list="fileListJar"
            :on-change="jarTMHandleChange"
            :class="{ 'hide': hideUploadBtnJar }"
            :show-file-list="false"
          >
            <el-button >上传jar包</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
    </div>
  </transition>
  <el-card shadow="never">
    <template #header>
      <el-row :gutter="10">
        <el-col :span="1.5">
          <el-button type="primary" @click="handleAdd()" >
            <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
          </el-button>
          <el-button type="primary" @click="handleAddTdwork()" >
            <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />{{ getLangLabel('DATA-WGY-WORKBENCH-086') }}
          </el-button>
        </el-col>
      </el-row>
    </template>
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
          <span @click="handleDetail(scope.row)" style="color: var(--el-color-primary);cursor: pointer;">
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
                <span>{{item}}<el-divider direction="vertical" v-show="index !== scope.row.orgLabelNameNoPath.split(',').length-1" /></span>
              </el-tooltip>
            </span>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>-->
      <el-table-column label="数据报表标签" prop="busiLabelNameNoPath" min-width="380" :show-overflow-tooltip="true">
        <template #default="scope">
          <template v-if="scope.row.busiLabelNameNoPath != null">
            <span v-for="(item,index) in scope.row.busiLabelNameNoPath.split(',')" :key="index">
              <el-tooltip placement="top" popper-class="anchor-tip">
                <template #content>
                  <span v-for="(sitem) in scope.row.busiLabelNameNoPath.split(',')" class="tooltiop-item">{{sitem}}</span>
                </template>
                <span>{{item}}<el-divider direction="vertical" v-show="index !== scope.row.busiLabelNameNoPath.split(',').length-1" /></span>
              </el-tooltip>
            </span>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="版本" prop="serviceVersion" width="140" show-overflow-tooltip>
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
        label="报表更新时间"
        prop="createTime"
        sortable="custom"
        :sort-orders="['ascending', 'descending', null]"
        min-width="180px"
      />
      <el-table-column label="上架时间" prop="onlineTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />
      <el-table-column label="管家" prop="chargeName" min-width="140" show-overflow-tooltip />
      <el-table-column label="业务对接人" prop="originCreateName" min-width="140" show-overflow-tooltip />
      <el-table-column label="创建人" prop="createUserName" min-width="140" show-overflow-tooltip />
      <el-table-column label="更新人" prop="updateUserName" min-width="140" show-overflow-tooltip />
      <el-table-column fixed="right" label="操作" width="240">
        <template #default="scope">
          <!-- 编辑按钮：仅在非上架状态时可用 -->
          <el-button link type="primary" :disabled="scope.row.serviceStatus == '11' || scope.row.serviceStatus == '21'" @click="handleUpdate(scope.row)" >编辑</el-button>

          <el-button
            link
            type="primary"
            v-if="scope.row.serviceStatus == '11'"
            @click="handleOffDown(scope.row)"
            >取消上架</el-button
          >
          <!-- 上架按钮：仅在允许上架且非上架状态时可用 -->
          <el-button
            v-else
            link
            type="primary"
            :disabled="scope.row.onlineBtn == '0' || scope.row.serviceStatus == '11' || scope.row.serviceStatus == '21'"
            @click="UpDownDialog(scope.row,'0')"
            >上架</el-button
          >

          <!-- 取消下架按钮：仅在下架中状态时显示 -->
          <el-button
            link
            type="primary"
            v-if="scope.row.serviceStatus == '21'"
            @click="handleCancelOffShelf(scope.row)"
            :disabled="scope.row.serviceStatus!='21'"
          >取消下架</el-button>

          <!-- 下架按钮：非下架中状态时显示 -->
          <el-button
            link
            type="primary"
            @click="UpDownDialog(scope.row,'1')"
            v-else
            :disabled="scope.row.serviceStatus!='12'"
            >下架</el-button>

          <!-- 删除按钮：仅在非上架状态时可用 -->
          <el-button link type="danger" :disabled="scope.row.serviceStatus == '12' || scope.row.serviceStatus == '11' || scope.row.serviceStatus == '21' " @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件：仅在有数据时显示 -->
    <pagination
      v-if="total > 0"
      v-model:total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-card>

  <!-- 上下架对话框：用于确认上下架操作 -->
  <el-dialog
    :title="upDownDialog.title"
    v-model="upDownDialog.visible"
    @close="upDownDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="560px"
  >
    <!-- 对话框表单 -->
    <el-form ref="basicFormRef" :model="upDownDialog.formData" label-width="100px">
      <!-- 报表名称：只读显示 -->
      <el-form-item label="报表名称：" prop="serviceName">
        <el-input v-model="upDownDialog.data.serviceName" placeholder="请输入" disabled />
      </el-form-item>

      <!-- 下架类型选择（仅在下架操作时显示） -->
      <template v-if="upDownDialog.flag == '1'">
        <!-- 下架类型单选组 -->
        <el-form-item label prop="type">
            <el-radio-group v-model="upDownDialog.formData.type">
              <el-radio value="0">立即下架</el-radio>
              <el-radio value="1">定时下架</el-radio>
            </el-radio-group>
          </el-form-item>

          <!-- 定时下架时间选择器 -->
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

      <!-- 申请说明文本域 -->
      <el-form-item label="申请说明：" prop="desc">
        <el-input v-model="upDownDialog.formData.desc" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable />
      </el-form-item>
    </el-form>

    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="upDownDialogCancel">取消</el-button>
        <el-button type="primary" @click="handleOnOffShelf(upDownDialog.flag,upDownDialog.data)">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
// 导入API接口函数
import {
  GetServiceListLang,           // 获取服务列表
  OnOffShelfLang,              // 上下架操作
  serviceOfflineRef,           // 服务下架申请
  getDictList,                 // 获取字典列表
  updateData,                  // 更新数据
  cancelOffShelfLang,          // 取消下架
  getDgCategoryList,           // 获取数据分组类别列表
  getApplyDetail,              // 获取申请详情
  uploadYonghongJar,           // 上传永宏JAR包
  delServiceLang,              // 删除服务
  serviceOffLineRefLang,        // 服务下架申请（多语言版本）
  cancelOnlineLang              //取消上架
} from '@/api/marketManage/marketManage';



// 导入语言配置hook
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

// 导入服务标签列表API
import { queryServiceTagList} from '@/api/dataReport/report';

// 导入Vue相关类型和组件
import { ComponentInternalInstance } from 'vue';
import {ElForm, DateModelType, ElMessageBox, ElMessage} from 'element-plus';
import {openWindowInBrowser} from "@/utils";

// 导入自定义标签树组件
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue";

// 获取路由器实例
const router = useRouter();

// 获取当前语言设置
const lang = localStorage.getItem('userLang')||'zh-cn';

// 获取当前组件实例的代理对象
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 响应式数据定义
const fileListJar = ref<any>([]);                // JAR文件列表数组
const statementList = ref([]);                   // 声明列表数据
const loading = ref(true);                       // 加载状态控制
const showSearch = ref(true);                    // 搜索区域显示状态
const total = ref(0);                            // 总数据量
const queryFormRef = ref(ElForm);                // 查询表单引用
const contentFormRef = ref(ElForm);              // 内容表单引用
const defaultSort = ref<any>({ prop: 'createTime', order: 'descending' }); // 默认排序配置对象
const treeOrgData = ref<any>([]);                // 组织标签树数据数组
const treeBusiData = ref<any>([]);               // 业务标签树数据数组
const treeOrgOption = ref<any>([]);              // 组织标签树选项数组
const treeBusiOption = ref<any>([]);             // 业务标签树选项数组
const hideUploadBtnJar = ref(false)              // 隐藏JAR上传按钮状态
const tag1 = ref('');                            // 标签1名称
const tag2 = ref('');                            // 标签2名称

// 查询参数对象：包含分页、搜索和排序参数
const queryParams = ref<any>({
  pageNum: 1,
  pageSize: 20,
  serviceName: '',
  sourceType: '',
  categoryId: '',
  orgLabel: '',
  busiLabel: '',
  serviceStatus: '',
  onlineStartTime: '',
  onlineEndTime: '',
  chargeName: '',
  originCreateName: '',
  orderByColumn: defaultSort.value.prop,
  isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc'
});

// 开发工具列表
const fromList = ref<any>([]);

// 日期范围选择器：创建时间和上架时间
const dateRangeCreate = ref<[DateModelType, DateModelType]>(['', '']);
const dateRangeOnShelf = ref<[DateModelType, DateModelType]>(['', '']);

// 活跃状态字典：定义服务状态选项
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
const upDownDialog = ref<any>({ // any - 上下架对话框配置对象
  flag: '',
  title: '',
  data: {},
  visible: false,
  formData: {}
});

/**
 * 组件props定义
 * 用于接收父组件传递的计数器参数
 */
const props = defineProps({
  // 计数器属性，用于触发列表刷新
  counter: {
    default: 0,
    type:Number
  }
})
//取消上架
const handleOffDown = async (row) => {
  let res = await cancelOnlineLang({
    langConfigId:row.langConfigId || ''
  })
  console.log(res,3333)
  if(res.code == 200){
    proxy?.$modal.msgSuccess('取消上架成功')
    getList()
  }
}

/**
 * 监听计数器变化
 * 当计数器改变时，重新获取数据列表
 */
watch(()=> props.counter,(newVal) => {
  // 获取路由历史信息，判断是否来自新增或编辑页面
  let fromRoute:any = router.options.history.state.back || '';

  // 如果不是来自新增或编辑页面，重置查询参数
  if(!fromRoute.startsWith('/market-manage/add') && !fromRoute.startsWith('/market-manage/edit/')){
    queryParams.value = { // 重新初始化查询参数
      pageNum: 1,
      pageSize: 20,
      serviceName: '',
      sourceType: '',
      categoryId: '',
      orgLabel: '',
      busiLabel: '',
      serviceStatus: '',
      onlineStartTime: '',
      onlineEndTime: '',
      chargeName: '',
      originCreateName: '',
      orderByColumn: defaultSort.value.prop,
      isAsc: defaultSort.value.order === 'ascending' ? 'asc':'desc'
    }
    queryParams.value.pageNum = 1;
    getList();  // 获取数据列表
  }else{
    // 直接获取数据列表
    getList();
  }
})

/**
 * 禁用未来日期的函数
 * 用于日期选择器，限制不能选择未来的日期
 * @param time - 要检查的日期时间对象
 * @returns boolean - 是否禁用该日期
 */
const disableDateFn = (time: any) => {
  return time.getTime() > new Date().getTime();
};

/**
 * 禁用当前日期及之前日期的函数
 * 用于下架时间选择器，限制不能选择当前或过去的日期
 * @param time - 要检查的日期时间对象
 * @returns boolean - 是否禁用该日期
 */
const disableDate = (time:any) => {
  return time.getTime() <= new Date().getTime();
}

/**
 * 打开上下架对话框
 * 根据操作类型设置对话框标题和数据
 * @param data - 报表数据对象
 * @param flag - 操作标志：'0'=上架，'1'=下架
 */
const UpDownDialog = (data:any,flag: any) => {
  upDownDialog.value.flag = flag;
  upDownDialog.value.title = flag == '0' ? '报表上架' : '报表下架';
  upDownDialog.value.data = data;

  // 如果是下架操作，初始化下架类型为立即下架
  if(flag == '1') {
    upDownDialog.value.formData.type = '0';
  }

  // 显示对话框
  upDownDialog.value.visible = true;
}

/**
 * 关闭上下架对话框
 * 重置对话框的所有状态和数据
 */
const upDownDialogCancel = () => {
  upDownDialog.value.flag = '';
  upDownDialog.value.title = '';
  upDownDialog.value.data = {};
  upDownDialog.value.formData = {};
  upDownDialog.value.visible = false;
}

/**
 * 获取数据报表列表
 * 根据查询参数获取服务列表数据
 */
const getList = async () => {
  // 设置创建时间范围参数
  queryParams.value.createStartTime = dateRangeCreate.value?.[0] || '';
  queryParams.value.createEndTime = dateRangeCreate.value?.[1] || '';

  // 设置上架时间范围参数
  queryParams.value.onlineStartTime = dateRangeOnShelf.value?.[0] || '';
  queryParams.value.onlineEndTime = dateRangeOnShelf.value?.[1] || '';

  // 构建请求参数，处理标签数组为字符串
  let params = {};
  params = {
    ...queryParams.value,
    orgLabel: queryParams.value.orgLabel.toString(),
    busiLabel: queryParams.value.busiLabel.toString()
  }

  // 开始加载
  loading.value = true;

  // 调用API获取服务列表
  const res = await GetServiceListLang(params);
  if (res.code==200) {
    // 处理开发工具类型文本的多语言显示
    for(let item of res.rows){
      item.sourceTypeText = parseStr(item.sourceTypeText)
    }

    // 设置表格数据
    statementList.value = res.rows;
    console.log(res.rows,7878787)
    total.value = res.total;
    loading.value = false;
  }
};

/**
 * 搜索按钮操作
 * 当用户点击搜索或按回车键时触发
 * @param e - 事件对象
 */
const handleQuery = (e) => {
  // 失去焦点事件触发
  e?.target?.blur()
  // 重新获取列表数据
  getList();
};

/**
 * 更新数据操作
 * 刷新整个数据列表
 */
const handUpdateData = async () => {
  // 显示确认对话框
  await proxy?.$modal.confirm(`您确定要更新数据么`);

  // 开始加载
  loading.value = true;

  // 调用更新数据API
  await updateData({type:'0'}).then(() => {
      loading.value = false;
      proxy?.$modal?.msgSuccess('更新成功');
      getList();  // 重新获取列表
    })
    .catch((error) => {
      loading.value = false;
      console.error('更新失败:', error);
    });
};

/**
 * 删除报表操作
 * 删除指定的数据报表
 * @param row - 报表行数据对象
 */
const handleDelete = async (row?: any) => {
  // 显示确认对话框
  await proxy?.$modal.confirm(`报表删除后无法恢复，是否确认删除？`);

  // 调用删除服务API
  await delServiceLang(row.langConfigId);

  // 重新获取列表
  getList();

  // 显示成功消息
  proxy?.$modal.msgSuccess('删除成功');
};

/**
 * JAR文件上传处理函数
 * 处理用户上传的JAR文件，包括格式和大小验证
 * @param file - 上传的文件对象
 * @param fileList - 文件列表数组
 * @returns boolean - 是否通过验证
 */
const jarTMHandleChange = async(file: any, fileList: void[]) => {
  // 验证文件格式：必须是JAR文件
  if (!/\.(jar)$/.test(file.name)) {
    fileListJar.value = [];
    ElMessage.info('请上传jar格式文件！');
    return false
  }
  // 验证文件大小：不能超过20MB
  else if (file.size / 1024 / 1024 > 20) {
    fileListJar.value = [];
    ElMessage.info('文件大小不能超过20M！')
    return false
  }

  console.log(file, 'file');

  // 构建FormData对象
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
    // 清空文件列表
    fileListJar.value = [];
  });
};

/**
 * 查看报表详情
 * 打开新窗口跳转到报表详情页面
 * @param row - 报表行数据对象
 */
const handleDetail = (row?: any) => {
  openWindowInBrowser('/subscription/detail?id='+row.langConfigId+'&pageType=marketManage'+'&opType=1')
};

/**
 * 取消下架确认对话框
 * 处理用户取消下架操作的确认逻辑
 * @param row - 报表行数据对象
 */
const handleCancelOffShelf = async (row: any) => {
  try {
    console.log('row.langConfigId---',row)

    // 获取申请详情
    const result = await getApplyDetail({ serviceId: row.langConfigId });

    let msg = row.serviceName + `,确认取消下架？`;

    // 检查是否已被系统管理员确认下架
    if ('1' == result.data.confirmStatus && '1' == result.data.offLineType) {
      msg = '系统管理员已确认'+row.serviceName + '于' + result.data.offLineTime + '下架，无法取消';
      // 弹出警告提示
      ElMessageBox.alert(msg, getLangLabel('RP0001-131'));
      return;
    }
    // 检查是否是定时下架
    else if ('1' === result.data.offLineType) {
      msg = row.serviceName + '已设置' + result.data.offLineTime + '定时下架，确认取消下架？';
    }

    // 显示确认对话框
    const res = await proxy?.$modal.confirm(msg);
    if (res) {
      // 调用取消下架API
      const response = await cancelOffShelfLang({
        langConfigId: row.langConfigId,
        approveId: result.data.approveId
      });
      if (response.code === 200) {
        getList();  // 重新获取列表
      }
    }
  } catch (error) {
    console.error('Error in handleCancelOffShelf:', error);
  }
};

/**
 * 处理上下架操作
 * 根据操作类型执行上架、下架或取消下架操作
 * @param flag - 操作标志：'0'=下架，'1'=上架，'2'=取消下架
 * @param row - 报表行数据对象
 */
const handleOnOffShelf = async (flag: string, row?: any) => {
  // 显示不同的确认消息
  flag == '0' ? await proxy?.$modal.confirm(`确认提交"${row.serviceName}"上架申请？`)
             : flag == '1' ? await proxy?.$modal.confirm(`报表下架后数据市场将不再展现该报表，同时已订阅的报表也不可查看，确认下架吗？`)
                          : await proxy?.$modal.confirm(`确认取消下架？`) ;

  // 根据操作类型调用不同的API
  const res = flag == '0' ?  await OnOffShelfLang({
    langConfigId: row.langConfigId,
    serviceStatus: row.serviceStatus,
    applyDesc: upDownDialog.value.formData.desc,
  }): await serviceOffLineRefLang({
    langConfigId: row.langConfigId,
    serviceStatus: row.serviceStatus,
    offLineType: upDownDialog.value.formData.type,
    offLineTime: upDownDialog.value.formData.offShelfTime,
    applyDesc: upDownDialog.value.formData.desc
  });

  // 处理API响应
  if (res.code==200) {
    getList();
    flag == '0' ? proxy?.$modal.msgSuccess('上架成功') : flag == '1' ? proxy?.$modal.msgSuccess('下架成功') : proxy?.$modal.msgSuccess('取消下架成功') ;
    upDownDialogCancel();
  }
};

/**
 * 排序触发事件
 * 当用户点击表头排序时触发，更新排序参数
 * @param column - 排序列配置对象
 */
const handleSortChange = (column: any) => {
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();  // 重新获取列表
};

/**
 * 新增报表
 * 跳转到报表新增页面
 */
const handleAdd = () => {
  router.push(`/market-manage/add`);
};
const handleAddTdwork = () => {
  router.push({ path: '/workbenches/add/0' });
}
/** 修改内容 */
const handleUpdate = (row: any) => { // any - 报表行数据对象
  console.log(row, 'row');
  if(row.sourceType == '3'){//编辑天机工作台
    router.push({ path: `/workbenches/edit/0/${row.homepageId}`,query:{status:row.homeStatus,langConfigId:row.langConfigId,isTj:true} });
    return
  }
  //router.push(`/market-manage/edit/${row.serviceId}`);
  router.push(`/market-manage/edit/${row.langConfigId}`);
};

/**
 * 初始化开发工具列表
 * 获取开发工具类型的字典数据
 */
const initFromList = async () => {
  const dict_type = 'developBI';
  const res = await getDictList({ dictType: dict_type });
  if (res.code == 200){
    // 处理字典标签的多语言显示
    for(let item of res.rows){
      item.dictLabel = parseStr(item.dictLabel)
    }
     fromList.value = res.rows;
  }
};

/**
 * 解析多语言字符串
 * 根据当前语言设置解析JSON格式的多语言文本
 * @param str - 要解析的字符串
 * @returns string - 解析后的文本
 */
const parseStr =  (str:string) => { try { return JSON.parse(str)[lang] } catch { return str } };

/**
 * 初始化组织标签数据
 * 获取组织标签树形数据
 */
const initTreeOrgData = async () => {
  const res = await getDgCategoryList({id:1});
  if (res.code == 200){
    // 设置组织标签选项
    treeOrgOption.value = res.data;

    // 目前最多三级还可以这么判断，层级多需要递归
    let newData = JSON.parse(JSON.stringify(res.data));
    // 注释掉的部分是设置禁用状态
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
    treeOrgData.value = newData;
  }
};

/**
 * 初始化业务标签数据
 * 获取业务标签树形数据
 */
const initTreeBusiData = async () => {
  const res = await getDgCategoryList({id:0});
  if (res.code == 200){
    // 设置业务标签选项
    treeBusiOption.value = res.data;

    // 目前最多三级还可以这么判断，层级多需要递归
    let newData = JSON.parse(JSON.stringify(res.data));
    newData.forEach((item:any) => {
      item.disabled = true;
      if(item.children) {
        item.children.forEach((el:any)=> {
          if(el.children && el.children.length > 0) {
            el.disabled = true;
          }
        })
      }
    })
    treeBusiData.value = newData;
  }
};

/**
 * 初始化标签名称
 * 获取标签显示名称
 */
const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    // 设置标签名称
    //tag1.value = res.data[0].title;
    //tag2.value = res.data[1].title;
    tag2.value = res.data[0].title;
  }
};

/**
 * 组件挂载后的生命周期钩子
 * 执行组件初始化操作
 */
onMounted(() => {
  // 初始化标签名称
  initTagName();

  // 初始化开发工具下拉框
  initFromList();

  // 初始化组织标签
  initTreeOrgData();

  // 初始化业务标签
  initTreeBusiData();

  // 获取数据报表列表
  getList();
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// 卡片主体内容样式重置
:deep(.el-card__body) {
  padding-bottom: 16px !important;
}

// 表单按钮样式
.form-btn {
  :deep(.el-upload) {
    margin-left: 16px;
    .el-upload-dragger {
      padding: 0;
      border: none;
      border-radius: 0;
    }
  }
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

// 工具提示项目样式
.tooltiop-item{
  margin-right: 5px;
}
</style>
