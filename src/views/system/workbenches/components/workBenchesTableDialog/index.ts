import { createVNode, render } from 'vue';
import Dailog from './workBenchesTableDialog.vue';

/**
 * 打开工作台表格对话框
 * 用于动态创建并管理工作台表格对话框组件
 * @param params 弹窗所需参数
 * @returns Promise对象，点击确定resolve，取消或关闭reject
 */
const openDialog = (params: any) => {
  console.log(params,'parasm');
  
  return new Promise((resolve, reject) => {
    // 创建容器
    const container = document.createElement('div');
    document.body.appendChild(container);

    // 处理确定逻辑
    const handleConfirm = (result: any) => {
      // 移除弹窗
      render(null, container);
      document.body.removeChild(container);
      resolve(result);
    };

    // 处理取消逻辑
    const handleCancel = () => {
      // 移除弹窗
      render(null, container);
      document.body.removeChild(container);
      reject();
    };

    // 创建虚拟节点
    const vnode = createVNode(Dailog, {
      ...params,
      visible: true,
      onConfirm: handleConfirm,
      onCancel: handleCancel
    });

    // 渲染组件
    render(vnode, container);
  });
};
export default openDialog;