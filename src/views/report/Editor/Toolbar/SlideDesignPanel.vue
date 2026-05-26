<template>
  <!-- 幻灯片设计面板主容器 -->
  <div class="slide-design-panel">
    <!-- 面板标题 -->
    <div class="title">{{setLangLabel('RP0001-SJ-2')}}</div>

    <!-- 背景类型选择行 -->
    <div class="row">
      <!-- 背景类型选择器（纯色/图片/渐变） -->
      <Select style="flex: 10;" :value="background.type" @change="value => updateBackgroundType(value)">
        <SelectOption value="solid">{{setLangLabel('RP0001-SJ-3')}}</SelectOption>
        <SelectOption value="image">{{setLangLabel('RP0001-SJ-4')}}</SelectOption>
        <SelectOption value="gradient">{{setLangLabel('RP0001-SJ-5')}}</SelectOption>
      </Select>
      <!-- 空白间距 -->
      <div style="flex: 1;"></div>

      <!-- 纯色背景颜色选择器 -->
      <Popover trigger="click" v-if="background.type === 'solid'">
        <template #content>
          <!-- 颜色选择器组件 -->
          <ColorPicker :modelValue="background.color" @update:modelValue="color => updateBackground({ color })" />
        </template>
        <!-- 颜色按钮，显示当前选择的颜色 -->
        <ColorButton :color="background.color || '#fff'" style="flex: 10;" />
      </Popover>

      <!-- 图片背景尺寸选择器 -->
      <Select
        style="flex: 10;"
        :value="background.imageSize || 'cover'"
        @change="value => updateBackground({ imageSize: value })"
        v-else-if="background.type === 'image'"
      >
        <SelectOption value="contain">缩放</SelectOption>
        <SelectOption value="repeat">拼贴</SelectOption>
        <SelectOption value="cover">缩放铺满</SelectOption>
      </Select>

      <!-- 渐变背景类型选择器 -->
      <Select style="flex: 10;" :value="background.gradientType" @change="value => updateBackground({ gradientType: value })" v-else>
        <SelectOption value="linear">线性渐变</SelectOption>
        <SelectOption value="radial">径向渐变</SelectOption>
      </Select>
    </div>

    <!-- 背景图片上传区域 -->
    <div class="background-image-wrapper" v-if="background.type === 'image'">
      <!-- 文件输入组件，支持图片上传 -->
      <FileInput @change="files => uploadBackgroundImage(files)">
        <div class="background-image">
          <div class="content" :style="{ backgroundImage: `url(${background.image})` }">
            <!-- 添加图标 -->
            <IconPlus />
          </div>
        </div>
      </FileInput>
    </div>

    <!-- 渐变背景设置区域 -->
    <div class="background-gradient-wrapper" v-if="background.type === 'gradient'">
      <!-- 起点颜色选择行 -->
      <div class="row">
        <div style="flex: 2;">起点颜色：</div>
        <Popover trigger="click">
          <template #content>
            <!-- 起点颜色选择器 -->
            <ColorPicker
              :modelValue="background.gradientColor[0]"
              @update:modelValue="value => updateBackground({ gradientColor: [value, background.gradientColor[1]] })"
            />
          </template>
          <!-- 起点颜色按钮 -->
          <ColorButton :color="background.gradientColor[0]" style="flex: 3;" />
        </Popover>
      </div>

      <!-- 终点颜色选择行 -->
      <div class="row">
        <div style="flex: 2;">终点颜色：</div>
        <Popover trigger="click">
          <template #content>
            <!-- 终点颜色选择器 -->
            <ColorPicker
              :modelValue="background.gradientColor[1]"
              @update:modelValue="value => updateBackground({ gradientColor: [background.gradientColor[0], value] })"
            />
          </template>
          <!-- 终点颜色按钮 -->
          <ColorButton :color="background.gradientColor[1]" style="flex: 3;" />
        </Popover>
      </div>

      <!-- 渐变角度调节行（仅线性渐变显示） -->
      <div class="row" v-if="background.gradientType === 'linear'">
        <div style="flex: 2;">渐变角度：</div>
        <!-- 渐变角度滑块控制 -->
        <Slider
          class="slider"
          :min="0"
          :max="360"
          :step="15"
          :value="background.gradientRotate"
          @change="value => updateBackground({ gradientRotate: value })"
        />
      </div>
    </div>

    <!-- 应用背景到全部幻灯片按钮 -->
    <div class="row"><Button style="flex: 1;" @click="applyBackgroundAllSlide()">{{setLangLabel('RP0001-SJ-6')}}</Button></div>

    <!-- 分隔线 -->
    <Divider />

    <!--    <div class="row">-->
    <!--      <div style="flex: 2;">画布尺寸：</div>-->
    <!--      <Select style="flex: 3;" :value="viewportRatio" @change="value => updateViewportRatio(value)">-->
    <!--        <SelectOption :value="0.5625">宽屏 16 : 9</SelectOption>-->
    <!--        <SelectOption :value="0.75">标准 4 ：3</SelectOption>-->
    <!--      </Select>-->
    <!--    </div>-->

    <!--    <Divider />-->

    <!--    <div class="title">全局主题</div>-->
    <!--    <div class="row">-->
    <!--      <div style="flex: 2;">字体：</div>-->
    <!--      <Select-->
    <!--        style="flex: 3;"-->
    <!--        :value="theme.fontName"-->
    <!--        @change="value => updateTheme({ fontName: value })"-->
    <!--      >-->
    <!--        <SelectOptGroup label="系统字体">-->
    <!--          <SelectOption v-for="font in availableFonts" :key="font.value" :value="font.value">-->
    <!--            <span :style="{ fontFamily: font.value }">{{font.label}}</span>-->
    <!--          </SelectOption>-->
    <!--        </SelectOptGroup>-->
    <!--        <SelectOptGroup label="在线字体">-->
    <!--          <SelectOption v-for="font in webFonts" :key="font.value" :value="font.value">-->
    <!--            <span>{{font.label}}</span>-->
    <!--          </SelectOption>-->
    <!--        </SelectOptGroup>-->
    <!--      </Select>-->
    <!--    </div>-->
    <!--    <div class="row">-->
    <!--      <div style="flex: 2;">字体颜色：</div>-->
    <!--      <Popover trigger="click">-->
    <!--        <template #content>-->
    <!--          <ColorPicker-->
    <!--            :modelValue="theme.fontColor"-->
    <!--            @update:modelValue="value => updateTheme({ fontColor: value })"-->
    <!--          />-->
    <!--        </template>-->
    <!--        <ColorButton :color="theme.fontColor" style="flex: 3;" />-->
    <!--      </Popover>-->
    <!--    </div>-->
    <!--    <div class="row">-->
    <!--      <div style="flex: 2;">背景颜色：</div>-->
    <!--      <Popover trigger="click">-->
    <!--        <template #content>-->
    <!--          <ColorPicker-->
    <!--            :modelValue="theme.backgroundColor"-->
    <!--            @update:modelValue="value => updateTheme({ backgroundColor: value })"-->
    <!--          />-->
    <!--        </template>-->
    <!--        <ColorButton :color="theme.backgroundColor" style="flex: 3;" />-->
    <!--      </Popover>-->
    <!--    </div>-->
    <!--    <div class="row">-->
    <!--      <div style="flex: 2;">主题色：</div>-->
    <!--      <Popover trigger="click">-->
    <!--        <template #content>-->
    <!--          <ColorPicker-->
    <!--            :modelValue="theme.themeColor"-->
    <!--            @update:modelValue="value => updateTheme({ themeColor: value })"-->
    <!--          />-->
    <!--        </template>-->
    <!--        <ColorButton :color="theme.themeColor" style="flex: 3;" />-->
    <!--      </Popover>-->
    <!--    </div>-->

    <!--    <div class="title dropdown" :class="{ 'active': showPresetThemes }" @click="togglePresetThemesVisible()" style="margin-top: 20px;">-->
    <!--      预置主题 <IconDown class="icon" />-->
    <!--    </div>-->
    <!--    <div class="theme-list" v-if="showPresetThemes">-->
    <!--      <div-->
    <!--        class="theme-item"-->
    <!--        v-for="(item, index) in themes"-->
    <!--        :key="index"-->
    <!--        :style="{ backgroundColor: item.background }"-->
    <!--        @click="updateTheme({-->
    <!--          fontColor: item.text,-->
    <!--          backgroundColor: item.background,-->
    <!--          themeColor: item.color,-->
    <!--        })"-->
    <!--      >-->
    <!--        <div class="theme-item-content">-->
    <!--          <div class="text" :style="{ color: item.text }">Aa</div>-->
    <!--          <div class="color-block" :style="{ backgroundColor: item.color }"></div>-->
    <!--        </div>-->
    <!--      </div>-->
    <!--    </div>-->

    <!--    <div class="row"><Button style="flex: 1;" @click="applyThemeAllSlide()">应用主题到全部</Button></div>-->
  </div>
