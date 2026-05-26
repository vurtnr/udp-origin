<template>
  <div class="index-page-data">
    <div class="top" style="margin-left: -20px;">
      <h1>
        <el-button @click="back"
          ><el-icon><ArrowLeft /></el-icon>{{getLangLabel('WB-INDEX-0021')}}</el-button
        >
        {{ reportInfo.reportName }}{{getLangLabel('RP0001-107')}}
      </h1>
    </div>
    <div class="user-table merge-panel">
      <el-card shadow="never">
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <el-button type="primary" @click="openLangModal()">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />{{getLangLabel('WB-INDEX-RP-0025')}}
              </el-button>
            </el-col>
          </el-row>
        </template>
        <el-table
          ref="contentFormRef"
          v-loading="loading"
          :data="cycleRptList"
          :default-sort="defaultSort"
          @sort-change="handleSortChange"
          :height="540"
        >
          <!-- <el-table-column label="序号" width="60" type="index" align="center" hidden>
            <template #default="scope">
              <span>{{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}</span>
            </template>
          </el-table-column> -->
          <el-table-column :label="getLangLabel('MS0001-18')" width="60" type="index"></el-table-column>
          <el-table-column :label="getLangLabel('WB-INDEX-RP-0022')" prop="cycleValue" min-width="150" />
          <el-table-column :label="getLangLabel('WB-INDEX-RP-0026')" prop="cycleStatus" min-width="100">
            <template #default="scope">
              <span @click.stop="">
                <el-switch
                  v-model="scope.row.cycleStatus"
                  inline-prompt
                  :active-text="getLangLabel('WB-INDEX-RP-0027')"
                  :inactive-text="getLangLabel('WB-INDEX-RP-0028')"
                  active-value="1"
                  inactive-value="0"
                  @change="()=>handleOnOrOff(scope.row,scope.row.cycleStatus)"
                />
              </span>
            </template>
          </el-table-column>
          <el-table-column label="更新时间" prop="updateTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="150" />
          <!-- <el-table-column label="状态" prop="cycleStatus" min-width="140">
            <template #default="scope">
              <dict-tag :options="cycle_status" :value="scope.row.cycleStatus" />
            </template>
          </el-table-column> -->
          <el-table-column fixed="right" :label="getLangLabel('WB-INDEX-RP-0029')" width="280">
            <template #default="scope">
              <div class="operate-con">
              <ul>
                <li v-for="item in scope.row.cycleLangInfoList">
                  <el-button link type="primary" @click="handleAdd(scope.row,item)" :disabled="scope.row.cycleStatus == '1'">{{getLangLabel('WB-INDEX-RP-0008')}}{{item.langText}}</el-button>
                </li>
              </ul>
              <el-button link type="primary" @click="handleCopy(scope.row)">{{getLangLabel('RP0001-41')}}</el-button>
              <el-button link type="danger" @click="handleDelete(scope.row)" :disabled="scope.row.cycleStatus == '1'">{{getLangLabel('RP0001-47')}}</el-button>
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
      <el-dialog
        :title="getLangLabel('RP0001-124')"
        class="publish-dialog"
        v-model="cycleDialog.visible"
        @close="dialogClose"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        destroy-on-close
        width="500px"
      >
        <div>
          <!-- <el-date-picker
            v-model="cycleDialog.cycleValue"
            type="year"
            value-format="YYYY"
            format="YYYY年"
            placeholder="请选择年份"
            v-if="reportInfo.cycleType == '0'"
          />
          <half-year-picker
            ref="quarterPickerHRef"
            v-model="cycleDialog.cycleValue"
            format="YYYY年q"
            value-format="YYYY-Q"
            :disabled-date="disabledHalfYear"
            v-if="reportInfo.cycleType == '1'"
          />
          <quarter-picker
            ref="quarterPickerQRef"
            v-model="cycleDialog.cycleValue"
            format="YYYY年q"
            value-format="YYYY-Q"
            :disabled-date="disabledQuarter"
            v-if="reportInfo.cycleType == '2'"
          />
          <el-date-picker
            v-model="cycleDialog.cycleValue"
            type="month"
            format="YYYY-MM"
            value-format="YYYY-MM"
            placeholder="请选择"
            v-if="reportInfo.cycleType == '3'"
          /> -->
          <el-input v-model="cycleDialog.newCycleValue" :placeholder="getLangLabel('WB-INDEX-RP-0016')" />
        </div>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="dialogClose">{{getLangLabel('WB-INDEX-0085')}}</el-button>
            <el-button type="primary" @click="dialogOk">{{getLangLabel('RP0001-92')}}</el-button>
          </div>
        </template>
      </el-dialog>
    </div>

    <choose-lang-dialog :dialogVisible="chooseLangVisible" @cancel="closeChooseLang" @chooseLangType="chooseLangType" pageType="cycle"></choose-lang-dialog>
  </div>
</template>

<script setup lang="ts">
// 导入报告相关API
import { getReportCycleListLang, checkRepeatCycle, copyReportCycleLang, enableOrNotCycleLang, delReportCycleLang, checkReportLock, getListCycleLang } from '@/api/dataReport/report';
// 导入Vue核心API
import { ComponentInternalInstance, ref } from 'vue';
// 导入Element Plus组件
import { ElForm, ElMessageBox } from 'element-plus';
// 导入日期选择器组件
import QuarterPicker from '@/components/report/datePicker/QuarterPicker.vue'
import HalfYearPicker from '@/components/report/datePicker/HalfYearPicker.vue'
// 导入状态管理
import { useMainStore } from '@/store/report'
// 导入语言选择对话框组件
import chooseLangDialog from '@/components/dataReport/chooseLangDialog.vue'
// 导入语言配置
import useLanguage from "@/configs/language";
// 导入加密解密工具
import { encrypt } from '@/utils/jsencrypt';
import { decrypt } from "@/utils/jsencrypt";

// 获取语言标签
const { getLangLabel } = useLanguage();

// 初始化状态管理
const mainStore = useMainStore();
// 语言选择对话框显示状态
const chooseLangVisible = ref(false);
// 路由实例
const router = useRouter();
// 路由信息
const route = useRoute();
// Vue组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
// 周期状态字典（已注释）
//const { cycle_status } = toRefs<any>(proxy?.useDict('cycle_status'));
// 报告信息对象
const reportInfo = ref<any>({
  reportName: '', // 报告名称
  cycleType: '',  // 周期类型
  reportId: ''    // 报告ID
});
// 周期报告列表数据
const cycleRptList = ref([]);
// 加载状态
const loading = ref(true);
// 数据总数
const total = ref(0);
// 默认排序配置
const defaultSort = ref<any>({ prop: 'onShelfTime', order: null });
// 表单引用
const contentFormRef = ref(ElForm);
// 查询参数对象
const queryParams = ref<any>({
  reportId: '',  // 报告ID
  pageNum: 1,    // 页码
  pageSize: 10,  // 每页条数
});
// 当前选中的行数据
const currentRow = ref<any>({});
// 周期对话框配置
const cycleDialog = ref<any>({
  visible: false,       // 显示状态
  cycleValue: '',       // 周期值
  newCycleValue: ''     // 新周期值
});
// 季度选择器引用
const quarterPickerHRef = ref();
// 季度选择器引用
const quarterPickerQRef = ref();

/**
 * 禁用未来季度
 * @param val 日期值
 * @returns 是否禁用
 */
const disabledQuarter = (val: Date) => {
  // 只允许选择当前及过去的季度
  if (val <= new Date()) return false;
  return true;
};

/**
 * 禁用未来半年
 * @param val 日期值
 * @returns 是否禁用
 */
const disabledHalfYear = (val: Date) => {
  // 只允许选择当前及过去的半年
  if (val <= new Date()) return false;
  return true;
};

/**
 * 获取周期报告列表
 */
const getList = async () => {
  // 显示加载状态
  loading.value = true;
  // 调用API获取数据
  const res = await getReportCycleListLang(queryParams.value);
  // 设置列表数据
  cycleRptList.value = res.rows;
  // 设置数据总数
  total.value = res.total;
  // 隐藏加载状态
  loading.value = false;
};

/**
 * 删除周期报告
 * @param row 要删除的行数据
 */
const handleDelete = async (row?: any) => {
  // 显示确认对话框
  await ElMessageBox.confirm(`${getLangLabel('RP0001-132')}${row.cycleValue}`, getLangLabel('RP0001-131'), {
    confirmButtonText: getLangLabel('RP0001-92'),
    cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),
    type: 'warning'
  });

  // 调用API删除报告
  await delReportCycleLang({ cycleLangId: row.cycleLangId });
  // 重新加载列表
  getList();
  // 显示成功消息
  proxy?.$modal.msgSuccess(getLangLabel('RP0001-130'));
};

