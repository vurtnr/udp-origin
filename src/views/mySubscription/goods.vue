<template>
  <!-- 我的订阅页面主容器 -->
  <div class="my-subscription">
    <!-- 标题卡片组件，显示页面标题和描述 -->
    <TitleCard use-title="我的订阅-我的数据" title-desc=""></TitleCard>
    <!-- 用户数据表格面板容器 -->
    <div class="user-table merge-panel">
      <!-- 页面切换动画容器，带有加载状态 -->
      <transition
        :enter-active-class="proxy?.animate.searchAnimate.enter"
        :leave-active-class="proxy?.animate.searchAnimate.leave"
        v-loading.fullscreen.lock="reportListLoading"
      >
        <!-- 主内容区域 -->
        <div class="content">
          <!-- 分类选择和操作按钮区域 -->
          <div class="content-class">
            <!-- 单选按钮组：切换我的订阅/我的本地文件分类 -->
            <el-radio-group v-model="queryParams.createType" size="large" @change="handleCheckClasses">
              <el-radio-button label="我的订阅" value="1" />
              <el-radio-button label="我的本地文件" value="2" />
            </el-radio-group>
            <!-- 查看远程访问信息按钮 -->
            <el-button type="primary" @click="openRemoteJDBCDialog">查看远程访问信息</el-button>
          </div>
          <!-- 搜索和列表区域 -->
          <div class="content-body">
            <!-- 搜索条件区域：根据选择类型显示不同搜索框 -->
            <div class="content-body__search">
              <!-- 我的订阅类型的搜索框 -->
              <template v-if="queryParams.createType == '1'">
                <span>数据商品名称：</span>
                <el-input v-model="queryParams.serviceName" placeholder="请输入" style="width:180px" @keyup.enter="handleClickSearch" />
              </template>
              <!-- 我的本地文件类型的搜索框 -->
              <template v-if="queryParams.createType == '2'">
                <span>文件名称：</span>
                <el-input v-model="queryParams.fileName" placeholder="请输入" @keyup.enter="handleClickSearch" style="width:180px" />
              </template>
            </div>
            <!-- 无限滚动商品列表容器：当数据存在时显示 -->
            <div
              class="content-body__list"
              v-infinite-scroll="handleCurrentChange"
              :infinite-scroll-immediate="false"
              :infinite-scroll-disabled="pageDisabled"
              infinite-scroll-distance="20"
              v-if="reportList.length > 0"
            >
              <!-- 渲染商品卡片列表项组件 -->
              <card-list-item v-for="(item, index) in reportList" :data-source="item" :key="index" :type="queryParams.createType == '1' ? '2':'3'" />
            </div>
            <!-- 空数据提示：当列表为空且未加载时显示 -->
            <div class="content-body__list empty" v-if="reportList.length == 0 && !reportListLoading">
              <img src="../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
              <p>暂无数据</p>
            </div>
          </div>
          <!-- 远程访问信息对话框 -->
          <el-dialog class="jdbcDialog" title="远程访问信息" width="560px" v-model="dialogVisible" destroy-on-close @close="onClosePub">
            <!-- 说明文字 -->
            <p>注：自助取数平台为每位用户分配了JDBC账号及密码，方便您在其他数据工具（FineBI、PowerBI）中以JDBC方式访问平台中的数据。</p>
            <p class="tips">您的JDBC连接信息如下：</p>
            <!-- JDBC连接信息展示 -->
            <p class="info">
              <span class="label">JDBC连接串：</span>
              <span class="desc">{{ jdbcInfo.url }}</span>
            </p>
            <p class="info">
              <span class="label">JDBC账号：</span>
              <span class="desc">{{ jdbcInfo.userName }}</span>
            </p>
            <p class="info">
              <span class="label">JDBC连接密码：</span>
              <span class="desc">{{ showPasswordFlag ? jdbcInfo.password:'******' }}</span>
              <!-- 显示/隐藏密码图标 -->
              <el-icon style="color:#1E62FF;cursor: pointer;" @click="showPassword"><Hide /></el-icon>
            </p>
            <!-- 对话框底部按钮 -->
            <template #footer>
              <el-button @click="copyJDBCInfo" type="primary">复制信息</el-button>
            </template>
          </el-dialog>
        </div>
      </transition>
    </div>
  </div>
