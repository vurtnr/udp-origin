<template>
  <!-- ========== 标题页面组件容器 (Title Page Component Container) ========== -->
  <!-- 轮播横幅组件的主容器，用于展示动态轮播内容 -->
  <!-- 支持响应式布局和交互式功能 -->
  <div class="title-page-comp">
    <!-- ========== 轮播图容器 (Swiper Container) ========== -->
    <!-- 轮播图组件，支持循环播放、自动播放、分页器等功能 -->
    <swiper
      :modules="modules"
      :loop="true"
      :slides-per-view="1"
      :space-between="50"
      :autoplay="{ delay: sourceData.timeInterval * 1000, disableOnInteraction: false }"
      :pagination="{ clickable: true }"
      :scrollbar="{ draggable: false }"
      class="mySwiper"
      :effect="'fade'"
    >
      <!-- ========== 轮播图滑块循环 (Swiper Slide Loop) ========== -->
      <!-- 遍历数据源中的附件文件，为每个文件创建轮播图滑块 -->
      <template v-for="(item) in sourceData.attachFiles" :key="item.id">
        <swiper-slide
          class="banner"
          :class="item.redirectPath && 'hover'"
          @click.prevent="gotoUrl(item.redirectPath)"
        >
          <!-- ========== 横幅图片 (Banner Image) ========== -->
          <!-- 轮播图的背景图片，支持最小宽度1920px的响应式显示 -->
          <img :src="item.fileUrl" style="min-width: 1920px; "/>
          
          <!-- ========== 标题框容器 (Title Box Container) ========== -->
          <!-- 标题内容显示容器，支持淡入淡出过渡动画 -->
          <div class="title-box">
            <Transition name="title">
              <div class="title-word">
                <!-- ========== 主标题 (Main Title) ========== -->
                <!-- 横幅的主标题，显示item.title内容 -->
                <p class="main-title">{{ item.title }}</p>
                
                <!-- ========== 副标题 (Subtitle) ========== -->
                <!-- 横幅的副标题，当图片加载失败时显示item.remark内容 -->
                <p class="subtitle" style="color: #8D9095" v-if="!fileUrlLoadSuccess[item.fileName]">{{ item.remark }}</p>
              </div>
            </Transition>
          </div>
          
          <!-- ========== 参与按钮 (Participation Button) - 注释掉 ========== -->
          <!-- 参与按钮，用于跳转到指定路径，已注释掉可根据需要启用 -->
          <!-- <el-button
            class="btn-jump"
            type="primary"
            @click.prevent="gotoUrl(item.redirectPath)"
          >我要参与</el-button>-->
        </swiper-slide>
      </template>
    </swiper>
  </div>
</template>

<script setup lang="ts">
/**
 * 轮播横幅组件脚本部分
 * @description 实现轮播图功能，支持自动播放、手动切换、图片加载检测等
 * @description 适用于首页横幅展示，支持响应式布局和交互动画
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 轮播展示：支持多张图片的自动轮播展示
 * 2. 交互功能：支持点击跳转、悬停效果、导航控制
 * 3. 动画效果：支持淡入淡出过渡动画
 * 4. 响应式设计：支持不同屏幕尺寸的适配
 * 5. 图片加载检测：自动检测图片加载状态并提供备用显示
 * 
 * 数据流向：
 * - 数据输入：通过props接收sourceData数据源
 * - 数据处理：解析attachFiles数组生成轮播内容
 * - 状态管理：管理图片加载状态和轮播控制
 * - 事件输出：通过emit发送initBanner事件
 */

// ====================================================================
// 依赖导入 (Dependencies Import)
// ====================================================================

/**
 * Swiper轮播图组件导入
 * @description 导入Swiper核心组件和滑块组件
 */
import { Swiper, SwiperSlide } from 'swiper/vue';

/**
 * Swiper样式导入
 * @description 导入轮播图所需的CSS样式文件
 */
import 'swiper/css/pagination'; // 轮播图底面的小圆点
import 'swiper/css/navigation'; // 轮播图两边的左右箭头
import 'swiper/css/effect-fade';

/**
 * Swiper功能模块导入
 * @description 导入轮播图的核心功能模块
 */