/**
 * 排序触发事件
 * @param column 排序列对象
 */
const handleSortChange = (column: any) => {
  // 设置排序字段
  queryParams.value.orderByColumn = column.prop;
  // 设置排序方向
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  // 重新加载列表
  getList();
};

/**
 * 关闭语言选择对话框
 * @param flag 关闭标志
 */
const closeChooseLang = (flag: any) => {
  chooseLangVisible.value = false;
};

/**
 * 选择语言类型
 * @param lang 语言信息
 */
const chooseLangType = (lang: string) => {
  // 关闭语言选择对话框
  chooseLangVisible.value = false;
  // 处理添加周期
  handleAddCycle(lang.langType);
};

/**
 * 打开语言选择对话框
 */
const openLangModal = () => {
  chooseLangVisible.value = true;
};

/**
 * 解密路由参数
 */
// 缓存解密后的路由参数
let decryptRoute: any = null;
const getDecryptRouteParam = () => {
  try {
    // 如果缓存中没有解密参数，则解密
    if (decryptRoute == null) {
      const { p } = route.query;
      decryptRoute = JSON.parse(decrypt(p));
    }
    return decryptRoute;
  } catch (e) {
    // 解密失败时返回原始路由参数
    return route.query;
  }
};

/**
 * 处理添加周期
 * @param langType 语言类型
 */
