<template>
  <div class="shape-style-panel">
    <div class="row">
      <Select :style="{flex: fillType==='noFill'?'':10,width: fillType==='noFill'?'100%':''}" :value="fillType" @change="value => updateFillType(value)">
        <SelectOption value="fill">{{setLangLabel('RP0001-SJ-3')}}</SelectOption>
        <SelectOption value="gradient">{{setLangLabel('RP0001-SJ-5')}}</SelectOption>
        <SelectOption value="noFill">{{setLangLabel('RP0001-YS-84')}}</SelectOption>
      </Select>
      <div style="flex: 1;"></div>
      <Popover trigger="click" v-if="fillType === 'fill'">
        <template #content>
          <ColorPicker :modelValue="fill" @update:modelValue="value => updateFill(value)" />
        </template>
        <ColorButton :color="fill" style="flex: 10;" />
      </Popover>
      <Select style="flex: 10;" :value="gradient.type" @change="value => updateGradient({ type: value })" v-if="fillType === 'gradient'">
        <SelectOption value="linear">{{setLangLabel('RP0001-YS-88')}}</SelectOption>
        <SelectOption value="radial">{{setLangLabel('RP0001-YS-89')}}</SelectOption>
      </Select>
    </div>

    <template v-if="fillType === 'gradient'">
      <div class="row">
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-85')}}：</div>
        <Popover trigger="click">
          <template #content>
            <ColorPicker :modelValue="gradient.color[0]" @update:modelValue="value => updateGradient({ color: [value, gradient.color[1]] })" />
          </template>
          <ColorButton :color="gradient.color[0]" style="flex: 3;" />
        </Popover>
      </div>
      <div class="row">
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-86')}}：</div>
        <Popover trigger="click">
          <template #content>
            <ColorPicker :modelValue="gradient.color[1]" @update:modelValue="value => updateGradient({ color: [gradient.color[0], value] })" />
          </template>
          <ColorButton :color="gradient.color[1]" style="flex: 3;" />
        </Popover>
      </div>
      <div class="row" v-if="gradient.type === 'linear'">
        <div style="flex: 2;">{{setLangLabel('RP0001-YS-87')}}：</div>
        <Slider class="slider" :min="0" :max="360" :step="15" :value="gradient.rotate" @change="value => updateGradient({ rotate: value })" />
      </div>
    </template>


    <ElementFlip />
    <Divider />

    <template v-if="handleElement?.text?.content">
      <InputGroup compact class="row">
        <Select style="flex: 3;" :value="richTextAttrs.fontname" @change="value => emitRichTextCommand('fontname', value)">
          <template #suffixIcon><IconFontSize /></template>
          <SelectOptGroup label="系统字体">
            <SelectOption v-for="font in availableFonts" :key="font.value" :value="font.value">
              <span :style="{ fontFamily: font.value }">{{font.label}}</span>
            </SelectOption>
          </SelectOptGroup>
<!--          <SelectOptGroup label="在线字体">
            <SelectOption v-for="font in webFonts" :key="font.value" :value="font.value">
              <span>{{font.label}}</span>
            </SelectOption>
          </SelectOptGroup>-->
        </Select>
        <Select style="flex: 2;" :value="richTextAttrs.fontsize" @change="value => emitRichTextCommand('fontsize', value)">
          <template #suffixIcon><IconAddText /></template>
          <SelectOption v-for="fontsize in fontSizeOptions" :key="fontsize" :value="fontsize">
            {{fontsize}}
          </SelectOption>
        </Select>
      </InputGroup>

      <ButtonGroup class="row">
        <Popover trigger="click">
          <template #content>
            <ColorPicker :modelValue="richTextAttrs.color" @update:modelValue="value => emitRichTextCommand('color', value)" />
          </template>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="文字颜色">
            <Button class="text-color-btn" style="flex: 3;">
              <img src="@/assets/report/iconA.svg" class="iconSvg" />
              <div class="text-color-block" :style="{ backgroundColor: richTextAttrs.color }"></div>
            </Button>
          </Tooltip>
        </Popover>
        <Popover trigger="click">
          <template #content>
            <ColorPicker :modelValue="richTextAttrs.backcolor" @update:modelValue="value => emitRichTextCommand('backcolor', value)" />
          </template>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="文字高亮">
            <Button class="text-color-btn" style="flex: 3;">
              <IconHighLight />
              <div class="text-color-block" :style="{ backgroundColor: richTextAttrs.backcolor }"></div>
            </Button>
          </Tooltip>
        </Popover>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="增大字号">
          <Button class="font-size-btn" style="flex: 2;" @click="emitRichTextCommand('fontsize-add')"><img src="@/assets/report/iconPlus.svg" class="iconSvg" /></Button>
        </Tooltip>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="减小字号">
          <Button class="font-size-btn" style="flex: 2;" @click="emitRichTextCommand('fontsize-reduce')"><img src="@/assets/report/iconNus.svg" class="iconSvg" /></Button>
        </Tooltip>
      </ButtonGroup>

      <CheckboxButtonGroup class="row">
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="加粗">
          <CheckboxButton style="flex: 1;" :checked="richTextAttrs.bold" @click="emitRichTextCommand('bold')"><IconTextBold /></CheckboxButton>
        </Tooltip>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="斜体">
          <CheckboxButton style="flex: 1;" :checked="richTextAttrs.em" @click="emitRichTextCommand('em')"><IconTextItalic /></CheckboxButton>
        </Tooltip>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="下划线">
          <CheckboxButton style="flex: 1;" :checked="richTextAttrs.underline" @click="emitRichTextCommand('underline')"
            ><IconTextUnderline
          /></CheckboxButton>
        </Tooltip>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="清除格式">
          <CheckboxButton style="flex: 1;" @click="emitRichTextCommand('clear')"><img src="@/assets/report/iconPen.svg" class="iconSvg" /></CheckboxButton>
        </Tooltip>
      </CheckboxButtonGroup>

      <RadioGroup class="row" button-style="solid" :value="richTextAttrs.align" @change="e => emitRichTextCommand('align', e.target.value)">
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="左对齐">
          <RadioButton value="left" style="flex: 1;"><IconAlignTextLeft /></RadioButton>
        </Tooltip>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="居中">
          <RadioButton value="center" style="flex: 1;"><IconAlignTextCenter /></RadioButton>
        </Tooltip>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="右对齐">
          <RadioButton value="right" style="flex: 1;"><IconAlignTextRight /></RadioButton>
        </Tooltip>
      </RadioGroup>

      <RadioGroup class="row" button-style="solid" :value="textAlign" @change="e => updateTextAlign(e.target.value)">
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="顶对齐">
          <RadioButton value="top" style="flex: 1;"><IconAlignTextTopOne /></RadioButton>
        </Tooltip>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="居中">
          <RadioButton value="middle" style="flex: 1;"><IconAlignTextMiddleOne /></RadioButton>
        </Tooltip>
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="底对齐">
          <RadioButton value="bottom" style="flex: 1;"><IconAlignTextBottomOne /></RadioButton>
        </Tooltip>
      </RadioGroup>

      <Divider />
    </template>

    <ElementOutline />
    <Divider />
    <ElementShadow />
    <Divider />
    <ElementOpacity />
  </div>
