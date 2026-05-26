<template>
  <!-- 详情卡片容器：用于展示资产详情页面顶部信息 -->
  <div class="detail-card">
    <!-- 描述列表组件：根据列数自适应布局 -->
    <el-descriptions :column="num">
      <!-- 标题插槽：显示资产基本信息 -->
      <template #title>
        <p>
          <!-- 资产名称：支持HTML渲染（可能包含术语替换） -->
          <span v-if="dataSource.name" v-html="replaceTermImgSrc(dataSource.name)" />
          
          <!-- 资产编码：非术语库类型显示 -->
          <span v-if="type !== 11">[{{ dataSource.code }}]</span>
          
          <!-- 英文名：术语库类型显示 -->
          <span v-if="type === 11">[{{ dataSource.ename }}]</span>
          
          <!-- 资产类型标签：根据资产类型动态生成样式和文本 -->
          <span :class="['assets-classes-tag', useGenerateTagProps(type).className]">{{ useGenerateTagProps(type).label }}</span>
          
          <!-- 术语库特殊标识：仅术语库类型显示 -->
          <template v-if="type === 14">
            <!-- 外部术语库标识 -->
            <span v-if="dataSource.flag === '外部术语库'" class="term-bank is-external" />
            <!-- 集团术语库标识 -->
            <span v-if="dataSource.flag === '集团术语库'" class="term-bank is-bloc" />
            <!-- 国标术语库标识 -->
            <span v-if="dataSource.flag === '国标术语库'" class="term-bank is-national-standard" />
            <!-- 集团中英库标识 -->
            <span v-if="dataSource.flag === '集团中英库'" class="term-bank is-bloc-lang" />
          </template>
          
          <!-- 主数据标识：主数据资产显示 -->
          <template v-if="type === 10">
            <span v-if="dataSource.masterData === '1'" class="is-master-data" />
          </template>
        </p>
        
        <!-- 收藏操作区域：未收藏状态显示 -->
        <p v-if="!flag">
          <!-- 收藏按钮：点击触发收藏操作 -->
          <span @click="handleCollect">
            <svg-icon icon-class="add-favorites" />
            <el-button link>添加收藏</el-button>
          </span>
          <!-- 更新时间：显示更新时间信息 -->
          <span class="update-time" v-if="showTime"
            ><svg-icon icon-class="refresh-line" /><span style="vertical-align: middle;">{{ dataSource.updDate }}</span></span
          >
        </p>
        
        <!-- 取消收藏区域：已收藏状态显示 -->
        <p @click="handleCelCollect" v-if="flag">
          <!-- 取消收藏按钮：点击触发取消收藏操作 -->
          <svg-icon icon-class="cancel-favorites" />
          <el-button link>已收藏</el-button>
          <!-- 更新时间：显示更新时间信息 -->
          <span class="update-time" v-if="showTime"
            ><svg-icon icon-class="refresh-line" /><span style="vertical-align: middle;">{{ dataSource.updDate }}</span></span
          >
        </p>
      </template>
      
      <!-- 默认插槽：用于展示额外的描述信息 -->
      <slot></slot>
    </el-descriptions>
  </div>
</template>

<script setup>
// 导入工具函数和API接口
import { replaceTermImgSrc } from '@/utils'                    // 术语替换工具函数
import { addCollect, cancelCollect } from '@/api/assetsDir';   // 收藏相关API接口
import { useGenerateTagProps } from '@/hooks/useAssetsClasses'; // 资产类型标签生成Hook

/**
 * 组件props定义：接收父组件传递的数据
 */
const props = defineProps({
  // 数据源对象：包含资产详细信息
  dataSource: {
    default: ''
  },
  
  // 是否显示更新时间
  showTime: {
    type: Boolean,
    default: false,
  },
  
  // 资产ID：收藏操作的必要参数
  id: {
    type: String,
    required: true,
    default: '',
  },
  
  // 资产类型：用于确定显示方式和标签样式
  type: {
    type: Number,
    required: true,
    default: 0,
  },
  
  // 描述列表列数：控制布局宽度
  num: {
    type: Number,
    default: 2,
  }
})

/**
 * 组件事件定义：向父组件发送事件
 */
const emit = defineEmits(['getDetail']);

/**
 * 收藏状态计算属性
 * 根据数据源中的ifCollection字段判断是否已收藏
 * @returns boolean - 是否已收藏
 */
const flag = computed(() => {
  return props.dataSource.ifCollection;
})

/**
 * 收藏操作处理函数
 * 执行添加收藏的业务逻辑
 */
const handleCollect = () => {
  // 构建请求参数
  const data = {
    assetsId: props.id
  };
  
  // 调用添加收藏API
  addCollect(data).then(res => {
    if(res.code == 200) {
      // 通知父组件刷新详情数据
      emit("getDetail");
      
      // 显示成功消息
      ElMessage({
        message: res.msg,
        type: 'success'
      });
    }
  })
}

