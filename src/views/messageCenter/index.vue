<template>
  <!-- 主页面容器：根据hasTabpane属性添加不同的样式类 -->
  <div class="index-page-data" :class="props.hasTabpane? 'todo': ''">
    <!-- 页面顶部标题区域 -->
    <div class="top">
      <h1>{{getLangLabel('MS0001-1')}}</h1>
    </div>
    
    <!-- 操作按钮区域：仅在有标签页时显示，用于关闭对话框 -->
    <div class="opr-btns-cont" v-if="props.hasTabpane">
      <el-icon @click="closeDialog">
        <CloseBold />
      </el-icon>
    </div>
    
    <!-- 消息列表容器：包含标签页和表格 -->
    <div class="user-table merge-panel">
      <!-- 标签页组件：支持系统消息和反馈列表切换 -->
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <!-- 待办事项标签页：仅在hasTabpane为true时显示 -->
        <el-tab-pane :label="getLangLabel('WB-INDEX-0125')" name="todo" class="todoName" v-if="props.hasTabpane">
          <slot></slot>
        </el-tab-pane>
        
        <!-- 系统消息标签页：展示系统消息列表 -->
        <el-tab-pane :label="getLangLabel('MS0001-2')" name="system">
          <!-- 搜索区域：支持关键词、消息类型、来源、状态筛选 -->
          <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
            <div class="search" v-show="showSearch">
              <el-form ref="queryFormRef" :model="queryParams" :inline="true">
                <!-- 关键词搜索：支持标题关键词搜索 -->
                <el-form-item :label="getLangLabel('MS0001-4')">
                  <el-input
                    v-model="queryParams.key"
                    :placeholder="getLangLabel('MS0001-5')"
                    clearable
                    style="width: 160px"
                    @blur="handleQuery"
                    @keyup.enter="handleQuery"
                  />
                </el-form-item>
                
                <!-- 消息类型筛选：按消息类型分类筛选 -->
                <el-form-item :label="getLangLabel('MS0001-6')">
                  <el-select v-model="queryParams.msgType" :placeholder="getLangLabel('MS0001-GL-1')" @change="handleQuery" clearable style="width: 120px" popper-class="my-select">
                    <el-option v-for="item in msg_type" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
                
                <!-- 消息来源筛选：按消息来源分类筛选 -->
                <el-form-item :label="getLangLabel('MS0001-7')">
                  <el-select v-model="queryParams.msgFrom" :placeholder="getLangLabel('MS0001-GL-1')" @change="handleQuery" clearable style="width: 120px">
                    <el-option v-for="item in msg_from" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
                
                <!-- 消息状态筛选：按已读/未读状态筛选 -->
                <el-form-item :label="getLangLabel('MS0001-8')">
                  <el-select v-model="queryParams.msgStatus" :placeholder="getLangLabel('MS0001-GL-1')" @change="handleQuery" clearable style="width: 120px">
                    <el-option v-for="item in msg_status" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-form>
            </div>
          </transition>
          
          <!-- 消息列表卡片：无阴影效果，提供简洁的视觉呈现 -->
          <el-card shadow="never">
            <!-- 卡片头部：包含批量操作按钮 -->
            <template #header>
              <el-row :gutter="10">
                <el-col :span="1.5">
                  <!-- 批量删除按钮：删除选中的消息 -->
                  <el-button type="danger" plain @click="handleDelBatch">{{getLangLabel('MS0001-9')}}</el-button>
                  <!-- 批量已读按钮：将选中的消息标记为已读 -->
                  <el-button type="primary" @click="handleAllRead">{{getLangLabel('MS0001-10')}}</el-button>
                </el-col>
              </el-row>
            </template>
            
            <!-- 消息数据表格：展示消息列表，支持多选、排序、筛选 -->
            <el-table
              ref="tableRef"
              v-loading="loading"
              tooltip-effect="dark myTooltips"
              :row-key="getRowKeys"
              :data="messageList"
              :default-sort="defaultSort"
              @sort-change="handleSortChange"
              @selection-change="handleSelectionChange"
            >
              <!-- 多选列：支持批量选择操作 -->
              <el-table-column type="selection" :reserve-selection="true" width="55"></el-table-column>
              
              <!-- 消息标题列：显示消息标题，支持点击查看详情 -->
              <el-table-column :label="getLangLabel('MS0001-4')" prop="msgTitle" min-width="200px">
                <template #default="scope">
                  <div class="msgTitleClass">
                    <!-- 未读消息图标：显示未读状态指示器 -->
                    <i class="iconfont icon-mail-line" v-if="scope.row.msgStatus == '0'"></i>
                    <!-- 已读消息图标：显示已读状态指示器 -->
                    <img src="../../assets/images/tianhe/read.svg" style="width: 16px;height: 16px;" v-if="scope.row.msgStatus == '1'" />
                    <!-- 消息标题按钮：支持点击查看详情，超长时显示工具提示 -->
                    <el-button type="primary" link @click="showDialog(scope.row)">
                      <el-tooltip v-if="scope.row.msgTitle?.length > 20">
                        <template #content>
                          <span style="display: inline-block;max-width: 300px;">{{ scope.row.msgTitle }}</span>
                        </template>
                        <span>{{ scope.row.msgTitle.substring(0,20) }}...</span>
                      </el-tooltip>
                      <span v-else>{{ scope.row.msgTitle }}</span>
                    </el-button>
                  </div>
                </template>
              </el-table-column>
              
              <!-- 消息来源列：显示消息来源，使用字典标签展示 -->
              <el-table-column :label="getLangLabel('MS0001-7')" prop="msgFrom" min-width="140px">
                <template #default="scope">
                  <dict-tag :options="msg_from" :value="scope.row.msgFrom" />
                </template>
              </el-table-column>
              
              <!-- 消息类型列：显示消息类型，支持自定义渲染 -->
              <el-table-column :label="getLangLabel('MS0001-6')" prop="msgType" min-width="140px">
                <template #default="scope">
                  {{ getName(scope.row.msgType, 'msg_type') }}
                </template>
              </el-table-column>
              
              <!-- 创建时间列：显示消息创建时间，支持排序 -->
              <el-table-column :label="getLangLabel('MS0001-11')" prop="createTime" sortable="custom" :sort-orders="['ascending', 'descending', null]" min-width="160px" />
            </el-table>
            
            <!-- 分页组件：提供数据分页功能 -->
            <pagination
              style="display: flex;justify-content: space-between;align-items: center;"
              v-if="total > 0"
              layout="total, prev, pager, next,jumper"
              v-model:total="total"
              v-model:page="queryParams.pageNum"
              v-model:limit="queryParams.pageSize"
              @pagination="getList"
            />
          </el-card>
        </el-tab-pane>
        
        <!-- 反馈列表标签页：仅超级管理员可见，展示用户反馈信息 -->
        <el-tab-pane :label="getLangLabel('MS0001-3')" name="second" v-if="roles.includes('superadmin') || roles.includes('1755651341136')">
          <feedback-list></feedback-list>
        </el-tab-pane>
      </el-tabs>
      
      <!-- 消息详情对话框：展示单条消息的完整内容 -->
      <el-dialog :title="getLangLabel('MS0001-12')" v-model="visible" @close="visible = false;getList();" width="800px" top="10vh">
        <div class="msg-box">
          <!-- 消息标题和类型标签 -->
          <p>
            <i class="iconfont icon-megaphone-line"></i>
            <span>{{ currentRow.msgTitle }}</span>
            <el-tag><dict-tag :options="msg_type" :value="currentRow.msgType" /></el-tag>
          </p>
          
          <!-- 消息时间和接收时间信息 -->
          <p>
            <span>{{getLangLabel('MS0001-13')}}</span>
            <span>{{getLangLabel('MS0001-14')}}：{{ currentRow.receiveTime }}</span>
          </p>
          
          <!-- 消息内容：支持跳转到相关页面或确认操作 -->
          <p>
            {{ currentRow.msgContent }}
            <!-- 确认按钮：某些消息类型需要用户确认 -->
            <span v-if="currentRow.msgType == '3' || currentRow.msgType == '4' || currentRow.msgType == '11'">，</span>
            <span v-if="currentRow.msgType == '3' || currentRow.msgType == '4' || currentRow.msgType == '11'" @click="handleSure" class="sure-btn">{{getLangLabel('DATA-MARKET-0050')}}</span>
            <!-- 创建人信息和天讯跳转：特定消息类型支持天讯跳转 -->
            <span v-if="currentRow.msgType == '0' || currentRow.msgType == '10'">{{ currentRow.createUserName }}<el-button v-if="currentRow.msgType == '10' && currentRow.dingDingNum" type="primary" link @dblclick="handleMsgClick">【双击跳转天讯】</el-button></span>
          </p>
        </div>
        
        <!-- 对话框底部：包含关闭按钮 -->
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="visible = false;getList();">{{getLangLabel('MS0001-GL-2')}}</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup name="messageCenter" lang="ts">
// ==================== 导入依赖模块 ====================
import {ElForm, ElMessageBox, ElTable} from 'element-plus';  // 导入Element Plus组件
import { ComponentInternalInstance } from 'vue';  // 导入Vue内部实例类型
import { getMessageList, deleteMessage, readMessage } from '@/api/message/index';  // 导入消息API接口
import useUserStore from '@/store/modules/user';  // 导入用户状态管理
import router from '@/router';  // 导入Vue路由器
import FeedbackList from "@/views/messageCenter/feedbackList.vue";  // 导入反馈列表组件

