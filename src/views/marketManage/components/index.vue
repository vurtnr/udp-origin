<template>
  <div class="sub-title-sty">
    <i class="iconfont icon-xinxi-quan"></i>
    <span>支持对指标卡片进行信息补充封装后发布到数据市场，对用户开放使用。可对指标卡片进行上架、下架操作。</span>
  </div>
  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <div class="search" v-show="showSearch">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="指标卡名称">
          <el-input
            v-model="queryParams.indexName"
            placeholder="请输入名称关键字"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.indexStatus" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
            <el-option v-for="item in active_status" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="指标卡类型">
          <el-select v-model="queryParams.indexConfigType" placeholder="请选择" @change="handleQuery" clearable style="width: 120px">
            <el-option v-for="item in index_types" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <custom-tag-tree type="3" parent-id="0" v-model:selected="queryParams.busiLabel" width="260" @change="handleQuery"></custom-tag-tree>
<!--        <el-form-item label="组织标签" class="custom-form">
          <el-tree-select
            v-model="queryParams.orgLabelIds"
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
            v-model="queryParams.busiLabelIds"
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
        <el-form-item label="更新时间">
          <el-date-picker
            v-model="dateRangeUpd"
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
        <el-form-item label="创建人">
          <el-input
            v-model="queryParams.createByName"
            placeholder="请输入名称"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="更新人">
          <el-input
            v-model="queryParams.updateByName"
            placeholder="更新人"
            clearable
            style="width: 160px"
            @blur="handleQuery"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <!-- <el-form-item class="form-btn">
          <el-button @click="handUpdateData">更新数据</el-button>
        </el-form-item> -->
      </el-form>
    </div>
  </transition>

  <!-- 数据表格卡片容器 -->
  <el-card shadow="never">
    <!-- 卡片头部：包含新增按钮 -->
    <template #header>
      <el-row :gutter="10">
        <el-col :span="1.5">
          <el-button type="primary" @click="addNewIndexConfig">
            <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新增
          </el-button>
        </el-col>
      </el-row>
    </template>

    <!-- 指标卡数据表格 -->
    <el-table
      ref="contentFormRef"
      v-loading="loading"
      tooltip-effect="dark myTooltips"
      :data="indexList"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
    >
      <!-- 序号列 -->
      <el-table-column label="序号" width="60" type="index"></el-table-column>

      <!-- 指标卡名称列：可点击查看详情 -->
      <el-table-column label="指标卡名称" prop="indexName" min-width="400px">
        <template #default="scope">
          <span @click="handleDetail(scope.row)" style="color: var(--el-color-primary);cursor: pointer;">
            {{ scope.row.indexName }}
          </span>
        </template>
      </el-table-column>

      <!-- 业务标签列：显示标签集合，支持工具提示 -->
      <el-table-column :label="tag2" prop="busiLabelNameNoPath" min-width="280px">
        <template #default="scope">
          <div v-if="!!scope.row.busiLabelNameNoPath">
             <span v-for="(item,index) in scope.row.busiLabelNameNoPath.split(',')" :key="index">
            <el-tooltip placement="top" popper-class="anchor-tip">
              <template #content>
                <p>{{scope.row.busiLabelName.split(',')[index]}}</p>
              </template>
              <span class="cell-tag"
              >{{item}}<el-divider direction="vertical" v-show="index !== scope.row.busiLabelNameNoPath.split(',').length-1"
              /></span>
            </el-tooltip>
          </span>
          </div>
          <div v-else></div>
        </template>
      </el-table-column>

      <!-- 状态列：使用字典标签组件显示 -->
      <el-table-column label="状态" prop="indexStatus" min-width="100px">
        <template #default="scope">
          <dict-tag :options="active_status" :value="scope.row.indexStatus" />
        </template>
      </el-table-column>

      <!-- 类型列：使用字典标签组件显示 -->
      <el-table-column label="类型" prop="indexConfigType" min-width="100px">
        <template #default="scope">
          <dict-tag :options="index_types" :value="scope.row.indexConfigType" />
        </template>
      </el-table-column>

      <!-- 创建人列：支持溢出提示 -->
      <el-table-column label="创建人" prop="createByName" min-width="120px" show-overflow-tooltip />
      <el-table-column label="更新人" prop="updateByName" min-width="120px" show-overflow-tooltip />
      <el-table-column label="业务对接人" prop="indexOwnerName" min-width="120px" show-overflow-tooltip />

      <!-- 上架时间列：支持排序 -->
      <el-table-column label="上架时间" prop="onlineTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />

      <!-- 更新时间列：支持排序 -->
      <el-table-column label="更新时间" prop="updateTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="180px" />

      <!-- 操作列：固定在右侧，包含多个操作按钮 -->
      <el-table-column fixed="right" label="操作" width="250">
        <template #default="scope">
          <!-- 配置按钮：状态为下架中时禁用 -->
          <el-button link type="primary" @click="handleShowBasic(scope.row)" :disabled="scope.row.indexStatus == '21'" >配置</el-button>
          <!-- 上架按钮：根据权限和状态控制显示和禁用 -->
          <el-button link type="primary"
              :disabled="scope.row.onlineBtn == '0' || scope.row.ifCreateUser != '1' || scope.row.indexStatus == '21'"
              @click="handleOnOffShelf(scope.row,'0')">上架</el-button>
          <!-- 取消下架按钮：仅在状态下架中时显示 -->
          <el-button
            link
            type="primary"
            v-if="scope.row.indexStatus == '21'"
            @click="handleCancelOffShelf(scope.row)"
            :disabled="scope.row.indexStatus!='21' || scope.row.ifCreateUser != '1'"
          >取消下架</el-button>
          <!-- 下架按钮：仅在状态为上架时显示 -->
          <el-button
            link
            type="primary"
            @click="UpDownDialog(scope.row,'1')"
            v-else
            :disabled="scope.row.indexStatus!='12' || scope.row.ifCreateUser != '1'"
          >下架</el-button>
          <!-- 删除按钮：仅在特定状态下启用 -->
          <el-button link type="danger"
          :disabled="scope.row.indexStatus == '12' || scope.row.ifCreateUser != '1' || scope.row.indexStatus == '21'"
          @click="deleteIndex(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件：数据量大于0时显示 -->
    <pagination
      v-if="total > 0"
      v-model:total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-card>

  <!-- 信息配置弹窗：用于编辑指标卡基本信息 -->
  <el-dialog
    title="信息配置"
    v-model="basicDialogVisible"
    @close="basicDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    width="860px"
  >
    <!-- 基础信息表单 -->
    <el-form ref="basicFormRef" :model="basicForm" :rules="basicFormRules" label-width="120px">
      <!-- 指标卡样例图片展示 -->
      <el-form-item label="指标卡样例：">
        <img :src="basicForm.indexImg" alt="" style="width: 360px;height: 135px;">
      </el-form-item>

      <!-- 指标卡名称输入 -->
      <el-form-item label="指标卡名称：" prop="indexName">
        <el-input v-model="basicForm.indexName" placeholder="请输入指标卡名称" :maxlength="50" show-word-limit />
      </el-form-item>

      <!-- 指标卡介绍输入：支持多行文本 -->
      <el-form-item label="指标卡介绍：" prop="indexDesc" class="full-width">
        <el-input
          v-model="basicForm.indexDesc"
          type="textarea"
          :rows="3"
          maxlength="200"
          show-word-limit
          placeholder="请简要描述场景内容,最长200个字符"
        ></el-input>
      </el-form-item>

      <!-- Owner自动完成输入框 -->
      <el-form-item label="owner：" prop="indexOwner">
        <el-autocomplete
          v-model="basicForm.indexOwner"
          :fetch-suggestions="searchOwner"
          :trigger-on-focus="false"
          value-key="nickName"
          clearable
          class="inline-input w-50"
          placeholder="请输入姓名或工号"
          @select="handleSelect"
          @blur="indexOwnerBlur"
        />
      </el-form-item>

      <!-- Owner天讯号输入 -->
      <el-form-item label="owner天讯号：" prop="indexOwnerTx">
        <el-input v-model="basicForm.indexOwnerTx" placeholder="请输入天讯号" :maxlength="50" show-word-limit />
      </el-form-item>

      <!-- 组织标签选择：最多选择2个 -->
      <el-form-item :label="tag1" prop="orgLabelIds" required>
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
      </el-form-item>

      <!-- 业务标签选择：最多选择3个 -->
      <el-form-item :label="tag2" prop="busiLabelIds" required>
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

      <!-- 密级选择 -->
      <el-form-item label="密级" prop="secretLevel">
        <el-select v-model="basicForm.secretLevel" placeholder="请选择" clearable style="width: 570px">
          <el-option v-for="item in secretList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
        </el-select>
      </el-form-item>

      <!-- 计算口径输入：支持多行大文本 -->
      <el-form-item label="计算口径：" prop="indexCaliber">
        <el-input
          v-model="basicForm.indexCaliber"
          type="textarea"
          :rows="10"
          maxlength="1000"
          show-word-limit
          placeholder="请输入"
          clearable
        />
      </el-form-item>
    </el-form>

    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="basicDialogCancel">取消</el-button>
        <el-button type="primary" @click="basicDialogSubmitForm">确定</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 上架下架确认弹窗：支持立即和定时操作 -->
  <el-dialog
    :title="upDownDialog.title"
    v-model="upDownDialog.visible"
    @close="upDownDialogCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="560px"
  >
    <!-- 上架下架表单 -->
    <el-form ref="basicFormRef" :model="upDownDialog.formData">
      <!-- 下架操作时的额外选项 -->
      <template v-if="upDownDialog.flag == '1'">
        <el-form-item label prop="type">
          <el-radio-group v-model="upDownDialog.formData.type">
            <el-radio value="0">立即下架</el-radio>
            <el-radio value="1">定时下架</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 定时下架时间选择器 -->
        <el-form-item label="下架时间" prop="offDateTime" v-if="upDownDialog.formData.type === '1'">
          <el-date-picker
            v-model="upDownDialog.formData.offDateTime"
            type="date"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            placeholder="请选择下架日期"
            :disabled-date="disableDate"
            style="width: 160px;"
          />
        </el-form-item>
      </template>
    </el-form>

    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="upDownDialogCancel">取消</el-button>
        <el-button type="primary" @click="handleOnOffShelf(upDownDialog.data, upDownDialog.flag)">确定</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 选择语言选择弹窗：用于多语言配置 -->
  <!--选择语言选择弹窗-->
  <choose-lang-dialog :dialogVisible="chooseLangVisible" @cancel="closeChooseLang" @chooseLangType="chooseLangType" pageType="indexCard" :langConfigId="langConfigId" ref="chooseLangCon"/>
