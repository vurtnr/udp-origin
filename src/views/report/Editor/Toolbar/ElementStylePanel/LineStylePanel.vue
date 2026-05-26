<template>
  <div class="line-style-panel">
    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-58')}}：</div>
      <Select
        style="flex: 3;"
        :value="handleElement.style"
        @change="value => updateLine({ style: value })"
      >
        <SelectOption value="solid">{{setLangLabel('RP0001-YS-60')}}</SelectOption>
        <SelectOption value="dashed">{{setLangLabel('RP0001-YS-61')}}</SelectOption>
      </Select>
    </div>
    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-62')}}：</div>
      <Popover trigger="click">
        <template #content>
          <ColorPicker
            :modelValue="handleElement.color"
            @update:modelValue="value => updateLine({ color: value })"
          />
        </template>
        <ColorButton :color="handleElement.color" style="flex: 3;" />
      </Popover>
    </div>
    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-63')}}：</div>
      <InputNumber
        :value="handleElement.width"
        @change="value => updateLine({ width: value })"
        style="flex: 3;"
      />
    </div>

<!--    <div class="row">-->
<!--      <div style="flex: 2;">起点样式：</div>-->
<!--      <Select-->
<!--        style="flex: 3;"-->
<!--        :value="handleElement.points[0]"-->
<!--        @change="value => updateLine({ points: [value, handleElement.points[1]] })"-->
<!--      >-->
<!--        <SelectOption value="">无</SelectOption>-->
<!--        <SelectOption value="arrow">箭头</SelectOption>-->
<!--        <SelectOption value="dot">圆点</SelectOption>-->
<!--      </Select>-->
<!--    </div>-->
    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-64')}}：</div>
      <Select
        style="flex: 3;"
        :value="handleElement.points[1]"
        @change="value => updateLine({ points: [handleElement.points[0], value] })"
      >
        <SelectOption value="">{{setLangLabel('RP0001-YS-65')}}</SelectOption>
        <SelectOption value="arrow">{{setLangLabel('RP0001-25')}}</SelectOption>
        <SelectOption value="dot">{{setLangLabel('RP0001-YS-66')}}</SelectOption>
      </Select>
    </div>

    <Divider />
    <ElementShadow />
  </div>
</template>

<script lang="ts">
import {defineComponent, ref, watch} from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTLineElement } from '@/types/report/slides'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import ElementShadow from '../common/ElementShadow.vue'
import ColorButton from '../common/ColorButton.vue'

import {Button, Divider, Popover, RadioGroup, Select, Slider, Switch,InputNumber} from "ant-design-vue";

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

export default defineComponent({
  name: 'line-style-panel',
  components: {
    ElementShadow,
    ColorButton,
    'Select': Select,
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Slider': Slider,
    'Switch':Switch,
    'Popover':Popover,
    'Divider':Divider,
    'InputNumber':InputNumber
  },
  setup() {
    const slidesStore = useSlidesStore()
    const { handleElement } = storeToRefs(useMainStore())

    const { addHistorySnapshot } = useHistorySnapshot()

    const updateLine = (props: Partial<PPTLineElement>) => {
      if (!handleElement.value) return
      slidesStore.updateElement({ id: handleElement.value.id, props })
      addHistorySnapshot()
    }

    //国际化语言
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    //国际化语言赋值
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    //监听缓存变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    return {
      handleElement,
      updateLine,
      setLangLabel
    }
  }
})
</script>

<style lang="scss" scoped>
.row {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.line-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 !important;

  .line-wrapper {
    margin-left: 8px;
  }
}
.line-wrapper {
  overflow: visible;
}
.line-btn-icon {
  width: 30px;
  font-size: 12px;
  margin-top: 2px;
  color: #bfbfbf;
}
.preset-point-style {
  padding: 0 10px;

  & + .preset-point-style {
    margin-top: 10px;
  }
}
</style>
