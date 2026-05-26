import { set } from 'lodash';
import { defineStore } from 'pinia';

export const indexCardSettingStore = defineStore('indexCardSetting', {
  state: () => ({
    indexId: '',
    currentComp: {},
    currentTab: 'base',
    condition: [],
    layout: [],
    updateRecord: '', //更新记录
    indexName: ''
  }),
  getters: {
    getCurrentComp(state) {
      return state.currentComp;
    },
    getCurrentTab(state) {
      return state.currentTab;
    },
    getLayout(state) {
      return state.layout;
    },
    getTypeList(state) {
      return state.searchTypeList;
    },
    getIndexId(state) {
      return state.indexId;
    },
    getSqlCondition(state) {
      const item = this.layout[0].name === 'CardCombination' ? this.layout[0] : {};
    },
    getUpdateRecord(state) {
      return state.updateRecord;
    },
    getIndexName(state) {
      return state.indexName;
    }
  },
  actions: {
    setCurrentComp(comp) {
      this.currentComp = comp;
      console.log('this.currentComp---',comp)
    },
    setCurrentTab(tab) {
      this.currentTab = tab;
    },
    deleteComp(_i) {
      if (this.currentComp.i === _i) {
        this.currentComp = {};
      }
    },
    setLayout(layout) {
      this.layout = layout;
    },
    setIndexId(indexId) {
      this.indexId = indexId;
    },
    setUpdateRecord(record) {
      this.updateRecord = record;
    },
    setIndexName(name) {
      this.indexName = name;
    },
    clearState() {
      this.indexName = '';
      this.currentComp = {};
      this.currentTab = 'base';
      this.condition = [];
      this.layout = [];
      this.updateRecord = '';
      this.indexName = '';
    }
  }
});

export default indexCardSettingStore;
