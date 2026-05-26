<template>
  <div class="editable-element-video"
    :class="{ 'lock': elementInfo.lock }"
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
      <div
        class="element-content"
        v-contextmenu="contextmenus"
        @mousedown="$event => handleSelectElement($event, false)"
      >

        <CardWrap
          :width="elementInfo.width"
          :height="elementInfo.height"
          :src="elementInfo.src"
          :scale="canvasScale"
          :cardInfo="elementInfo"
          target="canvas"
        />
        <div
          :class="['handler-border', item]"
          v-for="item in ['t', 'b', 'l', 'r']"
          :key="item"
          @mousedown="$event => handleSelectElement($event)"
        ></div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/report'
import { PPTCardElement } from '@/types/report/slides'
import { ContextmenuItem } from '@/components/report/Contextmenu/types'

import CardWrap from './CardWrap/index.vue'
import useElementOutline from "@/views/report/components/element/hooks/useElementOutline";

export default defineComponent({
  name: 'editable-element-card',
  components: {
    CardWrap,
  },
  props: {
    elementInfo: {
      type: Object as PropType<PPTCardElement>,
      required: true,
    },
    selectElement: {
      type: Function as PropType<(e: MouseEvent, element: PPTCardElement, canMove?: boolean) => void>,
      required: true,
    },
    contextmenus: {
      type: Function as PropType<() => ContextmenuItem[]>,
    },
  },
  setup(props) {
    const { canvasScale } = storeToRefs(useMainStore())

    const handleSelectElement = (e: MouseEvent, canMove = true) => {
      console.log('是选中吗==',props.elementInfo)
      if (props.elementInfo.lock) return
      e.stopPropagation()

      props.selectElement(e, props.elementInfo, canMove)
    }

    const outline = computed(() => props.elementInfo.outline)
    const { outlineWidth, outlineStyle, outlineColor } = useElementOutline(outline)

    return {
      canvasScale,
      handleSelectElement,
      outlineWidth,
      outlineStyle,
      outlineColor,
    }
  },
})
</script>

<style lang="scss" scoped>
.editable-element-video {
  position: absolute;

  &.lock .handler-border {
    cursor: default;
  }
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
  position: relative;
}
.handler-border {
  position: absolute;
  cursor: move;

  &.t {
    width: 100%;
    height: 20px;
    top: -5px;
    left: 0;
  }
  &.b {
    width: 100%;
    height: 5px;
    bottom: 0;
    left: 0;
  }
  &.l {
    width: 10px;
    height: 100%;
    left: 0;
    top: 0;
  }
  &.r {
    width: 10px;
    height: 100%;
    right: 0;
    top: 0;
  }
}
</style>
