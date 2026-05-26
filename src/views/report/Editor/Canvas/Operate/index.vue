<template>
  <!-- 元素操作器主容器 - 为每个元素提供拖拽、旋转、缩放等操作功能的容器 -->
  <div
    class="operate"
    :class="{ 'multi-select': isMultiSelect && !isActive }"  
    :style="{
      top: elementInfo.top * canvasScale + 'px',               
      left: elementInfo.left * canvasScale + 'px',            
      transform: `rotate(${rotate}deg)`,                     
      transformOrigin: `${elementInfo.width * canvasScale / 2}px ${height * canvasScale / 2}px`,  
    }"
  >

    <!-- 动态操作组件 - 根据元素类型显示对应的操作器组件（仅在选中时显示） -->
    <component
      v-if="isSelected"
      :is="currentOperateComponent"
      :elementInfo="elementInfo"
      :handlerVisible="!elementInfo.lock && (isActiveGroupElement || !isMultiSelect)"
      :rotateElement="rotateElement"
      :scaleElement="scaleElement"
      :dragLineElement="dragLineElement"
    ></component>
    
    <!-- 动画索引显示 - 在动画工具栏激活且元素在动画中时显示动画序号 -->
    <div
      class="animation-index"
      v-if="toolbarState === 'elAnimation' && elementIndexListInAnimation.length"
    >
      <!-- 动画序号项 - 显示元素所属的动画序号 -->
      <div class="index-item" v-for="index in elementIndexListInAnimation" :key="index">{{index + 1}}</div>
    </div>
    
    <!-- 链接处理器 - 在元素激活且有链接时显示的链接图标 -->
    <LinkHandler
      :elementInfo="elementInfo"
      :link="elementInfo.link"
      :openLinkDialog="openLinkDialog"
      v-if="isActive && elementInfo.link"
      @mousedown.stop
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { ElementTypes, PPTElement, PPTLineElement, PPTVideoElement, PPTAudioElement } from '@/types/report/slides'
import { OperateLineHandlers, OperateResizeHandlers } from '@/types/report/edit'

import ImageElementOperate from './ImageElementOperate.vue'
import TextElementOperate from './TextElementOperate.vue'
import ShapeElementOperate from './ShapeElementOperate.vue'
import LineElementOperate from './LineElementOperate.vue'
import TableElementOperate from './TableElementOperate.vue'
import CommonElementOperate from './CommonElementOperate.vue'
import LinkHandler from './LinkHandler.vue'

