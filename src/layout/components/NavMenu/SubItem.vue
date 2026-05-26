<template>
  <div v-if="!item.hidden">
    <template v-if="hasOneShowingChild(item.children, item) && (!onlyOneChild.children || onlyOneChild.noShowingChildren) && !item.alwaysShow">
      <app-link v-if="onlyOneChild.meta" :to="resolvePath(onlyOneChild.path, onlyOneChild.query)" :id="onlyOneChild.path">
        <el-menu-item :index="resolvePath(onlyOneChild.path)" :class="{ 'submenu-title-noDropdown': !isNest }" class="menu-nav-list">
          <span class="icon iconfont icon-workbenches" v-if="onlyOneChild.name==='Index'"></span>
          <span class="icon iconfont icon-spesubject" v-if="onlyOneChild.name==='Spesubject'"></span>
          <span class="icon iconfont icon-dataMarket" v-if="onlyOneChild.name==='dataMarket'|| onlyOneChild.name==='Data-market' "></span>
<!--          <span class="iconfont icon-dataMarket" v-if="onlyOneChild.meta.title==='专题报告'"></span>-->
<!--          <svg class="svg-icon" aria-hidden="true" data-v-e0161664="" v-if="onlyOneChild.meta.title==='专题报告'"><use xlink:href="#icon-druid" fill=""></use></svg>-->

          <span class="icon iconfont icon-collect" v-if="onlyOneChild.meta.title==='我的订阅'"></span>
          <span v-if="onlyOneChild.meta.showIcon" :class="`iconfont ${getIconClass(onlyOneChild)}`"></span>
          <template #title>
            <span class="menu-title" :title="hasTitle(onlyOneChild.meta.title)">
              <span v-if="onlyOneChild.name==='Index'">{{getLangLabel('DATA-HOMEPAGE-0001')}}</span>
              <span v-else>{{ onlyOneChild.meta.title }}</span>
            </span>
          </template>
        </el-menu-item>
      </app-link>
    </template>
    <el-sub-menu  ref="subMenu" :index="resolvePath(item.path)" teleported class="menu-submenu-list"  v-else>
      <template v-if="item.meta" #title>
          <svg class="svg-icon" aria-hidden="true" data-v-e0161664="" v-if="item.meta.title==='市场管理'"><use xlink:href="#icon-example" fill=""></use></svg>
          <svg class="svg-icon" aria-hidden="true" data-v-e0161664="" v-if="item.meta.title==='系统管理'||item.meta.title==='System Manage'||item.meta.title==='内容管理'||item.meta.title==='Content Management'"><use xlink:href="#icon-system" fill=""></use></svg>
          <span v-if="onlyOneChild.meta.showIcon" :class="`iconfont ${getIconClass(item)}`"></span>
          <span class="menu-title" :title="hasTitle(item.meta?.title)">{{ item.meta?.title }}</span>
      </template>
      <sub-item
        v-for="child in item.children"
        :key="child.path"
        :is-nest="true"
        :item="child as RouteOption"
        :base-path="resolvePath(child.path)"
        class="nest-menu"
      />
    </el-sub-menu>
  </div>
</template>

<script setup lang="ts">
import { isExternal } from '@/utils/validate'
import AppLink from './Link.vue'
import { getNormalPath } from '@/utils/ruoyi'
import { RouteOption } from "vue-router";
import { PropType } from "vue";
import { on } from 'events';
import useLanguage from "@/configs/language";
const lang = localStorage.getItem('userLang')||'zh-cn';
const { getLangLabel } = useLanguage();

const props = defineProps({
    // route object
    item: {
        type: Object as PropType<RouteOption>,
        required: true
    },
    isNest: {
        type: Boolean,
        default: false
    },
    basePath: {
        type: String,
        default: ''
    }
})

const onlyOneChild = ref<any>({});
const routeItemNow = ref<any>({});
  // const router = useRouter();
  // const allRoutes = router.getRoutes();
  const getIconClass = (routeItem: RouteOption) => {
  if (routeItem.meta && routeItem.meta.showIcon) {
    return routeItem.meta.icon;
  }
  // 默认图标
  return 'default-icon';
};

const hasOneShowingChild = (children:RouteOption[] = [], parent: RouteOption) => {
    if (!children) {
        children = [];
    }
    const showingChildren = children.filter(item => {
        if (item.hidden) {
            return false
        } else {
            // Temp set(will be used if only has one showing child)
            onlyOneChild.value = item
            return true
        }
    })

    // When there is only one child router, the child router is displayed by default
    if (showingChildren.length === 1) {
        return true
    }

    // Show parent if there are no child router to display
    if (showingChildren.length === 0) {
        onlyOneChild.value = { ...parent, path: '', noShowingChildren: true }
        return true
    }

    return false
};

const resolvePath = (routePath:string, routeQuery?:string): any => {
    if (isExternal(routePath)) {
        return routePath
    }
    if (isExternal(props.basePath)) {
        return props.basePath
    }
    if (routeQuery) {
        let query = JSON.parse(routeQuery);
        return { path: getNormalPath(props.basePath + '/' + routePath), query: query }
    }
    return getNormalPath(props.basePath + '/' + routePath)
}

const hasTitle = (title: string | undefined): string => {
    if(!title || title.length <= 5) {
        return "";
    }
    return title;
}

</script>

<style lang="scss" scoped>
@import "@/assets/styles/variables.module.scss";

.menu-title {
  margin-left: 5px;
}

.menu-title::before {
  width: calc(100% - 38px) !important;
  left: 20px !important;
}
.is-active {
  .menu-title {
    color: var(--el-color-primary) !important;
  }
  .iconfont {
    color: var(--el-color-primary) !important;
  }
}
#app .nav-menu .menu-nav-list{
  display: flex!important;
  //align-items: center!important;
  svg{
    margin-right: 0!important;
    color: #666;
    &:hover{
      color: var(--el-color-primary);
    }
  }
}
#app .menu-submenu-list{
  svg{
    margin-right: 0!important;
    color: #666;
    &:hover{
      color: var(--el-color-primary);
    }
  }
}
</style>
