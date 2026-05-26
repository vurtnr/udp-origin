<template>
  <!-- 导出对话框主容器 -->
  <div class="export-dialog">
    <!-- 导出类型选项卡区域 -->
    <div class="tabs">
      <div
        class="tab"
        :class="{ 'active': tab.key === dialogForExport }"
        v-for="tab in tabs"
        :key="tab.key"
        @click="setDialogForExport(tab.key)"
      >{{tab.label}}</div>
    </div>
    
    <!-- 对话框内容区域 -->
    <div class="content">
      <!-- 动态组件：根据选择的导出类型显示对应的对话框组件 -->
      <component :is="currentDialogComponent" @close="setDialogForExport('')"></component>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'
import { DialogForExportTypes } from '@/types/report/export'

import ExportImage from './ExportImage.vue'
import ExportJSON from './ExportJSON.vue'
import ExportPDF from './ExportPDF.vue'
import ExportPPTX from './ExportPPTX.vue'
import ExportSpecificFile from './ExportSpecificFile.vue'

// 标签页项接口
interface TabItem {
  key: DialogForExportTypes;  // 导出类型键值
  label: string;              // 显示标签
}

export default defineComponent({
  name: 'export-dialog',
  setup() {
    // 使用 Pinia store 管理状态
    const mainStore = useMainStore()
    const { dialogForExport } = storeToRefs(mainStore)

    // 设置导出对话框类型的方法
    const setDialogForExport = mainStore.setDialogForExport

    // 导出类型标签页配置（可根据需要开启/禁用不同导出功能）
    const tabs: TabItem[] = [
      // { key: 'pptist', label: '导出 pptist 文件' },
      // { key: 'pptx', label: '导出 PPTX' },
      // { key: 'image', label: '导出图片' },
      // { key: 'json', label: '导出 JSON' },
      { key: 'pdf', label: '打印 / 导出 PDF' },
    ]

    // 计算属性：根据当前选择的导出类型返回对应的对话框组件
    const currentDialogComponent = computed(() => {
      const dialogMap = {
        'image': ExportImage,        // 图片导出对话框
        'json': ExportJSON,          // JSON 导出对话框
        'pdf': ExportPDF,            // PDF 导出对话框
        'pptx': ExportPPTX,          // PPTX 导出对话框
        'pptist': ExportSpecificFile,// 特定文件格式导出对话框
      }
      return dialogMap[dialogForExport.value] || null  // 未选择时返回 null
    })

    return {
      currentDialogComponent,  // 当前对话框组件
      tabs,                   // 标签页配置
      dialogForExport,        // 当前导出类型
      setDialogForExport,     // 设置导出类型方法
    }
  },
})
</script>

<style lang="scss" scoped>
/* 导出对话框主容器样式 */
.export-dialog {
  margin: -24px;  /* 抵消外层容器的 padding */
  
  /* 配置项宽度 */
  .configs{
    width: 350px;
  }
}

/* 导出类型选项卡区域样式 */
.tabs {
  height: 50px;
  font-size: 12px;
  flex-shrink: 0;          /* 防止收缩 */
  display: flex;
  user-select: none;       /* 禁用文本选择 */
  border-top-left-radius: $borderRadius;
  border-top-right-radius: $borderRadius;
  overflow: hidden;
}

/* 单个选项卡样式 */
.tab {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: $lightGray;      /* 浅灰色背景 */
  border-bottom: 1px solid $borderColor;
  cursor: pointer;                   /* 鼠标指针样式 */

  /* 激活状态样式 */
  &.active {
    background-color: #fff;          /* 白色背景 */
    border-bottom-color: #fff;       /* 底部边框透明 */
    padding: 0 0 0 10px;            /* 左边距 */
    font-size: 14px;                /* 字体大小 */
    font-weight: bold;              /* 字体加粗 */
  }

  /* 相邻选项卡之间的分隔线 */
  & + .tab {
    border-left: 1px solid $borderColor;
  }
}

/* 对话框内容区域样式 */
.content {
  height: 460px;
  padding: 12px;
  font-size: 13px;

  @include overflow-overlay();  /* 自定义滚动条样式 */
}
</style>