export default defineComponent({
  name: 'operate',
  components: {
    LinkHandler,  // 链接处理器组件
  },
  props: {
    elementInfo: {                    // 元素信息对象
      type: Object as PropType<PPTElement>,
      required: true,
    },
    isSelected: {                     // 是否被选中
      type: Boolean,
      required: true,
    },
    isActive: {                       // 是否为当前激活元素
      type: Boolean,
      required: true,
    },
    isActiveGroupElement: {           // 是否为组合元素的活跃子元素
      type: Boolean,
      required: true,
    },
    isMultiSelect: {                  // 是否为多选状态
      type: Boolean,
      required: true,
    },
    rotateElement: {                  // 元素旋转功能函数
      type: Function as PropType<(element: Exclude<PPTElement, PPTLineElement | PPTVideoElement | PPTAudioElement>) => void>,
      required: true,
    },
    scaleElement: {                   // 元素缩放功能函数
      type: Function as PropType<(e: MouseEvent, element: Exclude<PPTElement, PPTLineElement>, command: OperateResizeHandlers) => void>,
      required: true,
    },
    dragLineElement: {                // 线条元素拖拽功能函数
      type: Function as PropType<(e: MouseEvent, element: PPTLineElement, command: OperateLineHandlers) => void>,
      required: true,
    },
    openLinkDialog: {                 // 打开链接对话框函数
      type: Function as PropType<() => void>,
      required: true,
    },
  },
  setup(props) {
    // 获取画布缩放比例和工具栏状态
    const { canvasScale, toolbarState } = storeToRefs(useMainStore())
    // 获取格式化动画数据
    const { formatedAnimations } = storeToRefs(useSlidesStore())

    // 计算当前应显示的操作组件 - 根据元素类型映射到对应的操作器组件
    const currentOperateComponent = computed(() => {
      const elementTypeMap = {
        [ElementTypes.IMAGE]: ImageElementOperate,    // 图片元素操作器
        [ElementTypes.TEXT]: TextElementOperate,      // 文本元素操作器
        [ElementTypes.SHAPE]: ShapeElementOperate,    // 形状元素操作器
        [ElementTypes.LINE]: LineElementOperate,      // 线条元素操作器
        [ElementTypes.TABLE]: TableElementOperate,    // 表格元素操作器
        [ElementTypes.CHART]: CommonElementOperate,   // 图表元素操作器
        [ElementTypes.LATEX]: CommonElementOperate,   // LaTeX元素操作器
        [ElementTypes.VIDEO]: CommonElementOperate,   // 视频元素操作器
        [ElementTypes.AUDIO]: CommonElementOperate,   // 音频元素操作器
        [ElementTypes.REPORT]: CommonElementOperate,  // 报表元素操作器
        [ElementTypes.CARD]: CommonElementOperate,    // 卡片元素操作器
      }
      return elementTypeMap[props.elementInfo.type] || null  // 根据元素类型返回对应组件
    })

    // 计算元素在动画中的索引列表 - 找出元素所属的所有动画序号
    const elementIndexListInAnimation = computed(() => {
      const indexList = []  // 存储动画索引的数组
      // 遍历所有格式化动画
      for (let i = 0; i < formatedAnimations.value.length; i++) {
        const elIds = formatedAnimations.value[i].animations.map(item => item.elId)  // 获取当前动画的所有元素ID
        if (elIds.includes(props.elementInfo.id)) indexList.push(i)  // 如果当前元素在动画中，添加索引到列表
      }
      return indexList  // 返回元素所属的动画索引列表
    })

    // 计算元素旋转角度 - 从元素信息中获取rotate属性，默认为0
    const rotate = computed(() => 'rotate' in props.elementInfo ? props.elementInfo.rotate : 0)
    
    // 计算元素高度 - 从元素信息中获取height属性，默认为0
    const height = computed(() => 'height' in props.elementInfo ? props.elementInfo.height : 0)

    // 返回模板中使用的数据
    return {
      currentOperateComponent,         // 当前操作组件
      canvasScale,                     // 画布缩放比例
      toolbarState,                    // 工具栏状态
      elementIndexListInAnimation,     // 元素动画索引列表
      rotate,                          // 旋转角度
      height,                          // 元素高度
    }
  },
})
</script>

<style lang="scss" scoped>
// 元素操作器主容器样式 - 绝对定位，高层级，禁用用户选择
.operate {
  position: absolute;                 // 绝对定位
  z-index: 100;                       // 高层级显示
  user-select: none;                  // 禁用用户选择

  // 多选状态样式 - 降低透明度以区分
  &.multi-select {
    opacity: 0;                       // 透明度设为0，隐藏操作器
  }
}

// 动画索引容器样式 - 位于元素左侧
.animation-index {
  position: absolute;                 // 绝对定位
  top: 0;                            // 顶部对齐
  left: -24px;                       // 左侧偏移，显示在元素左侧
  font-size: 12px;                   // 字体大小

  // 动画序号项样式 - 小圆形标签
  .index-item {
    width: 18px;                     // 宽度18像素
    height: 18px;                    // 高度18像素
    background-color: #fff;          // 白色背景
    color: $themeColor;              // 主题色文字
    border: 1px solid $themeColor;    // 主题色边框
    display: flex;                   // 弹性布局
    justify-content: center;         // 水平居中对齐
    align-items: center;             // 垂直居中对齐

    // 序号项之间的垂直间距
    & + .index-item {
      margin-top: 5px;               // 顶部外边距5像素
    }
  }
}

// 选择框基础样式 - 圆角
.select-con{
  border-radius: 3px;                // 3像素圆角
}

// 不同主题的选择框边框颜色
.select-con-blue{                    // 蓝色主题
  border:1px solid #1D62FF;
}
.select-con-pink{                    // 粉色主题
  border:1px solid #FF0000;
}
.select-con-black{                   // 黑色主题
  border:1px solid #666;
}
.select-con-green{                   // 绿色主题
  border:1px solid #00923F;
}
.select-con-orange{                  // 橙色主题
  border:1px solid #EA9A20;
}
</style>