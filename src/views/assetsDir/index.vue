<template>
  <!-- 资产目录主组件容器 -->
  <div class="assets-dir">
    <!-- 头部搜索区域 -->
    <div class="assets-dir__header">
      <!-- 调试用注释 -->
      <!-- {{allParams}} -->
      <!-- {{filterTreeParams}} -->
      <!-- {{cacheCheckNodes}} -->
      <!-- 资产搜索组件 -->
      <assets-search ref="searchRef" :curValue="allParams.keyword" />
    </div>
    
    <!-- 主体内容区域 -->
    <div class="assets-dir__body">
      <!-- 左侧筛选树区域 -->
      <div class="assets-dir__body-left">
        <!-- 筛选内容树组件 -->
        <filter-content ref="treeInstance" v-loading="filterContentLoading" :data-source="filterContentData" @onCheck="handleCheckNodes" />
      </div>
      
      <!-- 中间筛选和列表区域 -->
      <div class="assets-dir__body-middle">
        <!-- 筛选条件展示组件 -->
        <filter-condition
          :data-source="filterConditionData"
          v-loading="filterConditionLoading"
          @onRemoveItem="handleRemoveItem"
          @onRemoveAll="handleRemoveAll"
        />
        
        <!-- 资产分类组件 -->
        <assets-classes
          v-loading="assetsClassesLoading"
          ref="assetsClassesInstance"
          :data-source="assetsClassesData"
          :cur-id="curAssetGroupId"
          @checkAssetsClasses="handleCheckAssetsClasses"
        >
          <!-- 筛选标签组件 -->
          <filter-tag ref="filterTagInstance" :cur-id="curAssetGroupId" @changeFilterTag="handleChangeFilterTag" />
        </assets-classes>
        
        <!-- 资产卡片列表组件 -->
        <assets-card-list
          ref="assetsCardListInstance"
          v-loading="assetsCardListLoading"
          :data-source="assetsCardListData"
          @onUpdateSort="handleUpdateSort"
          @onUpdatePager="handleUpdatePager"
        />
      </div>
      
      <!-- 右侧热门和最近浏览区域 -->
      <div class="assets-dir__body-right">
        <!-- 热门资产列表组件 -->
        <assets-hot-list :data-source="hotListData" v-loading="hotListLoading" />
        <!-- 最近浏览列表组件 -->
        <assets-review-list :data-source="reviewListData" v-loading="reviewListLoading" />
      </div>
    </div>
  </div>
</template>
<script setup>
// 导入组件
import AssetsClasses from './components/assetsClasses' // 资产类型组件
import AssetsCardList from './components/assetsCardList' // 数据资产列表组件
import AssetsHotList from './components/assetsHotList' // 热门资产组件
import AssetsReviewList from './components/assetsReviewList' // 最近浏览组件
import FilterCondition from './components/filterCondition' // 筛选条件组件
import FilterContent from './components/filterContent' // 筛选内容组件
import FilterTag from './components/filterTag' // 筛选标签组件

// 导入工具和枚举
import bus from "@/utils/eventBus" // 事件总线
import { GroupIdEnums } from '@/enums/AssetsClassesEnum' // 资产分类枚举
import { isDisabledMenu } from '@/utils/auth' // 菜单权限判断

// 导入API
import { GetAssetsClasses, QueryAssetsCardList, QueryTreeStructByClassesId, GetAssetsReviewList, GetAssetsHotList, addCollect, cancelCollect } from '@/api/assetsDir' // 资产目录相关API接口

// 获取组件实例和路由
const { proxy } = getCurrentInstance() // 获取组件实例
const router = useRouter() // 路由实例

// 响应式数据定义
const curAssetGroupId = ref(0) // 当前选中的资产类型ID，初始值为0
const allParams = ref({}) // 所有查询参数的集合
const assetsClassesData = shallowRef([]) // 资产类型数据 (指标选项卡)
const assetsClassesLoading = ref(false) // 资产类型数据加载状态
const assetsCardListData = shallowRef({}) // 资产卡片列表数据
const assetsCardListLoading = ref(false) // 资产卡片列表加载状态
const filterContentData = shallowRef([]) // 筛选内容树数据
const filterContentLoading = ref(false) // 筛选内容树加载状态
const filterConditionData = ref([]) // 过滤条件数据
const filterConditionLoading = ref(false) // 过滤条件加载状态
const hotListData = shallowRef([]) // 热门资产列表数据
const hotListLoading = ref(false) // 热门资产列表加载状态
const reviewListData = shallowRef([]) // 最近浏览列表数据
const reviewListLoading = ref(false) // 最近浏览列表加载状态

