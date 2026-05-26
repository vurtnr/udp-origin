<template>
  <!-- 搜索区域动画容器：使用过渡动画效果，提供平滑的展开和收起动画 -->
  <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
    <div class="search">
      <!-- 搜索表单：内联布局，用于模块筛选 -->
      <el-form :model="queryParams" ref="queryFormRef" :inline="true" style="text-align: left">
        <el-form-item :label="getLangLabel('MS0001-15')">
          <!-- 模块选择器：用于按模块类型筛选反馈数据 -->
          <el-select v-model="queryParams.moduleId" :placeholder="getLangLabel('MS0001-GL-1')" style="width:150px;" @change="handleQuery">
              <!-- 默认选项：全部模块 -->
              <el-option :label="getLangLabel('MS0001-16')" value=" " key=" " />
              <!-- 动态模块选项：从字典中获取 -->
              <el-option v-for="dict in feedback" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>
  </transition>
  
  <!-- 反馈列表卡片容器：无阴影效果，提供简洁的视觉呈现 -->
  <el-card shadow="never">
    <!-- 卡片头部：包含操作按钮区域 -->
    <template #header>
      <el-row :gutter="10">
        <el-col :span="1.5">
          <!-- 导出按钮：导出当前筛选的反馈数据为Excel文件 -->
          <el-button type="primary" @click="exportFeedBack">
            <el-icon><Upload /></el-icon>{{getLangLabel('MS0001-17')}}
          </el-button>
        </el-col>
      </el-row>
    </template>
    
    <!-- 反馈数据表格：展示用户的反馈信息 -->
    <el-table :data="tableData"  v-loading="tableLoading" :default-sort="{ prop: 'createTime', order: 'descending' }" @sort-change="handleSortChange">
      <!-- 序号列：显示行号 -->
      <el-table-column :label="getLangLabel('MS0001-18')" type="index" width="60"></el-table-column>
      
      <!-- 创建人列：显示反馈创建人姓名，支持溢出提示 -->
      <el-table-column :label="getLangLabel('MS0001-19')" prop="createByName" min-width="120" show-overflow-tooltip> </el-table-column>
      
      <!-- 创建部门列：显示反馈创建人所在部门，支持溢出提示 -->
      <el-table-column :label="getLangLabel('MS0001-20')" prop="createDeptName" min-width="200" show-overflow-tooltip> </el-table-column>
      
      <!-- 模块名称列：显示反馈所属模块名称 -->
      <el-table-column :label="getLangLabel('MS0001-25')" prop="moduleName" width="120">
        <template v-slot="scope">
          <span>{{ scope.row.moduleName }}</span>
        </template>
      </el-table-column>
      
      <!-- 反馈内容列：显示反馈的主要内容，支持文本截断和详情查看 -->
      <el-table-column :label="getLangLabel('MS0001-21')" prop="feedback" min-width="160">
        <template #default="scope">
          <div>
            <!-- 截断的反馈内容：根据屏幕宽度动态调整显示长度 -->
            {{ truncatedFeedback(scope.row.feedback) }}
            <!-- 查看详情链接：点击查看完整的反馈内容 -->
            <a href="javascript:void(0);" style="color:#1d7fff" @click="viewDetail(scope.row)">{{getLangLabel('MS0001-24')}}</a>
          </div>
        </template>
      </el-table-column>
      
      <!-- 创建时间列：显示反馈创建时间，支持自定义排序 -->
      <el-table-column :label="getLangLabel('MS0001-22')" prop="createTime" width="200" sortable="custom" :sort-orders="['descending', 'ascending']"> </el-table-column>
    </el-table>
    
    <!-- 分页组件：提供数据分页功能，支持总页数、上一页、下一页、页码跳转 -->
    <pagination style="display: flex;justify-content: space-between;align-items: center;" layout="total, prev, pager, next,jumper" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="queryFeedback" />
  </el-card>
  
  <!-- 反馈详情对话框：展示单条反馈的完整信息 -->
  <el-dialog v-model="dialogVisible" :title="getLangLabel('MS0001-23')" :footer="null" :close-on-click-modal="false" width="650px" @close="closeDialog">
    <!-- 跳转链接区域：点击可跳转到相关的订阅或详情页面 -->
    <div style="overflow-y: auto;padding: 10px 0;font-size:16px;color:#171a1d;cursor: pointer;" v-if="currentRow.receiveType" @click="goToLink">{{currentRow.receiveType}}：{{currentRow.receiveObjName}}</div>
    
    <!-- 反馈内容详情：完整显示用户反馈的内容 -->
    <div style="height:100px;overflow-y: auto;font-size:14px;color: #171a1dCC;text-align: left;">{{currentRow.feedback}}</div>
    
    <!-- 图片附件区域：显示用户上传的反馈图片 -->
    <!-- <div class="img-box" v-if="currentRow.imgUrl"><img :src="currentRow.imgUrl" /></div> -->
    <el-image class="img-box" v-if="currentRow.imgUrl" :src="currentRow.imgUrl" :preview-src-list="[currentRow.imgUrl]"></el-image>
    <!-- 反馈信息底部：显示创建人信息和创建时间 -->
    <div style="display:flex;justify-content: space-between;border-top:solid 1px #eee;padding:10px 20px 0;margin: 0 -20px;">
      <!-- 创建人信息：包含头像、姓名和部门 -->
      <div>
        <div style="display: inline-block;margin-right:5px;">
          <img src="@/assets/images/tianhe/u17535.svg" style="width:16px;height:16px;vertical-align: middle;margin-top:-5px;"/>
        </div>
        <div style="display: inline-block">
          {{currentRow.createByName}}
          <!-- 部门信息：长部门名显示省略 -->
          <template v-if="currentRow.createDeptName">
            <el-tooltip :content="currentRow.createDeptName" v-if="currentRow.createDeptName?.length>10">
              -{{currentRow.createDeptName.substring(0,10)+'...'}}
            </el-tooltip>
            <span v-else>-{{currentRow.createDeptName}}</span>
          </template>
        </div>
      </div>
      
      <!-- 创建时间：显示反馈的创建时间戳 -->
      <div>
        <div style="display: inline-block;margin-right:5px;">
          <img src="@/assets/images/tianhe/u40.svg" style="width:16px;height:16px;vertical-align: middle;margin-top:-3px;"/>
        </div>
        <div style="display: inline-block;font-size:12px;">{{currentRow.createTime}}</div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import request, {download} from '@/utils/request';  // 导入HTTP请求和文件下载工具