</template>

<script lang="ts">
import {ComponentInternalInstance, computed, defineComponent, ref, watch} from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { Slide, SlideBackground, SlideTheme } from '@/types/report/slides'
import { PRESET_THEMES } from '@/configs/theme'
import { WEB_FONTS } from '@/configs/font'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import ColorButton from './common/ColorButton.vue'
import { getImageDataURL } from '@/utils/report/image'

import { Button,RadioGroup,Switch,Slider,Select,Popover,Divider } from 'ant-design-vue'
import ColorPicker from '@/components/report/ColorPicker/index.vue'
import {uploadFile} from "@/api/marketManage/marketManage";

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

// 预置主题配置
const themes = PRESET_THEMES
// 在线字体配置
/*const webFonts = WEB_FONTS*/

// 幻灯片设计面板组件
export default defineComponent({
  name: 'slide-design-panel',
  // 组件注册
  components: {
    ColorPicker,        // 颜色选择器组件
    ColorButton,        // 颜色按钮组件
    'Select': Select,   // 选择器组件
    'Button': Button,   // 按钮组件
    'RadioGroup': RadioGroup, // 单选按钮组组件
    'Slider': Slider,   // 滑块组件
    'Switch':Switch,    // 开关组件
    'Popover':Popover,  // 弹出层组件
    'Divider':Divider,  // 分隔线组件
  },
  setup() {
    // 获取当前组件实例
    const { proxy } = getCurrentInstance() as ComponentInternalInstance;
    // 使用Pinia状态管理：幻灯片数据
    const slidesStore = useSlidesStore()
    // 使用Pinia状态管理：主应用数据（可用字体）
    const { availableFonts } = storeToRefs(useMainStore())
    const { slides, currentSlide, viewportRatio, theme } = storeToRefs(slidesStore)

    // 计算属性：当前幻灯片的背景配置
    const background = computed(() => {
      // 如果当前幻灯片没有背景配置，返回默认的纯色背景
      if (!currentSlide.value.background) {
        return {
          type: 'solid',  // 默认类型为纯色
          value: '#fff',  // 默认颜色为白色
        } as SlideBackground
      }
      // 返回当前幻灯片的背景配置
      return currentSlide.value.background
    })

    // 使用历史快照Hook，用于记录操作历史
    const { addHistorySnapshot } = useHistorySnapshot()

    /**
     * 设置背景模式：纯色、图片、渐变色
     * @param {'solid' | 'image' | 'gradient'} type - 背景类型
     */
    // 设置背景模式：纯色、图片、渐变色
    const updateBackgroundType = (type: 'solid' | 'image' | 'gradient') => {
      if (type === 'solid') {
        // 纯色背景配置
        const newBackground: SlideBackground = {
          ...background.value,
          type: 'solid',
          color: background.value.color || '#fff',
        }
        slidesStore.updateSlide({ background: newBackground })
      }
      else if (type === 'image') {
        // 图片背景配置
        const newBackground: SlideBackground = {
          ...background.value,
          type: 'image',
          image: background.value.image || '',
          imageSize: background.value.imageSize || 'cover',
        }
        slidesStore.updateSlide({ background: newBackground })
      }
      else {
        // 渐变背景配置
        const newBackground: SlideBackground = {
          ...background.value,
          type: 'gradient',
          gradientType: background.value.gradientType || 'linear',
          gradientColor: background.value.gradientColor || ['#fff', '#fff'],
          gradientRotate: background.value.gradientRotate || 0,
        }
        slidesStore.updateSlide({ background: newBackground })
      }
      addHistorySnapshot()
    }

    /**
     * 设置背景图片参数
     * @param {Partial<SlideBackground>} props - 背景属性对象
     */
    // 设置背景图片
    const updateBackground = (props: Partial<SlideBackground>) => {
      slidesStore.updateSlide({ background: { ...background.value, ...props } })
      addHistorySnapshot()
    }

    /**
     * 上传背景图片文件
     * @param {File[]} files - 上传的文件数组
     */
    // 上传背景图片
    const uploadBackgroundImage = (files: File[]) => {
      const imageFile = files[0]
      if (!imageFile) return;
      console.log(imageFile,'imageFile===========')
      // 文件大小限制：最大5MB
      const maxSize = 5;
      if (imageFile.size / 1024 / 1024 > maxSize) {
        proxy?.$modal.msgError("图片大小不能超过" + maxSize + "MB");
        return;
      }
      // 创建表单数据
      const formData = new FormData();
      formData.append("file", imageFile);
      // 调用上传接口
      uploadFile(formData)
      .then((res) => {
        // 上传成功后更新背景图片URL
        updateBackground({ image: res.data.fileUrl });
      });
      // 本地图片处理（备用方案）
      //getImageDataURL(imageFile).then(dataURL => updateBackground({ image: dataURL }))
    }

    /**
     * 应用当前页背景到全部页面
     */
    // 应用当前页背景到全部页面
    const applyBackgroundAllSlide = () => {
      // 创建新的幻灯片数组，所有幻灯片都使用当前幻灯片的背景
      const newSlides = slides.value.map(slide => {
        return {
          ...slide,
          background: currentSlide.value.background,
        }
      })
      // 更新整个幻灯片数组
      slidesStore.setSlides(newSlides)
      // 添加历史快照，记录操作
      addHistorySnapshot()
    }

    /**
     * 设置主题参数
     * @param {Partial<SlideTheme>} themeProps - 主题属性对象
     */
    // 设置主题
    const updateTheme = (themeProps: Partial<SlideTheme>) => {
      slidesStore.setTheme(themeProps)
    }

    /**
     * 将当前主题应用到全部页面
     */
    // 将当前主题应用到全部页面
    const applyThemeAllSlide = () => {
      // 深拷贝当前幻灯片数组
      const newSlides: Slide[] = JSON.parse(JSON.stringify(slides.value))
      // 获取当前主题配置
      const { themeColor, backgroundColor, fontColor, fontName } = theme.value

      // 遍历所有幻灯片
      for (const slide of newSlides) {
        // 如果幻灯片没有背景或背景不是图片类型，则设置为纯色背景
        if (!slide.background || slide.background.type !== 'image') {
          slide.background = {
            ...slide.background,
            type: 'solid',
            color: backgroundColor
          }
        }

        // 获取幻灯片中的所有元素
        const elements = slide.elements
        // 遍历所有元素，根据元素类型应用主题
        for (const el of elements) {
          if (el.type === 'shape') el.fill = themeColor
          else if (el.type === 'line') el.color = themeColor
          else if (el.type === 'text') {
            el.defaultColor = fontColor
            el.defaultFontName = fontName
            if (el.fill) el.fill = themeColor
          }
          else if (el.type === 'table') {
            if (el.theme) el.theme.color = themeColor
            for (const rowCells of el.data) {
              for (const cell of rowCells) {
                if (cell.style) {
                  cell.style.color = fontColor
                  cell.style.fontname = fontName
                }
              }
            }
          }
          else if (el.type === 'chart') {
            el.themeColor = [themeColor]
            el.gridColor = fontColor
          }
          else if (el.type === 'latex') el.color = fontColor
          else if (el.type === 'audio') el.color = themeColor
        }
      }
      // 更新整个幻灯片数组
      slidesStore.setSlides(newSlides)
      // 添加历史快照，记录操作
      addHistorySnapshot()
    }

    // 是否显示预设主题
    const showPresetThemes = ref(true)

    /**
     * 切换预设主题显示/隐藏状态
     */
    const togglePresetThemesVisible = () => {
      showPresetThemes.value = !showPresetThemes.value
    }

    /**
     * 设置画布尺寸（宽高比例）
     * @param {number} value - 画布比例值
     */
    // 设置画布尺寸（宽高比例）
    const updateViewportRatio = (value: number) => {
      slidesStore.setViewportRatio(value)
    }

    //国际化语言
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    /**
     * 国际化语言标签设置函数
     * @param {string} id - 语言标签ID
     * @returns {string} 国际化后的标签文本
     */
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
      availableFonts,             // 可用字体列表
      background,                 // 当前背景配置
      updateBackgroundType,       // 更新背景类型函数
      updateBackground,           // 更新背景参数函数
      uploadBackgroundImage,      // 上传背景图片函数
      applyBackgroundAllSlide,    // 应用背景到全部函数
      themes,                     // 预置主题配置
      theme,                      // 当前主题配置
      updateTheme,                // 更新主题函数
      applyThemeAllSlide,         // 应用主题到全部函数
      viewportRatio,              // 画布比例
      updateViewportRatio,        // 更新画布比例函数
      showPresetThemes,           // 预设主题显示状态
      togglePresetThemesVisible,  // 切换预设主题显示函数
      setLangLabel                // 语言标签设置函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 幻灯片设计面板主容器样式 */
.slide-design-panel {
  user-select: none; /* 禁止用户选择文本 */
}

/* 行布局容器样式 */
.row {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

/* 标题样式 */
.title {
  margin-bottom: 10px;

  /* 下拉式标题样式 */
  &.dropdown {
    display: flex;
    align-items: center;
    cursor: pointer; /* 鼠标指针样式 */

    /* 图标样式 */
    .icon {
      margin-left: 5px;
      transition: transform $transitionDelayFast;
    }

    /* 非激活状态下图标旋转 */
    &:not(.active) .icon {
      transform: rotate(-90deg);
    }
  }
}

/* 背景图片包装器样式 */
.background-image-wrapper {
  margin-bottom: 10px;
}

/* 背景图片容器样式 */
.background-image {
  height: 0;
  padding-bottom: 56.25%; /* 16:9 宽高比 */
  border: 1px dashed $borderColor; /* 虚线边框 */
  border-radius: $borderRadius; /* 圆角边框 */
  position: relative;
  transition: all $transitionDelay; /* 过渡动画 */

  /* 悬停状态样式 */
  &:hover {
    border-color: $themeColor;
    color: $themeColor;
  }

  /* 内容区域样式 */
  .content {
    @include absolute-0(); /* 绝对定位，充满父容器 */

    display: flex;
    justify-content: center;
    align-items: center;
    background-position: center; /* 背景居中 */
    background-size: contain; /* 背景图片适应容器 */
    background-repeat: no-repeat; /* 背景不重复 */
    cursor: pointer; /* 鼠标指针样式 */
  }
}

/* 主题列表样式 */
.theme-list {
  @include flex-grid-layout(); /* 网格布局混入 */
}

/* 主题项样式 */
.theme-item {
  @include flex-grid-layout-children(4, 22%); /* 网格子项混入：4列，宽度22% */

  padding-bottom: 22%; /* 保持正方形比例 */
  border-radius: $borderRadius; /* 圆角边框 */
  position: relative;
  cursor: pointer; /* 鼠标指针样式 */

  /* 主题项内容样式 */
  .theme-item-content {
    @include absolute-0(); /* 绝对定位，充满父容器 */

    display: flex;
    flex-direction: column; /* 垂直布局 */
    justify-content: center; /* 垂直居中 */
    align-items: center; /* 水平居中 */
    transition: box-shadow $transitionDelay; /* 阴影过渡动画 */

    /* 悬停状态样式 */
    &:hover {
      box-shadow: 0 0 4px #888; /* 阴影效果 */
    }
  }

  /* 文本样式 */
  .text {
    font-size: 16px;
  }

  /* 颜色块样式 */
  .color-block {
    width: 28px;
    height: 10px;
    margin-top: 5px;
  }
}

/* 滑块样式 */
.slider {
  flex: 3;
}
</style>