const handleAddCycle = (langType: string) => {
  // 获取解密后的路由参数
  const { reportId, langConfigId } = getDecryptRouteParam();

  // 设置报告参数
  const params = {
    reportName: reportInfo.value.reportName,
    cycleType: reportInfo.value.cycleType,
    cycleValue: '',
    cycleId: ''
  };
  // 保存到状态管理
  mainStore.setReportParmas(params);
  
  // 加密路由参数
  const encryptParams: any = encrypt(JSON.stringify({
    reportId: reportId,
    cycleId: '',
    from: 'cycle',
    langType: langType,
    saveType: 'add',
    langConfigId: langConfigId
  }));
  
  // 跳转到添加报告页面
  router.push({ path: `/report/add`, query: { p: encryptParams } });
}

/**
 * 处理添加/编辑报告
 * @param row 当前行数据
 * @param langList 语言列表
 */
const handleAdd = async (row: any, langList: any) => {
  // 获取解密后的语言配置ID
  const { langConfigId } = getDecryptRouteParam();

  // 点击编辑时的日志
  console.log('点击编辑进入--', row);

  if (row) {
    // 获取周期语言参数
    const CycleLangParams = {
      langConfigId: row.langConfigId,
      cycleLangId: row.cycleLangId,
      reportId: row.reportId,
    };
    
    // 获取周期语言列表
    const resData = await getListCycleLang(CycleLangParams);
    if (resData.code === 200) {
      console.log('resData---', resData.data);
    }
    
    // 检查报告锁定状态的参数
    const lockParams = {
      reportId: row.reportId,
      cycleId: row.cycleId
    };

    // 检查报告锁定状态
    const res = await checkReportLock(lockParams);
    if (res.code === 200) {
      // 如果可以编辑
      if (res.data.editOrNot == '1') {
        // 设置报告参数
        const params = {
          reportId: row.reportId,
          reportName: reportInfo.value.reportName,
          cycleType: reportInfo.value.cycleType,
          cycleId: row.cycleId,
          cycleValue: row.cycleValue
        };
        // 保存到状态管理
        mainStore.setReportParmas(params);
        
        console.log('params--', params);
        
        // 加密路由参数
        const encryptParams: any = encrypt(JSON.stringify({
          reportId: row.reportId,
          cycleLangId: row.cycleLangId,
          cycleId: langList.cycleId,
          langType: langList.langType,
          saveType: 'edit',
          langConfigId: langConfigId,
          from: 'cycle'
        }));
        
        // 跳转到编辑报告页面
        router.push({ path: `/report/edit`, query: { p: encryptParams } });
      } else if (res.data.editOrNot == '0') {
        // 如果报告被锁定，显示错误消息
        proxy?.$modal.msgError(`${getLangLabel('RP0001-128')}“${res.data.userName}”${getLangLabel('RP0001-129')}`);
      }
    }
  } else {
    // 添加新报告的逻辑（已注释）
    // params={reportName:reportInfo.value.reportName,cycleType:reportInfo.value.cycleType,cycleValue:'',cycleId:''}
    // mainStore.setReportParmas(params)
    // router.push({ path: `/report/add`,query: {reportId: route.query.reportId, cycleId: '',from: 'cycle',saveType:'add'}})
  }
};

