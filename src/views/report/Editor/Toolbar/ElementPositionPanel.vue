<template>
  <!-- 元素位置面板主容器 -->
  <div class="element-positopn-panel">
    <!-- 层级管理区域标题 -->
    <div class="title">{{setLangLabel('RP0001-WZ-2')}}：</div>
    <!-- 层级操作按钮组 -->
    <ButtonGroup class="row">
      <Button style="flex: 1;" @click="orderElement(handleElement, 'top')"><IconSendToBack class="btn-icon" />{{setLangLabel('RP0001-WZ-3')}}</Button>
      <Button style="flex: 1;" @click="orderElement(handleElement, 'bottom')"><IconBringToFrontOne class="btn-icon" />{{setLangLabel('RP0001-WZ-4')}}</Button>
    </ButtonGroup>
    <ButtonGroup class="row">
      <Button style="flex: 1;" @click="orderElement(handleElement, 'up')"><IconBringToFront class="btn-icon" />{{setLangLabel('RP0001-WZ-5')}}</Button>
      <Button style="flex: 1;" @click="orderElement(handleElement, 'down')"><IconSentToBack class="btn-icon" />{{setLangLabel('RP0001-WZ-6')}}</Button>
    </ButtonGroup>

    <!-- 分隔线 -->
    <Divider />

    <!-- 对齐操作区域标题 -->
    <div class="title">{{setLangLabel('RP0001-WZ-7')}}：</div>
    <!-- 水平对齐按钮组 -->
    <ButtonGroup class="row">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-16')">
        <Button style="flex: 1;" @click="alignElementToCanvas('left')"><IconAlignLeft /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-WZ-18')">
        <Button style="flex: 1;" @click="alignElementToCanvas('horizontal')"><IconAlignVertically /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-YS-18')">
        <Button style="flex: 1;" @click="alignElementToCanvas('right')"><IconAlignRight /></Button>
      </Tooltip>
    </ButtonGroup>
    <!-- 垂直对齐按钮组 -->
    <ButtonGroup class="row">
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-WZ-8')">
        <Button style="flex: 1;" @click="alignElementToCanvas('top')"><IconAlignTop /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-WZ-9')">
        <Button style="flex: 1;" @click="alignElementToCanvas('vertical')"><IconAlignHorizontally /></Button>
      </Tooltip>
      <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-WZ-10')">
        <Button style="flex: 1;" @click="alignElementToCanvas('bottom')"><IconAlignBottom /></Button>
      </Tooltip>
    </ButtonGroup>

    <!-- 分隔线 -->
    <Divider />

    <!-- 位置坐标输入区域 -->
    <div class="row">
      <div style="flex: 3;">{{setLangLabel('RP0001-WZ-1')}}：</div>
      <InputNumber :step="5" :value="left" @change="value => updateLeft(value)" style="flex: 4;" />
      <div style="flex: 1;"></div>
      <InputNumber :step="5" :value="top" @change="value => updateTop(value)" style="flex: 4;" />
    </div>
    <!-- 坐标标签 -->
    <div class="row">
      <div style="flex: 3;"></div>
      <div style="flex: 4;" class="label">X</div>
      <div style="flex: 1;"></div>
      <div style="flex: 4;" class="label">Y</div>
    </div>

    <!-- 尺寸设置区域（非线条元素） -->
    <template v-if="handleElement.type !== 'line'">
      <!-- 宽高设置行 -->
      <div class="row">
        <div style="flex: 3;">{{setLangLabel('RP0001-WZ-11')}}：</div>
        <InputNumber :min="minSize" :max="1500" :step="5" :value="width" @change="value => updateWidth(value)" style="flex: 4;" />
        <!-- 宽高比锁定按钮（仅图片、形状、音频元素显示） -->
        <template v-if="['image', 'shape', 'audio'].includes(handleElement.type)">
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="解除宽高比锁定" v-if="fixedRatio">
            <IconLock style="flex: 1;" class="icon-btn" @click="updateFixedRatio(false)" />
          </Tooltip>
          <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" title="宽高比锁定" v-else>
            <IconUnlock style="flex: 1;" class="icon-btn" @click="updateFixedRatio(true)" />
          </Tooltip>
        </template>
        <div style="flex: 1;" v-else></div>
        <InputNumber
          :min="minSize"
          :max="800"
          :step="5"
          :disabled="handleElement.type === 'text'"
          :value="height"
          @change="value => updateHeight(value)"
          style="flex: 4;"
        />
      </div>
      <!-- 宽高标签 -->
      <div class="row">
        <div style="flex: 3;"></div>
        <div style="flex: 4;" class="label">{{setLangLabel('RP0001-WZ-13')}}</div>
        <div style="flex: 1;"></div>
        <div style="flex: 4;" class="label">{{setLangLabel('RP0001-WZ-14')}}</div>
      </div>
    </template>

    <!-- 旋转角度设置区域（非线条、视频、音频元素） -->
    <template v-if="!['line', 'video', 'audio'].includes(handleElement.type)">
      <!-- 分隔线 -->
      <Divider />

      <!-- 旋转控制区域 -->
      <div class="row">
        <div style="flex: 3;">{{setLangLabel('RP0001-WZ-12')}}：</div>
        <!-- 逆时针旋转45度按钮 -->
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-WZ-19')">
          <IconRotate class="icon-btn" @click="updateRotate45('-')" style="flex: 2;" />
        </Tooltip>
        <!-- 顺时针旋转45度按钮 -->
        <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="setLangLabel('RP0001-WZ-20')">
          <IconRotate
            class="icon-btn"
            @click="updateRotate45('+')"
            :style="{
              flex: 2,
              transform: 'rotateY(180deg)',
            }"
          />
        </Tooltip>
        <div style="flex: 1;"></div>
        <InputNumber :min="-180" :max="180" :step="5" :value="rotate" @change="value => updateRotate(value)" style="flex: 4;" />
      </div>
    </template>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref, watch } from 'vue'
