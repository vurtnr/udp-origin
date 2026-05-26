<template>
  <messageCenter :hasTabpane="true" @nodeClick="closeDialog">
  <div class="my-todo">
    <h3 class="todo-header">
      {{getLangLabel('WB-INDEX-0125')}}
      <el-select style="width: 300px;" v-model="type" clearable :placeholder="getLangLabel('WB-INDEX-0025')"
        @change="init" :teleported="false">
        <el-option :label="getLangLabel('DATA-WGY-WORKBENCH-037')" :value="0" />
        <el-option :label="getLangLabel('DATA-WGY-WORKBENCH-038')" :value="1" />
      </el-select>
    </h3>
    <!--操作按钮-->
    <!-- <div class="opr-btns-cont">
      <el-icon @click="closeDialog">
        <CloseBold />
      </el-icon>
    </div> -->
    <!--展示内容-->
    <div class="my-todo-cont">
      <el-table :data="tableData" stripe style="width: 100%">
        <el-table-column prop="flowId" :label="getLangLabel('DATA-WGY-WORKBENCH-052')">
          <template #default="scope">
            <span v-if="scope.row.todoType == 1">{{ getLangLabel('DATA-WGY-WORKBENCH-049') }}</span>
            <span v-if="scope.row.todoType == 0">{{ getLangLabel('DATA-WGY-WORKBENCH-037') }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="busiName" :label="getLangLabel('DATA-WGY-WORKBENCH-034')" />
        <el-table-column prop="startUserName" :label="getLangLabel('DATA-WGY-WORKBENCH-035')" />
        <el-table-column prop="createDate" :label="getLangLabel('DATA-WGY-WORKBENCH-036')" />
        <el-table-column prop="action" :label="getLangLabel('MC0001-11')" :width="lang=== 'zh-cn'?120: 150">
          <template #default="scope">
            <el-button type="primary" @click="goIndexDetail(scope.row)">
              {{ getLangLabel('DATA-MARKET-0014') }}
            </el-button>
          </template>
        </el-table-column>

      </el-table>
      <!-- <div v-for="item in tableData">
        <el-card  style="margin-bottom: 10px" @click="toDo(item)">
          {{ item.flowId ? item.flowId + '-' : '' }} {{ item.startUserName }}{{  }} {{ item.busiName }}
          <div> {{ item.createDate }}</div>
        </el-card>
      </div> -->
    </div>
    <!-- <div class="more-info"><el-button link type="primary" @click="goToMore">查看更多 ></el-button></div> -->
  </div>
  </messageCenter>

</template>

<script setup lang="ts">
import { listApproveTodo } from "@/api/system/home";
import { onMounted, defineEmits } from "vue";
import messageCenter from '@/views/messageCenter/index.vue'
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
const lang = localStorage.getItem('userLang')||'zh-cn';

const emit = defineEmits(['getTotal','close']);
const router = useRouter();
const tableData = ref([]);
const loading = ref(false);
const type = ref('')

const init = () => {
  loading.value = true;
  listApproveTodo({type: type.value}).then(res => {
    if (res.code === 200) {
      tableData.value = res.data;
      emit('getTotal', res.data.length);
    }
  }).catch(err => {
    console.log(err);
  }).finally(() => {
    loading.value = false;
  });
}
const visibilitychange = () => {
  if (document.visibilityState === 'visible') {
    init();
  }
}
const closeDialog = () => {
  emit('close');
}
const goIndexDetail = (row) => {
  localStorage.setItem('TO_DO_DATA',JSON.stringify(row))
  if (row.jumpUrl) {
    window.open(row.jumpUrl, '_blank')
    return
  }
  if(['8', '9'].includes(row.actionType)) {
    router.push('/marketManage/online/combinationApply')
  }
  if(['1', '2'].includes(row.actionType)) {
    router.push('/marketManage/online/serviceOnlineManage')
  }
}
onMounted(() => {
  init();
  nextTick(() => {
    document.removeEventListener("visibilitychange", visibilitychange);
    document.addEventListener("visibilitychange", visibilitychange);
  })
})

// 跳转到详情页
const toDo = (info: any) => {
  window.open(info.jumpUrl, "_blank");
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.more-info{
  width: 100%;
  text-align: center;
  :deep(.el-button--primary.is-link) {
    color: var(--el-color-primary);
  }
}
:deep(.el-table__header){
  thead th{ font-family: 'PingFangSC-Regular', 'PingFang SC'; background-color: rgba(249, 250, 253, 1)!important;}
}
:deep(.el-table__body){
  td{
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    color: #333;
    .el-button--primary.is-link{
      color: var(--el-color-primary);
    }
  }
}

.my-todo {
  position: relative;
  z-index: 1000;
  max-height: 400px;
  text-align: left;

  >h3 {
    margin-top: 16px;
    font-size: 16px;
    margin-bottom: 16px;
  }

  .opr-btns-cont {
    position: absolute;
    z-index: 1000;
    right: 0;
    top: 0;
    >.el-icon {
      font-size: 20px;
    }
  }
  :deep(.el-pagination__sizes) {
    display: none;
  }
  :deep(.el-table__header thead th) {
    height: 48px;
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
    font-weight: 500;
  }
}

.common-reports-table {
  width: 100%;
  height: 332px;
  :deep(.el-table__inner-wrapper:before){
    display:none;
  }
}
.my-todo-cont{
  height: 300px;
}
.todo-header{
  display: flex;
  gap: 12px;
  align-items: center;
}
</style>
