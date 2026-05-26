<template>
  <div>
    <!-- 标题容器 -->
    <div class="title-container">
      <div class="title">展示顺序</div>
    </div>
    <!-- 拖拽排序组件 -->
    <draggable :list="state.list" item-key="i"
               ghost-class="ghost" chosen-class="chosenClass"
               animation="300" @end="onEnd">
      <!-- 自定义拖拽句柄 (当前被注释)
      handle=".iconfont"-->
      <!-- 列表项模板 -->
      <template #item="{ element }">
        <!-- 排除 'Condition' 项 -->
        <div class="item" v-if="element.name !== 'Condition'">
          <div>
            <!-- 图表图标 -->
            <svg class="icon" aria-hidden="true">
              <use :xlink:href="`#icon-${element.name}`"></use>
            </svg>
            <!-- 图表标题 -->
            <span>{{ element.title }}</span>
          </div>
          <!-- 拖拽图标 -->
          <i class="iconfont icon-yidongheng"></i>
        </div>
      </template>
    </draggable>
  </div>
</template>

<script setup lang="ts">
/**
 * 图表排序组件
 * 
 * 该组件允许用户通过拖拽方式重新排列图表的显示顺序
 * 使用 vuedraggable 库实现拖拽功能，支持实时更新布局
 */

import draggable from 'vuedraggable' // 导入拖拽组件库
import _ from "lodash"; // 导入 Lodash 工具库
import { reactive } from 'vue'; // 导入 Vue 响应式 API

// ============= 事件定义 =============

// 定义组件发送的事件
const emits = defineEmits(['updateLayout']);

// ============= Props定义 =============

const props = defineProps({
  layout: {
    type: Object,
    default: () => []
  }
})

// ============= 组件状态 =============

const state = reactive({
  // 需要拖拽的数据，拖拽后数据的顺序也会变化
  list: _.cloneDeep(props.layout), // 深拷贝传入的布局数组
});

// ============= 事件处理函数 =============

/**
 * 拖拽结束事件处理
 * @description 拖拽操作完成后，将新的顺序发送给父组件
 */
const onEnd = () => {
  emits('updateLayout', state.list); // 发送更新布局事件
}
</script>

<style scoped lang="scss">
.icon {
  width: 1.5em;
  height: 1.5em;
  border: 1px solid #ddd;
  border-radius: 5px;
  outline: none;
  margin-right: 5px;
}
.title-container {
  margin-top: 2px;
  height: 40px;
  display: flex;
  align-items: center;
  .title {
    color: var(--el-color-primary);
    font-size: 17px;
    display: flex;
    align-items: center;
    height: 100%;
    border: solid 0;
    padding: 20px;
    border-bottom: 3px solid var(--el-color-primary);
    background: linear-gradient(0deg, var(--el-color-bg-light), #ffff);
  }
}
.itxst {
  width: 600px;
  display: flex;
}

.itxst > div:nth-of-type(1) {
  flex: 1;
}

.itxst > div:nth-of-type(2) {
  width: 270px;
  padding-left: 20px;
}

.item {
  border: 1px solid #e5e5e5;
  padding: 15px;
  font-size: 15px;
  color: #8D9095;
  text-align: left;
  display: flex;
  justify-content: space-between;
  cursor: move;
  & + .item {
    border-top: unset;
  }

  > div:first-child {
    display: flex;
  }
}

.iconfont:hover {
  cursor: move;
}

.ghost {
  border: 1px solid var(--el-color-primary) !important;
}

.chosenClass {
  background-color: #fff;
  opacity: 1;
  border: 1px solid var(--el-color-primary);
}

.fallbackClass {
  background-color: aquamarine;
}
</style>