import {ElTable} from "element-plus";  // 导入Element Plus表格组件
const {proxy} = getCurrentInstance();  // 获取当前组件实例，用于访问全局属性
const { feedback } = toRefs(proxy?.useDict('feedback'));  // 获取反馈类型字典数据
const router = useRouter();  // 获取路由器实例，用于页面跳转

// ==================== 响应式数据定义 ====================
const dialogVisible = ref(false);  // 控制详情对话框的显示/隐藏状态
const currentRow = ref(null);  // 当前选中的反馈记录数据
const queryParams = reactive({  // 查询参数对象，包含分页和筛选条件
    moduleId:' ',  // 模块ID：用于按模块筛选反馈
    pageSize:10,  // 每页显示数量
    pageNum:1,  // 当前页码
    orderBy:'create_time',  // 排序字段：按创建时间排序
    orderType:'desc',  // 排序方向：降序
})
const tableData = ref([])  // 表格数据：存储反馈列表数据
const total = ref(0)  // 总记录数：用于分页显示

// ==================== 事件处理函数 ====================
// 处理查询操作：重置页码并重新获取数据
const handleQuery = ()=>{
  queryParams.pageNum = 1;  // 重置为第一页
  queryFeedback();  // 调用查询方法
}
const tableLoading = ref(false)  // 表格加载状态：控制加载动画显示

// 导入国际化语言配置
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();  // 获取语言标签方法
let userLang = localStorage.getItem('userLang')||'zh-cn';  // 获取用户当前语言设置

// 处理表格排序变化：根据用户选择的排序列更新查询参数
const handleSortChange = (column) => {
  queryParams.orderType = column.order === 'ascending' ? 'asc' : 'desc';  // 根据排序列确定排序方向
  queryFeedback();  // 重新查询数据
}

// 解析菜单名称：根据用户语言设置处理多语言菜单名称
const parseMenuName = (data,userLang) => {
  data.forEach(item => {
    if (typeof item.moduleName !== 'string') {
      // 如果模块名是JSON格式的多语言对象，根据用户语言解析
      item.moduleName = JSON.parse(item.moduleName)[userLang]
    } else {
      // 如果已经是字符串，直接使用
      item.moduleName = item.moduleName;
    }
  });
};

