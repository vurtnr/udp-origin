<template>
  <!-- 资产搜索组件 -->
  <div :class="['assets-search', {'assets-search--index': mode === 'index'}]">
    <!-- 标题，非首页模式显示 -->
    <h2 class="assets-search__title" v-if="mode !== 'index'">数据检索</h2>
    
    <!-- 搜索输入区域 -->
    <div class="assets-search__input">
      <!-- 首页模式的搜索输入框 -->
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
      <!-- 非首页模式的搜索输入框 -->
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
      
      <!-- 搜索弹出层 -->
      <div v-show="popoverVisible" class="assets-search__popup">
        <!-- 历史搜索列表 -->
        <div class="assets-search__history-list" v-if="lastFiveHistoryList.length">
          <h4>历史搜索</h4>
          <ol>
            <li v-for="(item,index) in lastFiveHistoryList" :key="index" @click="checkKeyWord(item)">{{ item }}</li>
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
    
    <!-- 首页模式下的历史搜索显示 -->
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
<script setup name="InputSearch" lang="ts">
/* 资产检索组件 */
// 导入Vue组件内部实例类型
import { ComponentInternalInstance } from "vue";
// 导入Vue组合式API
import { ref, reactive, computed, onMounted } from 'vue'
// 导入API接口
import { GetHotWords } from '@/api/assetsDir' 
// 导入工具函数
import { isDisabledMenu } from '@/utils/auth'

// 获取组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance; 

// 组件属性定义
defineProps({
  // 组件模式（index表示首页模式）
  mode: {
    default: ''
  },
  // 当前搜索值
  curValue: {
    default: ''
  }
})

// 响应式变量定义
const keyword = ref('') // 检索关键词
const historyList = ref([]) // 历史搜索数据，any[] - 存储搜索历史记录
const hotList = reactive([]) // 热门关键词数据，any[] - 存储热门搜索关键词
const popoverVisible = ref(false) // 弹出层显示状态

/** 请求热门关键词接口 */
const getHostListApi = async () => {
  const { data } = await GetHotWords() // 获取热门关键词数据
  data.forEach((item:any) => {
    hotList.push((item as any).name) // 将热门关键词名称添加到列表
  })
}

// 初始化历史记录
const initHistory = () => {
  // 从本地缓存获取历史关键词
  const cacheKeyWords = proxy?.$cache.local.getJSON('keywords');
  if(cacheKeyWords?.length) {
    cacheKeyWords.forEach((item:any)=> historyList.value.push(item))
  }
}

// 计算属性：获取最近5条历史搜索记录，倒序显示
const lastFiveHistoryList = computed(()=> historyList.value.slice(-5).reverse())

/* 更改关键词处理 */
const changeKeyword = (word:string) => {
  // 限制最大长度为30个字符
  if(word.length > 30) {
    ElMessage({ 
      type:'error',
      message: '最多输入30个字符！'
    })
    keyword.value = word.slice(0,30)
  } else {
    // 去除输入内容两侧空格（v-model.trim失效时的备用方案）
    keyword.value = word.replace(/^\s+|\s+$/gm,'') 
  }
}

/** 搜索关键词处理 */
const searchKeyword = () => {
  // 跳转到数据目录权限检查（注释掉）
  // if(isDisabledMenu('assets-dir')) {
  //   ElMessage({ type:'error', message: '数据目录页面已停止访问，请联系管理员'})
  //   return
  // }
  
  // 关闭弹出层
  popoverVisible.value = false
  
  // 检查关键词是否已存在于最近5条历史记录中
  const unHas = lastFiveHistoryList.value.findIndex(item => item === keyword.value) === -1
  
  // 如果关键词不为空且不存在于最近5条记录中，则添加到历史记录
  if(keyword.value && unHas) {
    historyList.value.push(keyword.value)
    // 保存到本地缓存
    proxy?.$cache.local.setJSON('keywords', historyList.value);
  }
  
  // 跳转到搜索结果页面
  proxy?.$router.push({ path: '/content-center', query: { q: keyword.value } })
}

/** 选择关键词 */
const checkKeyWord = (label) => {
  keyword.value = label
  popoverVisible.value = false
}

