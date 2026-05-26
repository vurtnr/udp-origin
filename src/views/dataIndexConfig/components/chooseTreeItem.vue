<template>
  <!-- 选择数据商品组件容器 -->
  <div class="choose-item-wrap">
    <!-- 中间内容区域 -->
    <div class="choose-mid-con">
      <!-- 树形分类筛选区域 -->
      <div class="tree-con">
      <filterContent @onCheck="getCategoryIds"/>
      </div>
      <!-- 数据商品表格展示区域 -->
      <div class="table-con">
      <el-input v-model.trim="queryParams.keywords" placeholder="请输入关键字" :prefix-icon="Search" clearable  @change="getPublishProductsList(categoryIds)" />
<!--      {{currentRow}}-->
      <el-table
        :data="tableData"
        highlight-current-row
        @current-change="handleCurrentChange"
        v-loading="tableLoading"
        ref="tableRef"
      >
<!--                @row-click="handleCurrentChange"-->
        <el-table-column type="radio" width="40">
          <template #default="scope">
            <el-radio
              :label="scope.row.id"
              v-model="selectedId"
              @change="handleCurrentChange(scope.row)"
            ></el-radio>
          </template>
        </el-table-column>
        <el-table-column label="序号" width="60" type="index"></el-table-column>
<!--        <el-table-column label="序号" align="center" width="80">-->
<!--          <template #default="scope">-->
<!--            <el-radio :label="scope.$index+1" v-model="radio" @change.native="handleCurrentChange(scope.row)"></el-radio>-->
<!--          </template>-->
<!--        </el-table-column>-->
        <el-table-column prop="productName" label="数据商品名称" min-width="120px" show-overflow-tooltip />
        <el-table-column prop="tableName" label="数据表英文名称" min-width="120px" show-overflow-tooltip />
        <el-table-column prop="tagList" label="商品标签" min-width="100px" show-overflow-tooltip/>
        <el-table-column prop="description" label="简介"  min-width="120px" show-overflow-tooltip/>
      </el-table>
      <!-- 分页组件 -->
      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        layout=" prev, pager, next"
        @pagination="getList"
      />
      </div>
    </div>
    <!-- 确认按钮区域 -->
    <div class="comfirmBtns">
      <el-button type="primary" @click="confirmSelected">确定</el-button>
      <el-button @click="handleClose">取消</el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
// 导入Vue核心API
import {defineEmits, ref, watch, onMounted} from "vue";
// 定义组件属性
const props = defineProps<{
  chooseIndex: number // 当前选择的数据项索引
}>()
// const emit =  defineEmits(['chooseCard'])
// 导入筛选条件组件
import filterContent from './filterContent.vue';
// 导入搜索图标
import { Search } from '@element-plus/icons-vue'
// 导入数据商品相关API
import {
  getPublishProducts,
} from '@/api/dataIndex';

// 定义组件事件
const emits = defineEmits(["handleClose","selectRow"]) // handleClose: 关闭事件；selectRow: 选择商品事件
// 表格数据：存储数据商品列表
const tableData=ref([])
// 当前选中的行数据
const currentRow=ref(null)
// 单选按钮值
const radio=ref('')
// 分类ID：用于筛选
const categoryIds=ref("")
// 选中的ID
const selectedId = ref(null);
// 表格加载状态
const tableLoading=ref(false)

// 表格引用
const tableRef=ref();

// 总记录数
const total = ref(0);
// 查询参数
const queryParams = ref<any>({ 
  pageNum: 1, // 当前页码
  pageSize: 10, // 每页记录数
  keywords:'' // 搜索关键词
});

// 获取发布的商品列表
const getPublishProductsList=async (ids:string)=>{
  tableLoading.value=true;
  const {pageNum,pageSize,keywords}=queryParams.value;
  const params={
    'pageNum':pageNum,
    'pageSize':pageSize,
    'categoryIds':ids,
    'keywords':keywords
  }
  const res = await getPublishProducts(params);
  if (res.code == 0) {
    tableLoading.value=false
    if(res.rows.length>0){
      tableData.value = res.rows;
      total.value = res.total;
    }
    else{
      tableData.value = [];
    }


  }
  else{
    tableLoading.value=false
  }
}


// 分页获取商品列表
const getList = async () => {
  if(tableRef.value){
    tableRef.value.clearSelection();
    currentRow.value=null;
  }
  tableLoading.value = true;
  console.log('currentRow.value---',currentRow.value)
  const {pageNum,pageSize,keywords}=queryParams.value;
  const params={
    'pageNum':pageNum,
    'pageSize':pageSize,
    'categoryIds':categoryIds.value,
    'keywords':keywords
  }

  const res = await getPublishProducts(params);
  if(res.rows.length>0){
    tableData.value = res.rows;
  }
  else{
    tableData.value = [];
  }
  total.value = res.total;
  tableLoading.value = false;
};

