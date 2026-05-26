<template>
  <!-- 逻辑实体详情页面 -->
  <div v-loading="loading">
    <!-- 顶部信息卡片 -->
    <TopCard :data-source="objData?.metaLogicHeadDetailVo" :id="route.params.id" :type="10" @getDetail="getDetail" class="column-2">
      <el-descriptions-item label="所属主题域：">{{ objData?.metaLogicHeadDetailVo?.subjectDomain || '-' }}</el-descriptions-item>
      <el-descriptions-item label="所属业务对象：">
        <el-button
          link
          type="primary"
          v-if="objData?.metaLogicHeadDetailVo?.metaBo"
          @click="goToObj(objData?.metaLogicHeadDetailVo?.metaBoId)"
          >{{ objData?.metaLogicHeadDetailVo?.metaBo }}</el-button
        >
        <span v-else>-</span>
      </el-descriptions-item>
      <!-- <el-descriptions-item label="业务对象Owner：">{{ objData?.metaLogicHeadDetailVo?.metaBoOwner || '-' }}</el-descriptions-item> -->
      <el-descriptions-item label="数据Owner：">{{ objData?.metaLogicHeadDetailVo?.dataOwner || '-' }}</el-descriptions-item>
      <el-descriptions-item label="数据分级：">{{ objData?.metaLogicHeadDetailVo?.secretLevel || '-' }}</el-descriptions-item>
      <el-descriptions-item label="所属业务系统：">{{ objData?.metaLogicHeadDetailVo?.businessSystem || '-' }}</el-descriptions-item>
      <el-descriptions-item label="关联物理表：">
        <nariTooltip :value="objData?.metaLogicHeadDetailVo?.tableName" :len="40" />
      </el-descriptions-item>
    </TopCard>
    
    <!-- 锚点区块：左侧导航 + 右侧内容 -->
    <div class="anchor-block">
      <!-- 左边锚点目录 -->
      <div class="anchor-block__left">
        <div class="step-line"></div>
        <ul class="step-ul">
          <li
            class="flex_align_item_center"
            v-for="(item, index) in stepData"
            :key="index"
            :class="{ 'step-active': activeBtn == index }"
            @click="goAnchor(index)"
          >
            <p class="step-label">{{ item }}</p>
          </li>
        </ul>
      </div>
      <!-- 右边内容区域 -->
      <div class="anchor-block__right" ref="anchorRef" @scroll="handleScroll">
        <!-- 业务元数据部分 -->
        <div class="anchor-item" :ref="setRef">
          <h5>
            业务元数据
            <el-input
              placeholder="请输入属性中文名/属性英文名"
              :prefix-icon="Search"
              v-model="searchName"
              style="width: 240px;"
              @change="getYuanList({ pageNum: 1, pageSize: 10 })"
            ></el-input>
          </h5>
          <Table ref="table" :data-source="yuanList" :total="yuanTotal" :loading="yuanLoading" :height="350" @search="getYuanList">
            <!-- <el-table-column prop="columnVersionId" min-width="120" label="编号" show-overflow-tooltip /> -->
            <el-table-column prop="fieldName" min-width="140" label="属性中文名" show-overflow-tooltip />
            <el-table-column prop="fieldCode" min-width="140" label="属性英文名" show-overflow-tooltip />
            <el-table-column prop="fieldType" min-width="80" label="数据类型" />
            <el-table-column prop="fieldLength" min-width="60" label="长度" />
            <el-table-column prop="fieldPrecition" min-width="50" label="精度" />
            <el-table-column prop="isPrimarykey" min-width="80" label="唯一标识" />
            <el-table-column prop="comments" min-width="180" label="注释" show-overflow-tooltip />
            <el-table-column prop="dataStandard" min-width="120" label="引用数据标准" show-overflow-tooltip>
              <template #default="scope">
                <el-button
                  link
                  type="primary"
                  v-if="scope.row.dataStandard !=='-'"
                  @click="goToStandard(scope.row.dataStandardId)"
                  >{{ scope.row.dataStandard }}</el-button
                >
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="dataOwner" min-width="140" label="数据Owner" show-overflow-tooltip />
            <el-table-column prop="secretLevel" min-width="80" label="数据分级" />
            <!-- <el-table-column prop="privacyLevel" min-width="80" label="隐私分级" /> -->
            <el-table-column prop="createTime" min-width="150" label="创建时间" />
            <el-table-column prop="updateTime" min-width="150" label="更新时间" />
          </Table>
          <el-divider />
        </div>
        
        <!-- 技术元数据部分 -->
        <div class="anchor-item" :ref="setRef">
          <h5>技术元数据</h5>
          <template v-if="Array.isArray(objData.metaLogicHeadDetailVo.metaLogicLinkVos) && objData.metaLogicHeadDetailVo.metaLogicLinkVos.length">
            <template v-for="(item,index) in objData?.metaLogicHeadDetailVo?.metaLogicLinkVos" :key="index">
              <p class="biao">
                <svg-icon icon-class="biao-title" /><span>关联物理表：</span><span>{{ item.tableName }}</span>
                <el-input
                  placeholder="请输入字段中文名/字段英文名"
                  :prefix-icon="Search"
                  v-model="search[index]"
                  style="width: 240px;"
                  @change="getTecList({ type: item.type, id: item.tableId, pageNum: 1, pageSize: 10, index })"
                ></el-input>
              </p>
              <Table
                ref="table"
                :data-source="tableList[index]?.rows || []"
                :total="tableList[index]?.total || 0"
                :loading="tableList[index]?.loading"
                :searchData="{type:item.type,id:item.tableId,index}"
                :height="350"
                @search="getTecList"
              >
                <el-table-column prop="fieldCode" min-width="120" label="字段英文名称" />
                <el-table-column prop="fieldName" min-width="120" label="字段中文名称" />
                <el-table-column prop="dataStandard" min-width="100" label="引用数据标准">
                  <template #default="scope">
                    <el-button
                      link
                      type="primary"
                      v-if="scope.row.dataStandardAssetsId !=='-'"
                      @click="goToStandard(scope.row.dataStandardAssetsId)"
                      >{{ scope.row.dataStandard }}</el-button
                    >
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column prop="fieldType" min-width="80" label="数据类型" />
                <el-table-column prop="fieldLength" min-width="50" label="长度" />
                <el-table-column prop="fieldPrecition" min-width="50" label="精度" />
                <el-table-column prop="isPrimarykey" min-width="80" label="是否主键">
                  <template #default="scope">
                    <span>{{ scMapping[scope.row.isPrimarykey] }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="partitionType" min-width="80" label="数据分类" />
                <el-table-column prop="secretLevel" min-width="80" label="数据分级" />
                <el-table-column prop="comments" min-width="180" label="注释" show-overflow-tooltip />
              </Table>
              <el-divider border-style="dashed" />
            </template>
          </template>
          <el-empty v-else />
        </div>
        
        <!-- 关联关系部分 -->
        <div class="anchor-item" :ref="setRef">
          <h5>
            关联关系
            <el-tooltip placement="bottom-start" popper-class="anchor-tip">
              <template #content>
                <p>资产关联关系</p>
                <p>1. 展示资产间的关联关系，包括直接关联的关系和间接关联的关系</p>
                <p>2.您可通过可视化数据资产关系，从全局的视角快速掌握资产全局脉络。</p>
              </template>
              <svg-icon icon-class="title-tip" @mouseenter="visible = true" @mouseleave="visible = false" />
            </el-tooltip>
          </h5>
<!--          <TreeNode v-if="flag" :activeType="10" :nodeData="objData?.metaLogicBodyDetailVo?.assetsLineageVo" />-->
          <el-divider />
        </div>
        
        <!-- 发布的数据服务部分 -->
        <div class="anchor-item" :ref="setRef" style="margin-bottom:300px">
          <h5>
            发布的数据服务
            <el-input
              placeholder="请输入服务名称"
              :prefix-icon="Search"
              v-model="queryServParam.serviceName"
              style="width: 240px;"
              @change="getServiceList"
            ></el-input>
          </h5>
          <div class="card-list-group">
            <apiServiceCard v-for="(item, index) in servList" :data-source="item" :key="index" />
          </div>
          <pagination
            v-if="servTotal > 0"
            v-model:total="servTotal"
            v-model:page="queryServParam.pageNum"
            v-model:limit="queryServParam.pageSize"
            :autoScroll="false"
            @pagination="getServiceList"
          />
          <el-empty v-else :image="logoEmpty" :image-size="64" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
// 导入资源
import logoEmpty from '@/assets/logo/logo-empty-new.svg' // 空状态图标

// 导入图标
import { Search } from '@element-plus/icons-vue'; // 搜索图标

// 导入组件
import TopCard from '../components/topCard.vue'; // 顶部卡片组件
import nariTooltip from '../components/nariTooltip.vue'; // 自定义提示组件
// import TreeNode from '../components/chart.vue'; // 树节点组件（暂时注释）
import Table from '../../../components/Table/index.vue'; // 表格组件
import apiServiceCard from '../components/apiServiceCard.vue'; // API服务卡片组件

// 导入工具函数
import { openWindowInBrowser } from '@/utils'; // 在浏览器中打开新窗口工具

// 导入锚点滚动相关hook
import { useGoAnchor, useHandleScroll, activedAnchorIndex, resetConfig } from '@/hooks/useAnchorScroll' // 锚点滚动相关功能

// 导入API接口
import { QueryMetaLogicDetail, QueryMetaBoList, QueryServiceList, QueryTecMetaTableList, QueryTecMetaViewList } from '@/api/assetsDir'; // 查询逻辑实体详情、业务元数据、服务列表等接口

// 路由实例
const route = useRoute();

// 响应式数据
const visible = ref(true); // 提示框可见状态
const flag = ref(false); // 数据加载完成标志
const loading = ref(true); // 页面加载状态
const activeBtn = activedAnchorIndex; // 当前激活的锚点按钮索引（来自hook）
const stepData = reactive(['业务元数据', '技术元数据', '关联关系', '发布的数据服务']); // 锚点导航步骤数据

// 映射关系
const scMapping = ref({
  "0": "否",
  "1": "是",
}); // 是否主键映射

// DOM引用
const anchorRef = ref(null); // 锚点容器引用

// 逻辑实体详情数据
const objData = ref({
  metaLogicHeadDetailVo: {}, // 头部信息
  metaLogicBodyDetailVo: {
    assetsLineageVo: {
      relationViewData:[], // 关系视图数据
      relationViewLineData:[] // 关系视图线条数据
    }
  }
});

// 服务列表查询参数
const queryServParam = reactive({
  assetsId: route.params.id, // 资产ID
  pageSize: 10, // 每页条数
  pageNum: 1, // 当前页码
  serviceName: '', // 服务名称搜索关键词
});

// 服务列表数据
const servList = ref([]); // 服务列表
const servTotal = ref(0); // 服务总数
const servLoading = ref(false); // 服务列表加载状态

// 业务元数据查询数据
const searchName = ref(''); // 业务元数据搜索关键词

// 技术元数据查询数据
const search = ref([]); // 技术元数据搜索关键词数组（每个物理表对应一个搜索关键词）

// 业务元数据列表数据
const yuanList = ref([]); // 业务元数据列表
const yuanTotal = ref(0); // 业务元数据总数
const yuanLoading = ref(true); // 业务元数据加载状态

// 技术元数据列表数据
const tableList = reactive([]); // 技术元数据列表（每个物理表对应一个列表）

// 锚点项引用数组
const eleRefs = ref([]); // 用于存储所有锚点项的DOM引用

/**
 * 设置锚点项引用
 * @param {HTMLElement} el - 锚点项DOM元素
 */
const setRef = (el) => {
  if (el) {
    eleRefs.value.push(el);
  }
}

// 锚点跳转函数（使用hook）
const goAnchor = (index) => useGoAnchor(index, eleRefs) 
// 滚动监听器函数（使用hook）
const handleScroll = () => useHandleScroll(anchorRef) 

/**
 * 跳转到数据标准详情页
 * @param {string} id - 数据标准ID
 */
const goToStandard = (id) => {
  const url = `/assets-dir/details/data-standard/${id}`;
  openWindowInBrowser(url)
}

/**
 * 跳转到业务对象详情页
 * @param {string} id - 业务对象ID
 */
const goToObj = (id) => {
  const url = `/assets-dir/details/business-object/${id}`;
  openWindowInBrowser(url)
}

/**
 * 获取业务元数据列表
 * @param {Object} param - 查询参数
 * @param {number} param.pageNum - 当前页码
 * @param {number} param.pageSize - 每页条数
 */
const getYuanList = async(param) => {
  console.log(param,'---========')
  const query = {
    ...param,
    searchName: searchName.value,
    assetsId: route.params.id,
  }
  QueryMetaBoList(query).then(res => {
    if(res.code == 200) {
      yuanTotal.value = res.total;
      yuanList.value = res.rows;
      yuanLoading.value = false;
    }else {
      ElMessage({
        message: res.msg,
        type: 'error'
      });
    }
  })
}

/**
 * 获取发布的数据服务列表
 */
const getServiceList = async () => {
  QueryServiceList(queryServParam).then(res => {
    if (res.code == 200) {
      servTotal.value = res.total;
      servList.value = res.rows;
      servLoading.value = false;
    } else {
      ElMessage({
        message: res.msg,
        type: 'error'
      });
    }
  })
}

/**
 * 获取逻辑实体详情
 */
const getDetail = async() => {
  const assetsId = route.params.id;
  await QueryMetaLogicDetail({assetsId}).then(res => {
    if(res.code == 200) {
      objData.value = JSON.parse(JSON.stringify(res.data));
      
      // 处理关联物理表名称，将多个表名拼接成字符串
      let resList = [];
      objData.value.metaLogicHeadDetailVo?.metaLogicLinkVos.forEach(el => {
        resList.push(el.tableName)
      });
      console.log(resList, 'res----')
      objData.value.metaLogicHeadDetailVo.tableName = resList.toString() || '-';
      
      // 为每个关联的物理表获取技术元数据
      objData.value.metaLogicHeadDetailVo?.metaLogicLinkVos.forEach(async (item,index) => {
        await getTecList({type:item.type,id:item.tableId,pageNum:1,pageSize:10,index});
      })
      
      flag.value = true;
      loading.value = false;
    }else {
      ElMessage({
        message: res.msg,
        type: 'error'
      });
    }
  })
}

/**
 * 获取技术元数据列表
 * @param {Object} params - 查询参数
 * @param {number} params.type - 表类型（1:物理表 4:视图）
 * @param {string} params.id - 表ID
 * @param {number} params.pageNum - 当前页码
 * @param {number} params.pageSize - 每页条数
 * @param {number} params.index - 列表索引
 */
const getTecList = async(params) => {
  // 根据表类型调用不同的API
  if(params.type == 1) {
    // 物理表
    const query = {
      tableId: params.id,
      searchName: search.value[params.index],
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
    await QueryTecMetaTableList(query).then(res => {
      if(res.code == 200) {
        tableList[params.index] = {total:res.total,rows:res.rows,loading: false};
      }
    })
  }else if(params.type == 4) {
    // 视图
    const query = {
      tableId: params.id,
      searchName: search.value[params.index],
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
    await QueryTecMetaViewList(query).then(res => {
      if(res.code == 200) {
        tableList[params.index] = {total:res.total,rows:res.rows,loading: false};
        //tableList.push({total:res.total,row:res.rows,loading: false})
      }
    })
  }
}

// 生命周期钩子：组件挂载后执行
onMounted(async() => {
  await getDetail(); // 获取逻辑实体详情
  await getYuanList({pageNum: 1,pageSize: 10}); // 获取业务元数据列表
  await getServiceList(); // 获取发布的数据服务列表
})

// 生命周期钩子：组件卸载前执行
onUnmounted(() => {
  resetConfig(); // 重置锚点配置（来自hook）
  activedAnchorIndex.value = 0; // 重置激活的锚点索引
})
</script>
<style lang="scss" scoped>
// 锚点右侧内容区域样式
.anchor-block__right .anchor-item > h5 .el-input {
  margin-top: 0; // 调整搜索输入框的上边距
}

// 物理表标题样式
.biao {
  .el-input {
    float: right; // 搜索输入框右对齐
    margin-top: -6px; // 调整搜索输入框的上边距
  }
}

// API服务卡片列表样式
.card-list-group {
  display: flex; // 使用flex布局
  flex-wrap: wrap; // 允许卡片换行
}
</style>
