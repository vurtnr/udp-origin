<template>
  <div class="writing-board-tool">
    <div class="writing-board-wrap"
      :style="{
        width: slideWidth + 'px',
        height: slideHeight + 'px',
      }"
    >
      <WritingBoard
        ref="writingBoardRef"
        :color="writingBoardColor"
        :blackboard="blackboard"
        :model="writingBoardModel"
      />
    </div>

    <div class="tools" :style="position">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.3" :title="setLangLabel('RP0001-71')">
        <div class="btn" :class="{ 'active': writingBoardModel === 'pen' }" @click="changeModel('pen')"><IconWrite class="icon" /></div>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.3" :title="setLangLabel('RP0001-72')">
        <div class="btn" :class="{ 'active': writingBoardModel === 'mark' }" @click="changeModel('mark')"><IconHighLight class="icon" /></div>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.3" :title="setLangLabel('RP0001-73')">
        <div class="btn" :class="{ 'active': writingBoardModel === 'eraser' }" @click="changeModel('eraser')"><IconErase class="icon" /></div>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.3" :title="setLangLabel('RP0001-74')">
        <div class="btn" @click="clearCanvas()"><IconClear class="icon" /></div>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.3" :title="setLangLabel('RP0001-75')">
        <div class="btn" :class="{ 'active': blackboard }" @click="blackboard = !blackboard"><IconFill class="icon" /></div>
      </Tooltip>
      <div class="colors">
        <div
          class="color"
          :class="{ 'active': color === writingBoardColor }"
          v-for="color in writingBoardColors"
          :key="color"
          :style="{ backgroundColor: color }"
          @click="changeColor(color)"
        ></div>
      </div>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.3" :title="setLangLabel('RP0001-76')">
        <div class="btn" @click="closeWritingBoard()"><IconClose class="icon" /></div>
      </Tooltip>
    </div>
  </div>
</template>

<script lang="ts">
import {defineComponent, PropType, ref, watch} from 'vue'
import WritingBoard from '@/components/report/WritingBoard.vue'

import {useStorage } from "@/store/modules/useStorage";
import {setLangId} from "@/lang"

// ========== 常量定义 ==========

/**
 * 预设颜色列表
 * @description 书写板工具提供的颜色选项
 */
const writingBoardColors = ['#000000', '#ffffff', '#1e497b', '#4e81bb', '#e2534d', '#9aba60', '#8165a0', '#47acc5', '#f9974c', '#ffff3a']

/**
 * 位置配置接口
 * @description 定义工具栏位置的可配置选项
 */
interface Position {
  left?: number | string;    // 左边距
  right?: number | string;   // 右边距
  top?: number | string;     // 上边距
  bottom?: number | string;  // 下边距
}

/**
 * 书写板工具模式类型
 * @description 定义可用的工具类型
 */
type WritingBoardModel = 'pen' | 'mark' | 'eraser'