// 组件引用
const searchRef = ref(null) // 检索组件实例
const boxRef = ref(null) // 容器引用
const assetsClassesInstance = ref(null) // 资产类型组件实例
const assetsCardListInstance = ref(null) // 资产卡片列表组件实例
const filterTagInstance = ref(null) // 过滤标签组件实例
const treeInstance = ref(null); // 过滤树组件实例

// 其他响应式变量
const subjectDomainCodesArr = ref([]) // 主题域的属性集合
const filterTreeParams = ref({}) // 过滤树的参数
const cacheCheckNodes = ref([]) // 缓存的选中节点集合
// 组件挂载前的生命周期钩子
onBeforeMount(()=>{
  // 检查菜单权限，如果没有数据目录权限则跳转到首页
  if(isDisabledMenu('assets-dir')) {
    ElMessage({ type:'error', message: '数据目录页面已停止访问，请联系管理员'})
    proxy?.$router.push({ path: '/index'})  
  }
})

// 获取资产类型数据
const getAssetsClassesApi = async () => {
  assetsClassesLoading.value = true
  const { data } = await GetAssetsClasses() // 调用获取资产类型API
  assetsClassesData.value = data // 设置资产类型数据
  assetsClassesLoading.value = false // 关闭加载状态
}

// 获取热门资产列表数据
const getAssetsHotListApi = async() => {
  hotListLoading.value = true
  const { data } = await GetAssetsHotList() // 调用获取热门资产API
  hotListData.value = data // 设置热门资产数据
  hotListLoading.value = false // 关闭加载状态
}

// 获取最近浏览资产数据
const getAssetsReviewApi = async() => {
  reviewListLoading.value = true
  const { data } = await GetAssetsReviewList() // 调用获取最近浏览API
  reviewListData.value = data // 设置最近浏览数据
  reviewListLoading.value = false // 关闭加载状态
}

// 判断第一层是否是业务视角节点，并为其子节点添加flag标记
const addFlag = (arr) => {
  for(const i in arr) {
    if(arr[i].id == '20230616001') { // 业务视角节点ID
      arr[i].flag = true; // 标记为业务视角节点
      if(arr[i].children && arr[i].children.length > 0) {
        addFlag1(arr[i].children) // 递归处理子节点
      }
    }
  }
}

// 递归遍历业务视角下所有节点，为它们添加flag字段标记为主题域节点
const addFlag1 = (arr) => {
  for(const i in arr) {
    arr[i].flag = true; // 标记为主题域节点
    if(arr[i].children && arr[i].children.length > 0) {
      addFlag1(arr[i].children) // 递归处理子节点
    } else if(arr[i].children == []) {
      arr[i].flag = true // 空数组也标记为主题域节点
    }
  }
}

// 查询过滤树数据
const queryFilterTreeApi = async (params = { classesId : GroupIdEnums.ALL })=> {
  filterContentData.value = [] // 清空旧数据
  filterContentLoading.value = true // 开启加载状态
  const { data } = await QueryTreeStructByClassesId(params) // 调用查询树结构API
  addFlag(data); // 为业务视角节点添加标记
  filterContentData.value = data // 设置过滤树数据
  filterContentLoading.value = false // 关闭加载状态
  // 获取主题域的属性集合
  subjectDomainCodesArr.value = filterContentData.value.filter(item=> !item.parentId).map(item=>item.labelValue)
}

/**
 * 初始化过滤树参数
 */
const initFilterTreeParams = () => {
  filterTreeParams.value = {} // 重置过滤参数对象
  // 为每个主题域创建空数组作为参数值
  subjectDomainCodesArr.value.forEach(code => {
    filterTreeParams.value[code] = []
  })
}

// 查询资产卡片列表数据
const queryAssetsCardListApi = async (params)=> {
  // assetsCardListData.value = {} // 可选：清空旧数据
  assetsCardListLoading.value = true // 开启加载状态
  const result = await QueryAssetsCardList(params) // 调用查询资产卡片列表API
  assetsCardListData.value = result // 设置资产卡片列表数据
  assetsCardListLoading.value = false // 关闭加载状态
}

// 初始化资产卡片列表控件（排序、分页）
const initAssetsCardListController = () => {
  if(assetsCardListInstance.value !== null) {
    assetsCardListInstance.value.initSort() // 初始化排序
    assetsCardListInstance.value.initPager() // 初始化分页
    // 重置分页和排序参数
    allParams.value.pageSize = 10;
    allParams.value.pageNum = 1;
    allParams.value.sort = null;
  }
}