/**
 * 处理复制报告
 * @param row 要复制的行数据
 */
const handleCopy = (row: any) => {
  // 设置当前行数据
  currentRow.value = row;
  // 显示复制对话框
  cycleDialog.value.visible = true;
};

/**
 * 关闭对话框
 */
const dialogClose = () => {
  // 清空新周期值
  cycleDialog.value.newCycleValue = '';
  // 隐藏对话框
  cycleDialog.value.visible = false;
};

/**
 * 获取当前选择的日期
 * @param type 日期类型
 * @returns 格式化后的日期值
 */
const dateValue = (type: string) => {
  switch (type) {
    case '0': // 年
      return cycleDialog.value.cycleValue;
    case '1': // 半年
      return quarterPickerHRef.value.year + '-H' + quarterPickerHRef.value.quarter;
    case '2': // 季度
      return quarterPickerQRef.value.year + '-Q' + quarterPickerQRef.value.quarter;
    case '3': // 月
      return cycleDialog.value.cycleValue;
    default:
      return '';
  }
};

/**
 * 获取行对应系统语言的周期ID
 * @param currentRow 当前行数据
 * @returns 周期ID
 */
const cycleIdValue = (currentRow: any) => {
  // 获取当前用户语言
  const userLang = ref(localStorage.getItem('userLang'));
  // 映射语言信息列表，获取周期ID
  const val = currentRow.cycleLangInfoList.map((item: any) => {
    item.langTypeTitle = userLang.value;
    return item.cycleId;
  });
  return val[0];
};

/**
 * 确认对话框操作
 */
const dialogOk = async () => {
  // 验证新周期值是否为空
  if (!cycleDialog.value.newCycleValue) {
    proxy?.$modal.msgError(getLangLabel('RP0001-125'));
    return;
  }
  
  console.log(cycleDialog.value.newCycleValue, 'newCycleValue=============newCycleValue', 'currentRow.value---', currentRow.value);
  
  // 检查周期值是否重复
  let res = await checkRepeatCycle({
    reportId: currentRow.value.reportId,
    cycleValue: cycleDialog.value.newCycleValue,
    reportName: currentRow.value.reportName
  });
  
  // 如果周期值不重复
  if (res.code == 200 && res.data == '0') {
    // 复制周期报告
    await copyReportCycleLang({
      cycleLangId: currentRow.value.cycleLangId,
      reportId: currentRow.value.reportId,
      reportName: currentRow.value.reportName,
      cycleValue: cycleDialog.value.newCycleValue,
      homePage: currentRow.value.homePage,
      viewportRatio: currentRow.value.viewportRatio
    }).then(res => {
      // 复制成功
      if (res.code == 200) {
        // 重新加载列表
        getList();
        // 显示成功消息
        proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-STATE-0013'));
        // 关闭对话框
        dialogClose();
        // 设置报告参数
        let params = {
          reportId: currentRow.value.reportId,
          reportName: currentRow.value.reportName,
          cycleType: reportInfo.value.cycleType,
          cycleId: res.data.id,
          cycleValue: cycleDialog.value.newCycleValue
        };
        // 保存到状态管理
        mainStore.setReportParmas(params);
        
        console.log('params--', params, 'res.data.id----', res.data.id);
        // 跳转到编辑页面（已注释）
        //router.push({ path: `/report/edit`, query: {reportId: currentRow.value.reportId, cycleId: res.data.id,from: 'cycle'}})
      }
    }).catch(() => {
      // 复制失败
      proxy?.$modal.msgError(getLangLabel('RP0001-126'));
      dialogClose();
    });
  } else {
    // 周期值重复
    proxy?.$modal.msgError(getLangLabel('RP0001-127'));
    return;
  }
};