const { proxy } = getCurrentInstance() as ComponentInternalInstance;  // 获取当前组件实例
const userStore = useUserStore();  // 用户状态管理实例
const emit = defineEmits(['nodeClick'])  // 定义组件事件

// ==================== 组件属性定义 ====================
const props = defineProps({
  hasTabpane: {
    type: Boolean,
    default: false  // 是否显示标签页：控制页面布局模式
  },
})

// ==================== 响应式数据定义 ====================
const roles = useUserStore().roles;  // 用户角色信息：用于权限控制
const activeName = ref(props.hasTabpane?'todo':'system');  // 当前激活的标签页名称
const { msg_type, msg_from, msg_status } = toRefs<any>(proxy?.useDict("msg_type","msg_from","msg_status"));  // 消息相关字典数据
const typeMapping = {  // 字典类型映射对象
  'msg_type': msg_type
};
const messageList = ref([]);  // 消息列表数据
const loading = ref(true);  // 加载状态：控制表格加载动画
const showSearch = ref(true);  // 搜索区域显示状态
const total = ref(0);  // 总记录数：用于分页显示
const defaultSort = ref<any>({ prop: '', order: null });  // 默认排序配置
const tableRef = ref(ElTable);  // 表格组件引用
const selectIds = ref<Array<string | number>>([]);  // 选中的消息ID数组
const visible = ref(false);  // 详情对话框显示状态
const currentRow = ref<any>({});  // 当前选中的消息数据
const queryFormRef = ref(ElForm);  // 查询表单引用
const queryParams = ref<any>({  // 查询参数对象
  pageNum: 1,  // 当前页码
  pageSize: 10,  // 每页显示数量
  key: '',  // 搜索关键词
  msgType: '',  // 消息类型筛选
  msgFrom: '',  // 消息来源筛选
  msgStatus: '',  // 消息状态筛选
  orderByColumn: defaultSort.value.prop,  // 排序列名称
  isAsc: defaultSort.value.order === 'ascending' ? 'asc' : defaultSort.value.order === 'descending' ? 'desc' : null  // 排序方向
});

