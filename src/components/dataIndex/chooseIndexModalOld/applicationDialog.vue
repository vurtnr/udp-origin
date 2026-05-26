<template>
  <!-- 申请对话框组件 -->
  <el-dialog 
    v-model="dialogShow"          
    :title="title"              
    modal-class="order-dialog"   
    width="650px"              
    :before-close="close"     
  >
    <!-- 提示信息 -->
    <p>您好，申请功能尚未开放</p>
    <p>{{ from && from == 'report' ? '请联系管理员获取报告访问权限！' : '请联系管理员获取报表访问权限！' }}</p>
    
    <!-- 联系人信息 -->
    <div class="contact-tip">
      <p>
        <img src="../../../assets/images/tianhe/u1020.svg" width="24" height="24" /> <!-- 联系人图标 -->
        <span>联系人：</span>
        <span>李清杰</span>
      </p>
      <p>
        <img src="../../../assets/images/tianhe/u1024.svg" width="24" height="24" /> <!-- 邮箱图标 -->
        <span>邮箱地址：</span>
        <span>qingjie.li@trinasolar.com</span>
      </p>
    </div>
    
    <!-- 底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="close" style="width:76px;">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
/**
 * 申请对话框组件
 * 用于显示申请功能未开放的提示信息
 */
import { ref, computed } from 'vue'

/*
1. 标题
2. 提交方法
3. 取消方法
*/

/**
 * 组件属性定义
 */
const props = defineProps({
  data: {
    type: Object,
    description: '对话框数据'
  },
  dialogVisible: {
    type: Boolean,
    default: false,
    description: '对话框显示状态'
  },
  from: {
    type: String,
    require: false,
    description: '来源标识，用于区分是报告还是报表'
  }
})

/**
 * 组件事件定义
 */
const emit = defineEmits(["cancel"]);

/**
 * 响应式变量定义
 */
const title = '申请报表'; // 对话框标题
const context = ref(); // 上下文引用

/**
 * 对话框显示状态计算属性
 * 实现双向绑定
 */
const dialogShow = computed({
  get: () => props.dialogVisible, // 获取属性值
  set: val => context.emit('update:dialogVisible', val) // 更新属性值
})

/**
 * 关闭对话框方法
 * 触发cancel事件
 */
const close = () => {
  emit('cancel')
}
</script>
