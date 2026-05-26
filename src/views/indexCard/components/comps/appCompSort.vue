<template>
  <div>
    <!-- 标题容器 -->
    <div class="title-container">
      <div class="title">展示顺序</div>
    </div>
    
    <!-- 拖拽排序容器 -->
    <div class="box">
      <!-- 使用vuedraggable组件实现拖拽排序功能 -->
      <draggable :list="state.list" item-key="i" ghost-class="ghost" chosen-class="chosenClass" animation="300" @end="onEnd">
        <!-- 定义列表项的模板 -->
        <template #item="{ element }">
          <!-- 条件渲染：排除Condition类型的组件 -->
          <div class="item" v-if="element.name !== 'Condition'">
            <!-- 组件信息展示区域 -->
            <div>
              <!-- 组件图标 -->
              <img :src="element.imgUrl"/>
              <!-- 组件名称或内容 -->
              <span>
                <div class="text-ellipsis">
                  {{
                    element.name === 'CardCombination' ? element.indexName : 
                    ( element.name  === 'Text' ? element.info.text  : 
                    [...compList1, ...compList2].find(item => item.name === element.name).title)
                  }}
                </div>
              </span>
            </div>
            <!-- 拖拽图标 -->
            <i class="iconfont icon-yidongheng"></i>
          </div>
        </template>
      </draggable>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * 应用组件排序组件
 * 
 * 通过拖拽方式重新排列应用组件的显示顺序
 * 支持多种组件类型的排序，包括卡片组合、文本和其他组件类型
 * 使用vuedraggable库实现拖拽功能
 */

import draggable from 'vuedraggable'; // 导入拖拽组件库
import _ from "lodash"; // 导入lodash工具库
import { reactive } from 'vue'; // 导入Vue Composition API

// ============= 事件定义 =============

/**
 * 定义组件的事件，包括更新布局事件
 */
const emits = defineEmits(['updateLayout']);

// ============= Props定义 =============

const props = defineProps({
  // 当前布局配置
  layout: {
    type: Object,
    default: () => []
  },
  // 组件列表1
  compList1:{
    type: Array,
    default: () => [],
  },
  // 组件列表2
  compList2:{
    type: Array,
    default: () => [],
  },
})

// ============= 响应式状态数据 =============

/**
 * 响应式状态对象
 * 包含需要拖拽排序的组件列表
 */
const state = reactive({
  // 需要拖拽的数据，拖拽后数据的顺序也会变化
  list: _.cloneDeep(props.layout),
});

// ============= 事件处理函数 =============

/**
 * 拖拽结束事件处理函数
 * @description 当拖拽操作完成时触发，更新布局顺序
 */
const onEnd = () => {
  // 向父组件发送更新布局事件
  emits('updateLayout', state.list);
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
.box{
    overflow-y: scroll;
    height: calc(100vh - 180px);
    padding-bottom: 20px;
}
.title-container {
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

.text-ellipsis {
  white-space: nowrap; /* 不换行 */
  overflow: hidden; /* 隐藏溢出内容 */
  text-overflow: ellipsis; /* 添加省略号 */
  width: 260px !important;
}
.item {
  border: solid 1px #eee;
  padding: 15px;
  font-size: 15px;
  color: #8D9095;
  text-align: left;
  display: flex;
  justify-content: space-between;
  cursor: move;

  > div:first-child {
    display: flex;
    align-items: center;
  }

  img {
    width: 16px;
    height: 16px;
    margin-right: 5px;
  }
}

.iconfont:hover {
  cursor: move;
}

.ghost {
  border: solid 1px var(--el-color-primary) !important;
}

.chosenClass {
  background-color: #eee;
  opacity: 1;
  border: solid 1px var(--el-color-primary);
}

.fallbackClass {
  background-color: aquamarine;
}
</style>


