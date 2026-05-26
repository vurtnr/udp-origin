<template>
  <!-- 快捷键文档容器：显示所有快捷键的文档说明 -->
  <div class="hotkey-doc">
    <!-- 按类型分组显示快捷键：遍历hotkeys数组显示不同类别的快捷键 -->
    <template v-for="item in hotkeys" :key="item.type">
      <!-- 快捷键类别标题：显示快捷键的类型名称 -->
      <div class="title">{{item.type}}</div>
      <!-- 快捷键项：显示该类型下的具体快捷键组合 -->
      <div class="hotkey-item" v-for="hotkey in item.children" :key="hotkey.label">
        <!-- 快捷键功能标签：显示该快捷键的功能描述 -->
        <div class="label">{{hotkey.label}}</div>
        <!-- 快捷键组合：显示具体的按键组合 -->
        <div class="value">{{hotkey.value}}</div>
      </div>
    </template>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { HOTKEY_DOC } from '@/configs/hotkey'

export default defineComponent({
  name: 'hotkey-doc',
  setup() {
    // 返回快捷键文档配置：从配置文件中获取所有快捷键信息
    return {
      hotkeys: HOTKEY_DOC,
    }
  },
})
</script>

<style lang="scss" scoped>
.hotkey-doc {
  /* 快捷键文档容器样式：设置高度、滚动、字体大小和内外边距 */
  height: 100%;
  overflow: auto;
  font-size: 12px;
  margin: 0 -24px;
  padding: 0 24px;
}
.title {
  /* 类别标题样式：设置字体大小、加粗、底部边框和内边距 */
  font-size: 14px;
  font-weight: 700;
  border-bottom: 1px solid #e5e5e5;
  padding: 15px 0 5px 0;
}
.hotkey-item {
  /* 快捷键项样式：设置底部边框、内边距和弹性布局 */
  border-bottom: 1px solid #e5e5e5;
  padding: 15px 0 5px 0;
  display: flex;
  align-items: center;
}
.label {
  /* 功能标签样式：设置固定宽度并使用省略号处理长文本 */
  width: 140px;

  @include ellipsis-oneline();
}
</style>