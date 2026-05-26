import { defineStore } from 'pinia';

export const useReportListStore = defineStore('reportPinia', {
  state: () => ({
    reportList:[]
  }),
  getters: {
    getReportList(state) {
      return state.reportList;
    },
  },
  actions: {
    setReportList(arr) {
      this.reportList = arr;
    },
   }})