import { Autoplay, Pagination, Navigation, Scrollbar, EffectFade } from 'swiper';

/**
 * Vue框架API导入
 * @description 导入Vue 3的响应式API和生命周期钩子
 */
import {defineProps, defineEmits, onMounted} from 'vue';

/**
 * API接口导入
 * @description 导入获取首页信息的API接口
 */
import {getHomePageInfo} from "@/api/system/home";

/**
 * Swiper模块配置
 * @description 配置轮播图使用的功能模块
 * @description 包括自动播放、分页器、导航、滚动条、淡入淡出效果
 */
const modules = [Autoplay, Pagination, Navigation, Scrollbar, EffectFade];

// ====================================================================
// Props定义 (Props Definition)
// ====================================================================

/**
 * 组件属性定义
 * @description 接收父组件传递的数据源
 * @description 包含时间间隔、附件文件等信息
 */
const props = defineProps({
  sourceData: {},
});

/**
 * 事件定义
 * @description 定义组件向外触发的事件
 * @description 用于通知父组件初始化轮播图数据
 */
let emit = defineEmits(['initBanner']);

// ====================================================================
// 路由状态判断 (Route Status Judgment)
// ====================================================================

/**
 * 判断是否编辑系统默认首页
 * @description 根据路由参数判断当前是否为编辑模式
 */
const isSystemHomePageEdit = useRoute().params.id === '1';

/**
 * 判断是否正在浏览首页
 * @description 根据路由名称判断当前页面类型
 */
const isIndex = useRoute().name === 'Index';

/**
 * 判断是否在预览模式
 * @description 根据查询参数判断当前是否为预览模式
 */
const isView = !!useRoute().query.from;

// ====================================================================
// 数据获取逻辑 (Data Fetching Logic)
// ====================================================================

/**
 * 非编辑模式和预览模式下获取默认首页数据
 * @description 当不是编辑模式且不是预览模式时，获取默认首页的轮播图数据
 */
if (!isSystemHomePageEdit && !isView) {
  getHomePageInfo({id: 1}).then(({code,data})=>{
    if (code === 200) {
      let parse = JSON.parse(data.content);
      let find = parse.find(i => i.element.dictValue === 'banner');
      console.log('默认首页轮播图数据',find.module.data)
      emit('initBanner',find.module.data)
      getFileUrlLoadSuccess();
    }
  })
}

// ====================================================================
// 跳转功能函数 (Navigation Function)
// ====================================================================

/**
 * 跳转到指定URL
 * @description 处理横幅点击跳转逻辑，自动添加HTTP协议前缀
 * @param url - 目标跳转地址
 */
const gotoUrl = (url) => {
  if(url) {
    //判断http开头 有http开头直接跳转 无http开头拼接http
    if(!url.startsWith('http')) {
      url = 'http://' + url;
    }
    window.open(url, '_blank');
  }
};

// ====================================================================
// 图片加载状态管理 (Image Loading Status Management)
// ====================================================================

/**
 * 图片加载成功状态映射
 * @description 记录每个图片文件的加载状态
 * @description 用于控制副标题的显示逻辑
 */
const fileUrlLoadSuccess = ref({});

/**
 * 获取文件URL加载状态
 * @description 遍历附件文件列表，检测每个图片的加载状态
 * @description 使用Image对象检测图片是否可以正常加载
 * @param url - 图片URL地址（可选参数，当前未使用）
 */
const getFileUrlLoadSuccess = (url) => {
  if (!!props.sourceData && !!props.sourceData.attachFiles) {
    props.sourceData.attachFiles.forEach(item => {
      fileUrlLoadSuccess.value[item.fileName] = false;
      (async () => {
        if (item.fileUrl) {
          // 判断网络地址中图片是否正常加载
          const img = new Image();
          img.onload = function () {
            fileUrlLoadSuccess.value[`${item.fileName}`] = true;
          };
          img.onerror = function () {
            fileUrlLoadSuccess.value[item.fileName] = false;
          };
          img.src = item.fileUrl;
        }
      })();
    });
  }
};

// ====================================================================
// 生命周期钩子 (Lifecycle Hooks)
// ====================================================================

/**
 * 组件挂载后执行
 * @description 初始化图片加载状态检测
 * @description 记录浏览器窗口尺寸信息用于调试
 */