/**
 * 处理启用/禁用报告
 * @param row 当前行数据
 * @param status 状态值（0-禁用，1-启用）
 */
const handleOnOrOff = (row: any, status: string) => {
  // 根据状态生成确认消息
  let msg = status == '0' ? `${getLangLabel('WB-INDEX-RP-0045')}:` : `${getLangLabel('WB-INDEX-RP-0046')}:`;
  
  // 显示确认对话框
  proxy?.$modal.confirm(`${msg}${row.cycleValue}`).then(async () => {
    // 调用API启用/禁用报告
    let res = await enableOrNotCycleLang({
      cycleLangId: row.cycleLangId,
      cycleStatus: status
    });
    
    // 操作成功
    if (res.code == 200) {
      // 重新加载列表
      getList();
      // 显示成功消息
      proxy?.$modal.msgSuccess(getLangLabel('DATA-MARKET-0031'));
    }
  }).catch(() => {
    // 操作取消时重新加载列表
    getList();
  });
};

/**
 * 跳转到详情页
 * @param row 要查看详情的行数据
 */
const goToDetail = (row: any) => {
  const { reportId, cycleId, langConfigId } = row;

  console.log('详情信息---', row.cycleLangInfoList, 'cycleIdValue---', cycleIdValue(row));

  // 生成详情页URL
  const href = router.resolve({
    path: `/viewReport/see`,
    query: { reportId: reportId, cycleId: cycleIdValue(row), queryType: '0', langConfigId }
  }).href;
  
  // 在当前窗口打开详情页
  window.open(href, "_self");
};

/**
 * 返回上一页
 */
const back = () => {
  // 加密跳转参数
  const encryptParams: any = encrypt(JSON.stringify({
    type: 'report',
    name: 'second',
    source: 'market',
    reportName: getDecryptRouteParam().reportName
  }));
  
  // 跳转到我的报告页面
  router.push({ path: '/subscription/my-report', query: { p: encryptParams } });
};


/**
 * 组件挂载后初始化数据
 */
onMounted(() => {
  console.log('getDecryptRouteParam====', getDecryptRouteParam());
  
  // 获取解密后的路由参数
  const { reportName, type, reportId } = getDecryptRouteParam();
  
  // 设置页面标题
  document.title = reportName + getLangLabel('RP0001-107');
  
  // 设置报告信息
  reportInfo.value.reportName = reportName;
  reportInfo.value.cycleType = type;
  reportInfo.value.reportId = reportId;
  
  // 设置查询参数
  queryParams.value.reportId = reportId;
  
  // 加载报告列表
  getList();
});
</script>
<style lang="scss" scoped>
.merge-panel {
  background: #fff;
}
:deep(.el-card__header) {
  margin: 16px 0 4px;
}
.el-button {
  outline: unset !important;
}
.operate-con{
  display: flex;
  align-items: center;
  ul{
    li{line-height: 14px;}
    margin-bottom: 0;
    display: flex;
    align-items: center;
    margin-right: 10px;
  }
}
</style>
