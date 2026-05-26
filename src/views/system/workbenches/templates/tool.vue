<template>
  <!--工具组件根容器 - 包含操作按钮和工具展示区域-->
  <div style="width: 100%;height: 100%">
    <!--操作按钮区域：在访问页面隐藏-->
    <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible" :teleported="true" style="position: absolute;right: 20px;top: 8px;" v-if="!isRedirectReport">
      <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item @click.stop="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <!--工具图片展示区域 - 显示工具的图片缩略图-->
    <div class="tool-img-container">
      <img :src="info.info.toolImgUrl" class="tool-img" :class="info.info.toolUrl && 'pointer'" @click="toLinkUrl" />
    </div>
    <!--工具名称显示区域 - 根据语言显示中英文名称-->
    <p class="tool-name"><el-text line-clamp="1" truncated>{{ lang === 'zh-cn' ? info.info.toolName : info.info.toolEnName }}</el-text></p>
  </div>
</template>

<script setup>
// ========================
// 导入依赖和工具函数
// ========================
import useLanguage from "@/configs/language";  // 语言配置工具
import { getHomepageToolDetail } from '@/api/system/tool/index';  // 工具详情API
const { getLangLabel } = useLanguage();  // 语言标签获取工具
import useHomeStore from '@/store/modules/home';  // 首页状态管理
import {addHomepageStatistics} from "@/api/marketManage/marketManage";  // 统计API

// ========================
// 实例和上下文获取
// ========================
const emit = defineEmits(['delete']);  // 声明删除事件
let homeStore = useHomeStore();  // 首页存储实例
const lang = localStorage.getItem('userLang')||'zh-cn';  // 当前用户语言
const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex'; //报表详情页路由（只读模式）

// ========================
// 组件属性定义
// ========================
const props = defineProps({
  info: {
    type: Object,
    default: () => {
      return {}
    }
  },
  id:{
    default:''
  }
})

// ========================
// 工具函数
// ========================
// 删除当前组件
const handleDelete = () => {
  emit('delete',props.info.i);
}

// 跳转到工具链接地址
const toLinkUrl = () => {
  // 记录统计信息
  addHomepageStatistics({busiType:'4',opType:'42',busiId:props.id,anyDog:JSON.stringify({homePage:homeStore.getDefaultId})})
  // 如果存在工具链接，则在新窗口打开
  if (props.info.info.toolUrl) {
    window.open(props.info.info.toolUrl);
  }
}

// 处理下拉菜单显示状态变化
const handleVisible = (visible) => {
  if (visible) {
    exitFullscreen();
  }
};

// 退出全屏模式
const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

// ========================
// 生命周期钩子
// ========================
onMounted(() => {
  console.log(props.info.info,'props.info.info')
  // 组件挂载后获取工具详细信息
  getHomepageToolDetail({id: props.info.info.id}).then(res => {
    props.info.info = res.data;
  })
})
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// 下拉菜单样式
.el-dropdown {
  >img {
    outline: none;
  }
}

// 工具图片容器样式
.tool-img-container {
  width: 100%;
  height: calc(100% - 30px);
  border-radius: 12px 12px 0 0;
  background-color: #fff;
  .tool-img {
    width: inherit;
    height: 100%;
    object-fit: scale-down;
  }
}

// 工具名称样式
.tool-name {
  height: 30px;
  width: 100%;
  margin: 0;
  padding: 0 10px;
  line-height: 30px;
  text-align: center;
}
</style>
