<template>
  <!-- 图片样式面板主容器 -->
  <div class="image-style-panel">
    <!-- 原始图片预览区域 -->
    <div
      class="origin-image"
      :style="{ backgroundImage: `url(${handleElement.src})` }"
    ></div>

    <!-- 翻转组件：水平/垂直翻转 -->
    <ElementFlip />

    <!-- 裁剪按钮组容器 -->
    <ButtonGroup class="row">
      <!-- 自由裁剪按钮 -->
      <Button style="flex: 5;" @click="clipImage()">
        <!-- 裁剪图标 -->
        <IconTailoring class="btn-icon" /> 
        {{setLangLabel('RP0001-YS-33')}} <!-- 裁剪文本 -->
      </Button>
      
      <!-- 预设裁剪面板弹出按钮 -->
      <Popover trigger="click" v-model:visible="clipPanelVisible">
        <template #content>
          <!-- 裁剪预设面板内容 -->
          <div class="clip">
            <!-- 面板标题 -->
            <div class="title">{{setLangLabel('RP0001-YS-80')}}：</div> <!-- 形状裁剪 -->
            
            <!-- 形状裁剪选项网格 -->
            <div class="shape-clip">
              <div
                class="shape-clip-item"
                v-for="(item, key) in shapeClipPathOptions"
                :key="key"
                @click="presetImageClip(key)"
              >
                <!-- 形状预览块 -->
                <div class="shape" :style="{ clipPath: item.style }"></div>
              </div>
            </div>

            <!-- 比例裁剪选项 -->
            <template v-for="type in ratioClipOptions" :key="type.label">
              <!-- 比例分类标题 -->
              <div class="title" v-if="type.label">{{type.label}}：</div>
              <!-- 比例按钮组 -->
              <ButtonGroup class="row">
                <Button
                  style="flex: 1;"
                  v-for="item in type.children"
                  :key="item.key"
                  @click="presetImageClip('rect', item.ratio)"
                >{{item.key}}</Button>
              </ButtonGroup>
            </template>
          </div>
        </template>
        <!-- 下拉箭头按钮 -->
        <Button class="no-padding" style="flex: 1;"><IconDown /></Button>
      </Popover>
    </ButtonGroup>

    <!-- 分割线：视觉分隔 -->
    <Divider />
    <!-- 滤镜设置组件 -->
    <ElementFilter />
    <!-- 分割线：视觉分隔 -->
    <Divider />
    <!-- 边框设置组件 -->
    <ElementOutline />
    <!-- 分割线：视觉分隔 -->
    <Divider />
    <!-- 阴影设置组件 -->
    <ElementShadow />
    <!-- 分割线：视觉分隔 -->
    <Divider />

    <!-- 文件输入组件：替换图片 -->
    <FileInput @change="files => replaceImage(files)">
      <Button class="full-width-btn">
        <!-- 替换图标 -->
        <IconTransform class="btn-icon" /> 
        {{setLangLabel('RP0001-YS-35')}} <!-- 替换图片文本 -->
      </Button>
    </FileInput>
    
    <!-- 重置按钮：清除所有样式 -->
    <Button class="full-width-btn" @click="resetImage()">
      <!-- 重置图标 -->
      <IconUndo class="btn-icon" /> 
      {{setLangLabel('RP0001-YS-36')}} <!-- 重置图片文本 -->
    </Button>
    
    <!-- 设置为背景按钮 -->
    <Button class="full-width-btn" @click="setBackgroundImage()">
      <!-- 主题图标 -->
      <IconTheme class="btn-icon" /> 
      {{setLangLabel('RP0001-YS-37')}} <!-- 设置为背景文本 -->
    </Button>
  </div>
</template>

<script lang="ts">
import {defineComponent, ref, watch} from 'vue'
// Pinia状态管理
import { storeToRefs } from 'pinia'
// 报告编辑器状态管理
import { useMainStore, useSlidesStore } from '@/store/report'
// 图片元素和幻灯片背景类型定义
import { PPTImageElement, SlideBackground } from '@/types/report/slides'
// 图片裁剪路径配置
import { CLIPPATHS } from '@/configs/imageClip'
// 获取图片数据URL工具函数
import { getImageDataURL } from '@/utils/report/image'
// 历史快照Hook
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

