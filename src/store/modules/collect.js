import { defineStore } from 'pinia';
import { getList } from '@/api/collect';

export const useCollectStore = defineStore('collectPinia', {
  state: () => ({
    id: '',
    tag: ''
  }),
  getters: {
    clickCollect(state) {
      const params = { id: state.id, tag: state.tag };
      getList(params).then((res) => {
        if (res.code === 200) {
          ElMessage({
            message: res.msg,
            type: 'success'
          });
        }
      });
    }
  }
});

export default useCollectStore;
