<template>
  <!-- 资产检索组件的根容器，根据mode属性动态添加类名 -->
  <div :class="['assets-search', {'assets-search--index': mode === 'index'}]">
    <!-- 标题，在非index模式下显示 -->
    <h2 class="assets-search__title" v-if="mode !== 'index'">数据检索</h2>
    <!-- 搜索输入区域 -->
    <div class="assets-search__input">
      <!-- index模式下的搜索输入框 -->
      <template v-if="mode === 'index'">
        <el-input
          v-model.trim="keyword"
          placeholder="请输入搜索关键词"
          maxlength="31"
          clearable
          @input="changeKeyword"
          @keyup.enter="searchKeyword"
        />
      </template>
      <!-- 非index模式下的搜索输入框 -->
      <template v-else>
        <el-input
          v-model.trim="keyword"
          placeholder="请输入搜索关键词"
          maxlength="31"
          clearable
          @input="changeKeyword"
          @keyup.enter="searchKeyword"
          @click="popoverVisible = !popoverVisible"
          autofocus
        />
      </template>
      <!-- 搜索按钮 -->
      <el-button type="primary" @click="searchKeyword"><svg-icon icon-class="search-line" />搜索</el-button>
      <!-- 弹出层，显示历史搜索和热门关键词 -->
      <div v-show="popoverVisible" class="assets-search__popup">
        <!-- 历史搜索列表 -->
        <div class="assets-search__history-list" v-if="lastFiveHistoryList.length">
          <h4>历史搜索</h4>
          <ol>
            <li v-for="(item,index) in lastFiveHistoryList" :key="index" @click="checkKeyWord(item)">{{ item }}</li>
            <!-- 清空历史搜索按钮 -->
            <li>
              <el-icon @click="deleteAll" style="vertical-align: middle;"><Close /></el-icon>
            </li>
          </ol>
        </div>
        <!-- 热门关键词列表 -->
        <div class="assets-search__hotword-list">
          <h4>热门关键词</h4>
          <ol>
            <li v-for="(item, index) in hotList" :key="index" @click="checkKeyWord(item)">
              <svg-icon icon-class="hot" />
              <span>{{ item }}</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
    <!-- index模式下的历史搜索列表 -->
    <div v-if="mode === 'index'" class="assets-search__history-list tile">
      <template v-if="lastFiveHistoryList.length">
        <h4>历史搜索：</h4>
        <ol>
          <li v-for="(item, index) in lastFiveHistoryList" :key="index" @click="checkKeyWord(item)">{{ item }}</li>
          <li>
            <el-icon @click="deleteAll" style="vertical-align: middle;"><Close /></el-icon>
          </li>
        </ol>
      </template>
    </div>
  </div>
</template>
<script setup>
/**
 * 资产检索组件
 * @description 提供数据资产搜索功能，支持历史搜索记录、热门关键词和搜索跳转
 */
// 导入依赖库
import { GetHotWords } from '@/api/assetsDir' // 获取热门关键词API
import { isDisabledMenu } from '@/utils/auth' // 菜单权限检查工具
import { ref, reactive, computed, onMounted, getCurrentInstance } from 'vue' // Vue组合式API
// 组件属性定义
const props = defineProps({
  /** 组件模式，index表示在首页显示，其他值表示在其他页面显示 */
  mode: {
    default: ''
  },
  /** 当前搜索关键词 */
  curValue: {
    default: ''
  }
})
// 获取组件内部实例
const { proxy } = getCurrentInstance() 

// 响应式变量定义
/** 搜索关键词 */
const keyword = ref('') 
/** 历史搜索数据列表 */
const historyList = ref([]) 
/** 热门关键词数据列表 */
const hotList = reactive([]) 
/** 弹出层显示状态 */
const popoverVisible = ref(false)

/**
 * 请求热门关键词接口
 * @description 从服务器获取热门搜索关键词列表
 */
const getHostListApi = async () => {
  const { data } = await GetHotWords()
  data.forEach(item => {
    hotList.push(item.name)
  })
}

/**
 * 初始化历史搜索记录
 * @description 从本地缓存中获取历史搜索关键词列表
 */
const initHistory = () => {
  const cacheKeyWords = proxy?.$cache.local.getJSON('keywords');
  if(cacheKeyWords?.length) {
    cacheKeyWords.forEach(item=> historyList.value.push(item))
  }
}

/**
 * 计算属性：获取最新的5条历史搜索记录
 * @returns {Array} 最新的5条历史搜索记录
 */
const lastFiveHistoryList = computed(()=> historyList.value.slice(-5).reverse())

/**
 * 更改关键词处理函数
 * @description 处理关键词输入变化，限制长度和去除空格
 * @param {string} word - 输入的关键词
 */
const changeKeyword = (word) => {
  if(word.length > 30) {
    ElMessage({
      type:'error',
      message: '最多输入30个字符！'
    })
    keyword.value = word.slice(0,30)
  } else {
    keyword.value = word.replace(/^\s+|\s+$/gm,'') // v-model.trim失效时, 去除输入内容两侧空格.
  }
}

/**
 * 搜索关键词处理函数
 * @description 执行搜索操作，包括权限检查、历史记录保存和页面跳转
 */
const searchKeyword = () => {
  // 检查数据目录页面访问权限
  if(isDisabledMenu('assets-dir')) {
    ElMessage({ type:'error', message: '数据目录页面已停止访问，请联系管理员'})
    return
  }
  
  // 关闭弹出层
  popoverVisible.value = false
  
  // 保存新的搜索关键词到历史记录
  const unHas = lastFiveHistoryList.value.findIndex(item => item === keyword.value) === -1
  if(keyword.value && unHas) {
    historyList.value.push(keyword.value)
    proxy?.$cache.local.setJSON('keywords', historyList.value);
  }
  
  // 跳转到数据目录页面并传递搜索参数
  proxy?.$router.push({ path: '/assets-dir', query: { q: keyword.value } })
}

