<template>
  <!-- 符号面板主容器 -->
  <div class="symbol-panel">
    <!-- 符号类别标签页区域 -->
    <div class="tabs">
      <!-- 符号类别切换标签 -->
      <div
        class="tab"
        :class="{ 'active': selectedSymbolKey === item.key }"
        v-for="item in symbolPoolList"
        :key="item.key"
        @click="selectedSymbolKey = item.key"
      >{{item.label}}</div>
    </div>
    
    <!-- 符号池显示区域 -->
    <div class="pool">
      <!-- 单个符号项 -->
      <div class="symbol-item" v-for="(item, index) in symbolPool" :key="index" @click="selectSymbol(item)">
        <!-- 符号显示内容 -->
        <div class="symbol">{{item}}</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue'
// 符号配置数据
import { SYMBOL_LIST } from '@/configs/symbol'
// 事件发射器，用于跨组件通信
import emitter, { EmitterEvents } from '@/utils/report/emitter'

// 符号池列表数据
const symbolPoolList = SYMBOL_LIST

// 符号面板组件
export default defineComponent({
  name: 'symbol-panel',
  setup() {
    // 当前选中的符号类别键
    const selectedSymbolKey = ref(symbolPoolList[0].key)
    
    /**
     * 计算属性：根据当前选中的符号类别获取对应的符号池
     * @returns {string[]} 当前类别下的符号数组
     */
    const symbolPool = computed(() => {
      // 查找当前选中的符号类别
      const selectedSymbol = symbolPoolList.find(item => item.key === selectedSymbolKey.value)
      // 返回该类别下的符号子项列表，默认为空数组
      return selectedSymbol?.children || []
    })

    /**
     * 选择符号事件处理函数
     * @param {string} value - 被选中的符号值
     */
    const selectSymbol = (value: string) => {
      // 通过事件发射器发送富文本命令事件，插入选中的符号
      emitter.emit(EmitterEvents.RICH_TEXT_COMMAND, { action: { command: 'insert', value } })
    }

    return {
      symbolPoolList,     // 符号池列表数据
      symbolPool,         // 当前显示的符号池
      selectedSymbolKey,  // 当前选中的符号类别键
      selectSymbol,       // 选择符号函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 符号面板主容器样式 */
.symbol-panel {
  height: 100%;
  display: flex;
  flex-direction: column; /* 垂直布局 */

  /* 标签页区域样式 */
  .tabs {
    display: flex;
    justify-content: space-around; /* 标签等间距分布 */
    align-items: center;
    border-bottom: 1px solid $borderColor; /* 底部边框 */
    margin-bottom: 8px; /* 底部间距 */
  }
  
  /* 单个标签样式 */
  .tab {
    padding: 6px 10px 8px; /* 内边距 */
    border-bottom: 2px solid transparent; /* 底部透明边框 */
    cursor: pointer; /* 鼠标指针样式 */

    /* 激活状态样式 */
    &.active {
      border-bottom: 2px solid $themeColor; /* 主题色底部边框 */
    }
  }
  
  /* 符号池区域样式 */
  .pool {
    padding: 5px 12px; /* 内边距 */
    margin: 0 -12px; /* 外边距补偿 */
    flex: 1; /* 占据剩余空间 */
    font-size: 18px; /* 字体大小 */

    @include overflow-overlay(); /* 滚动条混入 */
    @include flex-grid-layout(); /* 网格布局混入 */
  }
  
  /* 符号项样式 */
  .symbol-item {
    @include flex-grid-layout-children(5, 18%); /* 网格子项混入：5列，宽度18% */

    height: 0;
    padding-bottom: 18%; /* 保持正方形比例 */
    position: relative;
    cursor: pointer; /* 鼠标指针样式 */
    border: 1px solid $borderColor; /* 边框样式 */

    /* 悬停状态样式 */
    &:hover {
      color: $themeColor; /* 主题色文字 */
    }

    /* 符号显示区域样式 */
    .symbol {
      @include absolute-0(); /* 绝对定位，充满父容器 */

      display: flex;
      justify-content: center; /* 水平居中 */
      align-items: center; /* 垂直居中 */
      background-color: #fff; /* 白色背景 */
    }
  }
}
</style>