/**
 * 取消收藏操作处理函数
 * 执行取消收藏的业务逻辑
 */
const handleCelCollect = () => {
  // 构建请求参数
  const data = {
    assetsId: props.id
  };
  
  // 调用取消收藏API
  cancelCollect(data.assetsId).then(res => {
    if(res.code == 200) {
      // 通知父组件刷新详情数据
      emit("getDetail");
      
      // 显示成功消息
      ElMessage({
        message: res.msg,
        type: 'success'
      });
    }
  })
}
</script>

<style lang="scss" scoped>
/* 详情卡片主容器样式 */
.detail-card {
  position: relative;
  z-index: 20;
  // 最小高度设置（已注释）
  //min-height: 280px;
  height: 245px;                    // 固定高度
  margin: -1px -100px 0;           // 负边距用于全宽布局
  padding: 15px 100px;              // 内边距
  background-image: url(../../../assets/images/detail-bg.png);  // 背景图片
  background-size: 110% 100%;       // 背景图片尺寸
  background-repeat: no-repeat;     // 背景图片不重复
  
  /* 描述列表表格样式 */
  :deep(.el-descriptions__table) {
    width: 68%;                     // 表格宽度占容器68%
  }
  
  /* 两列布局样式 */
  &.column-2 {
    :deep(.el-descriptions__cell) {
      width: 50%;                   // 每个单元格占50%宽度
      vertical-align: top;          // 顶部对齐
    }
  }
  
  /* 三列布局样式 */
  &.column-3 {
    :deep(.el-descriptions__cell) {
      width: 33.33%;                // 每个单元格占33.33%宽度
      vertical-align: top;          // 顶部对齐
    }
  }
}

/* 描述列表样式 */
.el-descriptions {
  /* 标题区域样式 */
  .el-descriptions__title {
    /* 第一行样式：资产名称和标签 */
    >p:first-child {
      position: relative;
      display: flex;
      align-items: center;          // 垂直居中对齐
      margin: 0;                    // 移除默认边距
      font-size: 28px;              // 大字体
      color: #000;                  // 黑色文字
      
      /* 名称和标签样式 */
      >span {
        position: unset;            // 重置定位
        margin-left: 10px;          // 左边距
        
        /* 第一个元素无左边距 */
        &:first-child {
          margin-left: 0;
        }
      }
      
      /* 术语库标识样式（已注释） */
      // .term-bank {
      //   margin-right: 0;
      // }
    }
    
    /* 第二行样式：操作按钮和更新时间 */
    >p:last-child {
      margin: 8px 0 5px;            // 上下边距
      color: #0070ff;               // 蓝色文字
      
      /* SVG图标样式 */
      .svg-icon {
        vertical-align: middle;     // 垂直居中
        margin-right: 5px;          // 右边距
        font-size: 20px;            // 图标大小
      }
      
      /* 链接按钮样式 */
      .el-button.is-link {
        margin-bottom: -2px;        // 底部对齐微调
        font-size: 14px;            // 按钮字体大小
        color: #0070ff;             // 蓝色文字
      }
      
      /* 更新时间样式 */
      .update-time {
        margin-bottom: -3px;        // 底部对齐微调
        line-height: 20px;          // 行高
        font-size: 14px;            // 字体大小
        font-weight: 200;           // 细体字
        font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC'; // 字体族
        color: #666;                // 灰色文字
        
        /* 图标样式 */
        .svg-icon {
          margin: 0 10px 0 20px;    // 左右边距
          font-size: 16px;          // 图标大小
        }
      }
    }
  }
  
  /* 描述列表主体样式 */
  :deep(.el-descriptions__body) {
    background-color: transparent;  // 透明背景
  }
  
  /* 标签样式 */
  :deep(.el-descriptions__label) {
    display: inline-block;          // 内联块元素
    max-width: 115px;              // 最大宽度
    margin-right: 10px;            // 右边距
    font-size: 14px;               // 字体大小
    color: #333;                   // 深灰色文字
  }
  
  /* 内容样式 */
  :deep(.el-descriptions__content) {
    display: inline-block;          // 内联块元素
    width: calc(100% - 125px);     // 宽度计算
    vertical-align: top;           // 顶部对齐
    font-size: 14px;               // 字体大小
    color: #666;                   // 灰色文字
    
    /* 主要链接按钮样式 */
    .el-button--primary.is-link {
      font-size: 14px;             // 字体大小
    }
  }
  
  /* 描述列表主体边距 */
  :deep(.el-descriptions__body) {
    margin: 20px 0;                // 上下边距
  }
  
  /* 单元格样式 */
  .el-descriptions__cell {
    padding-bottom: 15px;          // 底部内边距
  }
}
</style>