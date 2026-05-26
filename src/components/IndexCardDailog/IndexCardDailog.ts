// 指标卡片申请弹窗工具
import { createVNode, render } from 'vue'; // Vue创建虚拟节点和渲染函数
import IndexCardDailog from './index.vue'; // 导入指标卡片申请弹窗组件
import { ElMessage, ElMessageBox } from 'element-plus'; // Element Plus消息提示组件
import { checkIndexSuperior } from '@/api/dataMarket/dataMarket'; // 导入检查接口

/**
 * 弹窗参数类型定义
 */
interface ApplyDialogParams {
  /**
   * 指标信息
   */
  indexInfo: {
    /** 指标类型 */
    type: string;
    /** 语言配置ID */
    langConfigId: string;
    /** 语言类型 */
    langType: string;
    /** 指标名称 */
    name: string;
  };
  /**
   * 基础信息
   */
  baseInfo: {
    /** 权限标识 */
    authFlag: string;
  };
}

/**
 * 弹窗返回结果类型定义
 */
interface ApplyDialogResult {
  /**
   * 是否成功
   */
  success: boolean;
  /**
   * 返回数据（可选）
   */
  data?: {
    /** 指标语言配置ID */
    indexLangConfigId: string;
    /** 语言类型 */
    langType: string;
    /** 申请描述 */
    applyDesc: string;
  };
}

/**
 * 打开指标卡片申请弹窗
 * @param params 弹窗所需参数
 * @returns Promise对象，点击确定resolve，取消或关闭reject
 */
const openApplyDialog = async (params: ApplyDialogParams): Promise<ApplyDialogResult> => {
  // 1. 先调用检查接口，判断是否为应用域负责人
  const checkParams = {
    indexLangConfigId: params.indexInfo.langConfigId,
    langType: params.indexInfo.langType,
    applyDesc: null
  };

  try {
    const checkResult: any = await checkIndexSuperior(checkParams);
    if (checkResult.code == 200 && (checkResult.msg == 1 || checkResult.msg == '1')) {
      // 用户是应用域负责人，直接显示提示并刷新
      return new Promise((resolve) => {
        ElMessageBox.alert('您是该应用域负责人，已为您自动开通该应用访问权限！', '申请结果通知', {
          confirmButtonText: '确定',
          callback: () => {
            window.location.reload();
            resolve({ success: true });
          }
        });
      });
    } else if (checkResult.code == 200 && (checkResult.msg == 2 || checkResult.msg == '2')) {
      // 用户是应用域负责人，直接显示提示并刷新
      return new Promise((resolve) => {
        ElMessageBox.alert('您的申请已提交，请耐心等待审核结果！', '申请结果通知', {
          confirmButtonText: '确定',
          callback: () => {
            window.location.reload();
            resolve({ success: true });
          }
        });
      });
    }
  } catch(err) {
    console.log('checkIndexSuperior error:', err);
    // 检查接口失败，继续显示申请弹窗
  }

  // 2. 不是负责人或检查失败，显示申请弹窗
  return new Promise((resolve, reject) => {
    // 创建DOM容器
    const container = document.createElement('div');
    document.body.appendChild(container);

    // 处理确定逻辑
    const handleConfirm = (result: ApplyDialogResult) => {
      // 移除弹窗组件
      render(null, container);
      // 移除DOM容器
      document.body.removeChild(container);
      // 解决Promise并返回结果
      resolve(result);
    };

    // 处理取消逻辑
    const handleCancel = () => {
      // 移除弹窗组件
      render(null, container);
      // 移除DOM容器
      document.body.removeChild(container);
      // 拒绝Promise
      reject();
    };

    // 创建组件虚拟节点
    const vnode = createVNode(IndexCardDailog, {
      ...params, // 传递参数
      visible: true, // 设置弹窗可见
      onConfirm: handleConfirm, // 确定回调
      onCancel: handleCancel // 取消回调
    });

    // 渲染组件到DOM容器
    render(vnode, container);
  });
};

// 导出打开弹窗函数
export default openApplyDialog;

