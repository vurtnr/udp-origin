<template>
  <!-- 图片预览组件：使用Element Plus的el-image组件实现 -->
  <el-image 
    :src="`${realSrc}`" 
    fit="cover" 
    :style="`width:${realWidth};height:${realHeight};`" 
    :preview-src-list="realSrcList" 
    preview-teleported>
    <!-- 错误插槽：当图片加载失败时显示 -->
    <template #error>
      <div class="image-slot">
        <el-icon><picture-filled /></el-icon>
      </div>
    </template>
  </el-image>
</template>

<script setup lang="ts">
// 导入Vue组合式API
import { computed } from 'vue'
// 导入Element Plus的图标
import { PictureFilled } from '@element-plus/icons-vue'

// 定义组件属性
const props = defineProps({
    /**
     * 图片源地址，可以是单个地址或多个地址（用逗号分隔）
     */
    src: {
        type: String,
        default: ""
    },
    /**
     * 图片宽度
     */
    width: {
        type: [Number, String],
        default: ""
    },
    /**
     * 图片高度
     */
    height: {
        type: [Number, String],
        default: ""
    }
});

/**
 * 计算属性：获取实际显示的图片源地址
 * 如果src包含多个地址（用逗号分隔），则只取第一个
 */
const realSrc = computed(() => {
    if (!props.src) {
        return;
    }
    let real_src = props.src.split(",")[0];
    return real_src;
});

/**
 * 计算属性：获取图片预览列表
 * 将src按逗号分隔转换为数组，用于图片预览功能
 */
const realSrcList = computed(() => {
    if (!props.src) {
        return;
    }
    let real_src_list = props.src.split(",");
    let srcList:string[] = [];
    real_src_list.forEach(item => {
        return srcList.push(item);
    });
    return srcList;
});

/**
 * 计算属性：获取实际显示的图片宽度
 * 如果width是数字类型，则转换为像素单位
 */
const realWidth = computed(() =>
    typeof props.width == "string" ? props.width : `${props.width}px`
);

/**
 * 计算属性：获取实际显示的图片高度
 * 如果height是数字类型，则转换为像素单位
 */
const realHeight = computed(() =>
    typeof props.height == "string" ? props.height : `${props.height}px`
);
</script>

<style lang="scss" scoped>
/* 图片预览组件样式 */
.el-image {
  border-radius: 5px; /* 圆角 */
  background-color: #ebeef5; /* 背景色 */
  box-shadow: 0 0 5px 1px #ccc; /* 阴影效果 */
  
  /* 图片内部样式 */
  :deep(.el-image__inner) {
    transition: all 0.3s; /* 过渡效果 */
    cursor: pointer; /* 鼠标指针样式 */
    
    /* 悬停效果：放大图片 */
    &:hover {
      transform: scale(1.2);
    }
  }
  
  /* 图片加载失败时的插槽样式 */
  :deep(.image-slot) {
    display: flex; /* Flex布局 */
    justify-content: center; /* 水平居中 */
    align-items: center; /* 垂直居中 */
    width: 100%; /* 宽度100% */
    height: 100%; /* 高度100% */
    color: #909399; /* 图标颜色 */
    font-size: 30px; /* 图标大小 */
  }
}
</style>