</template>

<script lang="ts">
import {defineComponent, nextTick, ref, watch} from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTShapeElement, ShapeGradient, ShapeText } from '@/types/report/slides'
/*import { WEB_FONTS } from '@/configs/font'*/
import emitter, { EmitterEvents } from '@/utils/report/emitter'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import ElementOpacity from '../common/ElementOpacity.vue'
import ElementOutline from '../common/ElementOutline.vue'
import ElementShadow from '../common/ElementShadow.vue'
import ElementFlip from '../common/ElementFlip.vue'
import ColorButton from '../common/ColorButton.vue'

import {Button, Divider, Popover, RadioGroup, Select, Slider, Switch} from "ant-design-vue";

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

/*const webFonts = WEB_FONTS*/

export default defineComponent({
  name: 'shape-style-panel',
  components: {
    ElementOpacity,
    ElementOutline,
    ElementShadow,
    ElementFlip,
    ColorButton,
    'Select': Select,
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Slider': Slider,
    'Switch':Switch,
    'Popover':Popover,
    'Divider':Divider
  },
  setup() {
    const mainStore = useMainStore()
    const slidesStore = useSlidesStore()
    const { handleElement, handleElementId, richTextAttrs, availableFonts } = storeToRefs(mainStore)

    const fill = ref<string>()
    const gradient = ref<ShapeGradient>()
    const fillType = ref('fill')
    const textAlign = ref('middle')

    watch(handleElement, () => {
      if (!handleElement.value || handleElement.value.type !== 'shape') return

      fill.value = handleElement.value.fill || '#fff'

      gradient.value = handleElement.value.gradient || { type: 'linear', rotate: 0, color: [fill.value, '#fff'] }

      fillType.value=handleElement.value.noFill?handleElement.value.noFill:'fill';

      textAlign.value = handleElement.value?.text?.align || 'middle'
    }, { deep: true, immediate: true })

    const { addHistorySnapshot } = useHistorySnapshot()

    const updateElement = (props: Partial<PPTShapeElement>) => {
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()
    }

    // 设置填充类型：渐变、纯色、无色
    const updateFillType = (type: 'gradient' | 'fill' | 'noFill') => {

      if (type === 'fill') {
        updateElement({ noFill: 'fill'})
        slidesStore.removeElementProps({ id: handleElementId.value, propName: 'gradient' })
        addHistorySnapshot()
      }
      if(type==='gradient'){
        updateElement({ gradient: gradient.value })
        updateElement({ noFill: 'gradient'})
      }
      if(type==='noFill'){
        updateElement({ noFill: 'noFill'})
      }
    }

    // 设置渐变填充
    const updateGradient = (gradientProps: Partial<ShapeGradient>) => {
      if (!gradient.value) return
      const _gradient: ShapeGradient = { ...gradient.value, ...gradientProps }
      updateElement({ gradient: _gradient })
    }

    // 设置填充色
    const updateFill = (value: string) => {
      updateElement({ fill: value })
    }

    const updateTextAlign = (align: 'top' | 'middle' | 'bottom') => {
      const _handleElement = handleElement.value as PPTShapeElement

      const defaultText: ShapeText = {
        content: '',
        defaultFontName: '微软雅黑',
        defaultColor: '#000',
        align: 'middle',
      }
      const _text = _handleElement.text || defaultText
      updateElement({ text: { ..._text, align } })
    }

    const fontSizeOptions = [
      '6px','7px','8px','9px','10px','11px',
      '12px', '14px', '16px', '18px', '20px', '22px', '24px', '28px', '32px',
      '36px', '40px', '44px', '48px', '54px', '60px', '66px', '72px', '76px',
      '80px', '88px', '96px', '104px', '112px', '120px',
    ]

    const emitRichTextCommand = (command: string, value?: string) => {
      emitter.emit(EmitterEvents.RICH_TEXT_COMMAND, { action: { command, value } })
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

    onMounted(()=>{

    })

    return {
      fill,
      gradient,
      fillType,
      textAlign,
      richTextAttrs,
      availableFonts,
      fontSizeOptions,
      handleElement,
      emitRichTextCommand,
      updateFillType,
      updateFill,
      updateGradient,
      updateTextAlign,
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
