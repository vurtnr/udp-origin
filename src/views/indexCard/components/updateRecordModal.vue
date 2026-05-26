<template>
  <!-- ==================== 更新记录模态框 ==================== -->
  <!-- 
    组件功能：
    - 显示指标卡的更新历史记录
    - 支持分页浏览历史记录
    - 展示每次更新的描述和时间信息
    - 提供弹窗打开/关闭功能
    
    样式类：add-index-dialog
    尺寸：640px宽度，距离顶部5vh
    特性：点击外部不关闭、ESC键不关闭、销毁时清理内容、挂载到body
  -->
  <el-dialog 
    title="更新记录" 
    v-model="visible" 
    width="640px" 
    top="5vh" 
    :footer="null" 
    destroy-on-close 
    append-to-body 
    :close-on-click-modal="false"
    :close-on-press-escape="false" 
    @close="close" 
    class="add-index-dialog">
    
    <!-- 更新记录内容容器 -->
    <div class="update-record" v-loading="dataLoading">
      <!-- 更新记录列表：有数据时显示列表 -->
      <ul v-if="dataSource.length > 0">
        <!-- 遍历更新记录项 -->
        <li v-for="(item,index) in dataSource" :key="index">
          <!-- 更新描述信息 -->
          <p>{{ item.updateDesc }}</p>
          <!-- 更新时间信息 -->
          <p>
            <i class="iconfont icon-shijian"></i>
            {{ item.updateTime }}
          </p>
        </li>
      </ul>
      
      <!-- 无数据提示：数据为空时显示 -->
      <div v-else class="no-data"></div>
      
      <!-- 分页组件：支持分页浏览 -->
      <pagination
        v-model:total="pagerTotal"
        v-model:page="pagerParams.pageNum"
        v-model:limit="pagerParams.pageSize"
        autoScroll
        @pagination="updatePager"
        layout="slot, prev, pager, next">
        
        <!-- 注释掉的分页总数显示 -->
        <!-- <span key="1">{{setLangLabel("GG0002-1")}}{{ pagerTotal }}条</span>-->
        
        <!-- 注释掉的跳转功能 -->
        <!-- <template #jumper>-->
        <!--   <span>跳至</span> <input type="text"> <span>页</span>-->
        <!-- </template>-->
      </pagination>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
/*
========================================================================================
  脚本部分 - 导入和基础配置
========================================================================================
*/

// 注释掉的SQL编辑器组件导入（暂未使用）
// import SqlEditor from "../../../components/SqlEditer/SQLEditor"

// Vue类型导入
import {ComponentInternalInstance, ref} from "vue";
// 获取当前组件实例
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// Pinia状态管理store
import indexCardSettingStore from "@/store/modules/indexCardSetting";
// 获取更新记录的API服务
import { getUpdateRecord} from "@/api/dataIndex";
// 路由工具
const route = useRoute();

// 初始化状态管理store
const store = indexCardSettingStore();

/*
========================================================================================
  响应式数据定义
========================================================================================
*/

// 更新记录数据源数组
const dataSource=ref<any>([]);
// 分页总数
const pagerTotal = ref(0);
// 分页参数对象
const pagerParams = reactive({ pageNum: 1, pageSize: 10 });
// 模态框显示状态
const visible = ref(false);
// 数据加载状态
const dataLoading=ref(false);

/*
========================================================================================
  计算属性定义
========================================================================================
*/

// 指标卡ID计算属性
// 从store获取或从路由参数获取
const indexId=computed(()=>{return store.getIndexId||route.query.id})

/*
========================================================================================
  核心功能函数定义
========================================================================================
*/

/**
 * 更新组件数据
 * - 获取更新记录列表数据
 * - 支持分页查询
 * - 更新数据源和分页总数
 */
const updatePager=async ()=>{
  // 设置加载状态
  dataLoading.value=true;
  console.log('更新组件数据,查询条件==');
  
  // 构建API请求参数
  let params = {
    id:indexId.value,        // 指标卡ID
    pageNum:pagerParams.pageNum,    // 当前页码
    pageSize:pagerParams.pageSize,  // 每页大小
  };

  // 调用获取更新记录API
  await getUpdateRecord(params).then((res: any) => {
    if(res.code == 200) {
      // 更新数据成功，关闭加载状态
      dataLoading.value=false;
      // 更新记录列表数据
      dataSource.value=res.rows;
      // 更新分页总数
      pagerTotal.value=res.total;
    }
  }).catch((err) => {
    // 错误处理
    console.log(err)
    dataLoading.value=false;
  })
}

/**
 * 关闭模态框
 */
const close = () => {
  visible.value = false;
};

/**
 * 打开模态框
 * - 显示模态框
 * - 触发数据更新
 */
const open = () => {
  visible.value = true;
  updatePager()
};

/*
========================================================================================
  生命周期钩子
========================================================================================
*/

/**
 * 组件挂载时初始化数据
 */
onMounted(()=>{
  updatePager()
})

/*
========================================================================================
  组件暴露方法
========================================================================================
*/

// 向父组件暴露方法
defineExpose({
  open,  // 打开模态框方法
});

</script>

<style scoped lang="scss">
/*
========================================================================================
  样式定义 - 更新记录模态框样式
========================================================================================
*/

// 更新记录容器样式
.update-record{
  position: relative;        // 相对定位
  height: 500px;            // 固定高度
  
  // 记录列表样式
  ul {
    >li {
      padding: 16px 0;      // 列表项内边距
      
      // 第一个列表项的特殊样式
      &:first-child {
        padding-top: 10px;  // 减少顶部间距
      }
      
      // 除第一个外的其他列表项样式
      &:not(:first-child) {
        border-top: 1px solid #ebeef5;  // 顶部边框分隔线
      }
      
      // 段落样式（描述和时间）
      >p {
        margin: 0;                     // 去除默认边距
        font-size: 12px;               // 字体大小
        font-family: 'PingFangSC-Regular', 'PingFang SC';  // 字体族
        color: #333;                   // 文字颜色
        
        // 最后一个段落（时间信息）
        &:last-of-type {
          margin-top: 10px;            // 顶部间距
        }
        
        // 图标样式
        .iconfont {
          margin-right: 5px;           // 右侧间距
          font-size: 12px;             // 图标大小
        }
      }
    }
  }
  
  // 分页容器样式
  .pagination-container{
    position: absolute;       // 绝对定位
    bottom:0;                // 底部对齐
    left:0;                  // 左对齐
    width: 100%;             // 宽度100%
  }
  
  // 无数据提示样式
  .no-data{
    height: 90%;             // 高度90%
    display: flex;           // Flex布局
    align-items: center;     // 垂直居中
    justify-content: center; // 水平居中
  }
}
</style>