// 样式设置子组件
import ElementOutline from '../common/ElementOutline.vue'    // 边框设置
import ElementShadow from '../common/ElementShadow.vue'      // 阴影设置
import ElementFlip from '../common/ElementFlip.vue'          // 翻转设置
import ElementFilter from '../common/ElementFilter.vue'      // 滤镜设置

// Ant Design Vue UI组件
import {Input,Button, Divider, Popover, RadioGroup, Select, Slider, Switch,InputNumber,Drawer,Dropdown,Menu} from "ant-design-vue";

// 国际化语言设置
import {setLangId} from "@/lang";
// 存储状态管理
import {useStorage} from "@/store/modules/useStorage";

// 国际化语言设置
const cacheLangCon=ref(localStorage.getItem('userLangCon'))

/**
 * 国际化语言标签设置函数
 * @param {string} id - 语言标签ID
 * @returns {string} 国际化后的标签文本
 */
// 国际化语言赋值
const setLangLabel=(id:string)=>{
  let langCon=cacheLangCon.value;
  return setLangId(langCon,id)
}

// 形状裁剪路径选项配置
const shapeClipPathOptions = CLIPPATHS

// 比例裁剪选项配置
const ratioClipOptions = [
  {
    label: setLangLabel('RP0001-YS-81'), // 正方形
    children: [
      { key: '1:1', ratio: 1 / 1 },
    ],
  },
  {
    label: setLangLabel('RP0001-YS-82'), // 竖向
    children: [
      { key: '2:3', ratio: 3 / 2 },
      { key: '3:4', ratio: 4 / 3 },
      { key: '3:5', ratio: 5 / 3 },
      { key: '4:5', ratio: 5 / 4 },
    ],
  },
  {
    label: setLangLabel('RP0001-YS-83'), // 横向
    children: [
      { key: '3:2', ratio: 2 / 3 },
      { key: '4:3', ratio: 3 / 4 },
      { key: '5:3', ratio: 3 / 5 },
      { key: '5:4', ratio: 4 / 5 },
    ],
  },
  {
    children: [
      { key: '16:9', ratio: 9 / 16 },
      { key: '16:10', ratio: 10 / 16 },
    ],
  },
]

