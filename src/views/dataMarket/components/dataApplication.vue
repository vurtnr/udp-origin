<template>
  <div class="content-body app-container data-application-wrap">
    <div class="content-body__list">
      <card-list-item v-for="(item, index) in reportList" :data-source="item" :key="index" type="2" />
    </div>
  </div>
</template>

<script lang="ts" setup>
// 导入组件
import cardListItem from './cardListItem.vue';

// 导入API
import { getApplicationList } from "@/api/dataMarket/dataMarket";

// 导入Vue核心API
import { ref, onMounted } from 'vue';

// 响应式数据
const reportList = ref<any>([]); // 应用列表
const reportListLoading = ref(false); // 应用列表加载状态

// 获取应用列表
const queryApplicationApi = async (params?: any) => {
  reportListLoading.value = true;
  
  // 设置默认参数
  params = {
    pageSize: 10,
    pageNum: 1
  };
  
  const result = await getApplicationList(params);
  if (result.code == 200) {
    reportList.value = result.data;
    reportListLoading.value = false;
  }
};

// 组件挂载时执行
onMounted(async () => {
  queryApplicationApi(); // 获取应用列表
});
</script>

<style lang="scss" scoped>
.data-application-wrap{height: calc(100vh - 225px);}
.content-body {
  //height: calc(100vh - 320px);
  width: 100%;
  margin: 20px 0;
  border-radius: 6px;
  background-color: #fff;
  .content-body__list {
    display: flex;
    flex-wrap: wrap;
    //justify-content: space-evenly;
    padding: 20px 10px;
  }
}
</style>