// ==================== 工具函数定义 ====================
// 导入国际化语言配置
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();  // 获取语言标签方法

// 获取字典标签文本：根据字典ID和类型获取对应的标签文本
const getName = (id:any, type:any) => {
  let label = typeMapping[type]?.value.find((el:any) => el.value == id)?.label || '-';  // 从字典中查找对应标签
  return label  // 返回标签文本，默认为'-'
}

// ==================== 事件处理函数 ====================
// 关闭对话框：触发父组件事件
const closeDialog = () => {
  emit('nodeClick')  // 向父组件发送关闭事件
}

// 处理标签页点击：标签切换事件处理
const handleClick = (tab: any, event: any) => {
  console.log(tab,event)  // 调试信息：输出标签页信息
}

// ==================== 数据获取和操作方法 ====================
// 获取消息列表：从服务器获取消息数据
const getList = async () => {
  loading.value = true;  // 显示加载状态
  await getMessageList(queryParams.value).then((res:any) => {  // 调用API接口获取数据
    if (res.code == 200) {  // 请求成功
      messageList.value = res.rows;  // 更新消息列表数据
      total.value = res.total;  // 更新总记录数
      loading.value = false;  // 隐藏加载状态
    }
  }).catch(()=> {  // 请求失败处理
    loading.value = false;  // 隐藏加载状态
  });
};