</template>

<script setup lang="ts">
// ==================== 导入依赖和API ====================

// 导入指标卡相关的API函数
import { GetIndexManageListLang,cancelOffIndexLang, updateIndexInfo, onlineOrOffIndexLang, getListUser,getScheduledInfo, deleteIndexInfoLang } from '@/api/dataIndex/index';

// 导入获取标签树数据的API
import { getIndexTree } from '@/api/classes/index';

// 导入Vue核心API和类型
import {ComponentInternalInstance, ref} from 'vue';

// 导入Element Plus类型
import { DateModelType, ElForm } from 'element-plus';

// 导入获取字典列表的API
import {getDictList} from "@/api/marketManage/marketManage";

// 导入自定义标签树组件
import CustomTagTree from "@/views/marketManage/components/customTagTree.vue";

// 导入查询指标标签列表的API
import {queryIndexTagList} from "@/api/dataReport/report";

// 导入获取语言类型列表的API
import {listIndexLangType} from "@/api/login";

// ==================== 路由和实例 ====================

// 获取路由器实例，用于页面跳转
const router = useRouter();

// 获取当前组件实例和代理对象，用于访问全局方法和属性
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ==================== 响应式数据定义 ====================

// 指标卡数据列表
const indexList = ref([]);

// 加载状态标识
const loading = ref(true);

