<template>
  <!-- JSON 导出对话框主容器 -->
  <div class="export-json-dialog">
    <!-- JSON 数据预览区域 -->
    <div class="preview">
      <pre>{{slides}}</pre>
    </div>

    <!-- 操作按钮区域 -->
    <div class="btns">
      <Button class="btn export" type="primary" @click="exportJSON()">导出 JSON</Button>
      <Button class="btn close" @click="close()">关闭</Button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import useExport from '@/hooks/report/useExport'

export default defineComponent({
  name: 'export-json-dialog',
  setup(props, { emit }) {
    // 关闭对话框
    const close = () => emit('close')

    // 从 Pinia store 获取所有幻灯片数据
    const { slides } = storeToRefs(useSlidesStore())

    // 获取导出功能钩子
    const { exportJSON } = useExport()

    return {
      slides,        // 所有幻灯片数据
      exportJSON,    // 导出 JSON 函数
      close,         // 关闭函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* JSON 导出对话框主容器样式 */
.export-json-dialog {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

/* JSON 数据预览区域样式 */
.preview {
  width: 100%;
  height: calc(100% - 100px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  background-color: #f9f9f9;  /* 浅灰背景 */
  color: #0451a5;             /* 蓝色文字 */
}

/* 操作按钮区域样式 */
.btns {
  width: 300px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;

  /* 导出按钮样式 */
  .export {
    flex: 1;
  }
  
  /* 关闭按钮样式 */
  .close {
    width: 100px;
    margin-left: 10px;
  }
}

/* 滚动条样式 - WebKit 浏览器 */
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
  background-color: #f9f9f9;
}

::-webkit-scrollbar-thumb {
  background-color: #c1c1c1;  /* 滚动条滑块颜色 */
}
</style>