// 显示消息详情：打开详情对话框并标记为已读
const showDialog = async(row: any) => {
  currentRow.value = row;  // 设置当前选中的消息数据
  await readMessage({ ids: row.langConfigId });  // 调用API标记消息为已读
  await userStore.initMsgList();  // 更新用户消息列表状态
  visible.value = true;  // 显示详情对话框
}

// 获取行键值：表格行唯一标识
const getRowKeys = (row:any) => {
  return row.id;  // 返回消息ID作为行键
}

// 处理多选变化：记录选中的消息ID
const handleSelectionChange = (selection: any) => {
  selectIds.value = selection.map((item: any) => item.langConfigId);  // 提取选中行的消息ID
}

// 批量删除消息：删除选中的消息
const handleDelBatch = async() => {
  if(selectIds.value.length == 0) {  // 检查是否有选中的消息
    proxy?.$modal.msgError(getLangLabel('DATA-MARKET-0048'));  // 显示错误提示
    return;
  }
  
  // 显示确认对话框：确认是否删除选中的消息
  await ElMessageBox.confirm(`${getLangLabel('DATA-MARKET-0051')}?`, getLangLabel('RP0001-131'), {
    confirmButtonText:getLangLabel('RP0001-92'),  // 确认按钮文本
    cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),  // 取消按钮文本
    type: 'warning'  // 警告类型对话框
  })
  
  await deleteMessage({ ids: selectIds.value.toString() });  // 调用删除API
  await userStore.initMsgList();  // 更新用户消息列表状态
  getList();  // 重新获取消息列表
  proxy?.$modal.msgSuccess(getLangLabel('DATA-MARKET-0031'));  // 显示成功提示
  selectIds.value = [];  // 清空选中ID数组
  tableRef.value.clearSelection();  // 清空表格选择状态
}

// 批量标记已读：将选中的消息标记为已读状态
const handleAllRead = async() => {
  if(selectIds.value.length == 0) {  // 检查是否有选中的消息
    proxy?.$modal.msgError(getLangLabel('DATA-MARKET-0049'));  // 显示错误提示
    return;
  }
  
  // 显示确认对话框：确认是否标记为已读
  await ElMessageBox.confirm(`${getLangLabel('DATA-MARKET-0052')}?`, getLangLabel('RP0001-131'), {
    confirmButtonText:getLangLabel('RP0001-92'),  // 确认按钮文本
    cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),  // 取消按钮文本
    type: 'warning'  // 警告类型对话框
  })
  
  await readMessage({ ids: selectIds.value.toString() });  // 调用标记已读API
  await userStore.initMsgList();  // 更新用户消息列表状态
  getList();  // 重新获取消息列表
  proxy?.$modal.msgSuccess(getLangLabel('DATA-MARKET-0031'));  // 显示成功提示
  selectIds.value = [];  // 清空选中ID数组
  tableRef.value.clearSelection();  // 清空表格选择状态
}

