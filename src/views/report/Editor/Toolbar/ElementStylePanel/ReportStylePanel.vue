<template>
  <div class="shape-style-panel">
    <div class="row">
      <div>{{setLangLabel('RP0001-YS-28')}}：</div>
      <Switch
        :checked="hasOutline"
        @change="(checked: boolean) => toggleOutline(checked)"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTElementOutline } from '@/types/report/slides'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import {Button, Divider, Popover, RadioGroup, Select, Slider, Switch} from "ant-design-vue";

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

export default defineComponent({
  name: 'element-report-outline',
  components: {
    'Select': Select,
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Slider': Slider,
    'Switch':Switch,
    'Popover':Popover,
    'Divider':Divider
  },
  emits: ['getElementId'],
  props: {
    fixed: {
      type: Boolean,
      default: false,
    },
  },
  setup() {
    const slidesStore = useSlidesStore()
    const { handleElement } = storeToRefs(useMainStore())

    const outline = ref<PPTElementOutline>()
    const hasOutline = ref(false)

    watch(handleElement, () => {
      if (!handleElement.value) return
      outline.value = 'outline' in handleElement.value ? handleElement.value.outline : undefined
      hasOutline.value = !!outline.value
    }, { deep: true, immediate: true })

    const { addHistorySnapshot } = useHistorySnapshot()

    const updateOutline = (outlineProps: Partial<PPTElementOutline>) => {
      if (!handleElement.value) return
      const props = { outline: { ...outline.value, ...outlineProps } }
      console.log('outlineProps---',outlineProps)
      slidesStore.updateElement({ id: handleElement.value.id, props })

      addHistorySnapshot()
    }

    const toggleOutline = (checked: boolean) => {

      if (!handleElement.value) return

      if (checked) {
        const _outline: PPTElementOutline = { width: 2, color: '#000', style: 'solid',line:'allLine' }
        slidesStore.updateElement({ id: handleElement.value.id, props: { outline: _outline } })
      }
      else {
        slidesStore.removeElementProps({ id: handleElement.value.id, propName: 'outline' })
      }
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
      outline,
      hasOutline,
      toggleOutline,
      updateOutline,
      handleElement,
      setLangLabel
    }
  },
})
</script>

<style lang="scss" scoped>
.shape-style-panel {
  user-select: none;
}
.row {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.text-color-btn {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 0;
}
.text-color-block {
  width: 16px;
  height: 3px;
  margin-top: 1px;
}
.font-size-btn {
  padding: 0;
}
.slider {
  flex: 3;
}
.iconSvg{
  width: 16px;
  height: 16px;
}
</style>
