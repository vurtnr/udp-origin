<template>
  <!-- 服务菜单组件 -->
  <el-menu
    class="service-menu"
    :default-active="activeMenu"
    mode="vertical"
    :unique-opened="false"
    :default-openeds="openedsArr"
    @close="handleClose"
    ref="menus"
  >
    <!-- 循环渲染子菜单项 -->
    <service-sub-item v-for="route in dataSource" :key="route.path" :item="route" :base-path="route.path" />
  </el-menu>
</template>
<script setup>
// 导入服务子菜单项组件
import ServiceSubItem from './ServiceSubItem.vue'

// 定义组件属性
const props = defineProps({
  // 菜单数据源
  dataSource: {
    type: Array,
    default: () => [],
  },
})

// 菜单引用
const menus = ref(null)

// 初始展开的菜单列表
const openedsArr = ref(['/data-service/data-service', '/data-service/configure/configure', '/data-service/analysis/analysis', '/data-service/handover/handover']); // 暂时写死

// 计算当前激活的菜单
const activeMenu = computed(() => {
    const { meta, path } = route;
    if (meta.activeMenu) {
        return meta.activeMenu;
    }
    return path;
})

// 菜单关闭事件处理
const handleClose = (key, keyPath)=> {
  if(key === '/data-service/data-service') {
    menus.value.open(keyPath)
  }
}
</script>
<style lang="scss">
// 导入变量样式文件
@import '@/assets/styles/variables.module.scss';

// 服务菜单主样式
.service-menu {
  width: 240px;
  border-right: 0;
  
  // 三级菜单项样式
  .el-menu .el-menu .el-menu-item {
    padding-left: 52px !important;
  }
  
  // 菜单标题样式
  &__title {
    background-color: #fff;
    >.el-sub-menu__title {
      margin-left: -24px;
      color: #999 !important;
      cursor: default;
      &:hover {
        background: transparent !important;
        color: #999 !important;
      }
      .el-sub-menu__icon-arrow {
        display: none;
      }
    }
  }
  
  // 子菜单标题样式
  .el-sub-menu__title {
    height: 48px !important;
    line-height: 48px !important;
    padding-left: 26px !important;
  }
  
  // 菜单项样式
  .el-menu-item {
    padding-left: 26px !important;
    height: 44px !important;
    line-height: 44px !important;
  }
  
  // 子菜单标题和菜单项的公共样式
  .el-sub-menu__title,
  .el-menu-item {
    color: #333;
    font-size: 14px;
    &:hover {
      color: var(--el-color-primary);
      .svg-icon {
        color: var(--el-color-primary);
      }
    }
  }
  
  // 激活菜单项样式
  .el-menu-item.is-active {
    background-color: var(--el-color-primary);
    color: #fff;
    .svg-icon {
      color: #fff;
    }
  }
  
  // 图标样式
  .svg-icon {
    margin-right: 10px;
    font-size: 16px;
    color: #8a8a8a;
  }
}
// .el-sub-menu__title {
//   &:first-child {
//     background-color: red;
//   }
// }
// .el-sub-menu {
//   &:first-child {
//   }
// }
</style>
