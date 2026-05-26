<template>
  <!-- 屏幕元素视频容器 - 用于显示卡片元素的容器 -->
  <div class="screen-element-video"
    :style="{
      top: elementInfo.top + 'px',     
      left: elementInfo.left + 'px',  
      width: elementInfo.width + 'px', 
      height: elementInfo.height + 'px',
    }"
  >
    <!-- 旋转包装器 - 用于处理元素旋转的容器 -->
    <div
      class="rotate-wrapper"
      :class="{boderWidth:outlineWidth!==0}" 
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }" 
    >
      <!-- 元素内容区域 - 包含卡片内容的区域 -->
      <div class="element-content ss">
        <!-- 卡片包装组件 - 渲染卡片内容的组件 -->
        <CardWrap
          v-if="inCurrentSlide"       
          :width="elementInfo.width" 
          :height="elementInfo.height"
          :scale="scale"             
          :cardInfo="elementInfo"   
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// Vue 3 组合式API导入 - 引入各种组合式API
import { computed, defineComponent, inject, PropType, ref } from 'vue'
// Pinia状态管理导入 - 用于状态管理
import { storeToRefs } from 'pinia'
// 幻灯片存储导入 - 用于管理幻灯片状态
import { useSlidesStore } from '@/store/report'
// PPT卡片元素类型导入 - 用于类型定义
import { PPTCardElement } from '@/types/report/slides'
// 幻灯片ID和缩放比例注入键导入 - 用于依赖注入
import { injectKeySlideId, injectKeySlideScale } from '@/types/report/injectKey'

// 卡片包装组件导入 - 用于渲染卡片内容
import CardWrap from '@/views/indexCard/cardCombination.vue'
// 元素轮廓Hook导入 - 用于处理元素轮廓
import useElementOutline from "@/views/report/components/element/hooks/useElementOutline";

export default defineComponent({
  name: 'screen-element-card',  
  components: {
    CardWrap,                  
  },
  props: {
    // 元素信息属性 - 包含卡片元素的所有信息
    elementInfo: {
      type: Object as PropType<PPTCardElement>,
      required: true,
    },
  },
  setup(props) {
    // 从幻灯片存储中获取当前幻灯片信息
    const { currentSlide } = storeToRefs(useSlidesStore())

    // 注入幻灯片缩放比例，默认为1
    const scale = inject(injectKeySlideScale) || ref(1)
    // 注入幻灯片ID，默认为空字符串
    const slideId = inject(injectKeySlideId) || ref('')

    // 计算属性：判断当前元素是否在当前幻灯片中
    const inCurrentSlide = computed(() => currentSlide.value.id === slideId.value)

    // 计算属性：获取元素的轮廓信息
    const outline = computed(() => props.elementInfo.outline)
    // 使用元素轮廓Hook获取轮廓相关样式
    const { outlineWidth, outlineStyle, outlineColor } = useElementOutline(outline)

    // 返回模板中使用的响应式数据
    return {
      scale,                
      inCurrentSlide,       
      outlineWidth,        
      outlineStyle,          
      outlineColor,         
    }
  },
})
</script>

<style lang="scss" scoped>
.screen-element-video {
  position: absolute; 
}


.rotate-wrapper {
  width: 100%;  
  height: 100%;
  
  &.boderWidth{ 
    iframe{ 
      border:1px solid #c6c6c6; 
      width: calc(100% - 2px);  
      height: calc(100% - 2px); 
    }
  }
}

.element-content {
  width: 100%; 
  height: 100%; 
}
</style>