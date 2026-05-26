<template>
  <!-- 组合订阅申请主容器 -->
  <div class="combination-sub">
    <div class="content">
      <!-- 页面标题：显示组合名称和操作类型 -->
      <h1>{{ combinationName }} {{ getLangLabel('DATA-COMMON-0005') }}</h1>
      <!-- 必填字段标识和说明 -->
      <p class="combinationName"><span>*</span>{{ getLangLabel('DATA-COMMON-0006') }}</p>
      <!-- 申请描述输入区域 -->
      <div class="apply-desc">
        <el-input
          type="textarea"
          :placeholder="getLangLabel('DATA-COMMON-0007')"
          maxlength="200"
          show-word-limit
          rows="4"
          v-model="applyDesc"
        ></el-input>
        <!-- 操作按钮组 -->
        <div class="apply-btn">
          <el-button @click="handleCancel">{{ getLangLabel('DATA-WGY-WORKBENCH-069') }}</el-button>
          <el-button type="primary" @click="handleSubmit">{{ getLangLabel('WB-INDEX-RP-0018') }}</el-button>
        </div>
      </div>
      <!-- 功能标签页容器 -->
      <el-tabs v-model="tabName" class="common-tabs" @tab-click="handleTabChange">
        <!-- 报告选择标签页 -->
        <el-tab-pane :label="getLangLabel('DATA-COMMON-0008')" name="report">
          <choose-report ref="chooseReportRef"></choose-report>
        </el-tab-pane>
        <!-- 数据权限标签页 -->
        <el-tab-pane :label="getLangLabel('DATA-COMMON-0009')" name="auth">
          <data-auth ref="dataAuthRef" :ids="ids"></data-auth>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>
<script setup>
// 导入组合报告选择组件
import ChooseReport from './components/chooseReport.vue';
// 导入数据权限组件
import DataAuth from './components/dataAuth.vue';
import { subIndex } from "@/api/dataMarket/dataMarket"; // 导入数据市场相关API
import { getHomePageInfo, listHomePageComRefServiceApi } from "@/api/system/home";
// 导入组合订阅API接口
import { subCombination, checkCombinationSuperior, checkIndexSuperior, getDetailByIdLang } from "@/api/marketManage/marketManage";
// 导入语言配置Hook
import useLanguage from "@/configs/language";
// 导入表单统计API接口
import { addFormStatistics } from "@/api/marketManage/marketManage";

// 获取当前路由对象
const route = useRoute();
// 获取语言标签函数
const { getLangLabel } = useLanguage();

// 申请描述文本
const applyDesc = ref('');
// 当前选中的标签页名称
const tabName = ref('report');
// 组合名称（从路由参数获取）
const combinationName = route.query.combinationName;

// 组件引用，用于获取子组件数据
const chooseReportRef = ref(null); // 报告选择组件引用
const dataAuthRef = ref(null);     // 数据权限组件引用
// 选中的服务ID数组，用于传递给数据权限组件
const ids = ref([]);

/**
 * 处理取消操作
 * 清空表单数据、重置子组件状态
 */
const handleCancel = () => {
  applyDesc.value = '';           // 清空申请描述
  ids.value = [];                // 清空选中ID
  chooseReportRef.value.subServices = []; // 清空报告选择组件的服务列表
  dataAuthRef.value.subMeas = [];        // 清空数据权限组件的测量列表
};

/**
 * 验证表单数据完整性
 * @param data - 待验证的表单数据对象
 * @returns boolean - 验证结果
 */
const validateData = (data) => {
  // 验证申请描述是否填写
  if (!data.applyDesc) {
    ElMessage.error(getLangLabel('DATA-COMMON-0007'));
    return false;
  }
  // 验证是否选择了订阅服务
  if (data.subServices.length === 0) {
    ElMessage.error(getLangLabel('DATA-COMMON-0010'));
    return false;
  }
  return true;
};

/**
 * 处理标签页切换事件
 * @param tab - 当前选中的标签页对象
 */
const handleTabChange = (tab) => {
  if (tab.paneName == 'auth') {
    // 当切换到数据权限标签页时，将报告选择组件中的服务ID传递给数据权限组件
    ids.value = chooseReportRef.value.subServices;
  }
};

/**
 * 处理表单提交
 * 验证数据、提交申请、处理响应
 */
