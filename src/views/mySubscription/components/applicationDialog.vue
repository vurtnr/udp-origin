<template>
  <!-- 申请功能对话框组件 -->
  <el-dialog 
    v-model="dialogShow" 
    :title="title" 
    modal-class="order-dialog" 
    width="650px" 
    :before-close="close"
  >
    <!-- 申请功能未开放的提示信息 -->
    <p>您好，申请功能尚未开放</p>
    <p>{{ from && from == 'report' ? '请联系管理员获取报告访问权限！' : '请联系管理员获取报表访问权限！' }}</p>
    
    <!-- 联系信息区域 -->
    <div class="contact-tip">
      <!-- 联系人信息 -->
      <p>
        <img src="../../../assets/images/tianhe/u1020.svg" width="24" height="24" />
        <span>联系人：</span>
        <span>李清杰</span>
      </p>
      
      <!-- 邮箱地址信息 -->
      <p>
        <img src="../../../assets/images/tianhe/u1024.svg" width="24" height="24" />
        <span>邮箱地址：</span>
        <span>qingjie.li@trinasolar.com</span>
      </p>
    </div>
    
    <!-- 对话框底部插槽 -->
    <template #footer>
      <!-- 底部操作按钮 -->
      <div class="dialog-footer">
        <el-button type="primary" @click="close" style="width:76px;">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
/*
组件功能说明：
1. 显示申请功能尚未开放的提示信息
2. 提供管理员联系信息
3. 支持报告和报表两种不同类型的申请提示
*/

// 定义组件接收的props参数
const props = defineProps({
  // 对话框数据对象
  data: {
    type: Object
  },
  // 对话框显示状态
  dialogVisible: {
    type: Boolean,
    default: false
  },
  // 来源类型：'report'表示报告，其他表示报表
  from: {
    type: String,
    require: false
  }
})

// 组件标题
const title = '申请报表';

// 定义组件发出的事件
const emit = defineEmits(["cancel"]);

// 响应式上下文引用
const context = ref()

// 计算属性：控制对话框显示状态
const dialogShow = computed({
  // 获取当前显示状态
  get: () => props.dialogVisible,
  // 设置显示状态时触发update事件
  set: val => context.emit('update:dialogVisible', val)
})

/**
 * 关闭对话框
 * 触发cancel事件，通知父组件关闭对话框
 */
const close = () => {
  emit('cancel')
}
</script>

<style scoped>
/* 联系提示信息区域样式 */
.contact-tip {
  margin-top: 20px; /* 顶部外边距 */
}

/* 联系信息段落样式 */
.contact-tip p {
  margin: 10px 0; /* 上下外边距 */
  display: flex; /* 使用Flexbox布局 */
  align-items: center; /* 垂直居中对齐 */
  gap: 10px; /* 元素间距 */
}

/* 联系人标签样式 */
.contact-tip p span:first-of-type {
  font-weight: bold; /* 加粗字体 */
  color: #333; /* 深灰色字体 */
}

/* 联系信息值样式 */
.contact-tip p span:last-of-type {
  color: #666; /* 中灰色字体 */
}
</style>