// 处理排序变化：根据用户选择的排序列更新查询参数
const handleSortChange = (column: any) => {
  queryParams.value.orderByColumn = column.prop;  // 更新排序列名称
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';  // 更新排序方向
  getList();  // 重新获取数据
}

// 处理搜索查询：重置页码并重新获取数据
const handleQuery = () => {
  queryParams.value.pageNum = 1;  // 重置为第一页
  getList();  // 调用获取数据方法
}

// 处理天讯跳转：跳转到天讯个人主页
const handleMsgClick = () => {
  console.log(currentRow.value,'descInfo=========')  // 调试信息
  if(currentRow.value.dingDingNum) {  // 检查是否有天讯号
    window.location.href = `dingtalk://dingtalkclient/action/sendmsg?dingtalk_id=${currentRow.value.dingDingNum}`  // 跳转到天讯
  } else {
    ElMessage.info('暂无开发者天讯号信息');  // 显示提示信息
  }
}

// 处理确认操作：根据消息类型跳转到相应页面
const handleSure = () => {
  console.log(currentRow.value,'descInfo=========')  // 调试信息
  
  // 报表类消息：跳转到报表管理页面
  if(currentRow.value.msgFrom == '1' && (currentRow.value.msgType == '3' || currentRow.value.msgType == '4')) {
    const href = router.resolve({
      path: '/market-manage',
      query: { name: 'report' },
    }).href;
    window.open(href, "_blank");  // 在新窗口打开
  }
  // 报告类消息：跳转到报告管理页面
  else if(currentRow.value.msgFrom == '0' && (currentRow.value.msgType == '3' || currentRow.value.msgType == '4')) {
    const href = router.resolve({
      path: '/market-manage',
      query: { name: 'statement' },
    }).href;
    window.open(href, "_blank");  // 在新窗口打开
  }
  // 报表订阅消息：跳转到报表订阅页面
  else if(currentRow.value.msgFrom == '0' && currentRow.value.msgType == '11') {
    const href = router.resolve({
      path: '/subscription/my-report',
      query: { type:'sheet', name: 'second' },
    }).href;
    window.open(href, "_blank");  // 在新窗口打开
  }
  // 报告订阅消息：跳转到报告订阅页面
  else if(currentRow.value.msgFrom == '1' && currentRow.value.msgType == '11') {
    const href = router.resolve({
      path: '/subscription/my-report',
      query: { type:'report', name: 'second', source: 'market', reportName: currentRow.value.reportName },
    }).href;
    window.open(href, "_blank");  // 在新窗口打开
  }
}

// ==================== 生命周期钩子 ====================
// 组件挂载后：初始化数据获取
onMounted(async() => {
  getList();  // 初始加载消息列表
  // document.title = getLangLabel('DATA-MENU-05');  // 设置页面标题（已注释）
});
</script>

<style lang="scss">
/* 全局工具提示样式 */
.myTooltips {
  max-width: 400px;  /* 最大宽度：400px */
}

/* 自定义选择器下拉框样式 */
.my-select {
  .el-scrollbar__bar.is-vertical {
    display: block !important;  /* 显示垂直滚动条 */
  }
}
</style>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';  // 导入SCSS变量文件

