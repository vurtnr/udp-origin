<template>
  <!-- 元素动画面板主容器 -->
  <div class="element-animation-panel">
    <!-- 元素动画添加区域 -->
    <div class="element-animation" v-if="handleElement">
      <!-- 动画选择气泡卡片 -->
      <Popover
        trigger="click"
        v-model:visible="animationPoolVisible"
        @visibleChange="visible => handlePopoverVisibleChange(visible)"
      >
        <template #content>
          <!-- 动画类型选项卡 -->
          <div class="tabs">
            <div
              :class="['tab', tab.key, { 'active': activeTab === tab.key }]"
              v-for="tab in tabs"
              :key="tab.key"
              @click="activeTab = tab.key"
            >{{tab.label}}</div>
          </div>
          
          <!-- 动画效果列表 -->
          <template v-for="key in Object.keys(animations)">
            <div :class="['animation-pool', key]" :key="key" v-if="activeTab === key">
              <!-- 动画类型分组 -->
              <div class="pool-type" :key="effect.name" v-for="effect in animations[key]">
                <div class="type-title">{{effect.name}}：</div>
                <div class="pool-item-wrapper">
                  <div
                    class="pool-item"
                    v-for="item in effect.children" :key="item.name"
                    @mouseenter="hoverPreviewAnimation = item.value"
                    @mouseleave="hoverPreviewAnimation = ''"
                    @click="addAnimation(key, item.value)"
                  >
                    <div
                      class="animation-box"
                      :class="[
                        `${prefix}animated`,
                        `${prefix}fast`,
                        hoverPreviewAnimation === item.value && `${prefix}${item.value}`,
                      ]"
                    >{{item.name}}</div>
                  </div>
                </div>
              </div>
              <!-- 遮罩层（防止误触） -->
              <div class="mask" v-if="!popoverMaskHide"></div>
            </div>
          </template>
        </template>
        
        <!-- 添加动画按钮 -->
        <Button class="element-animation-btn" @click="handleAnimationId = ''">
          <IconEffects style="margin-right: 5px;" /> 添加动画
        </Button>
      </Popover>
    </div>

    <!-- 未选择元素时的提示 -->
    <div class="tip" v-else><IconClick style="margin-right: 5px;" /> 选中画布中的元素添加动画</div>

    <!-- 分隔线 -->
    <Divider />

    <!-- 动画序列管理区域 -->
    <Draggable
      class="animation-sequence"
      :modelValue="animationSequence"
      :animation="300"
      :scroll="true"
      :scrollSensitivity="50"
      handle=".sequence-content"
      @end="handleDragEnd"
      itemKey="id"
    >
      <template #item="{ element }">
        <!-- 单个动画项 -->
        <div class="sequence-item" :class="[element.type, { 'active': handleElement?.id === element.elId }]">
          <!-- 动画项主内容 -->
          <div class="sequence-content">
            <div class="index">{{element.index}}</div>
            <div class="text">【{{element.elType}}】{{element.animationEffect}}</div>
            <div class="handler">
              <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="预览">
                <IconPlayOne class="handler-btn" @click="runAnimation(element.elId, element.effect, element.duration)" />
              </Tooltip>
              <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="删除">
                <IconCloseSmall class="handler-btn" @click="deleteAnimation(element.id)" />
              </Tooltip>
            </div>
          </div>

          <!-- 动画配置项（仅在当前选中元素时显示） -->
          <div class="configs" v-if="handleElementAnimation[0]?.elId === element.elId">
            <Divider style="margin: 16px 0;" />

            <!-- 持续时长配置 -->
            <div class="config-item">
              <div style="flex: 3;">持续时长：</div>
              <InputNumber
                :min="500"
                :max="3000"
                :step="500"
                :value="element.duration"
                @change="value => updateElementAnimationDuration(element.id, value)"
                style="flex: 5;"
              />
            </div>
            
            <!-- 触发方式配置 -->
            <div class="config-item">
              <div style="flex: 3;">触发方式：</div>
              <Select
                :value="element.trigger"
                @change="value => updateElementAnimationTrigger(element.id, value)"
                style="flex: 5;"
              >
                <SelectOption value="click">主动触发</SelectOption>
                <SelectOption value="meantime">与上一动画同时</SelectOption>
                <SelectOption value="auto">上一动画之后</SelectOption>
              </Select>
            </div>
            
            <!-- 更换动画按钮 -->
            <div class="config-item">
              <Button style="flex: 1;" @click="openAnimationPool(element.id)">更换动画</Button>
            </div>
          </div>
        </div>
      </template>
    </Draggable>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref, watch } from 'vue'