// 搜索区域显示状态
const showSearch = ref(true);

// 总数据条数
const total = ref(0);

// 表单引用对象
const queryFormRef = ref(ElForm);
const contentFormRef = ref(ElForm);

// 默认排序配置对象，prop: 排序字段名, order: 排序方向 'ascending' | 'descending' | null
const defaultSort = ref<any>({ prop: '', order: null });

// 基础表单引用对象
const basicFormRef = ref(ElForm);

// 组织和业务标签选择器引用
const orgRef = ref();
const busiRef = ref();

// 密级选项数组
const secretList = ref<any>([]);

// 当前选中的数据行
const currentRow=ref();

// 语言选择相关状态
const chooseLangVisible=ref(false);
const langConfigId=ref('')

// ==================== 基础信息表单数据 ====================

// 基础信息表单对象
const basicForm = ref<any>({
  id: '',                      // 指标卡ID
  indexName: '',              // 指标卡名称
  indexDesc: '',              // 指标卡描述
  indexOwner: '',             // 负责人
  indexOwnerDeptId: '',       // 负责人部门ID
  indexOwnerTx: '',           // 负责人天讯号
  indexCaliber: '',           // 计算口径
  orgLabelIds: [],            // 组织标签ID数组
  busiLabelIds: [],           // 业务标签ID数组
  orgLabelId: '',             // 组织标签ID
  orgLabelName: '',           // 组织标签名称
  busiLabelId: '',            // 业务标签ID
  busiLabelName: '',          // 业务标签名称
  indexImg: ''                // 指标卡样例图片
});