/* Element Plus标签页样式覆盖 */
.el-tabs {
  /* 标签页头部样式 */
  :deep(.el-tabs__header) {
    margin-bottom: 0;  /* 移除底部外边距 */
  }
  
  /* 标签页导航线样式 */
  :deep(.el-tabs__nav-wrap:after) {
    height: 1px;  /* 导航线高度：1px */
  }
  
  /* 标签页项样式 */
  :deep(.el-tabs__item) {
    height: 56px;  /* 标签高度：56px */
    margin-left: 20px;  /* 左边距：20px */
    font-size: 14px;  /* 字体大小：14px */
    
    /* 第二个标签页特殊样式 */
    &:nth-child(2) {
      padding-left: 20px !important;  /* 左边内边距：20px */
    }
    
    /* 最后一个标签页特殊样式 */
    &:last-child {
      padding-right: 20px !important;  /* 右边内边距：20px */
    }
  }
  
  /* 激活和悬停标签页样式 */
  :deep(.el-tabs__item.is-active, .el-tabs__item:hover) {
    color: var(--el-color-primary);  /* 主色调文字颜色 */
    background: url(../../assets/images/tianhe/u266_selected.png) no-repeat;  /* 激活状态背景图 */
    background-size: 100% 100%;  /* 背景图大小：填充整个标签 */
  }
  
  /* 活跃指示器样式 */
  :deep(.el-tabs__active-bar) {
    height: 0;  /* 隐藏活跃指示器 */
  }
}

/* 消息详情容器样式 */
.msg-box {
  font-size: 14px;  /* 字体大小：14px */
  color: #171a1d;  /* 文字颜色：深灰色 */
  
  /* 第一段：标题和图标区域 */
  >p:first-of-type {
    display: flex;  /* 弹性布局 */
    align-items: center;  /* 垂直居中对齐 */
    gap: 6px;  /* 子元素间距：6px */
    
    /* 图标样式 */
    >.iconfont {
      font-size: 24px;  /* 图标大小：24px */
      color: var(--el-color-primary);  /* 图标颜色：主色调 */
    }
    
    /* 类型标签样式 */
    .el-tag.el-tag--primary {
      --el-tag-bg-color: var(--el-color-bg-light);  /* 标签背景色 */
      --el-tag-border-color: var(--el-color-bg-light);  /* 标签边框色 */
    }
  }
  
  /* 第二段：时间信息区域 */
  >p:nth-of-type(2) {
    span + span {
      margin-left: 60px;  /* 左边距：60px */
    }
  }
  
  /* 第三段：消息内容区域 */
  >p:last-child {
    height: 120px;  /* 高度：120px */
    padding: 12px 16px;  /* 内边距：上下12px，左右16px */
    border: 1px solid #d9d9d9;  /* 边框：1px实线浅灰色 */
    border-radius: 4px;  /* 圆角半径：4px */
  }
}

/* 确认按钮样式 */
.sure-btn {
  color: var(--el-color-primary);  /* 文字颜色：主色调 */
  text-decoration: underline;  /* 下划线装饰 */
  cursor: pointer;  /* 鼠标指针：手指 */
}

/* 邮件图标样式 */
.icon-mail-line {
  vertical-align: middle;  /* 垂直对齐：中间 */
  color: var(--el-color-primary);  /* 图标颜色：主色调 */
}

/* 待办事项模式样式：移除顶部标题 */
.todo {
  padding-top: 0px;  /* 顶部内边距：0 */
  
  .top{
    display: none;  /* 隐藏顶部标题区域 */
  }
  
  /* 表格区域特殊样式 */
  :deep(.el-table--fit) {
    height: 320px !important;  /* 表格高度：320px */
    overflow-y: scroll;  /* 垂直滚动条 */
  }
}

/* 操作按钮容器样式 */
.opr-btns-cont {
  position: absolute;  /* 绝对定位 */
  z-index: 1000;  /* 层级：1000 */
  right: 15px;  /* 右边距：15px */
  top: 25px;  /* 顶部距离：25px */
  
  /* 图标按钮样式 */
  >.el-icon {
    font-size: 20px;  /* 图标大小：20px */
  }
}

/* 消息标题容器样式 */
.msgTitleClass{
  display: flex;  /* 弹性布局 */
}
</style>