<template>
  <div class="text-style-panel">
    <!--    <div class="preset-style">-->
    <!--      <div-->
    <!--        class="preset-style-item"-->
    <!--        v-for="item in presetStyles"-->
    <!--        :key="item.label"-->
    <!--        :style="item.style"-->
    <!--        @click="emitBatchRichTextCommand(item.cmd)"-->
    <!--      >{{item.label}}</div>-->
    <!--    </div>-->
    <!--    <Divider />-->

    <InputGroup compact class="row">
      <Select style="flex: 3;" :value="richTextAttrs.fontname" @change="value => emitRichTextCommand('fontname', value)">
        <template #suffixIcon><IconFontSize /></template>
        <SelectOptGroup label="系统字体">
          <SelectOption v-for="font in availableFonts" :key="font.value" :value="font.value">
            <span :style="{ fontFamily: font.value }">{{font.label}}</span>
          </SelectOption>
        </SelectOptGroup>
<!--        <SelectOptGroup label="在线字体">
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
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-2')">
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
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-3')">
          <Button class="text-color-btn" style="flex: 3;">
            <IconHighLight />
            <div class="text-color-block" :style="{ backgroundColor: richTextAttrs.backcolor }"></div>
          </Button>
        </Tooltip>
      </Popover>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-4')">
        <Button class="font-size-btn" style="flex: 2;" @click="emitRichTextCommand('fontsize-add')"><img src="@/assets/report/iconPlus.svg" class="iconSvg" /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-5')">
        <Button class="font-size-btn" style="flex: 2;" @click="emitRichTextCommand('fontsize-reduce')"><img src="@/assets/report/iconNus.svg" class="iconSvg" /></Button>
      </Tooltip>
    </ButtonGroup>

    <CheckboxButtonGroup class="row">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-6')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.bold" @click="emitRichTextCommand('bold')"><IconTextBold /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-7')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.em" @click="emitRichTextCommand('em')"><IconTextItalic /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-8')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.underline" @click="emitRichTextCommand('underline')"
          ><IconTextUnderline
        /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-9')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.strikethrough" @click="emitRichTextCommand('strikethrough')"
          ><IconStrikethrough
        /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-10')">
        <CheckboxButton style="flex: 1;" @click="emitRichTextCommand('clear')"><img src="@/assets/report/iconPen.svg" class="iconSvg" /></CheckboxButton>
      </Tooltip>
    </CheckboxButtonGroup>

    <CheckboxButtonGroup class="row">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-11')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.superscript" @click="emitRichTextCommand('superscript')"
          ><IconUpOne
        /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-12')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.subscript" @click="emitRichTextCommand('subscript')"><IconDownOne /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-13')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.code" @click="emitRichTextCommand('code')"><IconCode /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-14')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.blockquote" @click="emitRichTextCommand('blockquote')"><IconQuote /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-15')">
        <Popover placement="bottomRight" trigger="click" v-model:visible="linkPopoverVisible">
          <template #content>
            <div class="link-popover">
              <Input v-model:value="link" :placeholder="setLangLabel('RP0001-YS-50')" />
              <div class="btns">
                <Button size="small" :disabled="!richTextAttrs.link" @click="updateLink()" style="margin-right: 5px;">{{setLangLabel('RP0001-YS-51')}}</Button>
                <Button size="small" type="primary" @click="updateLink(link)">{{setLangLabel('RP0001-YS-52')}}</Button>
              </div>
            </div>
          </template>
          <CheckboxButton style="flex: 1;" :checked="!!richTextAttrs.link" @click="openLinkPopover()"><IconLinkOne /></CheckboxButton>
        </Popover>
      </Tooltip>
    </CheckboxButtonGroup>

    <Divider />

    <RadioGroup class="row" button-style="solid" :value="richTextAttrs.align" @change="e => emitRichTextCommand('align', e.target.value)">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-16')">
        <RadioButton value="left" style="flex: 1;"><IconAlignTextLeft /></RadioButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-17')">
        <RadioButton value="center" style="flex: 1;"><IconAlignTextCenter /></RadioButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-18')">
        <RadioButton value="right" style="flex: 1;"><IconAlignTextRight /></RadioButton>
      </Tooltip>
    </RadioGroup>

    <CheckboxButtonGroup class="row">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-19')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.bulletList" @click="emitRichTextCommand('bulletList')"><IconList /></CheckboxButton>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-20')">
        <CheckboxButton style="flex: 1;" :checked="richTextAttrs.orderedList" @click="emitRichTextCommand('orderedList')"
          ><IconOrderedList
        /></CheckboxButton>
      </Tooltip>
    </CheckboxButtonGroup>

    <ButtonGroup class="row">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-21')">
        <Button style="flex: 1;" @click="emitRichTextCommand('indent', '-1')"><IconIndentLeft /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-22')">
        <Button style="flex: 1;" @click="emitRichTextCommand('indent', '+1')"><IconIndentRight /></Button>
      </Tooltip>
    </ButtonGroup>

    <Divider />

    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-23')}}：</div>
      <Select style="flex: 3;" :value="lineHeight" @change="value => updateLineHeight(value)">
        <template #suffixIcon><IconRowHeight /></template>
        <SelectOption v-for="item in lineHeightOptions" :key="item" :value="item">{{item}}{{setLangLabel('RP0001-WZ-21')}}</SelectOption>
      </Select>
    </div>
    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-24')}}：</div>
      <Select style="flex: 3;" :value="paragraphSpace" @change="value => updateParagraphSpace(value)">
        <template #suffixIcon><IconVerticalSpacingBetweenItems /></template>
        <SelectOption v-for="item in paragraphSpaceOptions" :key="item" :value="item">{{item}}px</SelectOption>
      </Select>
    </div>
    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-25')}}：</div>
      <Select style="flex: 3;" :value="wordSpace" @change="value => updateWordSpace(value)">
        <template #suffixIcon><IconFullwidth /></template>
        <SelectOption v-for="item in wordSpaceOptions" :key="item" :value="item">{{item}}px</SelectOption>
      </Select>
    </div>
    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-26')}}：</div>
      <Select style="flex: 3;" :value="textIndent" @change="value => updateTextIndent(value)">
        <template #suffixIcon><IconIndentRight /></template>
        <SelectOption v-for="item in textIndentOptions" :key="item" :value="item">{{item}}px</SelectOption>
      </Select>
    </div>
    <div class="row">
      <div style="flex: 2;">{{setLangLabel('RP0001-YS-27')}}：</div>
      <Popover trigger="click">
        <template #content>
          <ColorPicker :modelValue="fill" @update:modelValue="value => updateFill(value)" />
        </template>
        <ColorButton :color="fill" style="flex: 3;" />
      </Popover>
    </div>

    <Divider />
    <ElementOutline />
    <Divider />
    <ElementShadow />
    <Divider />
    <ElementOpacity />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTTextElement } from '@/types/report/slides'