// 选择资产类型时的处理函数
const handleCheckAssetsClasses = async(groupId) => {
  // 临时修改（已注释）
  // if(groupId === 14) {
  //   router.push('/business-terms/home')
  //   return
  // }
  
  cacheCheckNodes.value = [] // 清空缓存的选中节点
  initAllParams() // 初始化所有参数
  handleRemoveAll() // 清空所有过滤条件
  curAssetGroupId.value = groupId // 设置当前选中的资产类型ID
  allParams.value.groupId = groupId // 更新查询参数中的资产类型ID
  allParams.value.keyword = router.currentRoute.value.query.q // 从路由参数获取关键词
  
  // 如果选择的是业务术语(14)，设置默认按发布时间降序排序
  if (groupId === 14) {
    allParams.value.sort = '4'; // 设置排序参数
    assetsCardListInstance.value.sortParams['publishTime'].order = 'descending'; // 更新组件内部排序参数
    assetsCardListInstance.value.updateSortActive('publishTime', 'descending') // 更新排序UI状态
  }
  
  searchRef.value.setKeyword(router.currentRoute.value.query.q) // 设置搜索关键词
  queryFilterTreeApi({ classesId: toRaw(curAssetGroupId.value)}); // 查询对应资产类型的过滤树数据
}

// 选择过滤标签时的处理函数
const handleChangeFilterTag = filterTagParams => {
  initAssetsCardListController() // 初始化资产卡片列表控件
  searchRef.value.setKeyword(router.currentRoute.value.query.q) // 设置搜索关键词
  allParams.value = { ...allParams.value, ...filterTagParams } // 合并过滤标签参数到总参数中
}

// 操作排序时的处理函数
const handleUpdateSort = sortParams => {
  searchRef.value.setKeyword(router.currentRoute.value.query.q) // 设置搜索关键词
  allParams.value = {...allParams.value, ...sortParams } // 合并排序参数到总参数中
}

/**
 * 侧边栏树节点选择时的处理函数
 * @param list 选择的节点集合
 * @param checkNode 当前选中的单个节点
*/
const handleCheckNodes = (list, checkNode) => {
  // 缓存未存在的勾选节点
  const hasNodeIndex = cacheCheckNodes.value.findIndex(item=> item.id === checkNode.id)
  if (hasNodeIndex === -1) {
    cacheCheckNodes.value.push(checkNode)
  }
  // console.log('----------------------------------------------------')
  // console.log('树勾选传回的数据', JSON.stringify(cacheCheckNodes.value))
  
  initAssetsCardListController() // 初始化资产卡片列表控件
  filterConditionLoading.value = true // 开启过滤条件加载状态
  initFilterTreeParams() // 初始化过滤参数
  filterConditionData.value = list // 设置过滤条件数据
  filterConditionLoading.value = false // 关闭过滤条件加载状态
  
  // 为每个选择的节点更新过滤树参数
  list.forEach(node=> filterTreeParams.value[node.subjectDomainCode]?.push(node.nodeCode))
  
  searchRef.value.setKeyword(router.currentRoute.value.query.q) // 设置搜索关键词
  allParams.value = {...allParams.value, ...filterTreeParams.value } // 合并过滤参数到总参数中
}

/**
 * 取消勾选节点的处理函数
 * @param curId 要取消勾选的节点ID
 * @param curCode 要取消勾选的节点编码
 * @param sDCode 主题域编码，对应过滤参数的key
*/
const unCheckNodes = (curId, curCode, sDCode) => {
  // 操作左侧树，设置节点状态为未选中
  treeInstance.value.setCurrentKey(curId)
  
  // 通过节点编码的索引，删除过滤器数据中的该项
  const curIndex = filterConditionData.value.findIndex( d => d.nodeCode === curCode)
  filterConditionData.value.splice(curIndex, 1)
  
  // 通过节点编码的索引，删除过滤参数集合中的该项
  const curIndex2 = filterTreeParams.value[sDCode].findIndex(code => code === curCode)
  filterTreeParams.value[sDCode].splice(curIndex2, 1)
}

// 在树形结构中查找父节点
const getParentNode = (data, key) => {
  for (let i = 0; i < data.length; i++) {
    if (data[i].children?.length) {
      // 检查当前节点的子节点中是否包含目标节点
      if (data[i].children.some((item) => item.id === key)) {
        return data[i] // 返回父节点
      } else {
        // 递归查找子节点的子节点
        const temp = getParentNode(data[i].children, key)
        if (temp) return temp
      }
    }
  }
  return null // 未找到父节点
}