</template>
<script setup lang="ts">
// 导入Vue组件内部实例类型
import { ComponentInternalInstance } from 'vue';
// 导入商品卡片列表项组件
import cardListItem from './components/cardListItem.vue';
// 导入API接口函数
import {QueryGoodCardList,getJdbcInfo} from '@/api/mySubscription/mySubscription';
// 导入剪贴板工具函数
import { handleClipboard } from '../../utils/clipboard';

// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 查询参数对象
const queryParams = ref({
  createType: '1',  // 创建类型：1-我的订阅，2-我的本地文件
  serviceName: '',  // 服务名称搜索关键词
  fileName: '',     // 文件名称搜索关键词
  pageNum: 1,       // 页码
  pageSize: 10      // 每页数量
});

// 分页禁用状态
const pageDisabled = ref()
// 商品列表数据
const reportList = ref<any>([]); // any - 商品卡片列表数组
// 商品列表加载状态
const reportListLoading = ref(false);
// 对话框显示状态
const dialogVisible = ref(false)
// 密码显示状态
const showPasswordFlag = ref(false)
// JDBC连接信息
const jdbcInfo = ref({
  url:'',        // 连接地址
  userName:"",   // 用户名
  password:''    // 密码
})

/**
 * 初始化数据源
 * 清空列表、启用分页、重置页码
 */
const initDataSource = ()=>{
  reportList.value = [];
  pageDisabled.value =false;
  queryParams.value.pageNum = 1;
};

/**
 * 搜索表格数据
 * 调用商品卡片列表查询接口
 */
const searchTableList = () => {
  initDataSource();
  queryGoodCardListApi();
};

/**
 * 分页滚动处理函数
 * 当滚动到底部时加载下一页数据
 */
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  await queryGoodCardListApi(queryParams.value);
};

/**
 * 打开远程访问JDBC信息对话框
 * 先查询JDBC信息再显示对话框
 */
const openRemoteJDBCDialog = ()=>{
  queryJdbcInfoApi();
  dialogVisible.value = true;
}

/**
 * 关闭对话框回调
 */
const onClosePub = () => {
  dialogVisible.value = false;
}

/**
 * 切换密码显示状态
 */
const showPassword = ()=>{
  showPasswordFlag.value = !showPasswordFlag.value;
}

/**
 * 复制JDBC连接信息到剪贴板
 * @param event - 点击事件对象
 */
const copyJDBCInfo = (event:any)=>{ // any - 点击事件对象
  // 构建要复制的JDBC信息文本
  const jdbcText = `JDBC连接串：${jdbcInfo.value.url}\nJDBC账号：${jdbcInfo.value.userName}\nJDBC密码：${jdbcInfo.value.password}`;
  handleClipboard(jdbcText, event)
}

/**
 * 处理搜索按钮点击
 * @param val - 搜索值字符串
 */
const handleClickSearch = (val:any) => { // any - 搜索值字符串
  // 清空当前列表并重新搜索
  reportList.value = [];
  searchTableList();
}

/**
 * 处理分类切换
 * @param val - 分类类型值
 */
const handleCheckClasses = (val:any) => { // any - 分类类型值
  console.log(val,'val')
  // 清空搜索条件
  queryParams.value.fileName = '';
  queryParams.value.serviceName = ''
  // 重置分页参数
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  // 清空列表
  reportList.value = [];
  // 重新搜索
  searchTableList()
}

/**
 * 查询商品卡片列表API
 * @param params - 查询参数对象（可选）
 */
