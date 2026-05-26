<template>
  <!-- 屏幕元素容器：渲染单个幻灯片元素并处理交互 -->
  <div
    class="screen-element"
    :class="{ 'link': elementInfo.link }"
    :id="`screen-element-${elementInfo.id}`"
    :style="{
      zIndex: elementIndex,
      color: theme.fontColor,
      fontFamily: theme.fontName,
      visibility: needWaitAnimation ? 'hidden' : 'visible',
    }"
    :title="elementInfo.link?.target || ''"
    @click="openLink()"
  >
    <!-- 动态组件：根据元素类型渲染对应的元素组件 -->
    <component
      :is="currentElementComponent"
      :elementInfo="elementInfo"
    ></component>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API相关模块导入
import { computed, defineComponent, PropType } from 'vue'
// Pinia 状态管理相关导入
import { storeToRefs } from 'pinia'
// 幻灯片状态管理Store导入
import { useSlidesStore } from '@/store/report'
// 幻灯片元素类型定义和元素接口导入
import { ElementTypes, PPTElement } from '@/types/report/slides'

// ========== 元素组件导入（根据元素类型动态加载） ==========
// 图片元素组件导入
import BaseImageElement from '@/views/report/components/element/ImageElement/BaseImageElement.vue'
// 文本元素组件导入
import BaseTextElement from '@/views/report/components/element/TextElement/BaseTextElement.vue'
// 形状元素组件导入
import BaseShapeElement from '@/views/report/components/element/ShapeElement/BaseShapeElement.vue'
// 线条元素组件导入
import BaseLineElement from '@/views/report/components/element/LineElement/BaseLineElement.vue'
// 表格元素组件导入
import BaseTableElement from '@/views/report/components/element/TableElement/BaseTableElement.vue'
// LaTeX数学公式元素组件导入
import BaseLatexElement from '@/views/report/components/element/LatexElement/BaseLatexElement.vue'
// 视频元素组件导入（屏幕显示版本）
import ScreenVideoElement from '@/views/report/components/element/VideoElement/ScreenVideoElement.vue'
// 音频元素组件导入（屏幕显示版本）
import ScreenAudioElement from '@/views/report/components/element/AudioElement/ScreenAudioElement.vue'
// 图表元素组件导入（屏幕显示版本）
import ScreenChartElement from '@/views/report/components/element/ChartElement/ScreenChartElement.vue'
// 卡片元素组件导入（屏幕显示版本）
import ScreenCardElement from '@/views/report/components/element/CardElement/ScreenCardElement.vue'
// 报告元素组件导入
import BaseReportElement from '@/views/report/components/element/ReportElement/BaseReportElement.vue'