// 在树形结构中查找当前节点
const getCurrentNode = (data, key) => {
  for (let i = 0; i < data.length; i++) {
      if (data[i].id === key) {
          return data[i] // 找到目标节点，直接返回
      } else {
          // 递归查找子节点
          if (data[i].children && data[i].children.length > 0) {
              let res = getCurrentNode(data[i].children, key);
              if (res) {
                  return res
              }
          }
      }
  }
  return null // 未找到目标节点
}

// 递归删除节点的所有子节点
const removeAllChildrenNodes = (item, sDCode) => {
  // console.log('item', item)
  if(item.children.length === 0) {
    return; // 没有子节点，直接返回
  }
  // 遍历子节点，递归删除
  for(let sitem of item.children) {
    unCheckNodes(sitem.id, sitem.code, sDCode) // 取消勾选当前子节点
    removeAllChildrenNodes(sitem, sDCode) // 递归删除子节点的子节点
  }
}
/**
 * 顶部删除单个过滤条件时的处理函数
 * @param nodeItem 要删除的过滤条件项
 * - subjectDomainCode: 主题域编码，分页列表接口入参的key
 * - nodeCode: 节点编码
 * - nodeId: 节点ID
*/
const handleRemoveItem = nodeItem => {
  const { subjectDomainCode, nodeCode, nodeId } = nodeItem;
  // console.log('删除的id----------->', nodeId)
  /*
  处理逻辑：
  1. 当删除的节点是父级时, 删除当前节点所有的子级
  2. 当删除的节点是子级时, 那么删除父级
  - cacheCheckNodes.value: 每次勾选传来的数据(N级)
  - unCheckNodes(): 删除操作函数
  */
  
  // 查找父节点
  const parentNode = getParentNode(cacheCheckNodes.value, nodeId)
  const currentNode = getCurrentNode(filterContentData.value, nodeId)
  
  // 情况1：删除的是子节点
  if(parentNode) {
    console.log('删除的子节点')
    // 如果父节点存在于过滤参数中，也删除父节点
    if(filterTreeParams.value[subjectDomainCode].findIndex(code => code === parentNode.code) !== -1) {
      unCheckNodes(parentNode.id, parentNode.code, subjectDomainCode)
    }
    // 如果当前删除节点有子节点，递归删除所有子节点
    if(currentNode.children.length > 0) {
      removeAllChildrenNodes(currentNode, subjectDomainCode)
    }
    // 删除当前节点
    unCheckNodes(nodeId, nodeCode, subjectDomainCode)
  }
  // 情况2：删除的是父节点
  else {
    console.log('删除的父节点')
    for(let item of cacheCheckNodes.value) {
      if(item.code === nodeCode) {
        unCheckNodes(nodeId, nodeCode, subjectDomainCode) // 删除当前节点
        removeAllChildrenNodes(item, subjectDomainCode) // 递归删除所有子节点、孙子节点等
      }
    }
  }
  
  initAssetsCardListController() // 初始化资产卡片列表控件
  allParams.value = {...allParams.value, ...filterTreeParams.value } // 更新所有参数（触发列表刷新）
}

// 顶部清空所有过滤条件时的处理函数
const handleRemoveAll = () => {
  cacheCheckNodes.value = [] // 清空缓存的选中节点
  initAssetsCardListController() // 初始化资产卡片列表控件
  initFilterTreeParams() // 重置过滤参数
  treeInstance.value.resetChecked() // 操作左侧树，取消所有节点的选中状态
  filterConditionData.value = [] // 清空过滤条件数据
  allParams.value = {...allParams.value, ...filterTreeParams.value } // 更新所有参数（触发列表刷新）
}

// 操作分页时的处理函数
const handleUpdatePager = pagerParams => {
  allParams.value = {...allParams.value, ...pagerParams } // 合并分页参数到总参数中（触发列表刷新）
}

// 初始化所有参数的处理函数
const initAllParams = () => {
  initAssetsCardListController() // 初始化资产卡片列表控件
  filterTagInstance.value.initFilterParams() // 初始化过滤标签参数
  allParams.value = {} // 清空所有参数
  // 合并分页参数和资产类型ID到总参数中
  allParams.value = Object.assign(assetsCardListInstance.value.pagerParams, { groupId : toRaw(curAssetGroupId.value)})
}

