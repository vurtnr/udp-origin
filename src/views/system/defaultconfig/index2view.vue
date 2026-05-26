<template>
  <!-- ========== 首页视图渲染区域 ========== -->
  <!-- 当有配置数据时渲染首页组件 -->
  <index2 
    :class="{'index2-view-class': !isIndex}" 
    ref="indexRef" 
    :isView="true" 
    :key="indexPageKey" 
    :isIndex="props.isIndex"
    :storeData="storeData" 
    :isIndexView="props.isIndexView" 
    v-if="!!storeData && !!storeData.content && storeData.content.length > 0"
  ></index2>
  
  <!-- ========== 无配置提示区域 ========== -->
  <!-- 当没有配置数据时显示提示信息 -->
  <div v-else class="no-config-systemHome">
    未查询到个人首页和默认首页
  </div>
</template>

<script setup lang="ts">
/**
 * 首页视图组件
 * @description 提供首页的查看模式，支持个人首页和默认首页的显示和切换
 */

// ========== 框架和工具导入 ==========
import { defineProps, defineEmits } from 'vue';
import Index2 from "@/views/system/defaultconfig/index2.vue"; // 引入首页主组件
import { getDefaultHomePage, getHomePageInfo } from "@/api/system/home"; // 首页API接口
import useHomeStore from '@/store/modules/home'; // 首页状态管理

// ========== 事件定义 ==========
/**
 * 定义组件可触发的事件
 * @description 向父组件暴露组件加载完成事件
 */
let emits = defineEmits(['loaded']);

// ========== Props定义 ==========
/**
 * 组件接收的props参数
 * @description 控制组件的显示模式和类型
 */
const props = defineProps({
  // 是否为首页模式
  isIndex: {
    type: Boolean,
    default: false,
  },
  // 是否为首页视图模式
  isIndexView: {
    type: Boolean,
    default: false,
  },
});

// ========== 状态管理 ==========
/**
 * 首页状态管理store
 * @description 用于管理首页相关的全局状态
 */
const homeStore = useHomeStore();

/**
 * 首页组件引用
 * @description 用于获取首页组件的实例和方法
 */
const indexRef = ref(Index2);

/**
 * 页面数据存储
 * @description 存储从API获取的首页配置数据
 */
const storeData = ref<any>({});

/**
 * 页面渲染键值
 * @description 用于强制重新渲染首页组件
 */
const indexPageKey = ref(new Date().getTime());

// ========== 组件方法 ==========
/**
 * 初始化首页数据
 * @description 获取首页配置数据，包括个人首页和系统默认首页
 */
const init = () => {
  // 如果是首页模式，获取首页配置
  if (props.isIndex) {
    // 获取个人首页或默认首页配置
    let defaultHomePage = props.isIndexView ? 
      getHomePageInfo({ id: useRoute().query.id }) : 
      getDefaultHomePage();
    
    // 获取系统默认首页配置
    let systemDefaultHomePage = getHomePageInfo({ id: 1 });
    
    // 并行获取两个首页配置
    Promise.all([defaultHomePage, systemDefaultHomePage]).then(res => {
      // 检查第一个请求是否成功
      if (res[0].code !== 200) {
        console.error('获取默认首页配置失败');
      }
      
      // 解析个人首页内容数据
      let indexContentData = res[0].data.content ? 
        JSON.parse(res[0].data.content) : [];
      
      // 如果不是系统默认首页且有内容数据，合并系统默认配置
      if (res[0].data.id !== 1 && indexContentData.length > 0) {
        let systemContentData = JSON.parse(res[1].data.content);
        
        // 遍历个人首页内容，处理banner和数据运营模块
        indexContentData.forEach((item: any, index: number) => {
          // 对于banner和数据运营模块，从系统默认首页获取配置
          if (item.element.dictValue === 'banner' || item.element.dictValue === 'dataBus') {
            let find = systemContentData.find((data: any) => 
              data.element.dictValue === item.element.dictValue
            );
            
            if (!find) {
              // 如果系统默认首页中没有该模块，删除该配置
              indexContentData.splice(index, 1);
            } else {
              // 否则使用系统默认的配置
              item.module = find?.module || {};
            }
          }
        });
      }
      
      // 存储处理后的数据
      storeData.value = {
        content: indexContentData, 
        pageId: res[0].data.id, 
        anyDog: res[0].data.anyDog,
        updateAuth: res[0].data.updateAuth || true
      };
      
      // 重新渲染组件，更新页面键值
      indexPageKey.value = new Date().getTime();
    }).finally(() => {
      // 触发加载完成事件
      emits('loaded');
    });
  } else {
    // 如果不是首页模式，从会话存储中获取数据
    storeData.value = JSON.parse(sessionStorage.getItem('_view'));
    emits('loaded');
  }
};

// ========== 监听器 ==========
/**
 * 监听首页ID变化，重新初始化数据
 * @description 当首页store中的ID发生变化时，重新获取首页数据
 */
watch(() => homeStore.id, async (newVal) => {
  init(); // 重新初始化数据
}, { 
  deep: true, // 深度监听
  immediate: true // 立即执行一次
});
</script>

<style scoped lang="scss">
/* ========== 样式定义 ========== */

/* 首页视图样式类 */
.index2-view-class {
  // 深度选择器，设置内部内容区域的样式
  :deep(.default-back-inner-content) {
    padding: 0 10vw !important; /* 左右内边距10vw */
  }
}

/* 无配置提示样式 */
.no-config-systemHome {
  display: flex; /* 弹性布局 */
  height: calc(100vh - 140px); /* 高度为视口高度减去140px */
  align-items: center; /* 垂直居中对齐 */
  justify-content: center; /* 水平居中对齐 */
}
</style>