// 语言选择组件引用
const chooseLangCon=ref(null)

// ==================== 表单验证规则 ====================

// 基础表单验证规则
const basicFormRules = {
  indexName: [{ required: true, message: '指标卡名称不能为空', trigger: 'blur' }],
  indexDesc: [{ required: true, message: '指标卡描述不能为空', trigger: 'blur' }],
  owner: [{ required: true, message: 'owner不能为空', trigger: 'blur' }],
  orgLabelIds: [{ required: true, message: '不能为空' }],
  busiLabelIds: [{ required: true, message: '不能为空' }],
  secretLevel: [{ required: true, message: '密级不能为空' }],
  indexOwner: [{ required: true, message: 'owner不能为空' }],
};

const queryParams = ref<any>({ // any - 查询参数对象
  pageNum: 1,
  pageSize: 20,
  indexName: '',
  indexStatus: '',
  indexType: '',
  orgLabelIds: [],
  busiLabelIds: [],
  orgLabel: '',
  busiLabel: '',
  startUpdateDate: '',
  endUpdateDate: '',
  startOnlineDate: '',
  endOnlineDate: '',
  orderByColumn: defaultSort.value.prop,
  isAsc: defaultSort.value.order === 'ascending' ? 'asc' : defaultSort.value.order === 'descending' ? 'desc' : null,
  updateByName:''
});

// ==================== 组件属性定义 ====================

const props = defineProps({
  counter: {
    default: 0,
    type:Number
  }
})

// ==================== 监听器 ====================

// 监听counter属性变化，用于页面路由变化时的数据刷新
watch(()=> props.counter,(newVal) => {
  let fromRoute:any = router.options.history.state.back || '';
  if(!fromRoute.startsWith('/indexCardSetting/add') && !fromRoute.startsWith('/indexCardSetting/edit?') && !fromRoute.startsWith('/index/detail?')){
    queryParams.value = {
      pageNum: 1,
      pageSize: 20,
      indexName: '',
      indexStatus: '',
      indexType: '',
      orgLabelIds: [],
      busiLabelIds: [],
      orgLabel: '',
      busiLabel: [],
      startUpdateDate: '',
      endUpdateDate: '',
      startOnlineDate: '',
      endOnlineDate: '',
      orderByColumn: defaultSort.value.prop,
      isAsc: defaultSort.value.order === 'ascending' ? 'asc' : defaultSort.value.order === 'descending' ? 'desc' : null,
      updateByName:''
    }
    queryParams.value.pageNum = 1;
    getList();
  }else{
    getList();
  }
})

