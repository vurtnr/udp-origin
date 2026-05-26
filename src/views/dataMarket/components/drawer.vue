<template>
    <el-drawer :title="'组合管理'" v-model="visible" width="1100px" top="5vh" :footer="null" :close-on-click-modal="false"
        :close-on-press-escape="false" destroy-on-close append-to-body class="add-index-dialog">
        <reportCon :manageData="params" @closeDrawer="visible = false"></reportCon>
    </el-drawer>
</template>
<script setup lang='ts'>
import { ref } from 'vue'
import {eventBus} from "@/utils/eventBus";
import reportCon from "@/views/system/serviceCombinationManage/components/reportCon.vue";

const visible = ref<boolean>(false)
const params = ref<Record<any, object>>({})
eventBus.on('showReportConfigDrawer', (curr) => {
    params.value = curr
    visible.value = true
})
</script>
<style lang='scss' scoped>
.el-drawer {
    width: 50% !important;
}
</style>
