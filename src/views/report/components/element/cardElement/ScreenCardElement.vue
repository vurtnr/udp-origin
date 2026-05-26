<template>
  <div class="screen-element-video"
    :style="{
      top: elementInfo.top + 'px',
      left: elementInfo.left + 'px',
      width: elementInfo.width + 'px',
      height: elementInfo.height + 'px',
    }"
  >
    <div
      class="rotate-wrapper"
      :class="{boderWidth:outlineWidth!==0}"
      :style="{ transform: `rotate(${elementInfo.rotate}deg)` }"
    >
      <div class="element-content ss">
        <CardWrap
          v-show="inCurrentSlide"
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
import { computed, defineComponent, inject, PropType, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'
import { PPTCardElement } from '@/types/report/slides'
import { injectKeySlideId, injectKeySlideScale } from '@/types/report/injectKey'

import CardWrap from './CardWrap/index.vue'
import useElementOutline from "@/views/report/components/element/hooks/useElementOutline";

export default defineComponent({
  name: 'screen-element-card',
  components: {
    CardWrap,
  },
  props: {
    elementInfo: {
      type: Object as PropType<PPTCardElement>,
      required: true,
    },
  },
  setup(props) {
    const { currentSlide } = storeToRefs(useSlidesStore())

    const scale = inject(injectKeySlideScale) || ref(1)
    const slideId = inject(injectKeySlideId) || ref('')

    const inCurrentSlide = computed(() => currentSlide.value.id === slideId.value)

    const outline = computed(() => props.elementInfo.outline)
    const { outlineWidth, outlineStyle, outlineColor } = useElementOutline(outline)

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
    .card-wrap{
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
