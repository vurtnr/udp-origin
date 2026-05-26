<template>
  <div class="nav-menu">
    <el-menu
      :default-active="activeMenu as string"
      :collapse="false"
      :unique-opened="true"
      :active-text-color="theme"
      :collapse-transition="false"
      mode="horizontal"
      :ellipsis="false"
    >
      <sub-item v-for="(route, index) in sidebarRouters" :key="route.path + index" :item="route" :base-path="route.path" />
    </el-menu>
  </div>
</template>
<script setup lang="ts">
import SubItem from './SubItem.vue'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'
const route = useRoute();
const settingsStore = useSettingsStore()
const permissionStore = usePermissionStore()
const sidebarRouters =  computed(() => permissionStore.sidebarRouters);
// console.log('2.接受的菜单数据', sidebarRouters.value)
const theme = computed(() => settingsStore.theme);
const activeMenu = computed(() => {
    const { meta, path } = route;
    // if set path, the sidebar will highlight the path you set
    if (meta.activeMenu) {
        return meta.activeMenu;
    }
    return path;
})
</script>
