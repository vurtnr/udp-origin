<template>
  <div class="base-element-report"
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
      :style="{ transform: `rotate(${elementInfo.rotate}deg)`}"
    >
<!--      <div class="element-content" :style="{ backgroundImage: `url(${elementInfo.poster})` }">-->
        <div class="element-content">
        <ReportWrap
          :width="elementInfo.width"
          :height="elementInfo.height"
          :url="elementInfo.url"
          :scale="canvasScale"
          :reportInfo="elementInfo"
          :target="target"
        />
        <!-- <ReportWrap
          :url="elementInfo.url"
          :scale="canvasScale"
          :reportInfo="elementInfo"
          :target="target"
        /> -->
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import {computed, defineComponent, PropType} from 'vue'
import { PPTReportElement } from '@/types/report/slides'
import ReportWrap from './ReportWrap/index.vue'
import {storeToRefs} from "pinia";
import {useMainStore} from "@/store/report";
import { VIEWPORT_SIZE } from '@/configs/canvas'
import useElementOutline from "@/views/report/components/element/hooks/useElementOutline";

export default defineComponent({
  name: 'base-element-report',
  components: {
    ReportWrap,
  },
  props: {
    elementInfo: {
      type: Object as PropType<PPTReportElement>,
      required: true,
    },
    target:{
      type: String,
      required: true,
    }
  },
  setup(props) {
    const { canvasScale } = storeToRefs(useMainStore())

    const outline = computed(() => props.elementInfo.outline)
    const { outlineWidth, outlineStyle, outlineColor } = useElementOutline(outline)
    const target=props.target;

    return {
      canvasScale,
      VIEWPORT_SIZE,
      outlineWidth,
      outlineStyle,
      outlineColor,
      target
    }
  }
})




</script>

<style lang="scss">
.base-element-report {
  position: absolute;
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
    //background-color: #000;
    //background-position: center;
    //background-size: contain;
    //background-repeat: no-repeat;
    display: flex;
    //justify-content: center;
    //align-items: center;
  }
  .icon {
    font-size: 140px;
    color: #aaa;
  }
}

</style>