import { nanoid } from 'nanoid'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTAnimation } from '@/types/report/slides'
import {
  ENTER_ANIMATIONS,
  EXIT_ANIMATIONS,
  ATTENTION_ANIMATIONS,
  ANIMATION_DEFAULT_DURATION,
  ANIMATION_DEFAULT_TRIGGER,
  ANIMATION_CLASS_PREFIX,
} from '@/configs/animation'
import { ELEMENT_TYPE_ZH } from '@/configs/element'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'

import Draggable from 'vuedraggable'

import {Button, Divider, Popover, RadioGroup, Select, Slider, Switch,InputNumber,Drawer,Dropdown,Menu} from "ant-design-vue";

// 动画效果映射表（用于显示中文名称）
const animationEffects: { [key: string]: string } = {}
for (const effect of ENTER_ANIMATIONS) {
  for (const animation of effect.children) {
    animationEffects[animation.value] = animation.name
  }
}
for (const effect of EXIT_ANIMATIONS) {
  for (const animation of effect.children) {
    animationEffects[animation.value] = animation.name
  }
}
for (const effect of ATTENTION_ANIMATIONS) {
  for (const animation of effect.children) {
    animationEffects[animation.value] = animation.name
  }
}

// 动画类型
type AnimationType = 'in' | 'out' | 'attention'

// 选项卡项接口
interface TabItem {
  key: AnimationType;  // 动画类型
  label: string;       // 显示标签
}

