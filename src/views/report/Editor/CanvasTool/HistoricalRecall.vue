<template>
    <el-popover :width="380" trigger="click">
        <template #reference>
            <el-button style="padding:2px 12px; height:26px; line-height: 26px;">页面历史版本</el-button>
        </template>
        <div class="historical-recall-warpper">
            <el-date-picker v-model="queryParams.date" type="date" placeholder="请选择日期" value-format="YYYY-MM-DD"
                size="small" />
            <el-button type="primary" @click="queryResultList" size="small">查询</el-button>
            <el-table :data="dataList" style="width: 100%" :height="240" size="small">
                <el-table-column prop="createTime" label="时间" width="180" />
                <el-table-column prop="type" label="保存类型" width="90">
                    <template #default="{ row }">
                        {{ saveTypeEnum[row.saveType] }}
                    </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                    <template #default="{ row }">
                        <el-button size="small" type="text" @click="recover(row.versionId)">恢复</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
    </el-popover>
</template>
<script lang="ts">
import {
    ComponentInternalInstance,
    defineComponent,
    ref,
    getCurrentInstance,
    onMounted
} from 'vue'
import { useRoute } from 'vue-router'
import { getListReportUpdPage, restoreUpdPage } from "@/api/dataReport/report";
import { useSlidesStore } from '@/store/report'
import eventBus from "@/utils/eventBus";
export default defineComponent({
    name: 'historical-recall',
    setup(props, { emit }) {
        const { slides, slideIndex } = storeToRefs(useSlidesStore())
        const route = useRoute();
        const instance = getCurrentInstance() as ComponentInternalInstance | null;
        const proxy = instance?.proxy;
        const popoverRef = ref()
        const saveTypeEnum = ref({
            '0': '手动保存',
            '1': '自动更新',
        })
        const queryParams = ref({
            date: '',

        })

        const dataList = ref([]);

        // 获取历史回溯列表
        const getResutList = async () => {
            const splitDate = queryParams.value.date.split('-')
            const pStr = route.query.p as string
            const p = JSON.parse(pStr);
            const { reportId, cycleId } = p;
            const payload = {
                reportId,
                cycleId,
                pageId: slides.value[slideIndex.value].id,
                year: splitDate[0] ?? '',
                month: splitDate[1] ?? '',
                day: splitDate[2] ?? '',
            }
            try {
                const { data, code } = await getListReportUpdPage(payload as any)
                if (code === 200) {
                    dataList.value = data || [];
                } else {
                    proxy?.$modal?.msgError('获取历史回溯列表失败')
                }
            } catch (error) {
                console.error('获取历史回溯列表异常：', error)
                dataList.value = [];
            }
        }

        // 查询按钮
        const queryResultList = () => {
            getResutList()
        }

        // 恢复
        const recover = async (versionId: string) => {
            try {
                const payload = { versionId }
                const { code } = await restoreUpdPage(payload)
                if (code === 200) {
                    eventBus.emit('handleRecover')
                } else {
                    proxy?.$modal?.msgError('恢复失败')
                }
            } catch (error) {
                console.error('恢复失败：', error)
            }
        }

        onMounted(() => {
            getResutList()
        })
        watch(slideIndex, () => {
            getResutList()
        })
        return {
            saveTypeEnum,
            popoverRef,
            queryParams,
            dataList,
            queryResultList,
            recover,
        }
    },
})
</script>
<style lang="scss">
.historical-recall-warpper {
    text-align: right;
    .el-table {
        margin-top: 10px;
    }

    .el-button {
        margin-left: 10px;
    }
}
</style>