const handleSubmit = async () => {
  // 组装提交数据
  let data = {
    langConfigId: route.query.langConfigId, // 组合配置ID
    applyDesc: applyDesc.value,             // 申请描述
    subServices: chooseReportRef.value.subServices, // 订阅服务列表
    subMeas: dataAuthRef.value.subMeas,             // 订阅测量列表
  };

  // 验证数据完整性
  if (!validateData(data)) {
    return;
  }
  //工作台的话   查询工作台里的报表
  let isWorkList = chooseReportRef.value.subServices.filter(v => v.serviceType == '3');
  let reportlistTotal = [];
  let indexListTotal = [];
  let isappManage = false;   //是否是应用于负责人
  //记录工作台包含的报表
  let workdReportArr = [];
  (async function loop(i) {
    let child = isWorkList[i]
    if (i < isWorkList.length) {
      let res = await getHomePageInfo({
        id: child.homepageId
      })
      // console.log(res, 'e');
      let indexList = res.data.content ? JSON.parse(res.data.content)?.layout.filter(v => v.title == "指标卡") : [];
      let reportlist = res.data.content ? JSON.parse(res.data.content)?.layout.filter(v => v.title == "报表") : []
      reportlist.forEach(v => v.homepageId = child.homepageId)
      reportlistTotal = reportlistTotal.concat(reportlist)
      indexListTotal = indexListTotal.concat(indexList)
      loop(++i)
    } else {
      console.log(reportlistTotal, 'reportlistTotal');
      //查询所有报表外壳里的具体报表
      let reportObjList = reportlistTotal.map(v => {
        return listHomePageComRefServiceApi({
          componentId: v.id
        })
      })
      Promise.all(reportObjList).then(res => {
        if (res.length) {
          res.forEach(v => {
            v.data.forEach(o => {
              if (o.busiType == '1' && o.serviceType != '3') {
                workdReportArr.push(o)
              }
            })
          })
        }
      })
    }
  }(0));
  //纯报表的话   有相关指标卡 需要吧报表关联的指标卡申请
  // let getDetailByIdLangApiList = chooseReportRef.value.subServices.filter(v => v.serviceType != '3').map(v => {
  //   return getDetailByIdLang(v.langConfigId, v.langType, v.busiId)
  // })
  //获取所有勾选的报表相关指标卡
  // Promise.all(getDetailByIdLangApiList).then(res => {
  //   console.log(res, 'res');
  //   res.forEach(o => {
  //     o.data.refIndexCardList.forEach(v => {
  //       indexListTotal.push(v)
  //     })
  //   });
  // console.log(indexListTotal,'indexListTotalindexListTotal1111111111111');
  // (async function loop3(i) {
  //   let indexInfo = indexListTotal[i]
  //   if (i < indexListTotal.length) {
  //     // 准备请求参数
  //     let params = {
  //       indexLangConfigId: indexInfo.langConfigId,
  //       langType: indexInfo.langType,
  //       applyDesc: applyDesc.value
  //     };
  //     // 提交申请
  //     const result = await checkIndexSuperior(params);
  //     loop3(++i)
  //   }
  // }(0));
  // });

  let langConfigArr = chooseReportRef.value.subServices.map(item => item.langConfigId)
  // 记录表单操作统计
  addFormStatistics({ opType: '10', busiId: route.query.langConfigId || '', anyDog: JSON.stringify({ formld: route.query.langConfigId, langConfigld: langConfigArr.join(',') }) });

  // 显示加载提示
  let loadingInstance = ElLoading.service({ text: getLangLabel('WB-INDEX-0058'), background: 'rgba(0, 0, 0, 0.7)' });

  // 1. 先调用检查接口，检查用户是否为应用域负责人
  let checkData = {
    langConfigId: route.query.langConfigId,
    applyDesc: applyDesc.value,
    subServices: chooseReportRef.value.subServices,
    subMeas: dataAuthRef.value.subMeas,
  };
  console.log(chooseReportRef.value.subServices, 'chooseReportRef.value.subServices');
  data.subServices = [
    ...chooseReportRef.value.subServices.filter(v => v.serviceType != '3'),
    ...workdReportArr
  ]
  checkData.subServices = [
    ...chooseReportRef.value.subServices.filter(v => v.serviceType != '3'),
    ...workdReportArr
  ];
  try {
    checkData.homepageIds = JSON.parse(localStorage.getItem('homepageIdList'));
    const checkResult = await checkCombinationSuperior(checkData);
    if (checkResult.code === 200) {
      if (checkResult.msg == 1 || checkResult.msg == '1') {
        isappManage = true
        // 用户是应用域负责人，显示提示并跳转到报表详情页
        loadingInstance.close();
        ElMessageBox.alert('您是该应用域负责人，已为您自动开通该应用访问权限！', '申请结果通知', {
          confirmButtonText: '确定',
          callback: () => {
            // 刷新父页面并关闭当前标签页
            if (window.opener) {
              window.opener.location.reload();
            }
            window.close();
          }
        });
        //没有工作台的话   就直接return
        if(!chooseReportRef.value.subServices.filter(v => v.serviceType == '3').length)return
      } else if (checkResult.msg === 2 || checkResult.msg === '2') {
        isappManage = true
        // 用户是应用域负责人，显示提示并跳转到报表详情页
        loadingInstance.close();
        ElMessageBox.alert('您的申请已提交，请耐心等待审核结果！', '申请结果通知', {
          confirmButtonText: '确定',
          callback: () => {
            // 刷新父页面并关闭当前标签页
            if (window.opener) {
              window.opener.location.reload();
            }
            window.close();
          }
        });
        //没有工作台的话   就直接return
        if(!chooseReportRef.value.subServices.filter(v => v.serviceType == '3').length)return
      }
    }
  } catch (err) {
    console.log(err);
    ElMessage.error(err.msg || err.message || '校验失败');
    if (window.opener) {
      window.opener.location.reload();
    }
    window.close();
    return;
  }



  // 2. 不是负责人，调用组合订阅API
  console.log('=== 调用 subCombination 接口 ===');
  console.log('提交数据:', data);
  data.homepageIds = JSON.parse(localStorage.getItem('homepageIdList'));
  //递归申请所有报表相关指标卡
  (async function loop2(i) {
    let indexInfo = indexListTotal[i]
    if (i < indexListTotal.length) {
      // 准备请求参数
      let params = {
        indexLangConfigId: indexInfo.langConfigId,
        langType: indexInfo.langType,
        applyDesc: applyDesc.value
      };
      // 提交申请
      try {
        const result = await subIndex(params);
      } catch (err) {
        console.error('subIndex error', err);
      }
      loop2(++i)
    }
  }(0));
  if(isappManage)return
  subCombination(data).then((res) => {
    console.log('subCombination 响应:', res);
    if (res.code === 200) {
      // 提交成功
      ElMessage.success(getLangLabel('FK-008'));
    } else {
      // 提交失败提示错误信息
      ElMessage.error(res.msg || '提交失败');
    }
    // 无论成功或失败，都刷新父页面并关闭当前标签页
    console.log('准备刷新父页面并关闭当前标签页');
    if (window.opener) {
      window.opener.location.reload();
    }
    window.close();
  }).catch((err) => {
    console.log('subCombination 错误:', err);
    ElMessage.error(err.msg || err.message || '请求失败，请重试');
    // 发生异常也刷新父页面并关闭当前标签页
    if (window.opener) {
      window.opener.location.reload();
    }
    window.close();
  }).finally(() => {
    // 关闭加载提示
    !!loadingInstance && loadingInstance.close();
  });
}
</script>
<style lang="scss" scoped>
// 导入样式变量文件
@import '@/assets/styles/variables.module.scss';