import { round } from 'lodash'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { MIN_SIZE } from '@/configs/element'
import useOrderElement from '@/hooks/report/useOrderElement'
import useAlignElementToCanvas from '@/hooks/report/useAlignElementToCanvas'
import useHistorySnapshot from '@/hooks/report/useHistorySnapshot'
import {Button} from 'ant-design-vue'
import ThumbnailSlide from "@/views/report/components/ThumbnailSlide/index.vue";

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

// 元素位置面板组件
export default defineComponent({
  name: 'element-positopn-panel',
  components: {
    'Button': Button,  // 按钮组件
  },
  setup() {
    // 使用 Pinia store 管理状态
    const slidesStore = useSlidesStore()
    const { handleElement, handleElementId } = storeToRefs(useMainStore())

    // 响应式数据：元素位置和尺寸属性
    const left = ref(0)         // 元素左侧坐标
    const top = ref(0)          // 元素顶部坐标
    const width = ref(0)        // 元素宽度
    const height = ref(0)       // 元素高度
    const rotate = ref(0)       // 元素旋转角度
    const fixedRatio = ref(false) // 是否锁定宽高比

    // 计算属性：元素的最小尺寸限制
    const minSize = computed(() => {
      if (!handleElement.value) return 20  // 默认最小尺寸20px
      return MIN_SIZE[handleElement.value.type] || 20  // 根据元素类型返回最小尺寸
    })

    // 监听选中元素变化，同步更新面板数据
    watch(handleElement, () => {
      if (!handleElement.value) return

      // 更新位置坐标
      left.value = round(handleElement.value.left, 1)  // 保留1位小数
      top.value = round(handleElement.value.top, 1)

      // 更新宽高比锁定状态
      fixedRatio.value = 'fixedRatio' in handleElement.value && !!handleElement.value.fixedRatio

      // 非线条元素更新尺寸和旋转角度
      if (handleElement.value.type !== 'line') {
        width.value = round(handleElement.value.width, 1)    // 保留1位小数
        height.value = round(handleElement.value.height, 1)  // 保留1位小数
        rotate.value = 'rotate' in handleElement.value && handleElement.value.rotate !== undefined 
          ? round(handleElement.value.rotate, 1) : 0  // 默认旋转角度为0
      }
    }, { deep: true, immediate: true })  // 深度监听，立即执行

    // 使用自定义Hook：元素层级管理
    const { orderElement } = useOrderElement()
    // 使用自定义Hook：元素对齐画布
    const { alignElementToCanvas } = useAlignElementToCanvas()

    // 使用历史快照管理
    const { addHistorySnapshot } = useHistorySnapshot()

    // 国际化语言
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    // 国际化语言设置函数
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    // 监听缓存变化，更新语言设置
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    // 更新元素位置的方法
    const updateLeft = (value: number) => {
      const props = { left: value }              // 设置左侧坐标
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()                      // 添加历史快照
    }
    const updateTop = (value: number) => {
      const props = { top: value }               // 设置顶部坐标
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()                      // 添加历史快照
    }

    // 更新元素尺寸的方法
    const updateWidth = (value: number) => {
      const props = { width: value }             // 设置元素宽度
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()                      // 添加历史快照
    }
    const updateHeight = (value: number) => {
      const props = { height: value }            // 设置元素高度
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()                      // 添加历史快照
    }
    const updateRotate = (value: number) => {
      const props = { rotate: value }            // 设置旋转角度
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()                      // 添加历史快照
    }

    // 更新宽高比锁定状态
    const updateFixedRatio = (value: boolean) => {
      const props = { fixedRatio: value }        // 设置是否锁定宽高比
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()                      // 添加历史快照
    }

    // 45度旋转控制（顺时针或逆时针）
    const updateRotate45 = (command: '+' | '-') => {
      let _rotate = Math.floor(rotate.value / 45) * 45  // 计算当前45度倍数
      if (command === '+') _rotate = _rotate + 45       // 顺时针旋转45度
      else if (command === '-') _rotate = _rotate - 45  // 逆时针旋转45度

      // 限制旋转角度范围
      if (_rotate < -180) _rotate = -180
      if (_rotate > 180) _rotate = 180

      const props = { rotate: _rotate }           // 设置新的旋转角度
      slidesStore.updateElement({ id: handleElementId.value, props })
      addHistorySnapshot()                      // 添加历史快照
    }

    return {
      handleElement,                          // 当前选中的元素
      orderElement,                           // 层级管理函数
      alignElementToCanvas,                   // 对齐函数
      left,                                   // 左侧坐标
      top,                                    // 顶部坐标
      width,                                  // 元素宽度
      height,                                 // 元素高度
      rotate,                                 // 旋转角度
      fixedRatio,                             // 宽高比锁定状态
      minSize,                                // 最小尺寸限制
      updateLeft,                             // 更新左侧坐标
      updateTop,                              // 更新顶部坐标
      updateWidth,                            // 更新宽度
      updateHeight,                           // 更新高度
      updateRotate,                           // 更新旋转角度
      updateFixedRatio,                       // 更新宽高比锁定
      updateRotate45,                         // 45度旋转控制
      setLangLabel                           // 国际化标签函数
    }
  },
})
</script>

<style lang="scss" scoped>
/* 行布局容器样式 */
.row {
  width: 100%;                              /* 全宽度 */
  display: flex;                            /* 弹性布局 */
  align-items: center;                      /* 垂直居中对齐 */
  margin-bottom: 10px;                      /* 下方间距 */
}

/* 标题样式 */
.title {
  margin-bottom: 10px;                      /* 下方间距 */
}

/* 标签文字样式 */
.label {
  text-align: center;                       /* 文字居中对齐 */
}

/* 按钮图标样式 */
.btn-icon {
  margin-right: 3px;                        /* 右边距 */
}

/* 图标按钮样式 */
.icon-btn {
  cursor: pointer;                          /* 鼠标指针 */
}
</style>