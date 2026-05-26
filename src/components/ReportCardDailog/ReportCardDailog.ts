// 导入Vue的虚拟节点创建和渲染函数
import { createVNode, render } from 'vue';
// 导入报告卡片对话框组件
import IndexCardDailog from './index.vue';

/**
 * 打开报告卡片申请弹窗
 * @param params 弹窗所需参数
 * @returns Promise对象，点击确定时resolve，取消或关闭时reject
 */
const openApplyDialog = (params: any) => {
  /** params - 弹窗所需参数对象，包含各种配置属性 */
  return new Promise((resolve, reject) => {
    // 创建一个DOM容器用于渲染弹窗组件
    const container = document.createElement('div');
    // 将容器添加到body中
    document.body.appendChild(container);

    /**
     * 处理弹窗确定事件
     * @param result 点击确定时返回的结果数据
     */
    const handleConfirm = (result: any) => {
      // 从DOM中移除弹窗组件
      render(null, container);
      // 移除容器元素
      document.body.removeChild(container);
      // 解决Promise并传递结果
      resolve(result);
    };

    /**
     * 处理弹窗取消事件
     */
    const handleCancel = () => {
      // 从DOM中移除弹窗组件
      render(null, container);
      // 移除容器元素
      document.body.removeChild(container);
      // 拒绝Promise
      reject();
    };

    // 创建弹窗组件的虚拟节点
    const vnode = createVNode(IndexCardDailog, {
      ...params,          // 传递所有参数
      visible: true,      // 设置弹窗可见
      onConfirm: handleConfirm,  // 绑定确定事件处理函数
      onCancel: handleCancel     // 绑定取消事件处理函数
    });

    // 将虚拟节点渲染到容器中
    render(vnode, container);
  });
};

// 导出打开弹窗的函数
export default openApplyDialog;
