<template>
  <!-- 使用引导模态框组件模板 -->
  <div class="modal-all" v-if="showModalAll">
    <!-- 模态框中心内容区域 -->
    <div class="modal-all-center" @click="openTour">
      <div>开启使用引导</div>
      <div>Enable the Operating Guide</div>
      <img class="modal-all-finger" src="@/assets/icons/finger.svg" alt="">
    </div>
  </div>
</template>

<script setup lang="ts">
// 导入依赖
import { ref, onMounted, nextTick } from 'vue'
import useUserStore from '@/store/modules/user' // 用户状态管理
import { driver } from 'driver.js'; // 引导库
import eventBus from "@/utils/eventBus"; // 事件总线
import 'driver.js/dist/driver.css' // 引导库样式

// 响应式变量定义
const showModalAll = ref(false) // 控制模态框显示
const userId = localStorage.getItem('TY_USER_ID') // 获取用户ID
const userStore = useUserStore() // 用户状态实例

// 开启引导的方法
const openTour = () => {
  showModalAll.value = false // 隐藏模态框
  startGuide() // 开始引导
  // userStore.setTourTip(true)
}

// 创建 driver 实例
const driverObj = driver({
  showProgress: true, // 显示进度
  nextBtnText: '下一步', // 下一步按钮文本
  prevBtnText: '上一步', // 上一步按钮文本
  doneBtnText: '结束', // 结束按钮文本
});

// 定义引导步骤
const steps = [
  {
    element: '#data-market', // 高亮元素选择器
    popover: {
      title: '天玑数据应用清单', // 弹窗标题
      description: 'Data Application List', // 弹窗描述
      side: 'bottom', // 弹窗位置
    }
  },
  {
    element: '#headerTheme',
    popover: {
      title: '更换主题',
      description: 'Theme Settings',
      side: 'right',
    },
  },
  {
    element: '#headerLanguage',
    popover: {
      title: '语言设置',
      description: 'Language Settings',
      side: 'right',
    },
  },
  {
    element: '#workRargetRightTodo',
    popover: {
      title: '待办 & 通知',
      description: 'tasks & Notice',
      side: 'right',
    },
  },
  {
    element: '#workRargetRightScreen',
    popover: {
      title: '全屏展示',
      description: 'Full Screen',
      side: 'right',
    },
  },
  {
    element: '#workRargetRightSetting',
    popover: {
      title: '工作台设置 & 添加卡片',
      description: 'Workbench & Settings & Card Addition',
      side: 'right',
    },
  },
  {
    element: '#feedbackImgRef',
    popover: {
      title: '意见反馈',
      description: 'Feedback',
      side: 'right',
    },
  },
];

// 关闭引导的方法
const closeGuide = () => {
  localStorage.setItem(`tour_step_` + userId, 1) // 标记用户已完成引导
  driverObj.destroy() // 销毁driver实例
  userStore.setTourTip(false) // 更新用户引导状态
}

// 开始引导的方法
const startGuide = () => {
  driverObj.setConfig({
    showProgress: true,
    nextBtnText: '下一步',
    prevBtnText: '上一步',
    doneBtnText: '结束',
    progressText: ` {{current}} / {{total}}`,
    onNextClick: (element, step) => {
      if (step.element === '#data-market') {
        userStore.setTourTip(true)
      }
      if (step.element === '#headerLanguage') {
        userStore.setTourTip(false)
      }
      nextTick(() => {
        driverObj.moveNext()
      })
    },
    onPrevClick: (element, step) => {
      if (step.element === "#workRargetRightTodo") {
        userStore.setTourTip(true)
      }
      driverObj.movePrevious()
    },
    onCloseClick: () => {
      closeGuide() // 点击关闭按钮时执行
    },
    onDestroyed: () => {
      closeGuide() // 引导结束时执行
    },
    allowCloseOnClickOutside: true, // 允许点击外部关闭
    steps
  });
  driverObj.drive(); // 启动引导
};

// 组件挂载时执行
onMounted(() => {
  // 注释掉的代码：检查用户是否已完成引导
  // const hasTour = localStorage.getItem(`tour_step_` + userId)
  // if(!hasTour) {
  //   showModalAll.value = true
  // }
  
  // 监听开启引导的事件
  eventBus.on('turnUserGuide', (val) => {
    showModalAll.value = true;
  });
})
</script>
<style scoped>
/* 模态框全屏背景样式 */
.modal-all {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 8888888;
}

/* 模态框中心内容样式 */
.modal-all-center {
  position: relative;
  border-radius: 12px;
  padding: 24px 40px;
  background-color: #fff;
  font-size: 24px;
  color: #2E55F2;
}

/* 手指图标样式 */
.modal-all-finger {
  position: absolute;
  right: -30px;
  bottom: -30px;
}
</style>