/**
 * 选择关键词处理函数
 * @description 从历史记录或热门关键词中选择一个关键词
 * @param {string} label - 选择的关键词
 */
const checkKeyWord = (label) => {
  keyword.value = label
  popoverVisible.value = false
}

/**
 * 设置关键词函数
 * @description 外部调用此函数设置搜索关键词
 * @param {string} word - 要设置的关键词
 */
const setKeyword = (word) => {
  console.log(word,'word0000')
  keyword.value = word
}

/**
 * 清空历史记录函数
 * @description 清空所有历史搜索记录
 */
const deleteAll = () => {
  proxy?.$cache.local.setJSON('keywords', []);
  historyList.value = [];
  keyword.value = '';
  popoverVisible.value = false
}

/**
 * 组件挂载后初始化
 * @description 组件挂载后获取热门关键词、初始化历史记录并设置当前关键词
 */
onMounted(() => {
  getHostListApi()
  initHistory()
  keyword.value = props.curValue
})

/**
 * 暴露组件方法
 * @description 允许外部组件调用setKeyword方法设置关键词
 */
defineExpose({
  setKeyword,
})
</script>

<style lang="scss" scoped>
/* 资产检索组件样式 */
.assets-search {
  width: 900px;
  font-family: 'PingFangSC-Regular', 'PingFang SC', 'PingFangSC-Regular', 'PingFang SC' -400;
  display: flex;
  align-items: center;
  position: relative;
  
  /* index模式样式 */
  &--index {
    display: block;
  }
  
  /* 标题样式 */
  &__title {
    width: 84px;
    margin: 0;
    text-align: center;
    line-height: 32px;
    color: #000;
    font-size: 14px;
    font-weight: 500;
  }
  
  /* 弹出层样式 */
  &__popup {
    position: absolute;
    top: 52px;
    z-index: 2;
    width: 628px;
    box-sizing: border-box;
    padding: 20px;
    background: inherit;
    border: none;
    border-radius: 3px;
    border-top-left-radius: 0px;
    border-top-right-radius: 0px;
    box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.12);
    background-color: #fff;
    font-size: 12px;
  }
  
  /* 搜索输入区域样式 */
  &__input {
    .svg-icon {
      margin-right: 12px;
    }
    
    /* 输入框样式 */
    :deep(.el-input__wrapper) {
      background-color: #f8f9fb !important;
    }
    
    /* 输入框内部样式 */
    :deep(.el-input__inner) {
      font-size: 14px !important;
      
      /* 占位符样式 */
      &::placeholder {
        font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC';
        font-size: 14px !important;
        color: #747774 !important;
      }
    }

    /* 输入框容器样式 */
    :deep(.el-input) {
      width: 630px;
      height: 48px;
      border-radius: 3px;
      background: rgba(255, 255, 255, 0.90);
      font-weight: normal;
      text-align: left;
      color: #333;
      cursor: pointer;
      
      .el-input__inner {
        box-shadow: 0 0 0px 1000px transparent inset !important;
      }

      .el-input__wrapper {
        box-shadow: none;
        border: 1px solid transparent;
        
        /* 输入框悬停样式 */
        &:hover {
          box-shadow: none;
          border: 1px solid #1e62ff;
        }

        /* 输入框聚焦样式 */
        &.is-focus {
          border: 1px solid #1e62ff;
          box-shadow: 0 0 9px 5px rgba(30, 98, 255, 0.1);
        }
      }
    }

    /* 搜索按钮样式 */
    :deep(.el-button) {
      width: 122px;
      height: 48px;
      transform: translateX(-3px);
      background: #1e62ff;
      border-radius: 0;
      font-size: 16px;
      font-weight: normal;
      color: #ffffff;
    }
  }

  /* 历史搜索和热门关键词通用样式 */
  &__history-list,
  &__hotword-list {
    ol {
      padding: 0;
      padding: 0;
    }
    
    /* 列表项通用样式 */
    li {
      display: inline-block;
      margin-right: 10px;
      padding: 0 8px;
      line-height: 28px;
      color: #333;
      border-radius: 2px;
      border: 1px solid #e5e5e6;
      cursor: pointer;
      max-width: 7rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      
      /* 列表项悬停样式 */
      &:hover {
        color: #1e62ff;
        border-color: #1e62ff;
      }
    }
  }

  /* 热门关键词样式 */
  &__hotword-list {
    li {
      color: #e60012;
      display: inline-flex;
      align-items: center;
      max-width: unset;
      margin-bottom: 8px;
      
      /* 热门图标样式 */
      svg {
        font-size: 18px;
        margin-right: 4px;
      }
      
      /* 关键词文本样式 */
      span {
        display: inline-block;
        max-width: 7rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      /* 热门关键词悬停样式 */
      &:hover {
        color: #e60012;
        border-color: #e60012;
      }
    }
  }

  /* 首页模式下的历史搜索样式 */
  &__history-list.tile {
    display: flex;
    padding-left: 20px;
    font-family: "PingFangSC-Light", "PingFang SC Light", "PingFang SC";
    
    /* 标题样式 */
    h4 {
      font-size: 14px;
      color: #747774;
      margin:0 10px 0 0;
      line-height: 60px;
    }

    /* 列表项样式 */
    li {
      border: 0;
      padding: 0;
      font-size: 14px;
      color: #747774;
      margin-right: 18px;

      /* 列表项悬停样式 */
      &:hover {
        color: #1e62ff;
      }
    }
  }
}
</style>
