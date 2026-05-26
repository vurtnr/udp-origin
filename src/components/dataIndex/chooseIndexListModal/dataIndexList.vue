<template>
  <!-- 指标选择列表模态框内容 -->
  <div class="content" v-loading="dataLoading">
    <!-- 指标搜索输入框 -->
    <el-input v-model="filterText" :prefix-icon="Search" placeholder="请输入指标名称" />
    <!-- 指标树状结构展示区域 -->
    <div class="filter-content-tree">
      <el-tree
        :data="treeData"                    
        default-expand-all                  
        node-key="indNo"                    
        :default-checked-keys="resourceCheckedKey"
        :filter-node-method="filterNode"    
        :expand-on-click-node="false"       
        :check-strictly="true"             
        :props="{children: 'children',label: 'indName',value: 'indNo'}" 
        @check="handleCheck"                
        ref="treeRef"                      
        class="staff-tree"
        show-checkbox                       
        :check-on-click-node="true"         
      >
        <!-- 自定义节点内容模板 -->
        <template #default="{ node, data }">
          <span class="custom-node">
            <span>{{ data.indNo }}（{{ data.indName }}）</span> <!-- 显示指标编号和名称 -->
          </span>
        </template>
      </el-tree>
    </div>
    <!-- 底部操作按钮 -->
    <div class="bom-btn">
      <el-button plain @click="close">取消</el-button>     <!-- 取消选择 -->
      <el-button type="primary" @click="choosedIndex">确定</el-button> <!-- 确认选择 -->
    </div>
  </div>
</template>
<script lang="ts" setup>
/**
 * 数据指标选择列表模态框组件
 * 用于展示指标树状结构，支持搜索和多选功能
 */
import {defineEmits, defineProps, ref, watch, onMounted, nextTick} from "vue";
import { ElTree } from "element-plus";
import { Search } from '@element-plus/icons-vue';
import {
  getIndicatorLisInfo,
} from '@/api/dataIndex';
/**
 * 树节点数据接口
 */
interface Tree {
  [key: string]: any
}

/**
 * 组件属性定义
 */
const props = defineProps({
  pageType: {
    type: String,
    default: '',
    description: '页面类型'
  },
  layoutBaseInfo: {
    type: String,
    default: '',
    description: '布局基础信息'
  },
  indexTags:{
    type: Object,
    default: () => {},
    description: '已选择的指标标签'
  }
})

/**
 * 组件事件定义
 */
const emit = defineEmits(['closeIndex','choosedIndexList'])
/**
 * 响应式变量定义
 */
const filterText = ref(''); // 指标搜索筛选文本
const treeRef = ref<InstanceType<typeof ElTree>>(); // 树组件实例引用
const treeData = ref<any>([]); // 指标树状结构数据
const dataLoading = ref(false); // 数据加载状态
const resourceCheckedKey = ref([]); // 默认选中的节点key
const multipleSelection = ref<any>([]); // 多选结果数组
const ids = ref<any>([]); // 已选择的指标id数组

/**
 * 节点过滤方法
 * @param value 筛选文本
 * @param data 节点数据
 * @returns 是否匹配筛选条件
 */
const filterNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.indName.includes(value) || data.indNo.includes(value)
}

/**
 * 获取关联的指标id组
 */
const selectedRowIds = () => {
  ids.value=[];
  const tags = props.indexTags;
  if(tags && tags.length>0){
    tags.forEach((item:any)=>{
      ids.value.push(item.indNo)
    })
  }
}

/**
 * 关闭模态框
 */
const close=()=>{
  emit('closeIndex', false);
}

/**
 * 确认选择指标
 */
const choosedIndex=()=>{
  close()
  emit('choosedIndexList', multipleSelection.value);
}

/**
 * 处理节点勾选事件
 */
const handleCheck = ()=> {
  const checkNodes = treeRef.value?.getCheckedNodes()
  multipleSelection.value = checkNodes;
}

/**
 * 获取指标列表信息
 */
const getIndicatorLisInfoList=async ()=>{
  dataLoading.value=true;
  const res:any = await getIndicatorLisInfo({});
  treeData.value=res[0].children;
  dataLoading.value=false;
  //默认已勾选内容
  await nextTick(() => {
    treeRef.value?.setCheckedKeys(ids.value, false)
  });
}

/**
 * 监听筛选文本变化，实时过滤树节点
 */
watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

/**
 * 组件挂载后执行
 */
onMounted(async () => {
  // 获取已选择的指标id
  selectedRowIds();
  // 加载指标列表数据
  await getIndicatorLisInfoList();
});
</script>
<style lang="scss">
@import '@/assets/styles/variables.module.scss';

// 内容容器样式
.content {
  position: relative;
  height: 100%;
}

// 树状结构容器样式
.filter-content-tree {
  height: calc(100% - 85px);
  overflow: auto;
  margin-right:-12px;
  padding-right: 12px;
}

// 底部按钮样式
.bom-btn {
  position: absolute;
  bottom:-4px;
  left:0;
  width: 100%;
  text-align: right;
  border-top:1px solid #ddd;
  padding-top: 16px;
  
  .el-button{
    width: 76px;
  }
  
  .el-primary{
    background: var(--el-color-primary);
    border-color: var(--el-color-primary);
    // &:hover{
    //   background: #4684FF;
    //   border-color: #4684FF;
    // }
  }
}
</style>
