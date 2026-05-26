<template>
  <!-- 多选元素位置面板主容器 -->
  <div class="multi-position-panel">
    <!-- 水平对齐按钮组 -->
    <ButtonGroup class="row">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="左对齐">
        <Button style="flex: 1;" @click="alignElement('left')"><IconAlignLeft /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="水平居中">
        <Button style="flex: 1;" @click="alignElement('horizontal')"><IconAlignHorizontally /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="右对齐">
        <Button style="flex: 1;" @click="alignElement('right')"><IconAlignRight /></Button>
      </Tooltip>
    </ButtonGroup>
    <!-- 垂直对齐按钮组 -->
    <ButtonGroup class="row">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="上对齐">
        <Button style="flex: 1;" @click="alignElement('top')"><IconAlignTop /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="垂直居中">
        <Button style="flex: 1;" @click="alignElement('vertical')"><IconAlignVertically /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="下对齐">
        <Button style="flex: 1;" @click="alignElement('bottom')"><IconAlignBottom /></Button>
      </Tooltip>
    </ButtonGroup>
    <!-- 均匀分布按钮组（仅当元素数量大于2时显示） -->
    <ButtonGroup class="row" v-if="displayItemCount > 2">
      <Button style="flex: 1;" @click="uniformHorizontalDisplay()">水平均匀分布</Button>
      <Button style="flex: 1;" @click="uniformVerticalDisplay()">垂直均匀分布</Button>
    </ButtonGroup>

    <!-- 分隔线 -->
    <Divider />

    <!-- 组合/取消组合按钮组 -->
    <ButtonGroup class="row">
      <Button :disabled="!canCombine" @click="combineElements()" style="flex: 1;"><IconGroup style="margin-right: 3px;" />组合</Button>
      <Button :disabled="canCombine" @click="uncombineElements()" style="flex: 1;"><IconUngroup style="margin-right: 3px;" />取消组合</Button>
    </ButtonGroup>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { ElementAlignCommands } from '@/types/report/edit'
import useCombineElement from '@/hooks/report/useCombineElement'
import useAlignActiveElement from '@/hooks/report/useAlignActiveElement'
import useAlignElementToCanvas from '@/hooks/report/useAlignElementToCanvas'
import useUniformDisplayElement from '@/hooks/report/useUniformDisplayElement'

// 多选元素位置面板组件
export default defineComponent({
  name: 'multi-position-panel',
  setup() {
    // 使用自定义Hook：元素组合管理
    const { canCombine, combineElements, uncombineElements } = useCombineElement()
    // 使用自定义Hook：多选元素相互对齐
    const { alignActiveElement } = useAlignActiveElement()
    // 使用自定义Hook：元素对齐到画布
    const { alignElementToCanvas } = useAlignElementToCanvas()
    // 使用自定义Hook：元素均匀分布
    const { displayItemCount, uniformHorizontalDisplay, uniformVerticalDisplay } = useUniformDisplayElement()

    // 多选元素对齐函数，根据当前选择状态执行不同的对齐逻辑
    const alignElement = (command: ElementAlignCommands) => {
      // 如果所选元素为一组组合元素，则将它对齐到画布
      if (canCombine.value) alignActiveElement(command)
      // 如果所选元素不是组合元素或不止一组元素，则将这多个（多组）元素相互对齐
      else alignElementToCanvas(command)
    }

    return {
      canCombine,                        // 是否可以组合（当前只有一个组合元素）
      displayItemCount,                  // 显示的项数量
      combineElements,                   // 组合元素函数
      uncombineElements,                 // 取消组合函数
      uniformHorizontalDisplay,          // 水平均匀分布函数
      uniformVerticalDisplay,            // 垂直均匀分布函数
      alignElement,                      // 元素对齐函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 行布局容器样式 */
.row {
  width: 100%;                          /* 全宽度 */
  display: flex;                        /* 弹性布局 */
  align-items: center;                  /* 垂直居中对齐 */
  margin-bottom: 10px;                  /* 下方间距 */
}
</style>