// 组件挂载时的生命周期钩子
onMounted(async()=>{
  initAllParams() // 初始化所有参数
  getAssetsHotListApi() // 调用获取热门资产接口
  getAssetsReviewApi() // 调用获取最近浏览接口
  getAssetsClassesApi() // 调用获取资产类型接口
  await queryFilterTreeApi() // 调用获取过滤树接口
  
  allParams.value.keyword = router.currentRoute.value.query.q // 从路由参数获取关键词
  
  // 处理首页跳转到数据目录的情况
  const groupIdWithRouter = Number(router.currentRoute.value.query.classesId) // 从路由参数获取资产类型ID
  const subjectDomainCode = router.currentRoute.value.query.subjectDomainCode; // 从路由参数获取主题域编码
  treeInstance.value.setCheckedNode(subjectDomainCode) // 设置树的选中节点
  
  // 如果路由参数中有资产类型ID，调用处理函数
  groupIdWithRouter && handleCheckAssetsClasses(groupIdWithRouter)
})

// 监听路由参数中关键词的变化，用于数据检索更新
watch(() => router.currentRoute.value.query.q, (newValue, oldValue) => {
  // console.log(newValue, oldValue)

  if(assetsCardListInstance.value !== null) {
    initAllParams() // 初始化所有参数
  }
  if(treeInstance.value !== null) {
    handleRemoveAll() // 清空所有过滤条件
  }
  allParams.value.keyword = newValue; // 更新关键词参数
}, { immediate: true, deep: true })

// 监听过滤树参数变化，用于控制树的展开/收起状态
watch( ()=> filterTreeParams.value, (newValue)=>{
  let reg = /^0+$/g; // 匹配全0的正则表达式
  const lenArr = []
  
  // 收集每个主题域参数数组的长度
  for(let key in newValue) {
    lenArr.push(newValue[key].length)
  }
  
  // 如果所有主题域参数数组长度都是0（即没有过滤条件），则收起树
  if(reg.test(lenArr.join(''))) {
    treeInstance.value.expandTree()
  }
}, { immediate: false, deep: true })

// 监听所有参数变化，用于触发资产卡片列表的查询
watch(allParams, ()=>{
  const params = toRaw(allParams.value) // 获取原始参数对象
  // console.log('--->', params)
  // 如果参数不为空，调用查询资产卡片列表API
  Object.keys(allParams.value).length !== 0 && queryAssetsCardListApi(params)
}, { immediate: false, deep: true })

// 监听跳转到详情页事件，更新最近浏览列表
bus.on('monitorGoToDetail', ()=> {
  getAssetsReviewApi() // 重新获取最近浏览列表数据
})

// 监听收藏操作事件
bus.on('monitorUpdateFavorites', async ({id, status})=>{
  // 添加收藏
  if (status == 0) {
    const payload = { assetsId : id }
    const { code, msg } = await addCollect(payload) // 调用添加收藏API
    code === 200 && ElMessage({ message: msg, type: 'success' }); // 添加成功提示
  }
  // 取消收藏
  else if(status == 1) {
    const { code, msg } = await cancelCollect(id) // 调用取消收藏API
    code === 200 && ElMessage({ message: msg, type: 'success' }); // 取消成功提示
  }
  
  // 更新资产卡片列表数据
  const params = toRaw(allParams.value)
  queryAssetsCardListApi(params)
})

// 组件销毁时的生命周期钩子
onUnmounted(()=>{
  bus.off('monitorUpdateFavorites') // 移除收藏操作事件监听，避免内存泄漏
})
</script>

<style lang="scss">
/* 高亮面板样式 */
.panel-highlight {
  padding:14px;
}

/* 资产目录主容器样式 */
.assets-dir {
    display: flex;
    flex-direction: column;
    margin: 0 -100px;
    background-color: #f5f7fa;
    
    /* 头部样式 */
    &__header {
      box-sizing: border-box;
      height: 180px;
      padding-top:60px;
      background-color:#e8f0fe;
      background: url(../../assets/images/assets-dir-bg-new.png) no-repeat;
      background-position: 0 -60px;
      
      /* 搜索组件居中 */
      .assets-search {
        margin: 0 auto;
      }
    }
    
    /* 主体内容区域样式 */
    &__body {
      display: flex;
      margin: 0 16px 16px;
      
      /* 左侧筛选树样式 */
      &-left {
        width: 300px;
      }
      
      /* 中间内容区域样式 */
      &-middle {
          flex: 1;
          margin:0 16px;
          
          /* 调整加载遮罩位置 */
          .el-loading-mask {
            bottom:44px;
          }
      }
      
      /* 右侧热门和最近浏览样式 */
      &-right {
          width: 315px;
      }
    }
}
</style>