import emitter, { EmitterEvents, RichTextAction } from '@/utils/report/emitter'
/*import { WEB_FONTS } from '@/configs/font'*/
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'
import { message } from 'ant-design-vue'

import ElementOpacity from '../common/ElementOpacity.vue'
import ElementOutline from '../common/ElementOutline.vue'
import ElementShadow from '../common/ElementShadow.vue'
import ColorButton from '../common/ColorButton.vue'

import { Button,RadioGroup,Switch,Slider,Tooltip,Select,Popover,Divider,Input } from 'ant-design-vue'
import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

const presetStyles = [
  {
    label: '大标题',
    style: {
      fontSize: '26px',
      fontWeight: 700,
    },
    cmd: [
      { command: 'clear' },
      { command: 'fontsize', value: '48px' },
      { command: 'align', value: 'center' },
      { command: 'bold' },
    ],
  },
  {
    label: '小标题',
    style: {
      fontSize: '22px',
      fontWeight: 700,
    },
    cmd: [
      { command: 'clear' },
      { command: 'fontsize', value: '36px' },
      { command: 'align', value: 'center' },
      { command: 'bold' },
    ],
  },
  {
    label: '正文',
    style: {
      fontSize: '20px',
    },
    cmd: [
      { command: 'clear' },
      { command: 'fontsize', value: '20px' },
    ],
  },
  {
    label: '正文[小]',
    style: {
      fontSize: '18px',
    },
    cmd: [
      { command: 'clear' },
      { command: 'fontsize', value: '18px' },
    ],
  },
  {
    label: '注释 1',
    style: {
      fontSize: '16px',
      fontStyle: 'italic',
    },
    cmd: [
      { command: 'clear' },
      { command: 'fontsize', value: '16px' },
      { command: 'em' },
    ],
  },
  {
    label: '注释 2',
    style: {
      fontSize: '16px',
      textDecoration: 'underline',
    },
    cmd: [
      { command: 'clear' },
      { command: 'fontsize', value: '16px' },
      { command: 'underline' },
    ],
  },
]

/*const webFonts = WEB_FONTS*/

