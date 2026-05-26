import { Slide } from '@/types/report/slides';
import { v4 as uuidv4 } from 'uuid';
export const slides: Slide[] = [
  {
    id: uuidv4(),
    elements: [],
    pageType: '1', //报表类型 text 文本  report报表
    formUrl: '', //报表地址
    pageSort: 0,
    serviceId: '',
    pageTitle: '',
    formName: '',
    formCaliber: '',
    formDesc: '',
    formStatus: '12',
    authFlag: '2',
    background: {
      type: 'solid',
      color: '#ffffff'
    },
    formList: [],
    pageShow: "1",
  }
];