// ==================== 时间范围选择器 ====================

// 上架时间范围选择器：开始和结束时间
const dateRangeOnShelf = ref<[DateModelType, DateModelType]>(['', '']);

// 更新时间范围选择器：开始和结束时间
const dateRangeUpd = ref<[DateModelType, DateModelType]>(['', '']);

// ==================== 标签数据 ====================

// 组织标签树数据
const treeOrgData = ref<any>([]);

// 业务标签树数据
const treeBusiData = ref<any>([]);

// 组织标签选项
const treeOrgOption = ref<any>([]);

// 业务标签选项
const treeBusiOption = ref<any>([]);

// ==================== 弹窗状态 ====================

// 基础信息配置弹窗显示状态
const basicDialogVisible = ref(false);

// 标签标题：组织标签和业务标签
const tag1 = ref('');
const tag2 = ref('');

// 上架下架弹窗配置对象
const upDownDialog = ref<any>({
  flag: '',                   // 操作标识：'0'上架 '1'下架
  title: '',                  // 弹窗标题
  data: {},                   // 操作数据
  visible: false,             // 显示状态
  formData: {                 // 表单数据
    type: '0'                 // 下架类型：'0'立即 '1'定时
  }
});

// ==================== 状态选项配置 ====================

// 指标卡状态选项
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
    value: '22',
    label: '下架'
  },
  {
    value: '21',
    label: '下架中'
  }
]);

// 指标卡类型选项
const index_types = ref([
  {
    value: '0',
    label: '手动配置'
  },
  {
    value: '1',
    label: '外部引入'
  }
]);

// ==================== 日期限制函数 ====================

/**
 * 限制日期选择：禁止选择未来日期
 * @param {any} time - 时间对象
 * @returns {boolean} 是否禁用该日期
 */
const disableDateFn = (time:any) => {
  return time.getTime() > new Date().getTime();
}

/**
 * 限制日期选择：禁止选择今天及之前的日期
 * @param {any} time - 时间对象
 * @returns {boolean} 是否禁用该日期
 */
const disableDate = (time:any) => {
  return time.getTime() <= new Date().getTime();
}

// ==================== 页面跳转功能 ====================

/**
 * 新增指标卡：跳转到新增页面
 */
const addNewIndexConfig = () => {
  // 跳转到指标卡设置新增页面
  router.push('/indexCardSetting/add')
}

/**
 * 显示上架下架确认弹窗
 * @param {any} data - 指标卡数据对象
 * @param {any} flag - 操作类型 '0' | '1'
 */
const UpDownDialog = (data:any,flag: any) => {
  upDownDialog.value.flag = flag;
  upDownDialog.value.title = flag == '0' ? '指标卡上架' : '指标卡下架';
  upDownDialog.value.data = data;
  upDownDialog.value.formData = {
    type: data.planOffShelfTime ? '1' : '0',
    offDateTime: data.planOffShelfTime || null
  };
  upDownDialog.value.visible = true;
}

/**
 * 取消上架下架弹窗
 */
const upDownDialogCancel = () => {
  upDownDialog.value.flag = '';
  upDownDialog.value.title = '';
  upDownDialog.value.data = {};
  upDownDialog.value.formData = {type: '0'};
  upDownDialog.value.visible = false;
}

/**
 * 取消下架操作：取消已设置的定时下架
 * @param {any} row - 指标卡数据对象
 */
