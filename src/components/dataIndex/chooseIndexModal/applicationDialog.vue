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
    <!-- 根据来源显示不同的权限获取提示 -->
    <p>{{ from && from == 'report' ? '请联系管理员获取报告访问权限！' : '请联系管理员获取报表访问权限！' }}</p>
    
    <!-- 联系人信息 -->
    <div class="contact-tip">
      <p>
        <img src="../../../assets/images/tianhe/u1020.svg" width="24" height="24" />
        <span>联系人：</span>
        <span>李清杰</span>
      </p>
      <p>
        <img src="../../../assets/images/tianhe/u1024.svg" width="24" height="24" />
        <span>邮箱地址：</span>
        <span>qingjie.li@trinasolar.com</span>
      </p>
    </div>
    
    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="close" style="width:76px;">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { ref, computed } from 'vue';

/**
 * 申请对话框组件
 * 用于显示功能尚未开放的提示信息和联系人信息
 */

// 定义组件属性
const props = defineProps({
  /** 相关数据对象 */
  data: {
    type: Object
  },
  /** 对话框显示状态 */
  dialogVisible: {
    type: Boolean,
    default: false
  },
  /** 来源标识，用于区分不同的申请场景 */
  from: {
    type: String,
    require: false
  }
})

// 对话框标题
const title = '申请报表';

// 定义组件事件
const emit = defineEmits(["cancel"]);

// 组件上下文引用
const context = ref()

// 对话框显示状态的计算属性，用于实现v-model双向绑定
const dialogShow = computed({
  get: () => props.dialogVisible,
  set: val => context.emit('update:dialogVisible', val)
})

/**
 * 关闭对话框
 */
const close = () => {
  emit('cancel')
}
</script>