export default defineComponent({
  name: 'element-animation-panel',
  components: {
    Draggable,
    'Select': Select,
    'Button': Button,
    'RadioGroup': RadioGroup,
    'Slider': Slider,
    'Switch':Switch,
    'Popover':Popover,
    'Divider':Divider,
    'InputNumber':InputNumber,
    'Drawer':Drawer,
    'Dropdown':Dropdown,
    'Menu':Menu
  },
  setup() {
    // 使用 Pinia store 管理状态
    const slidesStore = useSlidesStore()
    const { handleElement, handleElementId } = storeToRefs(useMainStore())
    const { currentSlide, formatedAnimations, currentSlideAnimations } = storeToRefs(slidesStore)

    // 动画类型选项卡配置
    const tabs: TabItem[] = [
      { key: 'in', label: '入场' },         // 入场动画
      { key: 'out', label: '退场' },        // 退场动画
      { key: 'attention', label: '强调' },  // 强调动画
    ]
    const activeTab = ref('in')              // 当前激活的选项卡

    // 监听选中元素变化，关闭动画选择面板
    watch(() => handleElementId.value, () => {
      animationPoolVisible.value = false
    })

    // 响应式数据：动画预览和管理
    const hoverPreviewAnimation = ref('')       // 鼠标悬停预览的动画
    const animationPoolVisible = ref(false)     // 动画选择面板可见性

    // 历史快照管理
    const { addHistorySnapshot } = useHistorySnapshot()

    // 计算属性：当前页面的动画序列（包含元素信息）
    const animationSequence = computed(() => {
      const animationSequence = []
      for (let i = 0; i < formatedAnimations.value.length; i++) {
        const item = formatedAnimations.value[i]
        for (let j = 0; j < item.animations.length; j++) {
          const animation = item.animations[j]
          const el = currentSlide.value.elements.find(el => el.id === animation.elId)
          if (!el) continue

          const elType = ELEMENT_TYPE_ZH[el.type]
          const animationEffect = animationEffects[animation.effect]
          animationSequence.push({
            ...animation,
            index: j === 0 ? i + 1 : '',      // 动画序号
            elType,                          // 元素类型中文名
            animationEffect,                // 动画效果中文名
          })
        }
      }
      return animationSequence
    })

    // 计算属性：当前选中元素的动画信息
    const handleElementAnimation = computed(() => {
      const animations = currentSlideAnimations.value
      const animation = animations.filter(item => item.elId === handleElementId.value)
      return animation || []
    })

    // 删除元素动画
    const deleteAnimation = (id: string) => {
      const animations = currentSlideAnimations.value.filter(item => item.id !== id)
      slidesStore.updateSlide({ animations })
      addHistorySnapshot()
    }

    // 拖拽修改动画顺序后同步数据
    const handleDragEnd = (eventData: { newIndex: number; oldIndex: number }) => {
      const { newIndex, oldIndex } = eventData
      if (oldIndex === newIndex) return

      const animations: PPTAnimation[] = JSON.parse(JSON.stringify(currentSlideAnimations.value))
      const animation = animations[oldIndex]
      animations.splice(oldIndex, 1)
      animations.splice(newIndex, 0, animation)

      slidesStore.updateSlide({ animations })
      addHistorySnapshot()
    }

    // 执行动画预览
    const runAnimation = (elId: string, effect: string, duration: number) => {
      const elRef = document.querySelector(`#editable-element-${elId} [class^=editable-element-]`)
      if (elRef) {
        const animationName = `${ANIMATION_CLASS_PREFIX}${effect}`
        document.documentElement.style.setProperty('--animate-duration', `${duration}ms`)
        elRef.classList.add(`${ANIMATION_CLASS_PREFIX}animated`, animationName)

        const handleAnimationEnd = () => {
          document.documentElement.style.removeProperty('--animate-duration')
          elRef.classList.remove(`${ANIMATION_CLASS_PREFIX}animated`, animationName)
        }
        elRef.addEventListener('animationend', handleAnimationEnd, { once: true })
      }
    }

    // 修改元素动画持续时间
    const updateElementAnimationDuration = (id: string, duration: number) => {
      if (duration < 100 || duration > 5000) return

      const animations = currentSlideAnimations.value.map(item => {
        if (item.id === id) return { ...item, duration }
        return item
      })
      slidesStore.updateSlide({ animations })
      addHistorySnapshot()
    }

    // 修改触发方式
    const updateElementAnimationTrigger = (id: string, trigger: 'click' | 'meantime' | 'auto') => {
      const animations = currentSlideAnimations.value.map(item => {
        if (item.id === id) return { ...item, trigger }
        return item
      })
      slidesStore.updateSlide({ animations })
      addHistorySnapshot()
    }

    // 修改元素动画，并执行一次预览
    const updateElementAnimation = (type: AnimationType, effect: string) => {
      const animations = currentSlideAnimations.value.map(item => {
        if (item.id === handleAnimationId.value) return { ...item, type, effect }
        return item
      })
      slidesStore.updateSlide({ animations })
      animationPoolVisible.value = false
      addHistorySnapshot()

      const animationItem = currentSlideAnimations.value.find(item => item.elId === handleElementId.value)
      const duration = animationItem?.duration || ANIMATION_DEFAULT_DURATION

      runAnimation(handleElementId.value, effect, duration)
    }

    const handleAnimationId = ref('')
    
    // 添加元素动画，并执行一次预览
    const addAnimation = (type: AnimationType, effect: string) => {
      if (handleAnimationId.value) {
        updateElementAnimation(type, effect)
        return
      }

      const animations: PPTAnimation[] = JSON.parse(JSON.stringify(currentSlideAnimations.value))
      animations.push({
        id: nanoid(10),
        elId: handleElementId.value,
        type,
        effect,
        duration: ANIMATION_DEFAULT_DURATION,
        trigger: ANIMATION_DEFAULT_TRIGGER,
      })
      slidesStore.updateSlide({ animations })
      animationPoolVisible.value = false
      addHistorySnapshot()

      runAnimation(handleElementId.value, effect, ANIMATION_DEFAULT_DURATION)
    }

    // 动画选择面板可见性变化处理
    const popoverMaskHide = ref(false)
    const handlePopoverVisibleChange = (visible: boolean) => {
      if (visible) {
        // 动画选择面板打开600ms后再移除遮罩层，否则打开面板后迅速滑入鼠标预览会导致抖动
        setTimeout(() => popoverMaskHide.value = true, 600)
      }
      else popoverMaskHide.value = false
    }

    // 打开动画选择面板
    const openAnimationPool = (elementId: string) => {
      animationPoolVisible.value = true
      handleAnimationId.value = elementId
      handlePopoverVisibleChange(true)
    }

    return {
      tabs,                       // 动画类型选项卡
      activeTab,                  // 当前激活选项卡
      handleAnimationId,          // 当前编辑的动画ID
      handleElement,              // 当前选中的元素
      animationPoolVisible,       // 动画选择面板可见性
      animationSequence,          // 动画序列
      hoverPreviewAnimation,      // 鼠标悬停预览动画
      handleElementAnimation,     // 当前元素动画信息
      popoverMaskHide,            // 遮罩层隐藏状态
      animations: {               // 动画配置数据
        in: ENTER_ANIMATIONS,     // 入场动画
        out: EXIT_ANIMATIONS,     // 退场动画
        attention: ATTENTION_ANIMATIONS, // 强调动画
      },
      prefix: ANIMATION_CLASS_PREFIX, // 动画类名前缀
      addAnimation,               // 添加动画函数
      deleteAnimation,            // 删除动画函数
      handleDragEnd,              // 拖拽结束处理函数
      runAnimation,               // 预览动画函数
      updateElementAnimationDuration,  // 更新动画时长函数
      updateElementAnimationTrigger,   // 更新触发方式函数
      handlePopoverVisibleChange,      // 面板可见性变化处理
      openAnimationPool,          // 打开动画选择面板
    }
  },
})
</script>

