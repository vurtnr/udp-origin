<template>
    <el-dialog v-model="drawer" :title="'基本信息'" width="60%">
        <addTjMarket/>
    </el-dialog>
</template>
<script setup lang='ts'>
import addTjMarket from '@/views/marketManage/addTjMarket.vue';
const drawer = ref<boolean>(false)
</script>
<style scoped lang='less'>
</style>