// 组合订阅页面主容器样式
.combination-sub {
  margin: 0 -260px; // 左右外边距，抵消页面宽度
  padding: 20px 260px 0; // 内容区域左右内边距

  .content {
    padding: 20px 20px 16px; // 内容区域内边距
    margin-bottom: 20px; // 底部外边距
    border-radius: 5px; // 圆角边框
    background-color: rgba($color: #fff, $alpha: 0.9); // 半透明白色背景

    // 标题和段落样式重置
    h1,
    p {
      margin: 0 0 10px 0;
    }

    // 主标题样式
    h1 {
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 600; // 字体粗细
      font-size: 28px; // 字体大小
      color: #000; // 字体颜色
    }

    // 必填字段说明样式
    >p {
      margin: 16px 0;
      font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
      font-weight: 600; // 字体粗细
      font-size: 16px; // 字体大小
      color: #333; // 字体颜色
    }

    // 申请描述区域布局
    .apply-desc {
      display: flex; // 使用Flexbox布局
      align-items: center; // 垂直居中对齐
      justify-content: space-between; // 两端对齐
      gap: 20px; // 子元素间距

      // 按钮组容器样式
      .apply-btn {
        .el-button {
          width: 90px; // 按钮宽度固定
        }

        // 第二个及以后的按钮样式
        .el-button+.el-button {
          margin-left: 0; // 取消默认左边距
          margin-top: 12px; // 设置上边距（垂直排列）
        }
      }
    }
  }
}

// Element Plus标签页组件样式覆盖
:deep(.el-tabs__item) {
  padding: 0 20px !important; // 标签页项内边距

  &.is-active {
    background: rgba(255, 255, 255, 0) !important; // 激活状态背景透明
    border-radius: 0; // 取消圆角
    border-bottom: 2px solid var(--el-color-primary) !important; // 底部边框
  }
}

// 必填字段标识样式
.combinationName {
  display: flex; // 使用Flexbox布局
  align-items: center; // 垂直居中对齐

  span {
    padding-top: 5px; // 文字上边距
    color: #f00; // 红色字体
    font-weight: normal; // 正常字体粗细
  }
}
</style>
