<template>
  <!-- 移动端视图容器组件 -->
  <div class="mobile" ref="mobileRef">
    <!-- 移动端使用提示警告框，提醒用户移动设备仅支持预览模式 -->
    <Alert class="tip" message="注意" description="移动设备下仅支持预览，请在PC上进行编辑" type="warning" closable show-icon />
    <!-- 缩略图列表容器，显示所有幻灯片的缩略图 -->
    <div class="thumbnail-list">
      <!-- 缩略图项，循环渲染每个幻灯片的缩略图 -->
      <div class="thumbnail-item" v-for="(slide, index) in slides" :key="slide.id">
        <!-- 缩略图幻灯片组件，传递幻灯片数据、尺寸和可见性设置 -->
        <ThumbnailSlide :slide="slide" :size="slideWidth" :visible="index < slidesLoadLimit" />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// 导入Vue 3 Composition API相关函数
import { defineComponent, onMounted, ref } from 'vue'
// 导入Pinia状态管理工具
import { storeToRefs } from 'pinia'
// 导入幻灯片相关的Pinia store
import { useSlidesStore } from '@/store/report'
// 导入加载幻灯片的自定义Hook
import useLoadSlides from '@/hooks/report/useLoadSlides'

// 导入缩略图幻灯片组件
import ThumbnailSlide from '@/views/report/components/ThumbnailSlide/index.vue'

// 定义Vue组件配置对象
export default defineComponent({
  name: 'thumbnails',  // 组件名称（注意：虽然文件名为Mobile，但组件名保持为thumbnails）
  // 注册子组件
  components: {
    ThumbnailSlide,
  },
  // 组件的Composition API逻辑
  setup() {
    // 使用storeToRefs获取slidesStore中的slides响应式数据
    const { slides } = storeToRefs(useSlidesStore())

    // 获取幻灯片加载限制的自定义Hook
    const { slidesLoadLimit } = useLoadSlides()

    // 移动端容器元素的引用（用于获取容器宽度）
    const mobileRef = ref<HTMLElement>()
    // 幻灯片缩略图的宽度（根据容器宽度动态计算）
    const slideWidth = ref(0)

    // 组件挂载时的生命周期钩子
    onMounted(() => {
      // 检查容器元素是否存在
      if (!mobileRef.value) return
      // 计算并设置缩略图宽度（容器宽度减去10像素的边距）
      slideWidth.value = mobileRef.value.clientWidth - 10
    })

    // 返回模板中需要使用的响应式数据
    return {
      slides,              // 幻灯片数据列表
      slidesLoadLimit,     // 幻灯片加载限制数量
      mobileRef,           // 移动端容器元素的引用
      slideWidth,          // 缩略图宽度
    }
  },
})
</script>

<style lang="scss" scoped>
/* 移动端视图容器样式 */
.mobile {
  height: 100%;                    /* 高度100%，占满父容器 */
  overflow: auto;                  /* 内容超出时显示滚动条 */
  background-color: #f9f9f9;       /* 设置浅灰色背景 */
}

/* 提示警告框样式 */
.tip {
  position: fixed;                 /* 固定定位，始终显示在页面顶部 */
  top: 0;                          /* 距离顶部0像素 */
  left: 0;                         /* 距离左侧0像素 */
  right: 0;                        /* 距离右侧0像素 */
  z-index: 99;                     /* 设置高层级，确保在其他内容之上 */
}

/* 缩略图列表容器样式 */
.thumbnail-list {
  padding: 10px;                   /* 设置10像素的内边距 */
}

/* 缩略图项样式 */
.thumbnail-item {
  display: flex;                   /* 使用flexbox布局 */
  justify-content: center;         /* 水平居中对齐 */
  align-items: center;             /* 垂直居中对齐 */
  box-shadow: 0 0 15px 0 rgba(0, 0, 0, 0.1);  /* 添加阴影效果 */

  /* 相邻缩略图项之间的间距 */
  & + .thumbnail-item {
    margin-top: 10px;              /* 与上一个缩略图项的间距为10像素 */
  }
}
</style>