export default defineComponent({
  name: 'writing-board-tool',       // 组件名称
  
  // ========== 组件事件 ==========
  
  emits: ['close'],                 // 定义组件可触发的事件
  
  // ========== 组件注册 ==========
  
  components: {
    WritingBoard,                   // 注册书写板子组件
  },
  
  // ========== 组件属性 ==========
  
  props: {
    slideWidth: {                   // 幻灯片宽度
      type: Number,
      required: true,
    },
    slideHeight: {                  // 幻灯片高度
      type: Number,
      required: true,
    },
    position: {                     // 工具栏位置配置
      type: Object as PropType<Position>,
      default: () => ({
        right: '5px',               // 默认右边距 5px
        bottom: '5px',              // 默认下边距 5px
      })
    },
  },
  
  // ========== 组件逻辑 ==========
  
  setup(props, { emit }) {
    // ========== 响应式数据 ==========
    
    /**
     * 书写板组件引用
     * @description 用于调用书写板组件的内部方法（如清除画布）
     */
    const writingBoardRef = ref()
    
    /**
     * 当前选中的画笔颜色
     * @description 存储用户当前选择的绘制颜色
     */
    const writingBoardColor = ref('#e2534d')      // 默认颜色为红色
    
    /**
     * 当前工具模式
     * @description 存储用户当前选择的工具类型（画笔/标记/橡皮擦）
     */
    const writingBoardModel = ref<WritingBoardModel>('pen')   // 默认使用画笔
    
    /**
     * 黑板模式开关
     * @description 控制是否启用黑板模式（深色背景）
     */
    const blackboard = ref(false)
    
    /**
     * 缓存的语言配置
     * @description 从本地存储获取用户的语言设置
     */
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    /**
     * 国际化语言赋值
     * @description 根据用户语言设置获取对应的文本
     * @param id - 文本ID
     * @returns 对应语言的文本内容
     */
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    // ========== 工具方法 ==========
    
    /**
     * 切换工具模式
     * @description 更改当前使用的书写工具
     * @param model - 新的工具模式
     */
    const changeModel = (model: WritingBoardModel) => {
      writingBoardModel.value = model
    }

    /**
     * 清除画布内容
     * @description 清除书写板上的所有绘制内容
     */
    const clearCanvas = () => {
      writingBoardRef.value.clearCanvas()
    }

    /**
     * 切换画笔颜色
     * @description 更改当前绘制颜色，如果是橡皮模式则自动切换到画笔模式
     * @param color - 新颜色值
     */
    const changeColor = (color: string) => {
      // 如果当前是橡皮擦模式，先切换到画笔模式
      if (writingBoardModel.value === 'eraser') writingBoardModel.value = 'pen'
      writingBoardColor.value = color
    }

    /**
     * 关闭书写板
     * @description 触发关闭事件，通知父组件隐藏书写板工具
     */
    const closeWritingBoard = () => {
      emit('close')
    }

    // ========== 响应式监听 ==========
    
    /**
     * 监听语言配置变化
     * @description 当用户语言设置改变时，更新缓存的语言配置
     */
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    // ========== 返回模板数据 ==========
    
    return {
      writingBoardRef,               // 书写板组件引用
      writingBoardColors,            // 预设颜色列表
      writingBoardColor,             // 当前颜色
      writingBoardModel,             // 当前工具模式
      blackboard,                    // 黑板模式状态
      changeModel,                   // 切换工具模式方法
      clearCanvas,                   // 清除画布方法
      changeColor,                   // 切换颜色方法
      closeWritingBoard,             // 关闭书写板方法
      setLangLabel                   // 国际化文本获取方法
    }
  },
})
</script>

<style lang="scss" scoped>
/* ========== 主容器样式 ========== */
.writing-board-tool {
  font-size: 12px;                  // 基础字体大小
  z-index: 10;                      // 层级设置，确保在其他内容之上
  @include absolute-0();            // 绝对定位，铺满整个父容器

  /* ========== 书写板容器样式 ========== */
  .writing-board-wrap {
    position: absolute;              // 绝对定位
    top: 50%;                        // 垂直居中
    left: 50%;                       // 水平居中
    transform: translate(-50%, -50%); // 通过变换居中
  }

  /* ========== 工具栏样式 ========== */
  .tools {
    height: 50px;                    // 工具栏高度
    position: fixed;                 // 固定定位，不随滚动移动
    z-index: 11;                     // 层级设置，高于书写板
    padding: 12px;                   // 内边距
    background-color: #eee;          // 背景色
    border-radius: $borderRadius;    // 圆角边框
    display: flex;                   // 弹性布局
    align-items: center;             // 垂直居中对齐
  }
  
  /* ========== 工具按钮样式 ========== */
  .btn {
    padding: 5px 10px;               // 按钮内边距
    cursor: pointer;                  // 鼠标指针样式

    &:hover {                         // 悬停状态
      color: $themeColor;             // 主题色
    }
    &.active {                        // 激活状态
      background-color: rgba($color: $themeColor, $alpha: .5);  // 半透明主题色背景
      color: #fff;                    // 白色文字
    }
  }
  
  /* ========== 图标样式 ========== */
  .icon {
    font-size: 20px;                 // 图标字体大小
  }
  
  /* ========== 颜色选择区域样式 ========== */
  .colors {
    display: flex;                   // 弹性布局
    padding: 0 10px;                 // 左右内边距
  }
  
  /* ========== 单个颜色方块样式 ========== */
  .color {
    width: 16px;                     // 宽度
    height: 16px;                    // 高度
    border-radius: $borderRadius;    // 圆角
    cursor: pointer;                 // 鼠标指针

    &:hover {                        // 悬停状态
      transform: scale(1.15);        // 轻微放大
    }
    &.active {                       // 激活状态
      transform: scale(1.3);         // 明显放大
    }

    & + .color {                     // 相邻颜色方块间距
      margin-left: 8px;              // 左外边距
    }
  }
}
</style>