import Clipboard from 'clipboard';
import { ElMessage } from 'element-plus';

export function handleClipboard(text, event) {
  const clipboard = new Clipboard(event.target, {
    text: () => text
  });
  clipboard.on('success', () => {
    ElMessage({ type: 'success', message: '复制成功' });
    clipboard.destroy();
  });
  clipboard.on('error', () => {
    ElMessage({ type: 'error', message: '复制失败' });
    clipboard.destroy();
  });
  clipboard.onClick(event);
}
