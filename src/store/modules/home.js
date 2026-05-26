import _ from 'lodash';
import { defineStore } from 'pinia';
import { getIndexDetailOnLineLang } from '@/api/dataIndex/index';
import CardImg from '@/assets/images/tianhe/u1579.svg';
import useLanguage from "@/configs/language";

export const useHomeStore = defineStore('homePinia', {
  state: () => ({
    id: '',
    layout: [],
    popoverIsVisible: true,
    isSelfHomePage: '',
    pageTitle:'',
    desc:'',
    isRefreshed:false,
    // 工作台类型：'0' 系统预置，'1' 个人工作台
    homeType: '',
    pcFormUrlList:[]
  }),
  getters: {
    getDefaultId(state) {
      return state.id;
    },
    getRefreshed(state){
      return state.isRefreshed
    },
    getPageTitle(state){
      return state.pageTitle || localStorage.getItem('pageTitle')
    },
    getDesc(state){
      return state.desc || localStorage.getItem('desc')
    },
    getLayout(state) {
      return state.layout;
    },
    getPopoverIsVisible(state) {
      return state.popoverIsVisible;
    },
    getSelfHomePage(state) {
      return state.isSelfHomePage;
    },
    // 获取工作台类型
    getHomeType(state) {
      return state.homeType;
    },
    getPcFormUrlList(state) {
      return state.pcFormUrlList;
    },
  },
  actions: {
    setDefaultId(id) {
      this.id = id;
    },
    setRefreshed(boolean){
      this.isRefreshed = boolean
    },
    setPageTitle(title){
      this.pageTitle = title
      localStorage.setItem('pageTitle',title)
    },
    setDesc(desc){
      this.desc = desc
      localStorage.setItem('desc',desc)
    },
    setLayout(layout) {
      this.layout = [];
      this.layout = layout;
    },
    setPopoverIsVisible(popoverIsVisible) {
      this.popoverIsVisible = popoverIsVisible;
    },
    setSelfHomePage(value) {
      this.isSelfHomePage = value;
    },
    // 设置工作台类型
    setHomeType(homeType) {
      this.homeType = homeType;
    },
    setPcFormUrlList(pcFormUrlList) {
      this.pcFormUrlList = pcFormUrlList;
    },
    addLayout(comp) {
      let maxY = Math.max(...this.layout.filter(item => item.name !== 'Condition').map(item => item.y), 0);
      let max_h = Math.max(...this.layout.filter(item => item.name !== 'Condition' && item.y === maxY).map(item => item.h), 0);
      let newComp = _.cloneDeep({
        ...comp, i: new Date().getTime(), x: 0,
        y: max_h === 0 ? 0 : maxY + max_h + 1, saved: true
      });

      this.layout.push(newComp)
      console.log(11111)
      this.setLayout(this.layout)
    },
   async addCardLayout(comp) {
      const { getLangLabel } = useLanguage();
      let cloneDeep = {
        id: '1', name: 'CardCombination', title: getLangLabel('WB-INDEX-0008'),
        x: 0, y: 0, w: 12, h: 4, i: '16', static: false, minW: 2, minH: 2, isOne: false,
        imgUrl: CardImg,
        info: {},
      }
      const lang = localStorage.getItem('userLang')||'zh-cn';
      let res = await getIndexDetailOnLineLang({ langConfigId: comp.langConfigId });
      let obj = res.data.indexLangList.find(item => item.langTypeTitle === lang) || res.data.indexLangList.find(item => item.langType === res.data.defaultLangType);
      // 安全解析 indexDetail，避免 JSON.parse 抛出异常导致后续逻辑中断
      let _metaData = {};
      try {
        if (obj?.indexDetail) {
          _metaData = JSON.parse(obj.indexDetail) || {};
        }
      } catch (e) {
        console.warn('[addCardLayout] 解析 indexDetail 失败:', e);
      }
      const indexSizeW = Number(comp.indexSize?.split('*')[0])
      const indexSizeH = Number(comp.indexSize?.split('*')[1])
      cloneDeep.id = comp.langConfigId;
      cloneDeep.langConfigId = comp.langConfigId;
      cloneDeep.w = indexSizeW || _metaData.w || 4;
      cloneDeep.h = indexSizeH || _metaData.h || 3;
      cloneDeep.minH = _metaData.minH || 2;
      cloneDeep.minW = _metaData.minW || 2;
      this.addLayout(cloneDeep)
    }
  }
});

export default useHomeStore;