const queryGoodCardListApi = async (params?: any) => { // any - 查询商品卡片参数对象
  // 设置加载状态
  reportListLoading.value = true;
  // 合并查询参数
  params = { ...params, ...queryParams.value };
  try {
    // 调用查询接口
    await QueryGoodCardList(params).then(res => {
      // 追加新数据到现有列表（支持无限滚动加载）
      reportList.value = reportList.value.concat(res.data.rows);
      // 检查是否已加载全部数据，如果已加载则禁用分页
      if(reportList.value.length >= res.data.total){
        pageDisabled.value= true;
      }
      // 关闭加载状态
      reportListLoading.value = false;
    });
  } catch(error) {
    // 错误处理：关闭加载状态
    reportListLoading.value = false;
  }
};

/**
 * 查询JDBC信息API
 * @param params - 查询参数对象（可选）
 */
const queryJdbcInfoApi = async (params?: any) => { // any - 查询JDBC信息参数对象
  // 调用JDBC信息查询接口
  const res = await getJdbcInfo(params);
  if(res.code == 200) {
    // 更新JDBC信息
    jdbcInfo.value = res.data;
  }
};

/**
 * 监听服务名称变化并自动搜索
 * 深度监听：immediate - 立即执行，deep - 深度监听对象变化
 */
watch(()=>queryParams.value.serviceName, (val)=>{
  if(val) {
    handleClickSearch(val);
  }
}, { immediate: true, deep: true })

/**
 * 监听文件名称变化并自动搜索
 * 深度监听：immediate - 立即执行，deep - 深度监听对象变化
 */
watch(()=>queryParams.value.fileName, (val)=>{
  if(val) {
    handleClickSearch(val);
  }
}, { immediate: true, deep: true })

/**
 * 组件挂载后的生命周期钩子
 * 初始化页面数据
 */
onMounted(() => {
  searchTableList();
})
</script>
<style lang="scss" scoped>
.merge-panel {
  //margin: 0 100px;
  background: transparent;
  border: none;
  border-radius: unset;
}

// 主内容区域样式
:deep(.content) {
  //width: calc(100% - 200px);
  .content-class {
    width: 100%;
    height: 70px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    border-radius: 6px 6px 0 0;
    background-color: #fff;
    
    // 单选按钮组样式
    .el-radio-group {
      margin-bottom: -14px;
      .el-radio-button, .el-radio-button__inner {
        border: none;
        font-size: 16px;
        color: #333;
      }
      .el-radio-button__inner {
        padding: 20px 30px;
      }
      // 激活状态的按钮样式
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
        background-color: unset;
        border-color: unset;
        color: #1e62ff;
        // 设置背景图片表示选中状态
        background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;
        background-size: 100% 100%;
      }
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner {
        box-shadow: unset;
      }
    }
  }
  
  .content-body {
    width: 100%;
    //margin: 20px 0;
    border-radius: 0 0 6px 6px;
    border-top: 1px solid #ededed;
    background-color: #fff;
    
    // 搜索区域样式
    .content-body__search {
      height: 56px;
      line-height: 54px;
      padding: 0 16px;
      text-align: right;
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171A1D;
    }
    
    // 列表容器样式
    .content-body__list {
      display: flex;
      flex-wrap: wrap;
      //justify-content: space-evenly;
      padding: 0 6px;
      
      // 空数据状态样式
      &.empty {
        height: 480px;
        padding: 60px 0;
        justify-content: center;
        text-align: center;
        >p {
          width: 100%;
          margin-top: -60px;
          font-size: 14px;
        }
      }
    }
  }
}

// 标题卡片样式
:deep(.title-card) {
  width: unset;
  height: 105px;
  background-image: unset !important;
  h5 {
    margin: 0;
    font-size: 24px;
    font-weight: 650;
    color: #171A1D;
  }
}

// 我的订阅页面主容器样式
.my-subscription {
  margin: 0 -260px;
  padding: 0 260px;
  // 设置页面背景图片
  background: url(../../assets/images/tianhe/u0.png) no-repeat;
  background-size: 100% 309px;
}
</style>