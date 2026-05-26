<template>
  <!-- 音频样式面板主容器 -->
  <div class="audio-style-panel">
    <!-- 图标颜色选择行 -->
    <div class="row">
      <div style="flex: 2;">图标颜色：</div>
      <!-- 颜色选择弹出层 -->
      <Popover trigger="click">
        <template #content>
          <!-- 颜色选择器组件 -->
          <ColorPicker
            :modelValue="handleElement.color"
            @update:modelValue="value => updateAudio({ color: value })"
          />
        </template>
        <!-- 颜色按钮，显示当前选择的颜色 -->
        <ColorButton :color="handleElement.color" style="flex: 3;" />
      </Popover>
    </div>

    <!-- 自动播放设置行 -->
    <div class="row switch-row">
      <div style="flex: 2;">自动播放：</div>
      <!-- 开关包装器 -->
      <div class="switch-wrapper" style="flex: 3;">
        <!-- 自动播放开关 -->
        <Switch
          :checked="handleElement.autoplay"
          @change="checked => updateAudio({ autoplay: checked })"
        />
      </div>
    </div>

    <!-- 循环播放设置行 -->
    <div class="row switch-row">
      <div style="flex: 2;">循环播放：</div>
      <!-- 开关包装器 -->
      <div class="switch-wrapper" style="flex: 3;">
        <!-- 循环播放开关 -->
        <Switch
          :checked="handleElement.loop"
          @change="checked => updateAudio({ loop: checked })"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
// Pinia状态管理
import { storeToRefs } from 'pinia'
// 报告编辑器状态管理
import { useMainStore, useSlidesStore } from '@/store/report'
// 音频元素类型定义
import { PPTAudioElement } from '@/types/report/slides'
// 历史快照Hook
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

// 颜色按钮组件
import ColorButton from '../common/ColorButton.vue'

// 音频样式面板组件
export default defineComponent({
  name: 'audio-style-panel',
  // 组件注册
  components: {
    ColorButton, // 颜色按钮组件
  },
  setup() {
    // 使用Pinia状态管理：幻灯片数据
    const slidesStore = useSlidesStore()
    // 使用Pinia状态管理：当前操作的元素
    const { handleElement } = storeToRefs(useMainStore())

    // 使用历史快照Hook，用于记录操作历史
    const { addHistorySnapshot } = useHistorySnapshot()

    /**
     * 更新音频元素属性
     * @param {Partial<PPTAudioElement>} props - 音频元素属性对象
     */
    const updateAudio = (props: Partial<PPTAudioElement>) => {
      // 如果当前没有操作的元素，则不执行任何操作
      if (!handleElement.value) return
      // 更新指定ID的元素属性
      slidesStore.updateElement({ id: handleElement.value.id, props })
      // 添加历史快照，记录操作
      addHistorySnapshot()
    }

    return {
      handleElement, // 当前操作的音频元素
      updateAudio,   // 更新音频属性函数
    }
  }
})
</script>

<style lang="scss" scoped>
/* 行布局容器样式 */
.row {
  width: 100%;
  display: flex;
  align-items: center; /* 垂直居中对齐 */
  margin-bottom: 10px; /* 底部间距 */
}

/* 开关行样式 */
.switch-row {
  height: 32px; /* 固定高度，与开关组件高度保持一致 */
}

/* 开关包装器样式 */
.switch-wrapper {
  text-align: right; /* 右对齐文本 */
}
</style>