<style lang="scss" scoped>
// 动画类型颜色变量
$inColor: #68a490;       // 入场动画颜色
$outColor: #d86344;      // 退场动画颜色
$attentionColor: #e8b76a; // 强调动画颜色

/* 元素动画面板主容器样式 */
.element-animation-panel {
  height: 100%;
  display: flex;
  flex-direction: column;      /* 垂直布局 */
}

/* 动画类型选项卡样式 */
.tabs {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  border-bottom: 1px solid $borderColor;  /* 底部边框 */
  margin-bottom: 20px;                   /* 下方间距 */
}

/* 单个选项卡样式 */
.tab {
  width: 33.33%;                        /* 平均分配宽度 */
  padding-bottom: 8px;                  /* 底部内边距 */
  border-bottom: 2px solid transparent; /* 底部透明边框 */
  text-align: center;                   /* 文字居中 */
  cursor: pointer;                      /* 鼠标指针 */

  /* 激活状态样式 */
  &.active {
    border-bottom: 2px solid $themeColor; /* 主题色底部边框 */
  }
  
  /* 入场动画激活状态 */
  &.in.active {
    border-bottom-color: $inColor;        /* 入场动画颜色 */
  }
  
  /* 退场动画激活状态 */
  &.out.active {
    border-bottom-color: $outColor;       /* 退场动画颜色 */
  }
  
  /* 强调动画激活状态 */
  &.attention.active {
    border-bottom-color: $attentionColor; /* 强调动画颜色 */
  }
}

/* 元素动画区域样式 */
.element-animation {
  height: 32px;                         /* 固定高度 */
  display: flex;
  align-items: center;
}

/* 添加动画按钮样式 */
.element-animation-btn {
  width: 100%;                          /* 全宽度 */
}

/* 配置项样式 */
.config-item {
  display: flex;
  align-items: center;

  & + .config-item {
    margin-top: 5px;                    /* 上方间距 */
  }
}

/* 提示文字样式 */
.tip {
  height: 32px;                         /* 固定高度 */
  display: flex;
  justify-content: center;
  align-items: center;
  font-style: italic;                   /* 斜体字 */
}

