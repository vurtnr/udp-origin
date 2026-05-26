<template>
  <!-- 链接对话框主容器 - 为元素添加超链接功能，支持网页链接和幻灯片链接 -->
  <div class="link-dialog">
    <!-- 标签页切换区域 - 用于在网页链接和幻灯片链接之间切换 -->
    <div class="tabs">
      <div
        class="tab"
        :class="{ 'active': type === tab.key }"
        v-for="tab in tabs"
        :key="tab.key"
        @click="type = tab.key"
      >{{tab.label}}</div>
    </div>

    <!-- 网页链接输入框 - 在选择网页链接类型时显示 -->
    <Input
      class="input"
      v-if="type === 'web'"
      v-model:value="address"
      placeholder="请输入网页链接地址"
    />

    <!-- 幻灯片选择器 - 在选择幻灯片链接类型时显示 -->
    <Select
      class="input"
      v-if="type === 'slide'"
      v-model:value="slideId"
    >
      <SelectOption v-for="(slide, index) in slides" :key="slide.id" :value="slide.id">页面 {{index + 1}}</SelectOption>
    </Select>

    <!-- 幻灯片预览区域 - 在选择幻灯片链接时显示选中幻灯片的预览 -->
    <div class="preview" v-if="type === 'slide' && selectedSlide">
      <div>预览：</div>
      <ThumbnailSlide class="thumbnail" :slide="selectedSlide" :size="490" />
    </div>

    <!-- 操作按钮区域 - 取消和确认按钮 -->
    <div class="btns">
      <Button @click="close()" style="margin-right: 10px;">取消</Button>
      <Button type="primary" @click="save()">确认</Button>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore, useSlidesStore } from '@/store/report'
import { PPTElementLink } from '@/types/report/slides'
import useLink from '@/hooks/report/useLink'
import ThumbnailSlide from '@/views/report/components/ThumbnailSlide/index.vue'
import {Input,Button, Divider, Popover, RadioGroup, Select, Slider, Switch,InputNumber,Drawer,Dropdown,Menu} from "ant-design-vue";

// 链接类型定义
type TypeKey = 'web' | 'slide'

// 标签页项接口定义
interface TabItem {
  key: TypeKey;     // 标签页键值
  label: string;    // 标签页显示文本
}

export default defineComponent({
  name: 'link-dialog',
  emits: ['close'],  // 关闭对话框事件
  components: {
    ThumbnailSlide,  // 幻灯片缩略图组件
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
    'Menu':Menu,
    'Input':Input
  },
  setup(props, { emit }) {
    // 获取当前处理的元素
    const { handleElement } = storeToRefs(useMainStore())
    // 获取所有幻灯片数据
    const { slides } = storeToRefs(useSlidesStore())

    // 当前选择的链接类型（默认为网页链接）
    const type = ref<TypeKey>('web')
    // 网页链接地址
    const address = ref('')
    // 选中的幻灯片ID
    const slideId = ref('')

    // 初始化时设置为第一张幻灯片
    slideId.value = slides.value[0].id

    // 计算选中的幻灯片对象
    const selectedSlide = computed(() => {
      if (!slideId.value) return null

      return slides.value.find(item => item.id === slideId.value) || null
    })

    // 定义标签页配置
    const tabs: TabItem[] = [
      { key: 'web', label: '网页链接' },
      { key: 'slide', label: '幻灯片页面' },
    ]

    // 使用链接设置Hook
    const { setLink } = useLink()

    // 组件挂载时初始化数据
    onMounted(() => {
      // 如果当前元素已有链接设置，则加载到对话框中
      if (handleElement.value?.link) {
        if (handleElement.value.link.type === 'web') address.value = handleElement.value.link.target
        else if (handleElement.value.link.type === 'slide') slideId.value = handleElement.value.link.target

        // 设置当前激活的标签页
        type.value = handleElement.value.link.type
      }
    })

    // 关闭对话框方法
    const close = () => emit('close')

    // 保存链接设置方法
    const save = () => {
      // 创建链接对象
      const link: PPTElementLink = {
        type: type.value,
        target: type.value === 'web' ? address.value : slideId.value,
      }
      
      // 如果有当前处理的元素，则设置链接
      if (handleElement.value) {
        const success = setLink(handleElement.value, link)
        // 设置成功时关闭对话框，失败时清空输入
        if (success) close()
        else address.value = ''
      }
    }

    // 返回模板中使用的数据和方法
    return {
      slides,           // 所有幻灯片数据
      tabs,             // 标签页配置
      type,             // 当前链接类型
      address,          // 网页链接地址
      slideId,          // 选中的幻灯片ID
      selectedSlide,    // 选中的幻灯片对象
      close,            // 关闭对话框方法
      save,             // 保存链接方法
    }
  },
})
</script>

<style lang="scss" scoped>
// 标签页容器样式 - 水平布局，底部边框，底部边距
.tabs {
  display: flex;
  justify-content: flex-start;  // 左对齐布局
  align-items: center;          // 垂直居中对齐
  border-bottom: 1px solid $borderColor;  // 底部边框
  margin-bottom: 20px;          // 底部外边距
}

// 标签页样式 - 内边距，底部边框，鼠标指针
.tab {
  padding: 0 10px 8px;          // 标签页内边距
  border-bottom: 2px solid transparent;  // 底部透明边框
  cursor: pointer;              // 鼠标指针样式

  // 激活状态样式 - 底部边框变为主题色
  &.active {
    border-bottom: 2px solid $themeColor;
  }
}

// 输入框样式 - 宽度100%，固定高度
.input {
  width: 100%;                  // 宽度占满容器
  height: 32px;                 // 固定高度
}

// 预览区域样式 - 顶部边距
.preview {
  margin-top: 12px;             // 顶部外边距
}

// 缩略图样式 - 边框轮廓，顶部边距
.thumbnail {
  outline: 1px solid rgba($color: $themeColor, $alpha: .15);  // 主题色15%透明度边框
  margin-top: 5px;              // 顶部外边距
}

// 按钮区域样式 - 顶部边距，右对齐
.btns {
  margin-top: 20px;             // 顶部外边距
  text-align: right;            // 文字右对齐
}
</style>