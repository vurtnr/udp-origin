import { ComponentInternalInstance, onMounted, onUnmounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useMainStore } from '@/store/report';
//import { getImageDataURL } from '@/utils/report/image';
import usePasteTextClipboardData from './usePasteTextClipboardData';
import useCreateElement from './useCreateElement';
import { uploadFile } from '@/api/marketManage/marketManage';

export default () => {
  const { proxy } = getCurrentInstance() as ComponentInternalInstance;
  const { editorAreaFocus, thumbnailsFocus, disableHotkeys } = storeToRefs(useMainStore());

  const { pasteTextClipboardData } = usePasteTextClipboardData();
  const { createImageElement } = useCreateElement();

  // 粘贴图片到幻灯片元素
  const pasteImageFile = (imageFile: File) => {
    console.log(imageFile, 'imageFile=========');
    const maxSize = 5;
    if (imageFile.size / 1024 / 1024 > maxSize) {
      proxy?.$modal.msgError('图片大小不能超过' + maxSize + 'MB');
      return;
    }
    const formData = new FormData();
    formData.append('file', imageFile);
    uploadFile(formData).then((res) => {
      createImageElement(res.data.fileUrl);
    });
    //getImageDataURL(imageFile).then((dataURL) => createImageElement(dataURL));
  };

  /**
   * 粘贴事件监听
   * @param e ClipboardEvent
   */
  const pasteListener = (e: ClipboardEvent) => {
    if (!editorAreaFocus.value && !thumbnailsFocus.value) return;
    if (disableHotkeys.value) return;

    if (!e.clipboardData) return;

    const clipboardDataItems: any = e.clipboardData.items;
    const clipboardDataFirstItem = clipboardDataItems[0];

    if (!clipboardDataFirstItem) return;

    // 如果剪贴板内有图片，优先尝试读取图片
    for (const item of clipboardDataItems) {
      if (item.kind === 'file' && item.type.indexOf('image') !== -1) {
        const imageFile = item.getAsFile();
        if (imageFile) pasteImageFile(imageFile);
        return;
      }
    }

    // 如果剪贴板内没有图片，但有文字内容，尝试解析文字内容
    if (clipboardDataFirstItem.kind === 'string' && clipboardDataFirstItem.type === 'text/plain') {
      clipboardDataFirstItem.getAsString((text: string) => pasteTextClipboardData(text));
    }
  };

  onMounted(() => {
    document.addEventListener('paste', pasteListener);
  });
  onUnmounted(() => {
    document.removeEventListener('paste', pasteListener);
  });
};
