<template>
  <!-- 页面类型选择面板主容器 -->
  <div class="page-type">
    <!-- 页面类型选择器：文本组件或报表页面 -->
    <el-radio-group v-model="pageType" @change="choosePageType">
      <el-radio label="1" key="1">文本组件</el-radio>
      <el-radio label="0" key="0">报表页面</el-radio>
    </el-radio-group>
    <!-- 页面类型切换确认对话框 -->
    <Modal :visible="dialogVisible" :footer="null" centered :closable="false" :width="680" destroyOnClose @cancel="handleClose()" :maskClosable="false">
      <div class="tipMessage">
        <p>提示</p>
        <div>
          <p>切换页面类型会清空当前编辑的页面内容，是否确认切换页面类型？</p>
          <el-button type="primary" @click="confirmPage">确定</el-button>
          <el-button @click="handleClose">取消</el-button>
        </div>
      </div>
    </Modal>
  </div>
  <!-- 报表页面配置区域（仅当选择报表页面时显示） -->
  <div v-if="pageType==='0'">
    <!-- 报表组织类型选择：经营组织或业务域 -->
    <el-radio-group v-model="parentId" @change="handleClick">
      <el-radio-button label="经营组织" value="1" />
      <el-radio-button label="业务域" value="0" />
    </el-radio-group>
    <!-- 报表目录树形结构 -->
    <el-tree
      ref="treeRef"
      :data="treeData"
      node-key="id"
      :current-node-key="currentServiceId"
      :highlight-current="true"
      :props="defaultProps"
      :indent="8"
      :expand-on-click-node="false"
      @node-click="handleNodeClick"
      :default-expand-all="true"
    >
      <!-- 自定义树节点内容，支持长文本截断提示 -->
      <template #default="{ node,data }">
        <span class="custom-tree-node">
          <el-tooltip effect="dark" v-if="node.label.length > 15" :content="node.label" placement="top">
            <span>{{ node.label.substring(0,15) }}...</span>
          </el-tooltip>
          <span v-else>{{ node.label }}</span>
        </span>
      </template>
    </el-tree>
    <!-- 选中的报表信息展示区域（当有表单URL时显示） -->
    <div class="bom-con" v-if="!!formUrl">
      <p>
        <!-- 报表名称 -->
        <span class="title">{{selectedReportName}}</span
        ><span class="caliber">
          <!-- 关键指标说明弹窗 -->
          <el-popover placement="top-start" title="" :width="200" popper-class="caliber-popover" trigger="hover" :content="selectedReportCaliber">
            <template #reference>
              <el-button class="m-2">关键指标说明</el-button>
            </template>
          </el-popover>
        </span>
      </p>
      <!-- 报表描述信息 -->
      <div class="selectedFformDesc">{{selectedFformDesc}}</div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue'
import { SYMBOL_LIST } from '@/configs/symbol'
import {useSlidesStore} from "@/store/report";
import {storeToRefs} from "pinia";
import { getDistData } from '@/views/report/api';

// 符号列表数据
const symbolPoolList = SYMBOL_LIST