onMounted(()=>{
  getFileUrlLoadSuccess();
  console.log('innerWidth--',window.innerWidth,'---screenWidth---',window.screen.width)
})

/**
 * 监听props.sourceData变化
 * @description 当数据源发生变化时，重新检测图片加载状态
 */
watch(() => props.sourceData, (newVal) => {
  getFileUrlLoadSuccess();
})
</script>

<style lang="scss" scoped>
.title-page-comp {
  height: 100%; /* 高度100%，占据父容器的全部高度 */
  width: 100%; /* 宽度100%，占据父容器的全部宽度 */
  background-size: cover; /* 背景图片覆盖整个容器 */
  position: absolute; /* 绝对定位，相对于最近的定位祖先元素 */
  top: 0; /* 距离顶部0像素 */
  background-color: #EEF2FA; /* 背景色为淡蓝色 */
  text-align: center; /* 文本居中对齐 */
}

/**
 * 轮播图容器样式
 * @description 定义Swiper轮播图组件的尺寸和布局
 */
.mySwiper {
  height: 100%; /* 高度100%，继承父容器高度 */
  width: 100%; /* 宽度100%，继承父容器宽度 */
}

/**
 * 横幅样式定义
 * @description 定义每个轮播图滑块的样式
 * @description 支持背景图片覆盖和悬停效果
 */
.banner {
  background-size: cover; /* 背景图片覆盖整个滑块 */
  
  /* 悬停状态样式 */
  &.hover {
    cursor: pointer; /* 鼠标悬停时显示手型光标 */
  }
}

/**
 * 跳转按钮样式（已注释）
 * @description 定义参与按钮的位置和外观
 * @description 当前代码中已注释，可根据需要启用
 */
.btn-jump {
  position: absolute; /* 绝对定位 */
  left: 10%; /* 距离左边10% */
  top: 70%; /* 距离顶部70% */
  cursor: pointer; /* 鼠标指针样式 */
}

/**
 * 标题框样式定义
 * @description 定义标题内容的容器样式和布局
 * @description 控制标题的宽度、溢出处理和边距
 */
.title-box {
  width: 520px; /* 固定宽度520像素 */
  overflow-x: hidden; /* 水平方向溢出隐藏 */
  margin-left: 10%; /* 左外边距10% */
  margin-top: 2%; /* 上外边距2% */
  
  /**
   * 标题文字样式
   * @description 定义标题文字的颜色、间距和字体样式
   */
  .title-word {
    color: #fff; /* 文字颜色为白色 */
    white-space: nowrap; /* 文字不换行 */
    list-style: none; /* 去除列表样式 */

    /**
     * 主标题样式
     * @description 定义轮播图主标题的字体大小和粗细
     */
    .main-title {
      font-size: 48px; /* 字体大小48像素 */
      font-weight: 400; /* 字体粗细400（正常） */
      font-family: 'PingFangSC-Regular', 'PingFang SC'; /* 字体系列 */
      margin: 0; /* 外边距为0 */
    }

    /**
     * 副标题样式
     * @description 定义轮播图副标题的字体大小和粗细
     */
    .subtitle {
      margin: 0; /* 外边距为0 */
      font-size: 28px; /* 字体大小28像素 */
      font-weight: 200; /* 字体粗细200（细体） */
      font-family: 'PingFangSC-Thin', 'PingFang SC Thin', 'PingFang SC'; /* 字体系列 */
    }
  }
}

/**
 * 轮播图滑块样式覆盖
 * @description 覆盖Swiper默认样式，设置背景图片大小
 */
.swiper-slide{
  background-size: unset!important; /* 取消默认背景大小设置 */
}

/**
 * 非活动滑块样式（已注释）
 * @description 控制非当前活动滑块的显示效果
 * @description 当前代码中已注释，保持默认效果
 */
.swiper-slide:not(.swiper-slide-active) {
  //background: none!important;
}

/**
 * 活动滑块样式（已注释）
 * @description 控制当前活动滑块的显示效果
 * @description 当前代码中已注释，保持默认效果
 */
.swiper-slide.swiper-slide-active{
  //background-size: cover!important;
}
</style>