/* 动画池样式 */
.animation-pool {
  width: 400px;                         /* 固定宽度 */
  height: 500px;                        /* 固定高度 */
  overflow-y: auto;                     /* 垂直滚动 */
  overflow-x: hidden;                   /* 隐藏水平滚动 */
  font-size: 12px;                      /* 字体大小 */
  margin-right: -12px;                  /* 抵消右侧内边距 */
  position: relative;                   /* 相对定位 */

  /* 遮罩层样式 */
  .mask {
    @include absolute-0();              /* 全屏覆盖 */
  }

  /* 入场动画池样式 */
  &.in .type-title {
    border-left-color: $inColor;        /* 左边框颜色 */
    background-color: rgba($color: $inColor, $alpha: .15); /* 背景色 */
  }
  
  /* 退场动画池样式 */
  &.out .type-title {
    border-left-color: $outColor;       /* 左边框颜色 */
    background-color: rgba($color: $outColor, $alpha: .15); /* 背景色 */
  }
  
  /* 强调动画池样式 */
  &.attention .type-title {
    border-left-color: $attentionColor; /* 左边框颜色 */
    background-color: rgba($color: $attentionColor, $alpha: .15); /* 背景色 */
  }
}

/* 动画类型标题样式 */
.type-title {
  width: 100%;                          /* 全宽度 */
  font-size: 13px;                      /* 字体大小 */
  margin-bottom: 10px;                  /* 下方间距 */
  border-left: 4px solid #aaa;          /* 左边框 */
  background-color: #eee;               /* 背景色 */
  padding: 2px 0 2px 10px;             /* 内边距 */
}

/* 动画项容器样式 */
.pool-item-wrapper {
  @include flex-grid-layout();          /* 网格布局 */
}

/* 单个动画项样式 */
.pool-item {
  @include flex-grid-layout-children(4, 24%); /* 网格子项 */

  margin-bottom: 10px;                  /* 下方间距 */
  height: 40px;                         /* 固定高度 */
  line-height: 40px;                    /* 行高 */
  text-align: center;                   /* 文字居中 */
  cursor: pointer;                      /* 鼠标指针 */
}

/* 动画预览框样式 */
.animation-box {
  background-color: $lightGray;         /* 浅灰色背景 */
}

/* 动画序列容器样式 */
.animation-sequence {
  flex: 1;                             /* 自适应高度 */
  padding-right: 12px;                 /* 右侧内边距 */
  margin-right: -12px;                 /* 抵消右侧内边距 */

  @include overflow-overlay();          /* 自定义滚动条 */
}

/* 单个动画序列项样式 */
.sequence-item {
  border: 1px solid $borderColor;       /* 边框 */
  padding: 10px 6px;                   /* 内边距 */
  border-radius: $borderRadius;         /* 圆角 */
  margin-bottom: 8px;                  /* 下方间距 */
  transition: all .5s;                 /* 过渡动画 */

  /* 入场动画激活状态 */
  &.in.active {
    border-color: $inColor;             /* 边框颜色 */
  }
  
  /* 退场动画激活状态 */
  &.out.active {
    border-color: $outColor;            /* 边框颜色 */
  }
  
  /* 强调动画激活状态 */
  &.attention.active {
    border-color: $attentionColor;      /* 边框颜色 */
  }
  
  /* 激活状态样式 */
  &.active {
    height: auto;                       /* 自适应高度 */
  }

  /* 序列项主内容样式 */
  .sequence-content {
    display: flex;
    align-items: center;
    cursor: grab;                       /* 拖拽指针 */

    &:active {
      cursor: grabbing;                 /* 拖拽中指针 */
    }

    /* 序号样式 */
    .index {
      flex: 1;                          /* 自适应宽度 */
    }
    
    /* 文字内容样式 */
    .text {
      flex: 6;                          /* 6倍宽度 */
    }
    
    /* 操作按钮区域样式 */
    .handler {
      flex: 2;                          /* 2倍宽度 */
      font-size: 15px;                  /* 字体大小 */
      text-align: right;                /* 右对齐 */
    }
    
    /* 操作按钮样式 */
    .handler-btn {
      margin-left: 8px;                /* 左边距 */
      cursor: pointer;                  /* 鼠标指针 */
    }
  }
}
</style>