// 页面类型面板组件
export default defineComponent({
  name: 'page-type-panel',
  setup() {

    // 使用Pinia状态管理：幻灯片数据
    const slidesStore = useSlidesStore()
    const { currentSlide } = storeToRefs(slidesStore)

    // 计算属性：当前幻灯片的页面描述
    const remark = computed(() => currentSlide.value?.pageDesc || '')

    // 响应式数据：对话框可见性状态
    const dialogVisible=ref(false)
    // 响应式数据：临时页面类型（用于切换确认）
    const tempPageType=ref(currentSlide.value?.pageType)

    // 计算属性：当前页面类型
    const pageType = computed(() => currentSlide.value?.pageType || '')
    // 计算属性：当前页面元素列表
    const currentElements=computed(() => currentSlide.value?.elements || '')
    // 计算属性：当前表单URL
    const formUrl=computed(() => currentSlide.value?.formUrl || '')
    // 计算属性：当前服务ID
    let currentServiceId=computed(() => currentSlide.value?.serviceId || '')
    // 计算属性：选中的报表名称
    let selectedReportName=computed(() => currentSlide.value?.formName || '')
    // 计算属性：选中的报表口径
    let selectedReportCaliber=computed(() => currentSlide.value?.formCaliber || '')
    // 计算属性：选中的报表描述
    let selectedFformDesc=computed(() => currentSlide.value?.formDesc || '')

    /**
     * 处理输入事件，更新页面描述
     * @param {string} val - 输入的页面描述文本
     */
    const handleInput = (val:any) => { // any - 页面描述文本字符串
      slidesStore.updateSlide({ pageDesc: val })
    }

    /**
     * 选择页面类型，处理类型切换逻辑
     * @param {string} value - 选中的页面类型值
     */
    const choosePageType=(value:string)=>{
      tempPageType.value=value;
      console.log(currentElements.value,'currentElements')
      // 如果当前页面有内容或表单URL，显示确认对话框
      if(currentElements.value.length !== 0 || formUrl.value !== '') {
        dialogVisible.value=true
      }else {
        // 直接更新页面类型并清空内容
        parentId.value = '1';
        slidesStore.updateSlide({ pageType: tempPageType.value })
        slidesStore.updateSlide({ elements: [] })
        slidesStore.updateSlide({ formUrl: "" })
      };
    }

    /**
     * 关闭确认对话框
     */
    const handleClose=()=> {
      dialogVisible.value=false
    }

    /**
     * 确认页面类型切换
     */
    const confirmPage=()=>{
      parentId.value = '1';
      slidesStore.updateSlide({ pageType: tempPageType.value })
      slidesStore.updateSlide({ elements: [] })
      slidesStore.updateSlide({ formUrl: "" })
      dialogVisible.value=false;
    }

    // 响应式数据：报表页面树形结构数据
    let treeData=ref([])
    // 组件引用：树形结构组件
    const treeRef = ref();
    // 响应式数据：父级ID（组织类型）
    const parentId = ref('1');

    /**
     * 处理选项卡切换事件，获取对应类型的树形数据
     * @param {string} tab - 选中的选项卡值，'1'表示经营组织，'0'表示业务域
     */
    const handleClick = async(tab: any) => { // any - 选中的选项卡值 (string)
      parentId.value = tab;
      await getTreeData();
    }
    
    /**
     * 获取报表页面目录数据
     */
    const getTreeData= async()=>{
      // 调用API获取树形结构数据
      await getDistData(parentId.value).then(/** @type {{code: number, data: Array<{id: string, title: string, nodeType: string, biUrl: string, calcCaliber: string, serviceDesc: string, children?: Array<any>}>}} */(res: any) => { // any - API响应对象
        if(res.code == 200) {
          treeData.value=res.data;
          console.log('目录树有内容吗--',res,treeData)
        }
      })
    }

    // 响应式数据：树形结构配置属性
    const defaultProps=ref({
      children: 'children',
      label: 'title',
      value: 'id'
    })

    /**
     * 处理树节点点击事件
     * @param {Object} data - 点击的节点数据
     * @param {string} data.id - 节点ID
     * @param {string} data.title - 节点标题
     * @param {string} data.nodeType - 节点类型
     */
    const handleNodeClick=(data:any)=> { // any - 树节点数据对象 (包含id、title、nodeType等属性的对象)
      // 清除之前选中的节点
      treeRef.value.setChecked(currentServiceId,true);
      // 如果节点类型不是报表类型，直接返回
      if(data.nodeType !== '1') {
        return;
      };
      console.log('currentSlide=======tree====',currentSlide)
      let arr= [];
      // 处理表单列表数据
      if(currentSlide.value?.formList?.length > 0) {
        arr = JSON.parse(JSON.stringify(currentSlide.value?.formList));
        arr[1].serviceId = data.id;
        arr[1].formUrl = data.biUrl;
      }
      // 更新幻灯片相关属性
      slidesStore.updateSlide({ formName: data.title })
      slidesStore.updateSlide({ formUrl: data.biUrl})
      slidesStore.updateSlide({ formStatus: '12'})
      slidesStore.updateSlide({ authFlag: '2'})
      slidesStore.updateSlide({ formCaliber: data.calcCaliber})
      slidesStore.updateSlide({ formDesc: data.serviceDesc})
      slidesStore.updateSlide({ serviceId: data.id })
      slidesStore.updateSlide({ formList: arr })
    }

    /** 组件挂载时初始化，获取树形数据 */
    onMounted(() => {
      getTreeData()
    })
    
    return {
      pageType,                            // 当前页面类型
      handleInput,                         // 输入处理函数
      remark,                              // 页面描述
      dialogVisible,                       // 对话框可见性
      handleClose,                         // 关闭对话框函数
      choosePageType,                      // 选择页面类型函数
      confirmPage,                         // 确认页面类型切换函数
      tempPageType,                        // 临时页面类型
      treeData,                            // 树形数据
      defaultProps,                        // 树形配置属性
      handleNodeClick,                     // 节点点击处理函数
      getTreeData,                         // 获取树形数据函数
      currentElements,                     // 当前元素列表
      selectedReportName,                  // 选中的报表名称
      selectedReportCaliber,               // 选中的报表口径
      selectedFformDesc,                   // 选中的报表描述
      currentServiceId,                    // 当前服务ID
      formUrl,                             // 表单URL
      parentId,                            // 父级ID
      handleClick,                         // 选项卡点击处理函数
      treeRef                              // 树形结构组件引用
    }
  },
})
</script>

