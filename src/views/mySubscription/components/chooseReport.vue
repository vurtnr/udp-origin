<template>
  <!-- 报告选择器组件：提供树形结构的报告选择界面 -->
  <div class="choose-r">
    <!-- 报告组列表区域 -->
    <div class="choose-r-group" v-loading="loading">
      <!-- 全选按钮：当启用复选框时显示 -->
      <el-button type="primary" v-if="props.showCheckbox" @click="selectAll">{{ getLangLabel('DATA-COMMON-0012') }}</el-button>
      
      <!-- 报告树形组件：显示报告列表并支持选择 -->
      <el-tree
        :data="groupList"               
        node-key="langConfigId"         
        :check-on-click-node="true"      
        :props="{label: 'title',value: 'langConfigId',disabled: 'disabled'}" 
        @check="handleCheck"             
        @check-change="viewReport"        
        :indent="0"                     
        ref="treeRef"                   
        class="staff-tree"               
        :show-checkbox="props.showCheckbox"  
        :empty-text="getLangLabel('WB-INDEX-0044')" 
      >
        <!-- 自定义节点内容模板 -->
        <template #default="{ node, data }">
          <!-- 自定义节点样式：仅在有权限时显示 -->
          <span class="custom-node" 
                :class="{'active': data.langConfigId === langConfigId}" 
                @click="viewReport(data)" 
                v-if="data.authFlag == '99'">
            <!-- 节点标题：支持长度限制和tooltip提示 -->
            <span><nariTooltip :value="data.title" :len="10" /></span>
            <!-- 未订阅标识：仅在显示复选框且无权限时显示 -->
            <span class="notSubscribed" v-if="data.authFlag == '99' && props.showCheckbox">{{ getLangLabel('DATA-COMMON-0013') }}</span>
            <!-- 申请中标识（已注释） -->
            <!-- <span class="notSubscribed" v-if="data.authFlag == '0'">申请中</span> -->
          </span>
        </template>
      </el-tree>
    </div>
    
    <!-- 报告详情显示区域：类型1（组合报告） -->
    <div style="width: 100%" v-if="busiType=='1'">
      <!-- 组合报告详情组件 -->
      <detail v-if="langConfigId" 
              :key="langConfigId" 
              from="comb" 
              :reportId="langConfigId" 
              :opType="opType" 
              :showCheckbox="props.showCheckbox" 
              :isShow="false">
      </detail>
    </div>
    
    <!-- 报告详情显示区域：类型0（数据报告） -->
    <div style="width: 100%" v-if="busiType=='0'" >
      <!-- 数据报告详情组件 -->
      <reportDetail v-if="langConfigId" 
                    :key="langConfigId" 
                    :reportLangConfigId="langConfigId" />
    </div>
  </div>
</template>
<script setup>
// 导入组合详情组件
import detail from "../detail.vue";
// 导入数据报告详情组件
import reportDetail from "@/components/dataReport/reportDetail/index";
// 导入获取组合详情报告列表的API函数
import { getCombinationDetailReportLists } from "@/api/marketManage/marketManage";
// 导入文字提示组件
import nariTooltip from './nariTooltip.vue';
// 导入语言配置hook
import useLanguage from "@/configs/language";

/**
 * 组件props定义
 * 控制组件的行为和显示选项
 */
const props = defineProps({
  // 是否显示复选框，默认为true
  showCheckbox: {
    default: true
  },
})

// 获取语言标签的函数
const { getLangLabel } = useLanguage();
// 获取当前路由信息
const route = useRoute();

// 响应式数据定义
const loading = ref(false);           // 加载状态控制
const groupList = ref([]);           // 报告组列表数据
const langConfigId = ref('');         // 当前选中的报告配置ID
const busiType = ref('');            // 业务类型（0=数据报告，1=组合报告）
const opType = ref('');              // 操作类型
const subServices = ref([]);         // 选中的服务列表
const treeRef = ref();               // 树形组件的引用

/**
 * 组件初始化函数
 * 获取报告列表数据并设置默认选中项
 */
