<template>
  <!-- 详情卡片组件主容器 -->
  <div class="detail-card">
    <!-- 资产详情描述列表 -->
    <el-descriptions :column="num">
      <!-- 自定义标题区域 -->
      <template #title>
        <p>
          <!-- 资产名称 -->
          <span v-if="dataSource.name" v-html="replaceTermImgSrc(dataSource.name)" />
          <!-- 资产代码（非业务术语类型） -->
          <span v-if="type !== 11">[{{ dataSource.code }}]</span>
          <!-- 英文名称（业务术语类型） -->
          <span v-if="type === 11">[{{ dataSource.ename }}]</span>
          <!-- 资产类型标签 -->
          <span :class="['assets-classes-tag', useGenerateTagProps(type).className]">{{ useGenerateTagProps(type).label }}</span>
          
          <!-- 业务术语库标签（业务术语类型） -->
          <template v-if="type === 14">
            <span v-if="dataSource.flag === '外部术语库'" class="term-bank is-external" />
            <span v-if="dataSource.flag === '集团术语库'" class="term-bank is-bloc" />
            <span v-if="dataSource.flag === '国标术语库'" class="term-bank is-national-standard" />
            <span v-if="dataSource.flag === '集团中英库'" class="term-bank is-bloc-lang" />
          </template>
          
          <!-- 主数据标识（数据标准类型） -->
          <template v-if="type === 10">
            <span v-if="dataSource.masterData === '1'" class="is-master-data" />
          </template>
        </p>
        
        <!-- 未收藏状态 -->
        <p v-if="!flag">
          <!-- 添加收藏按钮 -->
          <span @click="handleCollect">
            <svg-icon icon-class="add-favorites" />
            <el-button link>添加收藏</el-button>
          </span>
          <!-- 更新时间 -->
          <span class="update-time" v-if="showTime"
            ><svg-icon icon-class="refresh-line" /><span style="vertical-align: middle;">{{ dataSource.updDate }}</span></span
          >
        </p>
        
        <!-- 已收藏状态 -->
        <p @click="handleCelCollect" v-if="flag">
          <!-- 取消收藏按钮 -->
          <svg-icon icon-class="cancel-favorites" />
          <el-button link>已收藏</el-button>
          <!-- 更新时间 -->
          <span class="update-time" v-if="showTime"
            ><svg-icon icon-class="refresh-line" /><span style="vertical-align: middle;">{{ dataSource.updDate }}</span></span
          >
        </p>
      </template>
      
      <!-- 插槽：用于插入详情内容 -->
      <slot></slot>
    </el-descriptions>
  </div>
</template>
<script setup>
// 导入工具函数 - 替换术语中的图片路径
import { replaceTermImgSrc } from '@/utils'
// 导入 API 接口 - 添加收藏和取消收藏
import { addCollect, cancelCollect } from '@/api/assetsDir'
// 导入钩子函数 - 生成资产类型标签属性
import { useGenerateTagProps } from '@/hooks/useAssetsClasses'
// 导入 Vue 响应式 API
import { computed } from 'vue'
// 导入 Element Plus 消息组件
import { ElMessage } from 'element-plus'

// 定义组件属性
const props = defineProps({
  // 数据源
  dataSource: {
    default: ''
  },
  // 是否显示更新时间
  showTime: {
    type: Boolean,
    default: false,
  },
  // 资产ID
  id: {
    type: String,
    required: true,
    default: '',
  },
  // 资产类型
  type: {
    type: Number,
    required: true,
    default: 0,
  },
  // 描述列表的列数
  num: {
    type: Number,
    default: 2,
  }
})

// 定义组件事件
const emit = defineEmits(['getDetail'])

// 计算属性：是否已收藏
const flag = computed(() => {
  return props.dataSource.ifCollection
})

/**
 * 添加收藏
 */
const handleCollect = () => {
  // 构建请求参数
  const data = {
    assetsId: props.id
  }
  
  // 调用添加收藏 API
  addCollect(data).then(res => {
    if(res.code == 200) {
      // 触发获取详情事件，刷新数据
      emit("getDetail")
      // 显示成功消息
      ElMessage({
        message: res.msg,
        type: 'success'
      })
    }
  })
}

/**
 * 取消收藏
 */
