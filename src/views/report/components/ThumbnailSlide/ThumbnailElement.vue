<template>
  <div
    class="base-element"
    :class="`base-element-${elementInfo.id}`"
    :style="{
      zIndex: elementIndex,
    }"
  >
    <component
      :is="currentElementComponent"
      :elementInfo="elementInfo"
      target="thumbnail"
      :key="id"
    ></component>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
import { ElementTypes, PPTElement } from '@/types/report/slides'

import BaseImageElement from '@/views/report/components/element/ImageElement/BaseImageElement.vue'
import BaseTextElement from '@/views/report/components/element/TextElement/BaseTextElement.vue'
import BaseShapeElement from '@/views/report/components/element/ShapeElement/BaseShapeElement.vue'
import BaseLineElement from '@/views/report/components/element/LineElement/BaseLineElement.vue'
import BaseTableElement from '@/views/report/components/element/TableElement/BaseTableElement.vue'
import BaseLatexElement from '@/views/report/components/element/LatexElement/BaseLatexElement.vue'
import BaseVideoElement from '@/views/report/components/element/VideoElement/BaseVideoElement.vue'
import BaseAudioElement from '@/views/report/components/element/AudioElement/BaseAudioElement.vue'
import BaseChartElement from '@/components/IndicatorElement/ChartElement/BaseChartElement.vue'
import BaseCardElement from '@/views/report/components/element/CardElement/BaseCardElement.vue'
import BaseReportElement from '@/views/report/components/element/ReportElement/BaseReportElement.vue'

export default defineComponent({
  name: 'base-element',
  props: {
    elementInfo: {
      type: Object as PropType<PPTElement>,
      required: true,
    },
    elementIndex: {
      type: Number,
      required: true,
    },
    id:{
      type:Number,
      
    }
  },
  setup(props) {
    const currentElementComponent = computed(() => {
      const elementTypeMap = {
        [ElementTypes.IMAGE]: BaseImageElement,
        [ElementTypes.TEXT]: BaseTextElement,
        [ElementTypes.SHAPE]: BaseShapeElement,
        [ElementTypes.LINE]: BaseLineElement,
        [ElementTypes.TABLE]: BaseTableElement,
        [ElementTypes.LATEX]: BaseLatexElement,
        [ElementTypes.VIDEO]: BaseVideoElement,
        [ElementTypes.AUDIO]: BaseAudioElement,
        [ElementTypes.CHART]: BaseChartElement,
        [ElementTypes.CARD]: BaseCardElement,
        [ElementTypes.REPORT]: BaseReportElement
      }
      return elementTypeMap[props.elementInfo.type] || null
    })

    return {
      currentElementComponent,
    }
  },
})
</script>
<style lang="scss" scoped>
.thumbnails-view{
  .card-wrap{
    width:100%!important;
    height: 100%!important;
    transform: none!important;
  }
}
</style>
