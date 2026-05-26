<template>
  <!-- 服务子菜单项组件 -->
  <div v-if="!item.hidden">
    <!-- 如果只有一个显示的子项且没有嵌套子项，则直接渲染菜单项 -->
    <template v-if="hasOneShowingChild(item.children, item) && (!onlyOneChild.children || onlyOneChild.noShowingChildren) && !item.alwaysShow">
      <service-link v-if="onlyOneChild.meta" :to="resolvePath(onlyOneChild.path, onlyOneChild.query)">
        <el-menu-item :index="resolvePath(onlyOneChild.path)" :class="{'submenu-title-noDropdown': !isNest}">
          <template #title>
            <svg-icon :icon-class="((item.path) as string)" />
            <span class="menu-title" :title="hasTitle(onlyOneChild.meta.title)">{{ onlyOneChild.meta.title }}</span>
          </template>
        </el-menu-item>
      </service-link>
    </template>
    <!-- 否则渲染子菜单 -->
    <div v-else>
      <el-sub-menu ref="subMenu" :index="resolvePath(item.path)" teleported :class="{'service-menu__title': item.path === '/data-service'}">
        <template v-if="item.meta" #title>
          <svg-icon :icon-class="item.path" />
          <span v-if="item.path === '/data-service'">服务工作台</span>
          <span v-else class="menu-title" :title="hasTitle(item.meta?.title)">{{ item.meta?.title }}</span>
        </template>
        <!-- 递归渲染子菜单项 -->
        <service-sub-item
          v-for="child in item.children"
          :key="child.path"
          :is-nest="true"
          :item="child as RouteOption"
          :base-path="resolvePath(child.path)"
          class="nest-menu"
        />
      </el-sub-menu>
    </div>
  </div>
</template>

<script setup lang="ts">
// 导入外部链接判断工具函数
import { isExternal } from '@/utils/validate'
// 导入服务链接组件
import ServiceLink from './ServiceLink.vue'
// 导入路径处理工具函数
import { getNormalPath } from '@/utils/ruoyi'
// 导入路由类型
import { RouteOption } from "vue-router";
// 导入Vue类型
import { PropType } from "vue";

// 定义组件属性
const props = defineProps({
    // 路由项对象
    item: {
        type: Object as PropType<RouteOption>,
        required: true
    },
    // 是否为嵌套菜单
    isNest: {
        type: Boolean,
        default: false
    },
    // 基础路径
    basePath: {
        type: String,
        default: ''
    }
})

// 单个子项引用
const onlyOneChild = ref<any>({});

/**
 * 检查是否只有一个显示的子项
 * @param children 子路由数组
 * @param parent 父路由对象
 * @returns 是否只有一个显示的子项
 */
const hasOneShowingChild = (children:RouteOption[] = [], parent: RouteOption) => {
    if (!children) {
        children = [];
    }
    // 过滤出显示的子项
    const showingChildren = children.filter(item => {
        if (item.hidden) {
            return false
        } else {
            // 临时设置只有一个显示子项时使用
            onlyOneChild.value = item
            return true
        }
    })

    // 当只有一个子路由时，默认显示该子路由
    if (showingChildren.length === 1) {
        return true
    }

    // 如果没有子路由可显示，则显示父路由
    if (showingChildren.length === 0) {
        onlyOneChild.value = { ...parent, path: '', noShowingChildren: true }
        return true
    }

    return false
};

/**
 * 解析路由路径
 * @param routePath 路由路径
 * @param routeQuery 路由查询参数
 * @returns 解析后的路径或路由对象
 */
const resolvePath = (routePath:string, routeQuery?:string): any => {
    // 外部链接直接返回
    if (isExternal(routePath)) {
        return routePath
    }
    if (isExternal(props.basePath)) {
        return props.basePath
    }
    // 有查询参数时返回路由对象
    if (routeQuery) {
        let query = JSON.parse(routeQuery);
        return { path: getNormalPath(props.basePath + '/' + routePath), query: query }
    }
    // 否则返回标准化的路径
    return getNormalPath(props.basePath + '/' + routePath)
}

/**
 * 检查标题是否需要显示完整文本（超过5个字符时显示）
 * @param title 标题文本
 * @returns 标题文本或空字符串
 */
const hasTitle = (title: string | undefined): string => {
    if(!title || title.length <= 5) {
        return "";
    }
    return title;
}
</script>
