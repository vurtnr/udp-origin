<template>
  <!-- iframe容器区域 -->
  <div v-loading="loading" style="width: 100%;height: 100%">
    <!-- 下拉操作菜单区域：在访问页面隐藏 -->
    <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" style="position: absolute;right: 20px;top: 24px;" v-if="!isRedirectReport">
      <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
      <template #dropdown>
        <el-dropdown-menu>
          <!-- 删除选项 -->
          <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item>
          <!-- 链接设置选项 -->
          <el-dropdown-item @click.stop="showUpload"><el-button link type="primary">{{getLangLabel('WB-INDEX-0090')}}</el-button></el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <!-- iframe展示区域 -->
    <iframe :src="url" frameborder="no" style="width: 100%; height: 100%;border-radius: 12px;" scrolling="auto" class="iframe3"/>
    <!-- 链接设置对话框 -->
    <el-dialog v-model="dialogVisible" v-if="dialogVisible" :title="`${getLangLabel('WB-INDEX-0091')}`" width="500px" append-to-body>
      <div style="display: flex;align-items: center;">
        <!-- 链接地址输入区域 -->
        <p :style="{width: lang == 'en' ? '130px':'90px',marginBottom: 0}">{{getLangLabel('WB-INDEX-0083')}}：</p>
        <el-input v-model="linkUrl" :placeholder="`${getLangLabel('WB-INDEX-RP-0084')}`"></el-input>
      </div>
      <template #footer>
        <!-- 对话框底部按钮 -->
        <div class="dialog-footer">
          <el-button @click="linkUrl = '';dialogVisible = false">{{getLangLabel('WB-INDEX-0085')}}</el-button>
          <el-button type="primary" @click="submit">{{getLangLabel('WB-INDEX-0055')}}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 导入依赖和工具函数
import useLanguage from "@/configs/language"; // 国际化语言配置
const { getLangLabel } = useLanguage();
const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex'; //报表详情页路由（只读模式）

// 事件定义
const emit = defineEmits(['delete','change']);

// 组件属性定义
const props = defineProps({
  info: {
    type: Object,
  }
})

// 响应式数据定义
const lang = localStorage.getItem('userLang')||'zh-cn'; // 当前语言设置
const dialogVisible = ref(false); // 对话框可见性
const linkUrl = ref(''); // 链接地址输入值
// const height = ref(document.documentElement.clientHeight - 94.5 + "px;") // 高度设置
const loading = ref(true) // 加载状态
const url = ref('') // iframe源地址


// 交互操作方法
// 显示链接设置对话框
const showUpload = () => {
  exitFullscreen(); // 退出全屏模式
  dialogVisible.value = true
}

// 提交链接设置
const submit = () => {
  props.info.info.linkUrl = linkUrl.value;
  emit('change',props.info.info);
  dialogVisible.value = false;
}

// 删除组件
const handleDelete = () => {
  emit('delete',props.info.i);
}

// 下拉菜单显示状态变化处理
const handleVisible = (visible) => {
  if (visible) {
    exitFullscreen();
  }
};

// 全屏操作方法
// 退出全屏模式
const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

// 数据监听逻辑
// 监听链接地址变化
watch(() => props.info.info.linkUrl, (val) => {
  if(val) {
    url.value = val;
    linkUrl.value = val;
  }
})

// 生命周期钩子
// 组件挂载后初始化
onMounted(() => {
  setTimeout(() => {
    loading.value = false;
  }, 300);
  if(props.info.info.linkUrl) {
    url.value = props.info.info.linkUrl;
    linkUrl.value = props.info.info.linkUrl;
  }
  // window.onresize = function temp() {
  //   height.value = document.documentElement.clientHeight - 94.5 + "px;";
  // };
})
</script>

<style lang="scss" scoped>
// 下拉菜单样式设置
.el-dropdown {
  >img {
    outline: none;
  }
}
</style>