// ==================== 数据获取和操作方法 ====================
// 查询反馈数据：从服务器获取反馈列表数据
const queryFeedback = ()=>{
  tableLoading.value = true;  // 显示加载状态
  request({
    url: '/dataProduct/udpVisitLog/queryFeedback',  // 请求URL：获取反馈数据
    method: 'get',
    params: queryParams  // 传递查询参数
  }).then(res=>{
    tableLoading.value = false;  // 隐藏加载状态
    if(res.code==200){  // 请求成功
      tableData.value = res.rows;  // 更新表格数据
      total.value = res.total;  // 更新总记录数
      parseMenuName(res.rows,userLang);  // 解析多语言菜单名称
    }
  })
}

// 导出反馈数据：将当前筛选的数据导出为Excel文件
const exportFeedBack = ()=>{
  download('/dataProduct/udpVisitLog/exportFeedback', {  // 导出接口URL
    ...queryParams  // 传递当前查询参数
  }, `意见反馈_${new Date().getTime()}.xlsx`)  // 生成文件名：意见反馈_时间戳.xlsx
}

// 查看反馈详情：打开详情对话框显示完整的反馈信息
const viewDetail = (row)=>{
  currentRow.value = row;  // 设置当前选中的反馈记录
  dialogVisible.value = true;  // 显示详情对话框
}

// 关闭详情对话框：重置对话框状态
const closeDialog = ()=>{
  dialogVisible.value = false;  // 隐藏对话框
}

// ==================== 文本截断功能 ====================
const charLimit = ref(20);  // 字符限制数量：根据屏幕宽度动态调整

// 更新字符限制：根据屏幕宽度动态调整文本截断长度
const updateCharLimit = () => {
  if (window.innerWidth < 1210) {
    charLimit.value = 6;  // 小屏幕：显示6个字符
  }else if (window.innerWidth < 1460) {
    charLimit.value = 8;  // 较小屏幕：显示8个字符
  }else if (window.innerWidth < 1700) {
    charLimit.value = 10;  // 中等屏幕：显示10个字符
  } else if (window.innerWidth < 1930) {
    charLimit.value = 12;  // 较大屏幕：显示12个字符
  }else{
    charLimit.value = 20;  // 大屏幕：显示20个字符
  }
};

// 截断反馈文本：根据字符限制长度截断文本，超出部分用省略号替代
const truncatedFeedback = (feedback) => {
  return feedback.length > charLimit.value
    ? feedback.substring(0, charLimit.value) + '...'  // 截断并添加省略号
    : feedback;  // 未超出限制，返回原文本
};

// ==================== 页面跳转功能 ====================
// 处理页面跳转：根据反馈的模块类型跳转到对应的详情页面
const goToLink = () => {
  if(currentRow.value.moduleId == '0') {
    // 订阅详情跳转：跳转到订阅详情页面
    const {langConfigId} = currentRow.value;
    const href = router.resolve({
      path: '/subscription/detail'  // 订阅详情页面路径
    }).href;
    // 在新窗口中打开页面，传递参数
    window.open(href+'?id=' + langConfigId + '&pageType=market&opType=0', '_blank')
  }
  if(currentRow.value.moduleId == '5') {
    // 索引详情跳转：跳转到索引详情页面
    const {id,langConfigId,langType} = currentRow.value;
    const href = router.resolve({
      path: '/index/detail',  // 索引详情页面路径
      query: {id: id, from: 'feedback',langConfigId:langConfigId,langType:langType},  // 传递查询参数
    }).href;
    // 在新窗口中打开页面
    window.open(href, "_blank");
  }
}

// ==================== 生命周期钩子 ====================
// 组件挂载后：初始化数据并设置事件监听
onMounted(()=>{
  updateCharLimit();  // 初始化字符限制值
  window.addEventListener('resize', updateCharLimit);  // 监听窗口大小变化
  queryFeedback();  // 初始加载反馈数据
})

// 组件卸载前：清理事件监听器，防止内存泄漏
onUnmounted(() => {
  window.removeEventListener('resize', updateCharLimit);  // 移除窗口大小变化监听
});
</script>

<style lang="scss" scoped>
/* 图片附件容器样式 */
.img-box {
  width: 100%;  /* 容器宽度：占满父容器 */
  // height: 220px;  /* 容器高度：固定220px */
  margin: 20px 0;  /* 上下外边距：20px */
  background-color: #fafafa;  /* 背景色：浅灰色 */
  border-radius: 4px;  /* 圆角半径：4px */
  
  /* 图片样式：自适应容器大小 */
  >img {
    width: 100%;  /* 图片宽度：占满容器 */
    height: 100%;  /* 图片高度：占满容器 */
    object-fit: scale-down;  /* 图片缩放方式：保持比例缩放 */
  }
}
</style>