const handleCancelOffShelf = async (row: any) => {
  try {
    // 获取定时下架信息
    const result = await getScheduledInfo({ indexId: row.langConfigId });
    let msg = row.indexName + '已设置' + result.data.offShelfTime + '定时下架，确认取消下架？';
    const res = await proxy?.$modal.confirm(msg);
    if (res) {
      const response = await cancelOffIndexLang({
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

/**
 * 上下架操作：执行指标卡的上架或下架
 * @param {any} row - 指标卡数据对象
 * @param {string} flag - 操作类型 '0'上架 '1'下架 '2'定时下架
 */
const handleOnOffShelf = async (row: any, flag: string) => {
  // 确认操作
  flag == '0' ? await proxy?.$modal.confirm(`上架后，将在数据市场展示并支持订阅，确定上架"${row.indexName}"？`) : await proxy?.$modal.confirm(`确定下架"${row.indexName}"?`);

  let params = {};
  // 根据操作类型设置不同参数
  flag == '0' ? params = {
    id: row.id,
    opType: flag,
    langConfigId:row.langConfigId
  }
  :
  flag == '1' && upDownDialog.value.formData.type == '0' ?
  params = {
    id: row.id,
    opType: '1',
    langConfigId:row.langConfigId
  }
  :
  params = {
    id: row.id,
    offDateTime: upDownDialog.value.formData.offDateTime,
    opType: '2',
    langConfigId:row.langConfigId
  };

  const res =  await onlineOrOffIndexLang(params);
  if (res.code==200) {
    flag == '0' ? proxy?.$modal.msgSuccess('上架成功') : proxy?.$modal.msgSuccess('下架成功');
    // 上架成功后设置标记，用于工作台页面显示新内容横幅提示
    if (flag == '0') {
      localStorage.setItem('newWorkbenchContentFlag', Date.now().toString());
    }
    upDownDialogCancel();
    getList();
  }
};

/**
 * 删除指标卡：删除指定的指标卡
 * @param {any} row - 指标卡数据对象
 */
const deleteIndex = async(row: any) => {
  await proxy?.$modal.confirm(`指标卡删除后无法恢复，是否确认删除："${row.indexName}"指标卡？`);
   await deleteIndexInfoLang({
      langConfigId: row.langConfigId
      }).then((res:any) => {
   if (res.code == 200) {
      getList();
      loading.value = false;
   }
  }).catch(()=> {
    loading.value = false;
  });
};

/**
 * 取消基本信息弹窗
 */
const basicDialogCancel = () => {
  basicDialogVisible.value = false;
};

/**
 * 显示基本信息编辑弹窗
 * @param {any} row - 指标卡数据对象
 */
const handleShowBasic = async (row: any) => {
  currentRow.value=row;
  console.log(row,'111111');
  if(row.indexConfigType==='1'){
    // 外部引入类型的指标卡直接跳转到编辑页面
    router.push({path: '/indexCardSetting/edit', query: {id: row.id,langConfigId:row.langConfigId,langType:row.langType,indexName:row.indexName}});
  }
  else{
    // 手动配置的指标卡需要先检查语言版本
    const res=await listIndexLangType({langConfigId:row.langConfigId})
    if(res.code===200){
      if(res.data.length>1){
        // 多个语言版本，显示语言选择弹窗
        openLangModal(row)
      }
      else{
        // 单语言版本，直接跳转到编辑页面
        const rowList=res.data[0];
        router.push({path: '/indexCardSetting/edit', query: {id: rowList.indexId,langConfigId:row.langConfigId,langType:rowList.langType,indexName:row.indexName}});
      }
    }
  }
};

/**
 * 组织标签选择限制：最多选择两个组织标签
 */
const handleSelectOrg = () => {
  if(basicForm.value.orgLabelIds.length > 2) {
    proxy?.$modal.msgError('最多选择两个组织标签！');
    basicForm.value.orgLabelIds = basicForm.value.orgLabelIds.slice(0,2);
  }
}

/**
 * 负责人模糊搜索：根据输入的用户名进行模糊搜索
 * @param {string} queryString - 搜索关键词
 * @param {Function} cb - 回调函数
 */
const searchOwner = async(queryString: string, cb: (args: []) => void) => {
  if (queryString) {
    getListUser({ name: queryString }).then(res => {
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

/**
 * 用户选择处理：设置选中的用户信息
 * @param {any} item - 选择的用户对象
 */
const handleSelect = (item: any) => {
  console.log("用户选择的：", item);
  basicForm.value.indexOwner = item.userId;
  basicForm.value.indexOwnerDeptId = item.deptId;
}

/**
 * 负责人输入框失焦处理
 */
const indexOwnerBlur = () => {
  basicForm.value.indexOwner = basicForm.value.indexOwner;
}

/**
 * 业务标签选择限制：最多选择三个业务标签
 */
const handleSelectBusi = () => {
  if(basicForm.value.busiLabelIds.length > 3) {
    proxy?.$modal.msgError('最多选择三个业务标签！');
    basicForm.value.busiLabelIds = basicForm.value.busiLabelIds.slice(0,3);
  }
}

/**
 * 查看指标卡详情：跳转到详情页面
 * @param {any} row - 指标卡数据对象
 */
const handleDetail = (row?: any) => {
  router.push({ path: '/index/detail', query: { id: row.id,from:'marketManage',langConfigId:row.langConfigId } })
};

/**
 * 树形数据路径查找：在树形数据中查找指定节点的路径
 * @param {Array} tree - 树形数据
 * @param {Function} func - 查找函数
 * @param {string} key - 指定返回字段名称
 * @param {Array} path - 路径数据
 * @returns {Array} 查找路径数组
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

/**
 * 获取指标卡列表数据
 */
const getList = async () => {
  // 设置时间范围参数
  queryParams.value.startOnlineDate = dateRangeOnShelf.value?.[0] || '';
  queryParams.value.endOnlineDate = dateRangeOnShelf.value?.[1] || '';
  queryParams.value.startUpdateDate = dateRangeUpd.value?.[0] || '';
  queryParams.value.endUpdateDate = dateRangeUpd.value?.[1] || '';
  loading.value = true;

  let params = {};
  params = {
    ...queryParams.value,
    orgLabel: "",
    busiLabel: "",
    busiLabelIds: queryParams.value.busiLabel.toString()
  }
  console.log(params,'params')

  await GetIndexManageListLang(params).then((res:any) => {
    if (res.code == 200) {
      indexList.value = res.rows;
      total.value = res.total;
      loading.value = false;
    }
  }).catch(()=> {
    loading.value = false;
  });
};

/**
 * 查询按钮点击事件：执行数据查询
 * @param {Event} e - 事件对象
 */
const handleQuery = (e) => {
  queryParams.value.pageNum = 1;
  e?.target?.blur()
  getList();
};

/**
 * 基本信息表单提交：保存指标卡的基本信息
 */
const basicDialogSubmitForm = async () => {
  basicFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      let org_nodes = basicForm.value.orgLabelIds;
      let busi_nodes = basicForm.value.busiLabelIds;
      let orgList:any = [];
      let orgIdList:any = [];
      let busiList:any = [];
      let busiIdList:any = [];

      // 处理组织标签路径
      org_nodes && org_nodes.forEach((item:any) => {
        let idPath = treeFindPath(treeOrgData.value, data => data.id === item, "id",['1']);
        let labelPath = treeFindPath(treeOrgData.value, data => data.id === item, "name",['经营组织']);
        orgIdList.push(idPath?.toString()?.replace(/,/g,'/'));
        orgList.push(labelPath?.toString()?.replace(/,/g,'/'));
      })

      // 处理业务标签路径
      busi_nodes && busi_nodes.forEach((item:any) => {
        let idPath = treeFindPath(treeBusiData.value, data => data.id === item, "id",['0']);
        let labelPath = treeFindPath(treeBusiData.value, data => data.id === item, "name",['业务域']);
        busiIdList.push(idPath?.toString()?.replace(/,/g,'/'));
        busiList.push(labelPath?.toString()?.replace(/,/g,'/'));
      })

      // 设置标签路径信息
      basicForm.value.orgLabel = orgIdList?.toString();
      basicForm.value.orgLabelName = orgList?.toString();
      basicForm.value.busiLabel = busiIdList?.toString();
      basicForm.value.busiLabelName = busiList?.toString();

      // 提交更新请求
      let res = await updateIndexInfo(basicForm.value);
      if (res.code == 200) {
        proxy?.$modal.msgSuccess("操作成功");
        basicDialogVisible.value = false;
        getList();
      }
    }
  })
};

/**
 * 排序触发事件：处理表格排序变化
 * @param {any} column - 排序列信息
 */
const handleSortChange = (column: any) => {
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

/**
 * 初始化标签树数据：获取组织或业务标签树数据
 * @param {any} id - 树ID参数 '0'业务标签 '1'组织标签
 */
const initTreeList = async (id:any) => {
  const res = await getIndexTree({parentId: id});
  console.log(res, 'res');
  if (res.code == 200) {
    // 查询条件不需要限制根节点的选择
    let newData = JSON.parse(JSON.stringify(res.data))[0].children;
    if(id == '0') treeBusiOption.value = newData;
    if(id == '1') treeOrgOption.value = newData;

    if(id == '0') treeBusiData.value = newData;
    if(id == '1') treeOrgData.value = newData;
  };
};

/**
 * 初始化密级列表：获取密级字典数据
 */
const initMijiList = async () => {
  const dict_type = 'secret_level';
  const res = await getDictList({ dictType: dict_type });
  console.log(res, 'res');
  if (res.code == 200) secretList.value = res.rows;
};

/**
 * 初始化标签名称：获取标签标题信息
 */
const initTagName = async () => {
  const res = await queryIndexTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag2.value = res.data[0].title;
  }
};

/**
 * 关闭语言选择弹窗
 * @param {any} flag - 关闭标志
 */
const closeChooseLang=(flag:any)=>{
  chooseLangVisible.value=false;
}

/**
 * 选择语言类型：跳转到对应语言的编辑页面
 * @param {any} lang - 选择的语言对象
 */
const chooseLangType=(lang:string)=>{
  console.log('lang---',lang)
  const row=currentRow.value;
  if(!!lang.langType){
    chooseLangVisible.value=false;
    router.push({path: '/indexCardSetting/edit', query: {id: lang.indexId,langConfigId:row.langConfigId,langType:lang.langType,indexName:row.indexName}});
  }
  else{
    ElMessage({
      message: '请选择要编辑的语言！',
      type: 'warning',
    })
  }
}

/**
 * 打开语言选择弹窗
 * @param {any} row - 指标卡数据对象
 */
const openLangModal=(row:any)=>{
  chooseLangVisible.value=true;
  langConfigId.value=row.langConfigId;
}

/**
 * 组件挂载后初始化：加载标签树和初始数据
 */
onMounted(async() => {
  //初始化标签名称
  initTagName();
  await initTreeList('0');
  // 初始化密级下拉框
  //initMijiList();
  getList();
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// 工具提示样式：设置表格工具提示的最大宽度
:deep(.myTooltips) {
  max-width: 660px;
}

// 卡片主体内边距：调整卡片内容区域的底部内边距
:deep(.el-card__body) {
  padding-bottom: 16px !important;
}

// 单元格标签悬停效果：设置标签悬停时的颜色变化
.cell-tag:hover {
  color: var(--el-color-primary);
}

// 自定义表单样式：确保下拉选择框层级正确
:deep(.custom-form .el-form-item__content) {
  z-index: 999999 !important;
}

// 信息图标样式：设置标题区域信息图标的样式
.iconfont.icon-xinxi-quan {
  margin: 0 5px;
  font-size: 14px;
  color: var(--el-color-primary);
}
</style>