const init = async() => {
  loading.value = true;  // 开始加载
  
  // 构建请求参数
  let params = {
    langConfigId: route.query.langConfigId,  // 报告配置ID
    authFlag: '0',                           // 权限标志
    terminal:  !props.showCheckbox?'bpm': '' // 终端类型，BPM流程时为空
  };
  
  // 调用API获取组合详情报告列表
  await getCombinationDetailReportLists(params).then(res => {
    groupList.value = res.data;  // 设置报告组列表数据
    
    // 设置默认选中的报告
    if(res.data.length > 0) {
      langConfigId.value = groupList.value[0]?.langConfigId;
      busiType.value = groupList.value[0]?.busiType;
    }
  }).catch(err => {
    console.log(err);  // 错误日志输出
  }).finally(() => {
    loading.value = false;  // 结束加载
  });
}

/**
 * 查看报告详情
 * 当节点被选中或点击时调用，更新当前选中的报告信息
 * @param data - 节点数据对象
 */
const viewReport = (data) => {
  langConfigId.value = data.langConfigId;  // 更新选中的报告配置ID
  opType.value = data.type;                // 更新操作类型
  busiType.value = data.busiType;          // 更新业务类型
};

/**
 * 处理复选框选择变化
 * 获取所有选中的节点并更新选中服务列表
 */
const handleCheck = ()=> {
  // 获取所有选中的节点
  const checkNodes = treeRef.value.getCheckedNodes()
  // 更新选中的服务列表
  subServices.value = checkNodes;
  console.log(checkNodes,'checkNodes');
  let homepageIdList = [];
    checkNodes.forEach(v=>{
      if(v.homepageId){
        homepageIdList.push(v.homepageId)
      }
    })
    localStorage.setItem('homepageIdList',JSON.stringify(homepageIdList))
}

/**
 * 全选/取消全选操作
 * 切换所有节点的选择状态
 */
const selectAll = () => {
  // 设置所有节点为未选中状态
  treeRef.value.setCheckedNodes(groupList.value,false);
  // 获取当前选中节点
  const checkNodes = treeRef.value.getCheckedNodes()
  // 更新选中的服务列表
  subServices.value = checkNodes;
};

/**
 * 组件挂载后的生命周期钩子
 * 执行组件初始化
 */
onMounted(() => {
  init();  // 调用初始化函数
});

/**
 * 向父组件暴露的方法和数据
 * 供父组件访问和操作
 */
defineExpose({
  subServices,  // 选中的服务列表
})
</script>

<style lang="scss" scoped>
// 报告选择器主容器样式
.choose-r {
  display: flex;                     // 使用flexbox布局
  padding: 10px;                     // 内边距
  min-height: calc(100vh - 372px);   // 最小高度：视口高度减去固定高度
  background:#F2F2F6;                // 背景色：浅灰色
  
  // 详情包装器样式重置
  .detail-wrapper {
    margin: unset;                   // 外边距重置
    padding: unset;                  // 内边距重置
  }
}

// 报告组列表容器样式
.choose-r-group {
  width: 350px;                      // 固定宽度
  margin-right: 15px;                // 右外边距
  background: #fff;                  // 背景色：白色
  padding: 10px;                     // 内边距

  // 员工树形组件样式
  .staff-tree {
    width: 100%;                     // 宽度100%
    padding: 10px;                   // 内边距
    /* display: flex;
    justify-content: space-between; */ // 已注释的样式
    margin-top: 0;                   // 上外边距
    margin-bottom:5px;               // 下外边距
    
    // 悬停效果
    &:hover {
      cursor: pointer;              // 鼠标指针样式
    }
    
    // 深度选择器：叶子节点的展开图标隐藏
    :deep(.el-tree-node__expand-icon.is-leaf) {
      display: none;                // 不显示叶子节点的展开图标
    }
  }
  
  // 自定义节点样式
  .custom-node {
    display: flex;                   // 使用flexbox布局
    align-items: center;             // 垂直居中对齐
    justify-content: space-between;  // 两端对齐
    width: 100%;                     // 宽度100%
    
    // 激活状态样式
    &.active {
      //background: #e9efff;        // 已注释的激活背景色
      cursor: pointer;              // 鼠标指针样式
    }
    
    // 未订阅状态样式
    .notSubscribed{
      color: #FF3399;               // 文字颜色：粉色
    }
  }
}
</style>