<template>
  <!-- 审批列表组件主容器 -->
  <div class="img-box">
    <!-- 组件标题 -->
    <p>{{ getLangLabel('DATA-WGY-WORKBENCH-054') }}</p>
    
    <!-- 审批流程展示区域 -->
    <div class="show-hide-btn">
      <!-- Element Plus步骤条组件：根据完成的审批节点数量设置激活状态 -->
      <el-steps :active="dataSource.filter(item => item.finishTime).length" align-center>
        <!-- 遍历审批流程节点 -->
        <el-step v-for="value in dataSource" :key="value.nodeId">
          <!-- 自定义图标插槽：显示审批状态 -->
          <template #icon>
            <el-radio-group :model-value="value.finishTime? '1': '0'">
              <el-radio value="1" size="large"></el-radio>
            </el-radio-group>
          </template>
          
          <!-- 标题插槽：显示时间信息 -->
          <template #title>
            <span class="font">{{value.finishTime||value.createTime}}</span>
          </template>
          
          <!-- 描述插槽：显示审批状态和审批人信息 -->
          <template #description>
            <div class="font">{{value.status}}</div>
            <el-tag type="info">{{value.userName}} {{ value.userCode }}</el-tag>
          </template>
        </el-step>
      </el-steps>
    </div>
  </div>
</template>
<script setup>
// 导入语言配置Hook
import useLanguage from "@/configs/language";

// 获取语言标签函数
const { getLangLabel } = useLanguage();

// 定义组件接收的props参数
const props = defineProps({
  // 审批数据源数组，包含审批流程节点信息
  dataSource: {
    default: []
  },
})

// 审批状态单选值（已注释，未使用）
const radio1 = ref('1')

/**
 * 收藏功能（已注释，未使用）
 * 添加资产到收藏列表
 */
const handleCollect = () => {
  const data = {
    assetsId: props.id
  };
  addCollect(data).then(res => {
    if (res.code == 200) {
      emit("getDetail");
      ElMessage({
        message: res.msg,
        type: 'success'
      });
    }
  })
}

/**
 * 取消收藏功能（已注释，未使用）
 * 从收藏列表中移除资产
 */
const handleCelCollect = () => {
  const data = {
    assetsId: props.id
  };
  cancelCollect(data.assetsId).then(res => {
    if (res.code == 200) {
      emit("getDetail");
      ElMessage({
        message: res.msg,
        type: 'success'
      });
    }
  })
}
</script>

<style lang="scss" scoped>
// 审批列表主容器样式
.img-box {
  margin-top: -10px;       // 负上边距，调整布局间距
  position: relative;      // 相对定位
  width: 100%;            // 全宽
  padding: 20px;          // 内边距
  background-color: #fff; // 白色背景
  border: 10px solid #f2f2f6; // 浅灰色边框

  // 标题段落样式
  >p {
    text-align: left;      // 左对齐
    font-weight: 500;     // 字体粗细
    font-size: 16px;      // 字体大小

    // 标题前的装饰线条
    &::before {
      content: '';         // 空内容
      display: inline-block; // 行内块元素
      width: 3px;         // 线条宽度
      height: 21px;       // 线条高度
      margin: -3px 10px 0 0; // 外边距
      vertical-align: middle; // 垂直居中对齐
      background-color: var(--el-color-primary); // 主色调背景
    }
  }
}

// 字体样式类
.font {
  color: #171A1D;        // 深色字体
  font-size: 14px;       // 字体大小
}
</style>