import { ElMessage, ElMessageBox, ElNotification, ElLoading, MessageBoxData } from 'element-plus';
import { LoadingInstance } from 'element-plus/es/components/loading/src/loading';
import i18n from '@/lang/index';
import { RendererElement, RendererNode, VNode } from 'vue';

const { t } = i18n.global;
let loadingInstance: LoadingInstance;
export default {
  // 消息提示
  msg(content: string) {
    ElMessage.info(content);
  },
  // 错误消息
  msgError(content: string) {
    ElMessage.info(content);
  },
  // 成功消息
  msgSuccess(content: string) {
    ElMessage.success(content);
  },
  // 警告消息
  msgWarning(content: string) {
    ElMessage.warning(content);
  },
  // 弹出提示
  alert(content: string) {
    ElMessageBox.alert(content);
  },
  // 错误提示
  alertError(content: string) {
    ElMessageBox.alert(content, t('message.msgTitle'), { type: 'error' });
  },
  // 成功提示
  alertSuccess(content: string, s: string, p: { dangerouslyUseHTMLString: boolean }) {
    ElMessageBox.alert(content, t('message.msgTitle'), { type: 'success' });
  },
  // 警告提示
  alertWarning(content: string) {
    ElMessageBox.alert(content, t('message.msgTitle'), { type: 'warning' });
  },
  // 通知提示
  notify(content: string) {
    ElNotification.info(content);
  },
  // 错误通知
  notifyError(content: string) {
    ElNotification.error(content);
  },
  // 成功通知
  notifySuccess(content: string) {
    ElNotification.success(content);
  },
  // 警告通知
  notifyWarning(content: string) {
    ElNotification.warning(content);
  },
  // 确认窗体
  confirm(content: string | VNode<RendererNode, RendererElement, { [key: string]: any }>): Promise<MessageBoxData> {
    return ElMessageBox.confirm(content, t('message.msgTitle'), {
      confirmButtonText: t('button.confirm'),
      cancelButtonText: t('button.cancel'),
      type: 'warning',
      closeOnClickModal: false,
      closeOnPressEscape: false
    });
  },
  // 提交内容
  prompt(content: any) {
    return ElMessageBox.prompt(content, t('message.msgTitle'), {
      confirmButtonText: t('button.confirm'),
      cancelButtonText: t('button.cancel'),
      type: 'warning',
      closeOnClickModal: false,
      closeOnPressEscape: false
    });
  },
  // 打开遮罩层
  loading(content: string) {
    loadingInstance = ElLoading.service({
      lock: true,
      text: content,
      background: 'rgba(0, 0, 0, 0.7)'
    });
  },
  // 关闭遮罩层
  closeLoading() {
    loadingInstance.close();
  }
};