// 处理行选中事件
const handleCurrentChange=(row:any,oldRow:any)=>{
  if (row === null) {
    // 翻页到空数据时重置el-radio的选中状态
    selectedId.value = null;
  }
  currentRow.value=row;
  console.log('监听到数据变化了吗currentRow.value--',row)
}

// 获取分类ID
const getCategoryIds=(ids:string)=>{
  categoryIds.value=ids;
  console.log('ids---',ids)
}
// 确认选择的数据商品
const confirmSelected=()=>{
  console.log('选中的内容currentRow.value--',currentRow.value)

  const currentCon={currentList:currentRow.value,key:props.chooseIndex}

  emits('selectRow',currentCon)
  emits('handleClose',false)
}

// 关闭选择窗口
const handleClose=()=>{
  emits('handleClose',false)
}

// 监听分类ID变化，重新获取商品列表
watch(()=>categoryIds.value,(val)=>{
  console.log('监听到数据变化了吗--',val)
  getPublishProductsList(val)
})

// 监听搜索关键词变化，重新获取商品列表
watch(queryParams.keywords, (val) => {
  queryParams.keywords.value=val;
  getPublishProductsList(categoryIds.value)
})

// 组件挂载时初始化数据
onMounted( () => {
   getPublishProductsList(categoryIds.value)
});
</script>
<style lang="scss" scoped>
// 导入变量
@import '@/assets/styles/variables.module.scss';
// 选择商品组件容器样式
.choose-item-wrap{
  // 中间内容区域样式
  .choose-mid-con{
    display: flex;
    justify-content:space-between;
    padding: 20px 20px;
    height: 580px;
    border:1px solid #D9D9D9;
    border-radius: 5px;
  }
  // 确认按钮区域样式
  .comfirmBtns{
    margin-top: 20px;
    text-align: center;
  }

}

// 查询输入框样式
.input-with-query {
  position: absolute;
  right: 10px;
  margin-top: 14px;
}
:deep(.el-tag) {
  cursor: pointer;
}
.selected {
  background-color: var(--el-tag-text-color);
}
// 内容区域样式
.content{
  height: 580px;
  .content-body__list{

  }
}
// 分类内容样式
.content-class{
    margin-bottom: 25px;
  .el-radio-button.is-active{
    background: #fff;
  }
  //:deep(.el-radio-button:first-child .el-radio-button__inner){
  //  border-radius: 0;
  //}
  //:deep(.el-radio-button:last-child.is-active .el-radio-button__inner){ border-radius: 0; }
  //:deep(.el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner){
  //  background: transparent;
  //  color:rgba(30, 98, 255, 1);
  //  border:0;
  //  border-bottom: 2px solid rgba(30, 98, 255, 1);
  //}
  :deep(.el-radio-button--large .el-radio-button__inner){
    font-size: 16px;
    border: 0;
  }
}

.el-tag{
  margin-right: 10px;
  background-color: rgba(247, 248, 249, 1);
  border: none;
  border-radius: 3px;
  color: rgba(23, 26, 29, 0.6);
}
.el-tag.selected{
  border:1px solid rgba(151, 193, 255, 1);
  background-color: rgba(232, 243, 255, 1);
  color: rgb(30, 98, 255);
}
.el-radio-button{
  color:#333
}
.el-radio-group{

}
.el-radio-button.is-active .el-radio-button__original-radio:not(:disabled)+.el-radio-button__inner{
  background: #fff;
}
// 卡片索引列表样式
.card-index-list{
  display: flex;
  flex-wrap: wrap;

  li{
    width: calc(33.3% - 15px);
    margin: 0 15px 15px 0;
    &:hover{
      border: 1px solid var(--el-color-primary);
      cursor: pointer;
    }
   .card-wrap-bg{

     background:  url("../../../assets/report/bgGray.png") right top no-repeat;
     background-size: 40% 40%;
   }
    background: linear-gradient(to bottom, #f3f5f8 0%,#ffffff 100%);

    border: 1px solid #E5E7EB;
    border-radius: 5px;

    p{padding: 20px 0 0 20px;}
    img{
      width:calc(100% - 40px);
      margin: 0 20px 15px 20px;
    }
  }
}
// 内容主体样式
.content-body{
  height: calc(100% - 100px);
  overflow: auto;
}
.content-body__list.empty{
  text-align: center;

}

.content-body__search{
  p .el-tag{
    margin-bottom: 10px;
  }
}
// 树形分类区域样式
.tree-con{
  width: 236px;
  padding-right: 20px;
  border-right:1px solid #d9d9d9;
}
// 表格区域样式
.table-con{
  width: calc(100% - 280px);
  height: 495px;
  .el-table{
    width:100%;
    height: calc(100% - 60px);
    overflow-y:scroll;
    :deep(.el-radio__label){display: none}
  }
}

</style>
