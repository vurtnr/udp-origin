import previewIcon from '@/assets/images/thumbnail/preview_icon.svg';
import saveIcon from '@/assets/images/thumbnail/save_icon.svg';
import publishIcon from '@/assets/images/thumbnail/publish_icon.svg';
import exitIcon from '@/assets/images/thumbnail/exit_icon.svg';

import SizePosition from './templates/sizePosition.vue';
import DataOperate from './templates/dataOperate.vue';
import MyCommonUse from './templates/myCommonUse.vue';
import MyToDo from './templates/myToDo.vue';
import News from './templates/news.vue';
import MakingReport from './templates/makingReport.vue';
import SwiperBanner from './templates/swiperBanner.vue';
import IndexCard from '@/components/dataIndex/components/indexCard.vue';
import BarCard from '@/components/dataIndex/components/BarCard.vue';
import LineCard from '@/components/dataIndex/components/LineCard.vue';
import CardHeader from '@/components/dataIndex/components/CardHeader.vue';
import { Component } from 'vue';

//返回icon
export const getIcon = (code: string | number) => {
  let icon = '';
  switch (code.toString()) {
    case '46186901': //容器
      icon = 'icon-u1756';
      break;
    case '46186902':// 数据运营
      icon = 'icon-shujuyunying';
      break;
    case '1874984841564528641':// 新闻资讯
      icon = 'icon-zixun';
      break;
    case '1866383740441935873':// banner图
      icon = 'icon-u8491';
      break;
    case '1868468540761841665':// 我的常用
      icon = 'icon-wodechangyong';
      break;
    case '1874974669022568450':// 我的待办
      icon = 'icon-daiban';
      break;
    case '1866383909266866177':// 报表制作
      icon = 'icon-baobiaozhizuo';
      break;
    case '1866384048240934913':// 指标卡片
      icon = 'icon-zhibiaokapian';
      break;
  }
  return icon;
};

export const OPERAT_LIST = [
  {
    alt: 'preview',
    icon: 'icon-u1803',
    activeIcon: previewIcon,
    name: '预览',
    active: false
  },
  {
    alt: 'save',
    icon: 'icon-u1806',
    activeIcon: saveIcon,
    name: '保存',
    active: false
  },
  {
    alt: 'publish',
    icon: 'icon-u1809',
    activeIcon: publishIcon,
    name: '发布',
    active: false
  },
  {
    alt: 'exit',
    icon: 'icon-u1800',
    activeIcon: exitIcon,
    name: '退出',
    active: false
  }
];

//模版组件配置
export const TEMPLATE_COFIG: {
  [dictCode: string]: {
    dictLabel: string;
    displayComp: Component | '';
  };
} = {
  '46186901': {
    dictLabel: '容器',
    displayComp: SizePosition
  },
  '46186902': {
    dictLabel: '数据运营',
    displayComp: DataOperate,
    homeType:[]
  },
  '1874984841564528641': {
    dictLabel: '新闻资讯',
    displayComp: News
  },
  '1866383740441935873': {
    dictLabel: 'banner图',
    displayComp: SwiperBanner
  },
  '1866383909266866177': {
    dictLabel: '报表制作',
    displayComp: MakingReport
  },
  '1868468540761841665': {
    dictLabel: '我的常用',
    displayComp: MyCommonUse
  },
  '1874974669022568450': {
    dictLabel: '我的待办',
    displayComp: MyToDo
  },
  '1866384048240934913': {
    dictLabel: '指标卡片',
    displayComp: IndexCard
  },
  'barCard': {
    dictLabel: '我的常用',
    displayComp: BarCard
  },
  'lineCard': {
    dictLabel: '我的待办',
    displayComp: LineCard
  },
  'cardHeader': {
    dictLabel: '指标卡片',
    displayComp: CardHeader
  },
};

const defaultPageTemplates: string[] = ['banner', 'dataBus', 'statement'];//默认首页展示的模版组件
const systemPageTemplates: string[] = ['banner', 'myCommon', 'myToDo', 'news', 'card'];//系统首页展示的模版组件
const personPageTemplates: string[] = ['banner', 'myCommon', 'myToDo', 'news', 'card'];//个人首页展示的模版组件
export const getPageTemplates = (type: string, pageId: string): string[] => {
  if (!!pageId && pageId==='1') {
    return defaultPageTemplates;
  }
  if (type === '0') {
    return systemPageTemplates;
  } else {
    return personPageTemplates;
  }
};