<!-- 全局样式：口径弹出层样式 -->
<style lang="scss">
.caliber-popover {
  max-height: 300px;
  overflow-y: auto;
}
</style>

<!-- 组件作用域样式 -->
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* 符号面板样式 */
.symbol-panel {
  height: 100%;
  display: flex;
  flex-direction: column;

  .tabs {
    display: flex;
    justify-content: space-around;
    align-items: center;
    border-bottom: 1px solid $borderColor;
    margin-bottom: 8px;
  }
  .tab {
    padding: 6px 10px 8px;
    border-bottom: 2px solid transparent;
    cursor: pointer;

    &.active {
      border-bottom: 2px solid $themeColor;
    }
  }
  .pool {
    padding: 5px 12px;
    margin: 0 -12px;
    flex: 1;
    font-size: 18px;

    @include overflow-overlay();
    @include flex-grid-layout();
  }
  .symbol-item {
    @include flex-grid-layout-children(5, 18%);

    height: 0;
    padding-bottom: 18%;
    position: relative;
    cursor: pointer;
    border: 1px solid $borderColor;

    &:hover {
      color: $themeColor;
    }

    .symbol {
      @include absolute-0();

      display: flex;
      justify-content: center;
      align-items: center;
      background-color: #fff;
    }
  }
}

/* 页面类型面板样式 */
.page-type{
  textarea{
    width: 100%;
    border: 1px solid #ddd;
    &:focus{
      border: 1px solid #ddd;
    }
  }
}

/* 提示信息样式 */
.tipMessage{
  div{text-align: center;}
}

/* 底部内容容器样式 */
.bom-con{
  margin-top: 20px;
  background-color: rgba(247, 247, 249, 1);
  border-radius: 3px;
  padding: 10px;
  position: relative;
  width: 100%;
  
  .title{
    color: #171A1D;
    font-size: 14px;
  }
  
  .el-button{
    background: transparent;
    border: 0;
    padding: 0;
    margin: 0;
    text-decoration: underline;
    color:var(--el-color-primary)
  }
  
  .selectedFformDesc{
    height: 65px;
    overflow: auto;
    color: rgba(23, 26, 29, 0.6);
    border-radius: 5px;
  }
  
  p{
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
  }
}

/* 更新时间样式 */
.updateTime{
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
}

/* Element Plus树形组件样式重写 */
.el-tree {
  height: calc(100vh - 420px);
  width: 240px;
  overflow-y: auto;
  // :deep(.el-tree-node.is-current.is-focusable) {
  //   background-color: #e8efff;
  //   color: var(--el-color-primary);
  // }
}

/* 口径样式 */
.caliber{
  color: var(--el-color-primary);
  font-size: 12px;
  cursor: pointer;
}

/* Element Plus单选按钮组样式重写 */
:deep(.el-radio-group) {
  //margin-bottom: 4px;
  .el-radio-button,.el-radio-button__inner {
    border: none;
    font-size: 14px;
    color: #333;
  }
  .el-radio-button__inner {
    padding: 12px 20px;
  }
  .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
    background-color: unset;
    border: none;
    border-bottom: 1px solid var(--el-color-primary);
    border-radius: 0;
    color: var(--el-color-primary);
    background: transparent;
  }
  .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
    box-shadow: unset;
  }
}
</style>