/** 设置关键词（暴露给父组件） */
const setKeyword = (word) => {
  keyword.value = word
}

/** 清空所有历史记录 */
const deleteAll = () => {
  // 清空本地缓存
  proxy?.$cache.local.setJSON('keywords', []);
  // 清空历史记录列表
  historyList.value = [];
  // 清空当前关键词
  keyword.value = '';
  // 关闭弹出层
  popoverVisible.value = false
}

/** 组件初始化 */
onMounted(() => {
  // 获取热门关键词（注释掉）
  //getHostListApi()
  // 初始化历史记录
  initHistory()
  // 设置当前关键词
  keyword.value = props.curValue
})

// 暴露方法给父组件
defineExpose({
  setKeyword,
})
</script>

<style lang="scss" scoped>
// 资产搜索组件容器样式
.assets-search {
  width: 900px;
  font-family: 'PingFangSC-Regular', 'PingFang SC', 'PingFangSC-Regular', 'PingFang SC' -400;
  display: flex;
  align-items: center;
  position: relative;
  
  // 首页模式样式
  &--index {
    display: block;
  }
  
  // 标题样式
  &__title {
    width: 84px;
    margin: 0;
    text-align: center;
    line-height: 32px;
    color: #000;
    font-size: 14px;
    font-weight: 500;
  }
  
  // 弹出层样式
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
    font-size: 14px;
  }
  
  // 输入区域样式
  &__input {
    .svg-icon {
      margin-right: 14px;
    }
    
    // 输入框外层容器样式
    :deep(.el-input__wrapper) {
      background-color: #f8f9fb !important;
    }
    
    // 输入框内部样式
    :deep(.el-input__inner) {
      font-size: 14px !important;
      
      // 占位符样式
      &::placeholder {
        font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC';
        font-size: 14px !important;
        color: #747774 !important;
      }
    }

    // 输入框整体样式
    :deep(.el-input) {
      width: 630px;
      height: 48px;
      border-radius: 3px;
      background: rgba(255, 255, 255, 0.90);
      font-weight: normal;
      text-align: left;
      color: #333;
      cursor: pointer;
      
      // 解决输入框点击时的背景闪烁问题
      .el-input__inner {
        box-shadow: 0 0 0px 1000px transparent inset !important;
      }

      // 输入框外层容器交互样式
      .el-input__wrapper {
        box-shadow: none;
        border: 1px solid transparent;
        
        // 悬停样式
        &:hover {
          box-shadow: none;
          border: 1px solid #1e62ff;
        }

        // 聚焦样式
        &.is-focus {
          border: 1px solid #1e62ff;
          box-shadow: 0 0 9px 5px rgba(30, 98, 255, 0.1);
        }
      }
    }

    // 搜索按钮样式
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

  // 历史搜索和热门关键词列表公共样式
  &__history-list,
  &__hotword-list {
    ol {
      padding: 0;
      padding: 0;
    }
    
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
      
      // 悬停样式
      &:hover {
        color: #1e62ff;
        border-color: #1e62ff;
      }
    }
  }

  // 热门关键词列表样式
  &__hotword-list {
    li {
      color: #e60012;
      display: inline-flex;
      align-items: center;
      max-width: unset;
      margin-bottom: 8px;
      
      svg {
        font-size: 18px;
        margin-right: 4px;
      }
      
      span {
        display: inline-block;
        max-width: 7rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      // 悬停样式
      &:hover {
        color: #e60012;
        border-color: #e60012;
      }
    }
  }

  // 首页模式下的历史搜索列表样式
  &__history-list.tile {
    display: flex;
    padding-left: 20px;
    font-family: "PingFangSC-Light", "PingFang SC Light", "PingFang SC";
    
    h4 {
      font-size: 14px;
      color: #747774;
      margin:0 10px 0 0;
      line-height: 60px;
    }

    li {
      border: 0;
      padding: 0;
      font-size: 14px;
      color: #747774;
      margin-right: 18px;

      // 悬停样式
      &:hover {
        color: #1e62ff;
      }
    }
  }
}
</style>
