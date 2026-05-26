<template>
  <!-- 组合订阅审批详情页面主容器 -->
  <div class="combination-sub">
    <!-- 页面内容区域 -->
    <div class="content">
      <!-- 页面标题：组合名称 + 订阅申请 -->
      <div class="header-container">
        <h1>{{ combinationName }} {{ getLangLabel('DATA-COMMON-0005') }}</h1>
        <el-button @click="goBpm">跳转至BPM审批单</el-button>
      </div>

      <!-- 任务信息 -->
      <div class="info-section">
        <h3>任务信息</h3>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="BPM 任务ID">{{ bpmTaskId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="申请日期">{{ applyDate || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <!-- 申请人信息 -->
      <div class="info-section">
        <h3>申请人信息</h3>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="申请人">{{ applicant || '-' }}</el-descriptions-item>
          <el-descriptions-item label="所属部门">{{ dept || '-' }}</el-descriptions-item>
          <!-- 移除岗位 -->
          <!-- <el-descriptions-item label="岗位">{{ position || '-' }}</el-descriptions-item> -->
          <el-descriptions-item label="邮箱">{{ email || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 必填标识：申请描述字段 -->
      <p class="combinationName"><span>*</span>{{ '申请内容及目的' }}</p>

      <!-- 申请描述输入区域：只读状态显示 -->
      <div class="apply-desc">
        <el-input
          type="textarea"
          :placeholder="getLangLabel('DATA-COMMON-0007')"
          maxlength="200"
          show-word-limit
          rows="4"
          v-model="applyDesc"
          readonly
        ></el-input>
      </div>

      <!-- 功能标签页：报告选择和数据权限 -->
      <el-tabs v-model="tabName" class="common-tabs" @tab-click="handleTabChange">
        <!-- 报告选择标签页 -->
        <el-tab-pane :label="getLangLabel('DATA-COMMON-0008')" name="report">
          <!-- 报告选择组件：禁用复选框 -->
          <choose-report ref="chooseReportRef" :showCheckbox="false"></choose-report>
        </el-tab-pane>

        <!-- 数据权限标签页 -->
        <el-tab-pane :label="getLangLabel('DATA-COMMON-0009')" name="auth">
          <!-- 数据权限组件：传递选中的报告ID -->
          <data-auth ref="dataAuthRef" :ids="ids"></data-auth>
        </el-tab-pane>
      </el-tabs>

      <!-- 旧版审批列表组件 (Restored) -->
      <!-- <approve-list :dataSource="dataResourceList"></approve-list> -->
      <!-- 审批流程 -->
      <div class="img-box">
        <p>{{ '审批节点' }}</p>

        <div class="flow-steps">
          <template v-for="(step, index) in approvalSteps" :key="index">
            <!-- Step Item -->
            <div class="step-item">
              <div class="step-dot"></div>
              <div class="step-title">{{ step.title }}</div>
              <div class="step-content">
                <div class="avatar">{{ getSurname(step.name) }}</div>
                <div class="info">
                  <div class="name-cn">{{ step.name || '-' }}</div>
                  <div class="name-en" v-if="step.pinyin">{{ step.pinyin }}</div>
                  <div class="dept">{{ step.dept || '-' }}</div>
                </div>
              </div>
            </div>
          </template>
          <!-- Show fallback/empty state if no steps -->
          <div v-if="approvalSteps.length === 0" style="width: 100%; text-align: center; color: #999;">暂无审批流程信息</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
// 导入组件依赖
import ChooseReport from './components/chooseReport.vue';  // 报告选择组件
import DataAuth from './components/dataAuth.vue';          // 数据权限组件
import ApproveList from './components/approveList';       // 审批列表组件

// 导入API接口
import {
  subCombination,      // 提交组合订阅申请
  queryBpmFlow,        // 查询审批流程
  getApprovelnfo,      // 获取审批信息
  queryApprove         // 查询审批人信息
} from "@/api/marketManage/marketManage";

// 导入语言配置Hook
import useLanguage from "@/configs/language";

// 获取路由对象和语言配置
const route = useRoute();
const { getLangLabel } = useLanguage();

// 申请描述内容
const applyDesc = ref('');
const bpmTaskId = ref('');
const applyDate = ref('');
const applicant = ref('');
const dept = ref('');
// const position = ref(''); // Removed
const email = ref('');
const bpmUrl = ref('');
// 当前激活的标签页名称
const tabName = ref('report');
// 审批数据源列表
const dataResourceList = ref([])
// 组合名称（从路由参数获取）
const combinationName = route.query.combinationName;
// 组件引用对象
const chooseReportRef = ref(null);
const dataAuthRef = ref(null);
// 选中的报告ID数组
const ids = ref([]);

// 审批流程步骤数据
const approvalSteps = ref([]);

/**
 * 取消操作
 * 重置表单数据和组件状态
 */
const handleCancel = () => {
  // 重置申请描述
  applyDesc.value = '';
  // 清空选中的报告ID
  ids.value = [];
  // 重置报告选择组件的订阅服务列表
  chooseReportRef.value.subServices = [];
  // 重置数据权限组件的订阅度量列表
  dataAuthRef.value.subMeas = [];
};

/**
 * 数据验证函数
 * 验证表单数据的完整性和有效性
 * @param data - 需要验证的数据对象
 * @returns boolean - 验证结果
 */
const validateData = (data) => {
  // 检查申请描述是否为空
  if (!data.applyDesc) {
    ElMessage.error(getLangLabel('DATA-COMMON-0007'));
    return false;
  }
  // 检查订阅服务列表是否为空
  if (data.subServices.length === 0) {
    ElMessage.error(getLangLabel('DATA-COMMON-0010'));
    return false;
  }
  return true;
};

/**
 * 处理标签页切换事件
 * 当切换到数据权限标签页时，传递选中的报告ID
 * @param tab - 标签页对象
 */
const handleTabChange = (tab) => {
  if (tab.paneName == 'auth') {
    //console.log('监听到tabName变化了--', chooseReportRef.value.subServices);
    // 将报告选择组件中的订阅服务ID传递给数据权限组件
    ids.value = chooseReportRef.value.subServices;
  }
};

/**
 * 提交表单数据
 * 验证数据后提交组合订阅申请
 */
const handleSubmit = () => {
  // 构建提交数据
  let data = {
    langConfigId: route.query.langConfigId,    // 组合配置ID
    applyDesc: applyDesc.value,                // 申请描述
    subServices: chooseReportRef.value.subServices,  // 订阅服务列表
    subMeas: dataAuthRef.value.subMeas,        // 订阅度量列表
  };

  // 数据验证
  if (!validateData(data)) {
    return;
  }

  // 显示加载提示
  let loadingInstance = ElLoading.service({
    text: getLangLabel('WB-INDEX-0058'),
    background: 'rgba(0, 0, 0, 0.7)'
  });

  // 提交组合订阅申请
  subCombination(data).then((res) => {
    if (res.code === 200) {
      // 判断是否为应用域负责人自动开通权限的情况（msg为1表示已自动开通）
      if (res.msg == 1 || res.msg == '1') {
        // 弹出提示框告知用户已自动开通权限
        ElMessageBox.alert('您是该应用域负责人，已为您自动开通该应用访问权限！', '申请结果通知', {
          confirmButtonText: '确定',
          callback: () => {
            // 刷新页面
            window.location.reload();
          }
        });
      } else if(res.msg === 2 || res.msg === '2') {
        ElMessageBox.alert('您的申请已提交，请耐心等待审核结果！', '申请结果通知', {
          confirmButtonText: '确定',
          callback: () => {
            // 刷新页面
            window.location.reload();
          }
        });
      } else {
        // 提交成功提示
        ElMessage.success(getLangLabel('FK-008'));
        // 关闭当前窗口
        window.close()
      }
    } else {
      // 提交失败提示
      ElMessage.error(res.msg);
    }
  }).catch((err) => {
    console.log(err)
  }).finally(() => {
    // 关闭加载提示
    !!loadingInstance && loadingInstance.close();
  });
};

/**
 * 解析姓名，移除(ID)
 * @param {string} str - "Name (ID)"
 * @returns {string} - "Name"
 */
const parseName = (str) => {
    if(!str) return '';
    return str.split('(')[0].trim();
}

/**
 * 获取姓氏/首字符
 * @param {string} name
 * @returns {string}
 */
const getSurname = (name) => {
    if(!name) return '-';
    return name.charAt(0);
}

/**
 * 从邮箱生成拼音/英文名
 * 假设邮箱格式为 name.surname@domain... 或 specific format
 * @param {string} email
 * @returns {string}
 */
const parsePinyinFromEmail = (email) => {
    if(!email) return '';
    // 简单尝试提取 name.surname 部分
    const prefix = email.split('@')[0];
    // 替换点号为空格，并首字母大写
    return prefix.split('.').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
}

/**
 * 查询审批流程信息
 * 获取审批描述和审批流程数据
 */
const queryBpmFlowFn = async () => {
  // 获取审批信息(基础信息)
  const res = await getApprovelnfo({
    langConfigId: route.query.langConfigId,
    type: 3,
  })

  // 基础数据回填
  bpmTaskId.value = res.data.taskId || res.data.flowId
  applyDate.value = res.data.createDate || res.data.applyDate

  // 优先使用 queryApprove 接口获取更详细的人员信息
  try {
    const approveRes = await queryApprove({
      flowId: res.data.flowId
    })
    if (approveRes.code === 200 && approveRes.data) {
       const d = approveRes.data;

       // Top Info Mapping
       applicant.value = parseName(d.startUser) || res.data.applyUserName; // 申请人
       dept.value = d.startUserAncestorsName || res.data.deptName;       // 部门全路径
       email.value = d.startUserEmail || res.data.email;                 // 邮箱

       // Update Date and Desc from queryApprove
       applyDate.value = d.createTime || res.data.createDate || res.data.applyDate;
       if(d.applyDesc) {
           applyDesc.value = d.applyDesc;
       }
       if(d.bpmUrl) {
           bpmUrl.value = d.bpmUrl;
       }

       // Approval Layout Construction
       let steps = [];

       // 1. 直属上级审批 (First Approve User)
       if(d.firstApproveUser) {
           steps.push({
               title: '直属上级审批',
               name: parseName(d.firstApproveUser),
               dept: d.firstApproveUserDept,
               pinyin: ''
           });
       }

       // 2. 应用owner审批 (Second Approve User)
       if(d.secondApproveUser) {
           steps.push({
               title: '应用owner审批',
               name: parseName(d.secondApproveUser),
               dept: d.secondApproveUserDept,
               pinyin: ''
           });
       }

       // 3. 用户使用 (Current Applicant)
       // Always add this step as per user request
       steps.push({
           title: '用户使用',
           name: applicant.value,
           dept: d.startUserDept || dept.value,
           pinyin: ''
       });
       approvalSteps.value = steps;

    } else {
       applicant.value = res.data.applyUserName || res.data.startUserName;
       dept.value = res.data.deptName;
       email.value = res.data.email;
    }

  } catch (err) {
    console.error('查询审批人信息失败', err)
     // Fallback
    applicant.value = res.data.applyUserName || res.data.startUserName;
    dept.value = res.data.deptName;
    email.value = res.data.email;
  }

  // 查询BPM流程详情 (用于旧的列表，恢复展示)
  const flow = await queryBpmFlow({ bpmNo: res.data.flowId })
  dataResourceList.value = flow.data.result
}

// 跳转BPM
// 跳转BPM
const goBpm = () => {
   const url = bpmUrl.value;

   if(url && url !== 'undefined' && url !== 'null') {
      window.open(url, '_blank');
   } else {
     ElMessage.warning('未获取到BPM地址');
   }
}

/**
 * 组件挂载后的生命周期钩子
 * 初始化页面数据
 */
onMounted(() => {
  // 查询审批流程信息
  queryBpmFlowFn()
})
</script>

<style lang="scss" scoped>
// 导入样式变量文件
@import '@/assets/styles/variables.module.scss';

// 组合订阅页面主容器样式
.combination-sub {
  margin: 0 -260px;          // 左右负边距，抵消容器padding
  padding: 20px 260px 0;     // 左右内边距

  // 内容区域样式
  .content {
    padding: 20px 20px 16px; // 内边距
    margin-bottom: 20px;     // 底部外边距
    border-radius: 5px;      // 圆角边框
    background-color: rgba($color: #fff, $alpha: 0.9); // 半透明白色背景

    // 标题和段落样式重置
    h1,
    p {
      margin: 0 0 10px 0;    // 底部外边距
    }

    // 主标题样式
    h1 {
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 600;      // 字体粗细
      font-size: 28px;       // 字体大小
      color: #000;           // 字体颜色
    }

    // 段落样式（除h1外的p标签）
    >p {
      margin: 16px 0;        // 上下外边距
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 600;      // 字体粗细
      font-size: 16px;       // 字体大小
      color: #333;           // 字体颜色
    }

    // 申请描述区域样式
    .apply-desc {
      display: flex;         // 使用Flexbox布局
      align-items: center;   // 垂直居中对齐
      justify-content: space-between; // 两端对齐
      gap: 20px;            // 元素间距

      // 申请按钮区域样式
      .apply-btn {
        .el-button {
          width: 90px;       // 固定宽度
        }

        // 按钮之间间距处理
        .el-button+.el-button {
          margin-left: 0;    // 清除左边距
          margin-top: 12px;  // 设置上边距
        }
      }
    }
  }
}

// Element Plus标签页项样式覆盖
:deep(.el-tabs__item) {
  padding: 0 20px !important; // 内边距

  // 激活状态样式
  &.is-active {
    background: rgba(255, 255, 255, 0) !important; // 透明背景
    border-radius: 0;         // 取消圆角
    border-bottom: 2px solid var(--el-color-primary) !important; // 底部边框
  }
}

// 组合名称段落样式
.combination-sub .content .combinationName {
  display: flex;              // 使用Flexbox布局
  align-items: center;        // 垂直居中对齐
  color: #409EFF;             // 蓝色字体
  margin-bottom: 15px;        // 统一间距
  font-size: 16px;
  font-weight: bold;
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';

  // 必填标识样式
  span {
    padding-top: 5px;        // 顶部内边距，调整垂直对齐
    color: #f00;             // 红色字体
    font-weight: normal;     // 正常字体粗细
    margin-right: 4px;
  }
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  h1 {
    margin-bottom: 0 !important;
  }
}

.info-section {
  margin-bottom: 20px;
  h3 {
    color: #409EFF;
    margin-bottom: 15px;
    font-size: 16px;
    font-weight: bold;
    font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
  }
  :deep(.el-descriptions__label) {
     background: #fafafa;
     width: 150px;
  }
}

// 审批流区域样式 (包含标题)
.img-box {
  margin-top: 20px;
  position: relative;
  width: 100%;
  padding: 20px;
  background-color: #fff;
  border: 10px solid #f2f2f6;

  >p {
    text-align: left;
    font-weight: 500;
    font-size: 16px;
    margin-bottom: 40px;    // 标题下方增加间距
    padding-left: 10px;
    border-left: 3px solid var(--el-color-primary);
    line-height: 1.2;
  }
}

// Flow Steps Styles
.flow-steps {
    display: flex;
    justify-content: space-between; // Distribute evenly
    max-width: 900px;
    margin: 0 auto;
    padding-top: 20px;
    padding-bottom: 20px;
}

.step-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    flex: 1;

    // The Line (Horizontal connector)
    &::after {
        content: '';
        position: absolute;
        top: 7px; // Center of dot (approx 16px/2 - 1px)
        left: 50%; // Start from center of current
        width: 100%; // Extend to next
        height: 2px;
        background: #e4e7ed;
        z-index: 0;
    }

    // Hide line for last item
    &:last-child::after {
        display: none;
    }

    // Adjust line position to connect properly?
    // Actually, `left: 50%; width: 100%;` means it goes from Center to Right Edge + 50%?
    // If flex:1, the "next" item's center is exactly 100% away?
    // Yes, for evenly distributed items in flex.

    // Active State for Line (Optional, if we want all blue or just grey)
    // Screenshot 2 shows Blue line.
    &::after {
       background: #409EFF;
    }

    .step-dot {
        width: 14px;
        height: 14px;
        background: #409EFF;
        border-radius: 50%;
        z-index: 1;
        margin-bottom: 20px;
        border: 2px solid #fff;
        box-shadow: 0 0 0 2px #409EFF; // Ring effect
    }

    .step-title {
        font-size: 15px;
        color: #333;
        font-weight: 500;
        margin-bottom: 15px;
    }

    .step-content {
        display: flex;
        align-items: center;
        gap: 12px;
        text-align: left;
        background: #fff;
        padding: 5px;

        .avatar {
            width: 48px;
            height: 48px;
            background: #409EFF;
            border-radius: 50%;
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            box-shadow: 0 4px 10px rgba(64, 158, 255, 0.2);
        }

        .info {
            .name-cn {
                font-size: 15px;
                color: #409EFF; // Match screenshot name color
                font-weight: bold;
                margin-bottom: 4px;
            }
            .name-en {
                font-size: 12px;
                color: #999;
                margin-bottom: 2px;
                text-transform: uppercase;
            }
            .dept {
                font-size: 12px;
                color: #666;
            }
        }
    }
}
</style>