// 图片样式面板组件
export default defineComponent({
  name: 'image-style-panel',
  // 组件注册
  components: {
    ElementOutline,    // 边框设置组件
    ElementShadow,     // 阴影设置组件
    ElementFlip,       // 翻转设置组件
    ElementFilter,     // 滤镜设置组件
    'Select': Select,      // 选择器组件
    'Button': Button,      // 按钮组件
    'RadioGroup': RadioGroup, // 单选组组件
    'Slider': Slider,      // 滑块组件
    'Switch':Switch,       // 开关组件
    'Popover':Popover,     // 弹出层组件
    'Divider':Divider,     // 分割线组件
    'InputNumber':InputNumber, // 数字输入框组件
    'Drawer':Drawer,       // 抽屉组件
    'Dropdown':Dropdown,   // 下拉菜单组件
    'Menu':Menu,           // 菜单组件
    'Input':Input          // 输入框组件
  },
  setup() {
    // 使用Pinia状态管理
    const mainStore = useMainStore()           // 主状态管理
    const slidesStore = useSlidesStore()       // 幻灯片状态管理
    const { handleElement, handleElementId } = storeToRefs(mainStore) // 当前操作元素和ID
    const { currentSlide } = storeToRefs(slidesStore) // 当前幻灯片

    // 响应式数据：裁剪面板显示状态
    const clipPanelVisible = ref(false)

    // 使用历史快照Hook，用于记录操作历史
    const { addHistorySnapshot } = useHistorySnapshot()

    /**
     * 打开自由裁剪模式
     * 设置当前正在裁剪的图片元素ID，关闭裁剪面板
     */
    const clipImage = () => {
      mainStore.setClipingImageElementId(handleElementId.value)
      clipPanelVisible.value = false
    }

    /**
     * 获取裁剪前图片元素的原始数据
     * 包括位置、大小和裁剪范围信息
     * @returns {Object} 包含原始数据的对象
     */
    const getImageElementDataBeforeClip = () => {
      const _handleElement = handleElement.value as PPTImageElement

      // 图片当前的位置大小和裁剪范围
      const imgWidth = _handleElement.width
      const imgHeight = _handleElement.height
      const imgLeft = _handleElement.left
      const imgTop = _handleElement.top
      const originClipRange: [[number, number], [number, number]] = _handleElement.clip ? _handleElement.clip.range : [[0, 0], [100, 100]]

      // 计算原始图片的真实尺寸和位置（考虑裁剪范围）
      const originWidth = imgWidth / ((originClipRange[1][0] - originClipRange[0][0]) / 100)
      const originHeight = imgHeight / ((originClipRange[1][1] - originClipRange[0][1]) / 100)
      const originLeft = imgLeft - originWidth * (originClipRange[0][0] / 100)
      const originTop = imgTop - originHeight * (originClipRange[0][1] / 100)

      return {
        originClipRange, // 原始裁剪范围
        originWidth,     // 原始宽度
        originHeight,    // 原始高度
        originLeft,      // 原始左位置
        originTop,       // 原始上位置
      }
    }

    /**
     * 预设裁剪操作：应用形状或比例裁剪
     * @param {string} shape - 裁剪形状类型
     * @param {number} ratio - 裁剪比例（可选）
     */
    const presetImageClip = (shape: string, ratio = 0) => {
      const _handleElement = handleElement.value as PPTImageElement

      const {
        originClipRange,  // 原始裁剪范围
        originWidth,      // 原始宽度
        originHeight,     // 原始高度
        originLeft,       // 原始左位置
        originTop,        // 原始上位置
      } = getImageElementDataBeforeClip()

      // 纵横比裁剪（形状固定为矩形）
      if (ratio) {
        const imageRatio = originHeight / originWidth

        const min = 0
        const max = 100
        let range: [[number, number], [number, number]]

        if (imageRatio > ratio) {
          // 图片高度比例大于目标比例，裁剪上下
          const distance = ((1 - ratio / imageRatio) / 2) * 100
          range = [[min, distance], [max, max - distance]]
        }
        else {
          // 图片宽度比例大于目标比例，裁剪左右
          const distance = ((1 - imageRatio / ratio) / 2) * 100
          range = [[distance, min], [max - distance, max]]
        }
        
        // 更新元素：应用裁剪并调整位置和大小
        slidesStore.updateElement({
          id: handleElementId.value,
          props: {
            clip: { ..._handleElement.clip, shape, range },
            left: originLeft + originWidth * (range[0][0] / 100),
            top: originTop + originHeight * (range[0][1] / 100),
            width: originWidth * (range[1][0] - range[0][0]) / 100,
            height: originHeight * (range[1][1] - range[0][1]) / 100,
          },
        })
      }
      // 形状裁剪（保持当前裁剪范围）
      else {
        slidesStore.updateElement({
          id: handleElementId.value,
          props: {
            clip: { ..._handleElement.clip, shape, range: originClipRange }
          },
        })
      }
      // 完成裁剪操作
      clipImage()
      addHistorySnapshot()
    }

    /**
     * 替换图片：保持当前的样式设置
     * @param {File[]} files - 文件列表
     */
    const replaceImage = (files: File[]) => {
      const imageFile = files[0]
      if (!imageFile) return
      
      // 将文件转换为DataURL并更新图片源
      getImageDataURL(imageFile).then(dataURL => {
        const props = { src: dataURL }
        slidesStore.updateElement({ id: handleElementId.value, props })
      })
      addHistorySnapshot()
    }

    /**
     * 重置图片：清除全部样式设置
     * 恢复到原始尺寸和位置，移除所有样式属性
     */
    const resetImage = () => {
      const _handleElement = handleElement.value as PPTImageElement

      // 如果有裁剪设置，恢复到原始位置和大小
      if (_handleElement.clip) {
        const {
          originWidth,   // 原始宽度
          originHeight,  // 原始高度
          originLeft,    // 原始左位置
          originTop,     // 原始上位置
        } = getImageElementDataBeforeClip()

        slidesStore.updateElement({
          id: handleElementId.value,
          props: {
            left: originLeft,   // 恢复原始左位置
            top: originTop,     // 恢复原始上位置
            width: originWidth, // 恢复原始宽度
            height: originHeight, // 恢复原始高度
          },
        })
      }

      // 移除所有样式属性
      slidesStore.removeElementProps({
        id: handleElementId.value,
        propName: ['clip', 'outline', 'flip', 'shadow', 'filters'],
      })
      addHistorySnapshot()
    }

    /**
     * 将图片设置为幻灯片背景
     */
    const setBackgroundImage = () => {
      const _handleElement = handleElement.value as PPTImageElement

      // 创建背景配置：图片类型，覆盖显示
      const background: SlideBackground = {
        ...currentSlide.value.background,
        type: 'image',      // 背景类型：图片
        image: _handleElement.src, // 背景图片源
        imageSize: 'cover', // 图片显示方式：覆盖
      }
      slidesStore.updateSlide({ background })
      addHistorySnapshot()
    }

    // 监听存储变化，实时更新语言设置
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    return {
      clipPanelVisible,           // 裁剪面板显示状态
      shapeClipPathOptions,       // 形状裁剪选项
      ratioClipOptions,           // 比例裁剪选项
      handleElement,              // 当前操作的图片元素
      clipImage,                  // 打开自由裁剪函数
      presetImageClip,            // 预设裁剪函数
      replaceImage,               // 替换图片函数
      resetImage,                 // 重置图片函数
      setBackgroundImage,         // 设置为背景函数
      setLangLabel                // 语言标签设置函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 行布局容器样式 */
.row {
  width: 100%;
  display: flex;
  align-items: center; /* 垂直居中对齐 */
  margin-bottom: 10px; /* 底部间距 */
}

/* 开关包装器样式 */
.switch-wrapper {
  text-align: right; /* 右对齐文本 */
}

/* 原始图片预览区域样式 */
.origin-image {
  height: 100px; /* 固定高度 */
  background-size: contain; /* 背景图片尺寸：包含 */
  background-repeat: no-repeat; /* 背景图片不重复 */
  background-position: center; /* 背景图片居中 */
  background-color: $lightGray; /* 背景颜色：浅灰色 */
  margin-bottom: 10px; /* 底部间距 */
}

/* 全宽按钮样式 */
.full-width-btn {
  width: 100%; /* 全宽显示 */
  margin-bottom: 10px; /* 底部间距 */
}

/* 按钮图标样式 */
.btn-icon {
  margin-right: 3px; /* 图标右侧间距 */
}

/* 裁剪面板样式 */
.clip {
  width: 260px; /* 固定宽度 */
  font-size: 12px; /* 字体大小 */

  .title {
    margin-bottom: 5px; /* 标题底部间距 */
  }
}

/* 形状裁剪选项网格样式 */
.shape-clip {
  margin-bottom: 10px; /* 底部间距 */

  @include flex-grid-layout(); /* 网格布局混入 */
}

/* 形状裁剪项样式 */
.shape-clip-item {
  display: flex; /* 弹性布局 */
  justify-content: center; /* 水平居中对齐 */
  align-items: center; /* 垂直居中对齐 */
  cursor: pointer; /* 鼠标指针：手型 */

  @include flex-grid-layout-children(5, 16%); /* 网格布局子项混入 */

  &:hover .shape {
    background-color: #ccc; /* 悬停时背景色变灰 */
  }

  .shape {
    width: 40px; /* 形状宽度 */
    height: 40px; /* 形状高度 */
    background-color: #e1e1e1; /* 形状背景色 */
  }
}
</style>