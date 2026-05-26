import { useSlidesStore } from '@/store/report';
import { PPTElement, PPTElementLink } from '@/types/report/slides';
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot';
import { message } from 'ant-design-vue';
import emitter, { EmitterEvents, RichTextAction } from '@/utils/report/emitter';

export default () => {
  const slidesStore = useSlidesStore();

  const { addHistorySnapshot } = useHistorySnapshot();

  const emitRichTextCommand = (command: string, value?: string) => {
    emitter.emit(EmitterEvents.RICH_TEXT_COMMAND, { action: { command, value } });
  };

  const setLink = (handleElement: PPTElement, link: PPTElementLink) => {
    const linkRegExp = /^(https?):\/\/[\w\-]+(\.[\w\-]+)+([\w\-.,@?^=%&:\/~+#]*[\w\-@?^=%&\/~+#])?$/;
    if (link.type === 'web' && !linkRegExp.test(link.target)) {
      message.error('不是正确的网页链接地址');
      return false;
    }
    const props = { link };
    slidesStore.updateElement({ id: handleElement.id, props });
    emitRichTextCommand('link', link.type === 'slide' ? 'slide' : link.target);
    addHistorySnapshot();

    return true;
  };

  const removeLink = (handleElement: PPTElement) => {
    slidesStore.removeElementProps({ id: handleElement.id, propName: 'link' });
    emitRichTextCommand('link', '');
    addHistorySnapshot();
  };

  return {
    setLink,
    removeLink,
    emitRichTextCommand
  };
};
