/**
 * 快照管理模块
 * 用于管理幻灯片的历史记录，支持撤销和重做功能
 */
import { defineStore } from 'pinia';
import { IndexableTypeArray } from 'dexie';
import { db, deleteDiscardedDB, Snapshot } from '@/utils/report/database';

import { useSlidesStore } from './slides';
import { useMainStore } from './main';

/**
 * 快照状态接口
 * 定义了快照指针和快照长度的状态结构
 */
export interface ScreenState {
  snapshotCursor: number; // 当前快照在历史记录中的位置索引
  snapshotLength: number; // 历史记录中快照的总数量
}

/**
 * 创建快照store
 * 使用Pinia管理快照相关的状态和操作
 */
export const useSnapshotStore = defineStore('snapshot', {
  state: (): ScreenState => ({
    snapshotCursor: -1, // 历史快照指针
    snapshotLength: 0 // 历史快照长度
  }),

  getters: {
    canUndo(state) {
      return state.snapshotCursor > 0;
    },
    canRedo(state) {
      return state.snapshotCursor < state.snapshotLength - 1;
    },
    
  },

  actions: {
    setSnapshotCursor(cursor: number) {
      this.snapshotCursor = cursor;
    },
    setSnapshotLength(length: number) {
      this.snapshotLength = length;
    },

    async initSnapshotDatabase(slidesStore: any) {
      //const slidesStore = useSlidesStore();

      await deleteDiscardedDB();

      const newFirstSnapshot = {
        index: slidesStore.slideIndex,
        slides: slidesStore.slides
      };

      const route = useRoute();

      await db.snapshots.add(newFirstSnapshot);
      this.setSnapshotCursor(0);
      this.setSnapshotLength(1);
    },

    async addSnapshot() {
      const slidesStore = useSlidesStore();

      console.log('####addSnapshot---slidesStore---', slidesStore);

      // 获取当前indexeddb中全部快照的ID
      const allKeys = await db.snapshots.orderBy('id').keys();

      let needDeleteKeys: IndexableTypeArray = [];

      // 记录需要删除的快照ID
      // 若当前快照指针不处在最后一位，那么再添加快照时，应该将当前指针位置后面的快照全部删除，对应的实际情况是：
      // 用户撤回多次后，再进行操作（添加快照），此时原先被撤销的快照都应该被删除
      if (this.snapshotCursor >= 0 && this.snapshotCursor < allKeys.length - 1) {
        needDeleteKeys = allKeys.slice(this.snapshotCursor + 1);
      }

      // 添加新快照
      const snapshot = {
        index: slidesStore.slideIndex,
        slides: slidesStore.slides
      };

      console.log('db.snapshots---', db.snapshots, 'snapshot---', snapshot);

      await db.snapshots.add(snapshot);

      // 计算当前快照长度，用于设置快照指针的位置（此时指针应该处在最后一位，即：快照长度 - 1）
      let snapshotLength = allKeys.length - needDeleteKeys.length + 1;

      // 快照数量超过长度限制时，应该将头部多余的快照删除
      const snapshotLengthLimit = 20;
      if (snapshotLength > snapshotLengthLimit) {
        needDeleteKeys.push(allKeys[0]);
        snapshotLength--;
      }

      // 快照数大于1时，需要保证撤回操作后维持页面焦点不变：也就是将倒数第二个快照对应的索引设置为当前页的索引
      // https://github.com/pipipi-pikachu/PPTist/issues/27
      if (snapshotLength >= 2) {
        db.snapshots.update(allKeys[snapshotLength - 2] as number, { index: slidesStore.slideIndex });
      }

      await db.snapshots.bulkDelete(needDeleteKeys);

      this.setSnapshotCursor(snapshotLength - 1);
      this.setSnapshotLength(snapshotLength);
    },

    async unDo() {
      if (this.snapshotCursor <= 0) return;

      const slidesStore = useSlidesStore();
      const mainStore = useMainStore();

      const snapshotCursor = this.snapshotCursor - 1;
      const snapshots: Snapshot[] = await db.snapshots.orderBy('id').toArray();
      const snapshot = snapshots[snapshotCursor];
      const { index, slides } = snapshot;

      const slideIndex = index > slides.length - 1 ? slides.length - 1 : index;

      slidesStore.setSlides(slides);
      slidesStore.updateSlideIndex(slideIndex);
      this.setSnapshotCursor(snapshotCursor);
      mainStore.setActiveElementIdList([]);
    },

    async reDo() {
      if (this.snapshotCursor >= this.snapshotLength - 1) return;

      const slidesStore = useSlidesStore();
      const mainStore = useMainStore();

      const snapshotCursor = this.snapshotCursor + 1;
      const snapshots: Snapshot[] = await db.snapshots.orderBy('id').toArray();
      const snapshot = snapshots[snapshotCursor];
      const { index, slides } = snapshot;

      const slideIndex = index > slides.length - 1 ? slides.length - 1 : index;

      slidesStore.setSlides(slides);
      slidesStore.updateSlideIndex(slideIndex);
      this.setSnapshotCursor(snapshotCursor);
      mainStore.setActiveElementIdList([]);
    },

    // async getLastSnapshot() {
    //   const snapshots: Snapshot[] = await db.snapshots.orderBy('id').toArray();
    //   return snapshots[snapshots.length - 1];
    // }
    async getLastSnapshot() {
      try {
        const lastSnapshot = await db.snapshots.orderBy('id').last();
        if (!lastSnapshot) {
          console.warn('没有找到最后一条快照');
          return null;
        }
        if (!lastSnapshot.hasOwnProperty('index') || !lastSnapshot.hasOwnProperty('slides')) {
          console.error('快照数据不完整', lastSnapshot);
          return null;
        }
        if (this.snapshotLength === 0 && lastSnapshot) {
          console.warn('快照长度为0，但快照数据不为空');
        }
        return lastSnapshot;

      } catch (error) {
        console.error('获取最后一条快照时出错', error);
        return null;
      }
    }
  },
});