export default defineComponent({
  name: 'screen-element',  // 组件名称：屏幕元素组件
  
  props: {
    // 元素信息数据：包含元素的所有属性和内容
    elementInfo: {
      type: Object as PropType<PPTElement>,  // 类型：PPT元素对象
      required: true,                       // 必填属性
    },
    // 元素索引：用于确定元素的显示层级
    elementIndex: {
      type: Number,                         // 类型：数字
      required: true,                       // 必填属性
    },
    // 动画索引：用于控制动画的执行顺序
    animationIndex: {
      type: Number,                         // 类型：数字
      required: true,                       // 必填属性
    },
    // 幻灯片跳转函数：用于处理幻灯片内部链接跳转
    turnSlideToId: {
      type: Function as PropType<(id: string) => void>,  // 类型：接受字符串ID参数的函数
      required: true,                       // 必填属性
    },
    // 手动退出全屏函数：用于处理全屏状态下的退出操作
    manualExitFullscreen: {
      type: Function as PropType<() => void>,           // 类型：无参数函数
      required: true,                       // 必填属性
    },
  },
  
  setup(props) {
    // ========== 计算属性定义 ==========
    
    /**
     * 当前元素组件：根据元素类型动态选择对应的渲染组件
     * @returns 对应的Vue组件构造函数
     */
    const currentElementComponent = computed(() => {
      // 元素类型与组件映射表：根据元素类型返回对应的组件
      const elementTypeMap = {
        [ElementTypes.IMAGE]: BaseImageElement,     // 图片元素 → 图片组件
        [ElementTypes.TEXT]: BaseTextElement,       // 文本元素 → 文本组件
        [ElementTypes.SHAPE]: BaseShapeElement,     // 形状元素 → 形状组件
        [ElementTypes.LINE]: BaseLineElement,       // 线条元素 → 线条组件
        [ElementTypes.TABLE]: BaseTableElement,     // 表格元素 → 表格组件
        [ElementTypes.LATEX]: BaseLatexElement,     // LaTeX元素 → 数学公式组件
        [ElementTypes.VIDEO]: ScreenVideoElement,   // 视频元素 → 视频组件
        [ElementTypes.AUDIO]: ScreenAudioElement,   // 音频元素 → 音频组件
        [ElementTypes.CHART]: ScreenChartElement,   // 图表元素 → 图表组件
        [ElementTypes.CARD]: ScreenCardElement,     // 卡片元素 → 卡片组件
        [ElementTypes.REPORT]: BaseReportElement    // 报告元素 → 报告组件
      }
      
      // 返回对应类型的组件，如果未找到则返回null
      return elementTypeMap[props.elementInfo.type] || null
    })

    // ========== 状态管理 ==========
    
    /**
     * 从Pinia Store中获取格式化动画和主题配置
     * formatedAnimations：所有格式化后的动画序列
     * theme：当前幻灯片的主题配置（字体、颜色等）
     */
    const { formatedAnimations, theme } = storeToRefs(useSlidesStore())

    /**
     * 判断元素是否需要等待执行入场动画
     * 该属性用于控制元素在动画执行前的可见性状态
     * @returns boolean - 是否需要隐藏元素（等待动画）
     */
    const needWaitAnimation = computed(() => {
      // 1. 查找该元素在动画序列中的位置
      // 在formatedAnimations数组中找到包含当前元素的动画项
      const elementIndexInAnimation = formatedAnimations.value.findIndex(item => {
        // 获取该动画项中所有元素的ID列表
        const elIds = item.animations.map(item => item.elId)
        // 检查当前元素ID是否在列表中
        return elIds.includes(props.elementInfo.id)
      })

      // 2. 如果该元素未设置过动画，返回false（无需隐藏）
      if (elementIndexInAnimation === -1) return false

      // 3. 如果该元素已执行过动画，返回false（无需隐藏）
      // 已执行动画的元素：当前动画索引大于等于元素在动画序列中的位置
      if (elementIndexInAnimation < props.animationIndex) return false

      // 4. 如果该元素未执行过动画，检查其第一个动画类型
      // 获取该元素将要执行的第一个动画
      const firstAnimation = formatedAnimations.value[elementIndexInAnimation].animations.find(item => item.elId === props.elementInfo.id)
      
      // 5. 如果第一个动画是入场动画，返回true（需要隐藏等待）
      // 入场动画需要先隐藏元素，动画执行时再显示
      if (firstAnimation?.type === 'in') return true
      
      // 6. 其他情况（退场动画等）返回false
      return false
    })

    /**
     * 打开元素绑定的超链接
     * 根据链接类型执行不同的跳转操作
     */
    const openLink = () => {
      // 获取元素绑定的链接信息
      const link = props.elementInfo.link
      if (!link) return  // 如果没有链接，直接返回

      // 根据链接类型执行相应操作
      if (link.type === 'web') {
        // 网页链接：在新窗口中打开网页
        window.open(link.target)
      }
      else if (link.type === 'slide') {
        // 幻灯片链接：跳转到指定的幻灯片
        props.turnSlideToId(link.target)
      }
    }

    // ========== 返回模板数据 ==========
    return {
      currentElementComponent,  // 当前元素组件
      needWaitAnimation,        // 是否需要等待动画
      theme,                    // 主题配置
      openLink,                 // 打开链接函数
    }
  },
})
</script>

<!-- 组件样式：使用SCSS预处理器 -->
<style lang="scss" scoped>
/* ========== 链接样式 ========== */
.link {
  cursor: pointer;  /* 鼠标指针样式：显示为指针，表示可点击 */
}
</style>