const handleCelCollect = () => {
  // 构建请求参数
  const data = {
    assetsId: props.id
  }
  
  // 调用取消收藏 API
  cancelCollect(data.assetsId).then(res => {
    if(res.code == 200) {
      // 触发获取详情事件，刷新数据
      emit("getDetail")
      // 显示成功消息
      ElMessage({
        message: res.msg,
        type: 'success'
      })
    }
  })
}
</script>
<style lang="scss" scoped>
// 详情卡片容器样式
.detail-card {
  position: relative; // 相对定位
  z-index: 20; // 层级
  //min-height: 280px; // 最小高度（已注释）
  height: 245px; // 固定高度
  margin: -1px -100px 0; // 外边距
  padding: 15px 100px; // 内边距
  background-image: url(../../../assets/images/detail-bg.png); // 背景图片
  background-size: 110% 100%; // 背景图片大小
  background-repeat: no-repeat; // 背景图片不重复
  
  // 描述列表表格样式
  :deep(.el-descriptions__table) {
    width: 68%; // 表格宽度
  }
  
  // 2列布局样式
  &.column-2 {
    :deep(.el-descriptions__cell) {
      width: 50%; // 单元格宽度
      vertical-align: top; // 垂直对齐方式
    }
  }
  
  // 3列布局样式
  &.column-3 {
    :deep(.el-descriptions__cell) {
      width: 33.33%; // 单元格宽度
      vertical-align: top; // 垂直对齐方式
    }
  }
}

// 描述列表组件样式
.el-descriptions {
  // 标题区域样式
  .el-descriptions__title {
    // 第一个段落（资产名称和代码）
    >p:first-child {
      position: relative; // 相对定位
      display: flex; // 弹性布局
      align-items: center; // 垂直居中
      margin: 0; // 外边距
      font-size: 28px; // 字体大小
      color: #000; // 文字颜色
      
      // 内部 span 元素样式
      >span {
        position: unset; // 取消定位
        margin-left: 10px; // 左侧外边距
        
        // 第一个 span 元素（资产名称）
        &:first-child {
          margin-left: 0; // 左侧外边距为0
        }
      }
      
      // 术语库标签样式（已注释）
      // .term-bank {
      //   margin-right: 0;
      // }
    }
    
    // 第二个段落（收藏按钮和更新时间）
    >p:last-child {
      margin: 8px 0 5px; // 外边距
      color: #1e62ff; // 文字颜色
      
      // SVG 图标样式
      .svg-icon {
        vertical-align: middle; // 垂直对齐方式
        margin-right: 5px; // 右侧外边距
        font-size: 20px; // 字体大小
      }
      
      // 链接按钮样式
      .el-button.is-link {
        margin-bottom: -2px; // 底部外边距
        font-size: 14px; // 字体大小
        color: #1e62ff; // 文字颜色
      }
      
      // 更新时间样式
      .update-time {
        margin-bottom: -3px; // 底部外边距
        line-height: 20px; // 行高
        font-size: 14px; // 字体大小
        font-weight: 200; // 字体粗细
        font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC'; // 字体
        color: #666; // 文字颜色
        
        // 更新时间内的 SVG 图标
        .svg-icon {
          margin: 0 10px 0 20px; // 外边距
          font-size: 16px; // 字体大小
        }
      }
    }
  }
  
  // 描述列表主体样式
  :deep(.el-descriptions__body) {
    background-color: transparent; // 透明背景
  }
  
  // 描述列表标签样式
  :deep(.el-descriptions__label) {
    display: inline-block; // 行内块级
    max-width: 115px; // 最大宽度
    margin-right: 10px; // 右侧外边距
    font-size: 14px; // 字体大小
    color: #333; // 文字颜色
  }
  
  // 描述列表内容样式
  :deep(.el-descriptions__content) {
    display: inline-block; // 行内块级
    width: calc(100% - 125px); // 宽度（减去标签宽度和间距）
    vertical-align: top; // 垂直对齐方式
    font-size: 14px; // 字体大小
    color: #666; // 文字颜色
    
    // 内容中的主要链接按钮
    .el-button--primary.is-link {
      font-size: 14px; // 字体大小
    }
  }
  
  // 描述列表主体外边距
  :deep(.el-descriptions__body) {
    margin: 20px 0; // 上下外边距
  }
  
  // 描述列表单元格样式
  .el-descriptions__cell {
    padding-bottom: 15px; // 底部内边距
  }
}
</style>
