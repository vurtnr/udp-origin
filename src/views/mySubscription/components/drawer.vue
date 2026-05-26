<template>
<el-drawer :title="'报表管理'" v-model="visible" direction="rtl" width="1100px" top="5vh" :footer="null"
    :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close append-to-body
    class="add-index-dialog">
    <manage :manageData="params" @closeDrawer="visible=false"></manage>
    </el-drawer>
</template>
<script setup lang='ts'>
import {ref} from 'vue'
import eventBus from "@/utils/eventBus";
import manage from "@/views/marketManage/manage.vue";

const visible = ref<boolean>(false)
const params = ref<Record<any,object>>({})
eventBus.on('showReportManageDrawer',(curr)=>{
    params.value = curr
    visible.value = true
})
</script>
