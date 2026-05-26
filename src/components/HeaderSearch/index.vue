<template>
  <!-- 头部搜索组件容器 -->
  <div :class="{ 'show': show }" class="header-search">
    <!-- 搜索图标 -->
    <svg-icon class-name="search-icon" icon-class="search" @click.stop="click" />
    <!-- 搜索选择器 -->
    <el-select
      ref="headerSearchSelectRef"
      v-model="search"
      :remote-method="querySearch"
      filterable
      default-first-option
      remote
      placeholder="Search"
      class="header-search-select"
      @change="change"
    >
      <!-- 搜索结果选项 -->
      <el-option v-for="option in options" :key="option.item.path" :value="option.item" :label="option.item.title.join(' > ')" />
    </el-select>
  </div>
</template>

<script setup lang="ts">
/**
 * 头部搜索组件
 * @description 提供路由搜索功能，支持模糊搜索和跳转
 */
import { ref, computed, onMounted, watch, watchEffect, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import Fuse from 'fuse.js';
import { getNormalPath } from '@/utils/ruoyi';
import { isHttp } from '@/utils/validate';
import usePermissionStore from '@/store/modules/permission';
import { RouteOption } from 'vue-router';

// 定义路由数据类型
type Router = Array<{
    path: string;
    title: string[];
}>;

// 搜索关键词
const search = ref('');
// 搜索结果选项
const options = ref<any>([]); /** any 为对象，包含搜索结果项 */
// 搜索池，存储所有可搜索的路由
const searchPool = ref<Router>([]);
// 是否显示搜索框
const show = ref(false);
// Fuse.js实例，用于模糊搜索
const fuse = ref();
// 搜索选择器引用
const headerSearchSelectRef = ref('');// ElSelect 使用时修复
// 路由实例
const router = useRouter();
// 从权限存储中获取路由列表
const routes = computed(() => usePermissionStore().routes);

/**
 * 处理搜索图标点击事件
 * @description 切换搜索框的显示/隐藏状态
 */
const click = () => {
    show.value = !show.value
    if (show.value) {
        // 使用时修复 headerSearchSelectRef.value && headerSearchSelectRef.value.focus()
    }
};
/**
 * 关闭搜索框
 * @description 清空搜索结果并隐藏搜索框
 */
const close = () => {
    // 使用时修复 headerSearchSelectRef.value && headerSearchSelectRef.value.blur()
    options.value = []
    show.value = false
};
/**
 * 处理搜索结果选择事件
 * @param {any} val - 选中的搜索结果项
 */
const change = (val: any) => { /** any 为对象，包含选中的路由信息 */
    const path = val.path;
    if (isHttp(path)) {
        // http(s):// 路径新窗口打开
        const pindex = path.indexOf("http");
        window.open(path.substr(pindex, path.length), "_blank");
    } else {
        // 内部路由跳转
        router.push(path)
    }
    // 重置搜索状态
    search.value = ''
    options.value = []
    nextTick(() => {
        show.value = false
    })
};
/**
 * 初始化Fuse搜索实例
 * @param {Router} list - 路由列表
 */
const initFuse = (list: Router) => {
    fuse.value = new Fuse(list, {
        shouldSort: true, // 结果排序
        threshold: 0.4, // 匹配阈值
        location: 0, // 匹配位置
        distance: 100, // 匹配距离
        minMatchCharLength: 1, // 最小匹配字符长度
        keys: [{
            name: 'title',
            weight: 0.7 // 标题权重
        }, {
            name: 'path',
            weight: 0.3 // 路径权重
        }]
    })
};
/**
 * 生成可搜索的路由列表
 * @description 过滤出可以在侧边栏显示的路由，并生成国际化标题
 * @param {RouteOption[]} routes - 原始路由列表
 * @param {string} basePath - 基础路径
 * @param {string[]} prefixTitle - 标题前缀
 * @returns {Router} 可搜索的路由列表
 */
const generateRoutes = (routes: RouteOption[], basePath = '', prefixTitle: string[] = []) => {
    let res: Router = []
    routes.forEach(r => {
        // 跳过隐藏的路由
        if (!r.hidden) {
            // 处理路径格式
            const p = r.path.length > 0 && r.path[0] === '/' ? r.path : '/' + r.path;
            const data = {
                path: !isHttp(r.path) ? getNormalPath(basePath + p) : r.path,
                title: [...prefixTitle]
            }
            // 如果路由有标题，则添加到结果列表
            if (r.meta && r.meta.title) {
                data.title = [...data.title, r.meta.title];
                // 只有有重定向的路由才添加到搜索池
                if (r.redirect !== 'noRedirect') {
                    res.push(data);
                }
            }
            // 递归处理子路由
            if (r.children) {
                const tempRoutes = generateRoutes(r.children, data.path, data.title);
                if (tempRoutes.length >= 1) {
                    res = [...res, ...tempRoutes];
                }
            }
        }
    })
    return res;
};
/**
 * 处理远程搜索
 * @description 根据查询词搜索路由
 * @param {string} query - 查询词
 */
const querySearch = (query: string) => {
    if (query !== '') {
        options.value = fuse.value.search(query)
    } else {
        options.value = []
    }
};

/**
 * 组件挂载完成后初始化搜索池
 */
onMounted(() => {
    searchPool.value = generateRoutes(routes.value);
})

/**
 * 监听路由变化，更新搜索池
 */
watchEffect(() => {
    searchPool.value = generateRoutes(routes.value)
})

/**
 * 监听搜索框显示状态，添加/移除点击外部关闭事件
 */
watch(show, (value) => {
    if (value) {
        document.body.addEventListener('click', close)
    } else {
        document.body.removeEventListener('click', close)
    }
})

/**
 * 监听搜索池变化，重新初始化Fuse实例
 */
watch(searchPool, (list) => {
    initFuse(list)
})
</script>

<style lang="scss" scoped>
/* 头部搜索组件样式 */
.header-search {
  font-size: 0 !important;

  /* 搜索图标样式 */
  .search-icon {
    cursor: pointer;
    font-size: 18px;
    vertical-align: middle;
  }

  /* 搜索选择器样式 */
  .header-search-select {
    font-size: 18px;
    transition: width 0.2s; /* 宽度变化过渡动画 */
    width: 0; /* 默认隐藏 */
    overflow: hidden;
    background: transparent;
    border-radius: 0;
    display: inline-block;
    vertical-align: middle;

    /* 自定义输入框样式 */
    :deep(.el-input__inner) {
      border-radius: 0;
      border: 0;
      padding-left: 0;
      padding-right: 0;
      box-shadow: none !important;
      border-bottom: 1px solid #d9d9d9;
      vertical-align: middle;
    }
  }

  /* 显示状态样式 */
  &.show {
    .header-search-select {
      width: 210px; /* 显示时的宽度 */
      margin-left: 10px;
    }
  }
}
</style>