export default defineComponent({
  name: 'text-style-panel',
  components: {
    ElementOpacity,
    ElementOutline,
    ElementShadow,
    ColorButton,
    'Select': Select,
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Slider': Slider,
    'Switch':Switch,
    'Popover':Popover,
    'Divider':Divider,
    'Input':Input
  },
  setup() {
    const slidesStore = useSlidesStore()
    const { handleElement, handleElementId, richTextAttrs, availableFonts } = storeToRefs(useMainStore())

    const { addHistorySnapshot } = useHistorySnapshot()

    const updateElement = (props: Partial<PPTTextElement>) => {
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()
    }

    const fill = ref<string>()
    const lineHeight = ref<number>()
    const wordSpace = ref<number>()
    const textIndent = ref<number>()
    const paragraphSpace = ref<number>()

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

    watch(handleElement, () => {
      if (!handleElement.value || handleElement.value.type !== 'text') return

      fill.value = handleElement.value.fill || '#fff'
      lineHeight.value = handleElement.value.lineHeight || 1.5
      wordSpace.value = handleElement.value.wordSpace || 0
      textIndent.value = handleElement.value.textIndent || 0
      paragraphSpace.value = handleElement.value.paragraphSpace === undefined ? 5 : handleElement.value.paragraphSpace
    }, { deep: true, immediate: true })

    const fontSizeOptions = [
      '6px','7px','8px','9px','10px','11px',
      '12px', '14px', '16px', '18px', '20px', '22px', '24px', '28px', '32px',
      '36px', '40px', '44px', '48px', '54px', '60px', '66px', '72px', '76px',
      '80px', '88px', '96px', '104px', '112px', '120px',
    ]
    const lineHeightOptions = [0.9, 1.0, 1.15, 1.2, 1.4, 1.5, 1.8, 2.0, 2.5, 3.0]
    const wordSpaceOptions = [0, 1, 2, 3, 4, 5, 6, 8, 10]
    const textIndentOptions = [0, 48, 96, 144, 192, 240, 288, 336]
    const paragraphSpaceOptions = [0, 5, 10, 15, 20, 25, 30, 40, 50, 80]

    // 设置行高
    const updateLineHeight = (value: number) => {
      updateElement({ lineHeight: value })
    }

    // 设置段间距
    const updateParagraphSpace = (value: number) => {
      updateElement({ paragraphSpace: value })
    }

    // 设置字间距
    const updateWordSpace = (value: number) => {
      updateElement({ wordSpace: value })
    }

    // 设置首行缩进
    const updateTextIndent = (value: number) => {
      updateElement({ textIndent: value })
    }

    // 设置文本框填充
    const updateFill = (value: string) => {
      updateElement({ fill: value })
    }

    // 发射富文本设置命令
    const emitRichTextCommand = (command: string, value?: string) => {
      console.log('对齐方式==',command,'---value===',value,'EmitterEvents.RICH_TEXT_COMMAND--',EmitterEvents.RICH_TEXT_COMMAND)
      emitter.emit(EmitterEvents.RICH_TEXT_COMMAND, { action: { command, value } })
    }

    // 发射富文本设置命令（批量）
    const emitBatchRichTextCommand = (action: RichTextAction[]) => {
      emitter.emit(EmitterEvents.RICH_TEXT_COMMAND, { action })
    }

    // 设置富文本超链接
    const link = ref('')
    const linkPopoverVisible = ref(false)

    watch(richTextAttrs, () => linkPopoverVisible.value = false)

    const openLinkPopover = () => {
      link.value = richTextAttrs.value.link
      linkPopoverVisible.value = true
    }
    const updateLink = (link: string) => {
      // if (link) {
      //   const linkRegExp = /^(https?):\/\/[\w\-]+(\.[\w\-]+)+([\w\-.,@?^=%&:\/~+#]*[\w\-@?^=%&\/~+#])?$/
      //   if (!linkRegExp.test(link)) return message.error('不是正确的网页链接地址')
      // }
      emitRichTextCommand('link', link)
      linkPopoverVisible.value = false
    }

    return {
      fill,
      lineHeight,
      wordSpace,
      textIndent,
      paragraphSpace,
      richTextAttrs,
      availableFonts,
      fontSizeOptions,
      lineHeightOptions,
      wordSpaceOptions,
      textIndentOptions,
      paragraphSpaceOptions,
      updateLineHeight,
      updateParagraphSpace,
      updateWordSpace,
      updateTextIndent,
      updateFill,
      emitRichTextCommand,
      emitBatchRichTextCommand,
      presetStyles,
      link,
      linkPopoverVisible,
      openLinkPopover,
      updateLink,
      setLangLabel
    }
  },
})
</script>

<style lang="scss" scoped>
.text-style-panel {
  user-select: none;
}
.row {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.preset-style {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.preset-style-item {
  width: 50%;
  height: 50px;
  border: solid 1px #d6d6d6;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  cursor: pointer;
  transition: all $transitionDelay;

  &:hover {
    border-color: $themeColor;
    color: $themeColor;
    z-index: 1;
  }

  &:nth-child(2n) {
    margin-left: -1px;
  }
  &:nth-child(n+3) {
    margin-top: -1px;
  }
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
.link-popover {
  width: 240px;

  .btns {
    margin-top: 10px;
    text-align: right;
  }
}
.iconSvg{
  width: 16px;
  height: 16px;
}
</style>
