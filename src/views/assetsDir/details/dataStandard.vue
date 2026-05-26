<template>
  <!-- 数据标准详情页面 -->
  <div v-loading="loading">
    <!-- 顶部信息卡片 -->
    <TopCard :data-source="objData?.headInfo" :id="route.params.id" :type="11" @getDetail="getDetail" class="column-2">
      <el-descriptions-item label="标准类别：">{{ objData?.headInfo?.standardTypeName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="所属主题域：">{{ objData?.headInfo?.subjectDomain || '-' }}</el-descriptions-item>
      <el-descriptions-item label="所属业务对象：">
        <el-button link type="primary" v-if="objData?.headInfo?.metaBo" @click="goToObj(objData?.headInfo?.metaBoId)">{{ objData?.headInfo?.metaBo }}</el-button>
        <span v-else>-</span>
      </el-descriptions-item>
      <el-descriptions-item label="标准级别：">{{ objData?.headInfo?.baseLevel || '-' }}</el-descriptions-item>
      <el-descriptions-item label="业务定义部门：">{{ objData?.headInfo?.ruleDepartment || '-' }}</el-descriptions-item>
      <!-- <el-descriptions-item label="数据管控部门：" :span="secType == '3' ? 2 : 1">{{ objData?.headInfo?.guanDepartment || '-' }}</el-descriptions-item> -->
      <el-descriptions-item label="业务含义：">
        <nariTooltip :value="objData?.headInfo?.businessMean" :len="secType == '3' ? 40 : 40" />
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
      
      <!-- 右边内容区域（针对基础数据标准和公共数据标准） -->
      <div class="anchor-block__right" ref="anchorRef" @scroll="handleScroll" v-if="secType == '2' || secType == '1'">
        <div class="anchor-item" :ref="setRef">
          <h5>业务属性</h5>
          <basicInfoCard title="" class="column-3">
            <template v-if="secType == '2' || secType == '1'">
              <el-descriptions-item label="数据标准编号：">{{ objData?.bodyInfo?.code || '-' }}</el-descriptions-item>
              <el-descriptions-item label="中文名称：">{{ objData?.bodyInfo?.cname || '-' }}</el-descriptions-item>
              <el-descriptions-item label="英文名称：">{{ objData?.bodyInfo?.ename || '-' }}</el-descriptions-item>
              <el-descriptions-item label="英文缩写：">{{ objData?.bodyInfo?.enameShort || '-' }}</el-descriptions-item>
              <el-descriptions-item label="同义词：">{{ objData?.bodyInfo?.synonym || '-' }}</el-descriptions-item>
              <el-descriptions-item label="适用组织范围：">{{ objData?.bodyInfo?.applicationRange || '-' }}</el-descriptions-item>
              <el-descriptions-item label="业务规则：" :span="secType == '1' ? 2 : 3">{{ objData?.bodyInfo?.businessRule || '-' }}</el-descriptions-item>
              <el-descriptions-item label="数据来源：" v-if="secType == '1'">{{ objData?.bodyInfo?.datasource || '-' }}</el-descriptions-item>
            </template>
            <template v-if="secType == '3'">
              <el-descriptions-item label="参考数据编号：">{{ objData?.bodyInfo?.code || '-' }}</el-descriptions-item>
              <el-descriptions-item label="参考数据中文名称：">{{ objData?.bodyInfo?.cname || '-' }}</el-descriptions-item>
              <el-descriptions-item label="参考数据英文名称：">{{ objData?.bodyInfo?.ename || '-' }}</el-descriptions-item>
            </template>
          </basicInfoCard>
          <el-divider />
        </div>
        
        <div class="anchor-item" :ref="setRef">
          <h5>技术属性</h5>
          <basicInfoCard title="" class="column-3">
            <el-descriptions-item label="数据类型：">{{ objData?.bodyInfo?.dataType || '-' }}</el-descriptions-item>
            <el-descriptions-item label="数据长度：">{{ objData?.bodyInfo?.dataLength || '-' }}</el-descriptions-item>
            <el-descriptions-item label="数据精度：">{{ objData?.bodyInfo?.dataPrecision || '-' }}</el-descriptions-item>
            <el-descriptions-item label="取值范围：">{{ objData?.bodyInfo?.valueRange || '-' }}</el-descriptions-item>
            <el-descriptions-item label="引用参考数据：">
              <el-button link type="primary" v-if="objData?.bodyInfo?.referenceCode" @click="goToRefer(objData?.bodyInfo?.referenceCode)">{{ objData?.bodyInfo?.referenceName }}</el-button>
              <span v-else>-</span>
            </el-descriptions-item>
            <el-descriptions-item label="表示格式：">{{ objData?.bodyInfo?.saidFormat || '-' }}</el-descriptions-item>
            <el-descriptions-item label="缺省值：" :span="3">{{ objData?.bodyInfo?.defaultValue || '-' }}</el-descriptions-item>
          </basicInfoCard>
          <el-divider />
        </div>
        
        <div class="anchor-item" :ref="setRef">
          <h5>管理属性</h5>
          <basicInfoCard title="" class="column-3">
            <el-descriptions-item label="数据维护部门：">
              <nariTooltip :value="objData?.bodyInfo?.dataDepartment" :len="50" />
            </el-descriptions-item>
            <el-descriptions-item label="业务定义部门：">{{ objData?.bodyInfo?.ruleDepartment || '-' }}</el-descriptions-item>
            <el-descriptions-item label="数据管控部门：">{{ objData?.bodyInfo?.guanDepartment || '-' }}</el-descriptions-item>
            <el-descriptions-item label="生命周期状态：">{{ objData?.bodyInfo?.lifeCycle || '-' }}</el-descriptions-item>
            <el-descriptions-item label="制定依据：">{{ objData?.bodyInfo?.basic || '-' }}</el-descriptions-item>
          </basicInfoCard>
          <el-divider />
        </div>
        
        <div class="anchor-item" :ref="setRef">
          <h5>
            关联对象
            <el-input placeholder="请输入逻辑实体编码/英文名" :prefix-icon="Search" v-model="searchName" style="width: 240px;" @change="getGobjList"></el-input>
          </h5>
          <Table ref="table" :data-source="objList" :total="total" :height="440" :loading="tableLoading" @search="getGobjList">
            <el-table-column prop="no" label="逻辑实体编码" />
            <el-table-column prop="code" label="逻辑实体英文名" show-overflow-tooltip />
            <el-table-column prop="name" label="逻辑实体中文名" show-overflow-tooltip />
            <el-table-column prop="fieldCode" label="关联属性" />
          </Table>
        </div>
      </div>
      
      <!-- 右边内容区域（针对参考数据标准） -->
      <div class="anchor-block__right" ref="anchorRef" @scroll="handleScroll" v-if="secType == '3'">
        <div class="anchor-item" :ref="setRef">
          <h5>业务属性</h5>
          <basicInfoCard title="" class="column-3">
            <template v-if="secType == '2' || secType == '1'">
              <el-descriptions-item label="数据标准编号：">{{ objData?.bodyInfo?.code || '-' }}</el-descriptions-item>
              <el-descriptions-item label="中文名称：">{{ objData?.bodyInfo?.cname || '-' }}</el-descriptions-item>
              <el-descriptions-item label="英文名称：">{{ objData?.bodyInfo?.ename || '-' }}</el-descriptions-item>
              <el-descriptions-item label="英文缩写：">{{ objData?.bodyInfo?.enameShort || '-' }}</el-descriptions-item>
              <el-descriptions-item label="同义词：">{{ objData?.bodyInfo?.synonym || '-' }}</el-descriptions-item>
              <el-descriptions-item label="适用组织范围：">{{ objData?.bodyInfo?.applicationRange || '-' }}</el-descriptions-item>
              <el-descriptions-item label="业务规则：" :span="secType == '1' ? 2 : 3">{{ objData?.bodyInfo?.businessRule || '-' }}</el-descriptions-item>
              <el-descriptions-item label="数据来源：" v-if="secType == '1'">{{ objData?.bodyInfo?.datasource || '-' }}</el-descriptions-item>
            </template>
            <template v-if="secType == '3'">
              <el-descriptions-item label="参考数据编号：">{{ objData?.bodyInfo?.code || '-' }}</el-descriptions-item>
              <el-descriptions-item label="参考数据中文名称：">{{ objData?.bodyInfo?.cname || '-' }}</el-descriptions-item>
              <el-descriptions-item label="参考数据英文名称：">{{ objData?.bodyInfo?.ename || '-' }}</el-descriptions-item>
            </template>
          </basicInfoCard>
          <el-divider />
        </div>
        
        <div class="anchor-item" :ref="setRef">
          <h5>管理属性</h5>
          <basicInfoCard title="" class="column-3">
            <el-descriptions-item label="数据维护部门：">
              <nariTooltip :value="objData?.bodyInfo?.dataDepartment" :len="50" />
            </el-descriptions-item>
            <el-descriptions-item label="业务定义部门：">{{ objData?.bodyInfo?.ruleDepartment || '-' }}</el-descriptions-item>
            <el-descriptions-item label="数据管控部门：">{{ objData?.bodyInfo?.guanDepartment || '-' }}</el-descriptions-item>
            <el-descriptions-item label="生命周期状态：">{{ objData?.bodyInfo?.lifeCycle || '-' }}</el-descriptions-item>
            <el-descriptions-item label="制定依据：">{{ objData?.bodyInfo?.basic || '-' }}</el-descriptions-item>
          </basicInfoCard>
          <el-divider />
        </div>
        
        <div class="anchor-item" :ref="setRef">
          <h5>字典项</h5>
          <Table ref="table" :data-source="objData?.bodyInfo?.refDictList" height="auto" :loading="false" hideRowNum :show-page="false">
            <el-table-column prop="code" min-width="80" label="代码值" />
            <el-table-column prop="parentCode" min-width="80" label="父代码" />
            <el-table-column prop="type" min-width="80" label="代码分类" />
            <el-table-column prop="name" min-width="140" label="代码中文名称" />
            <el-table-column prop="ename" min-width="140" label="代码英文名称" />
            <el-table-column prop="symbol" min-width="140" label="代码表示符号" />
            <el-table-column prop="level" min-width="140" label="代码级别" />
            <el-table-column prop="rule" min-width="140" label="业务规则" show-overflow-tooltip />
          </Table>
          <el-divider />
        </div>
        
        <div class="anchor-item" :ref="setRef">
          <h5>
            关联对象
            <el-input placeholder="请输入逻辑实体编码/英文名" :prefix-icon="Search" v-model="searchName" style="width: 240px;" @change="getGobjList"></el-input>
          </h5>
          <Table ref="table" :data-source="objList" :total="total" :height="440" :loading="tableLoading" @search="getGobjList">
            <el-table-column prop="no" label="逻辑实体编码" />
            <el-table-column prop="code" label="逻辑实体英文名" show-overflow-tooltip />
            <el-table-column prop="name" label="逻辑实体中文名" show-overflow-tooltip />
            <el-table-column prop="fieldCode" label="关联属性" />
          </Table>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
// 导入组件
import TopCard from '../components/topCard.vue'; // 顶部卡片组件
import basicInfoCard from '../components/basicInfoCard.vue'; // 基础信息卡片组件
import nariTooltip from '../components/nariTooltip.vue'; // 自定义提示组件

// 导入图标
import { Search } from '@element-plus/icons-vue'; // 搜索图标

// 导入工具函数
import { openWindowInBrowser } from '@/utils' // 在浏览器中打开新窗口工具

// 导入锚点滚动相关hook
import { useGoAnchor, useHandleScroll, activedAnchorIndex, resetConfig } from '@/hooks/useAnchorScroll' // 锚点滚动相关功能

// 导入API接口
import { QueryMetaStandardBaseDetail, QueryAssociation } from '@/api/assetsDir'; // 查询数据标准详情和关联对象接口

// 路由实例
const route = useRoute();

// 响应式数据
const flag = ref(false); // 数据加载完成标志
const loading = ref(true); // 页面加载状态
const activeBtn = activedAnchorIndex; // 当前激活的锚点按钮索引（来自hook）
const stepData = ref([]); // 锚点导航步骤数据
const anchorRef = ref(null); // 锚点容器引用
const total = ref(0); // 表格数据总数
const tableLoading = ref(true); // 表格加载状态
const secType = ref(''); // 标准类别（1:基础数据标准 2:公共数据标准 3:参考数据标准）

// 数据标准详情数据
const objData = reactive({
  headInfo: {}, // 头部信息
  bodyInfo: {}, // 主体信息
});

// 表格相关数据
const searchName = ref(''); // 搜索关键词
const objList = ref([]); // 关联对象列表数据

// DOM引用
const eleRefs = ref([]); // 锚点项引用数组

/**
 * 设置锚点项引用
 * @param {HTMLElement} el - 锚点项DOM元素
 */
const setRef = (el) => {
  if (el) {
    eleRefs.value.push(el);
  }
}

/**
 * 跳转到参考数据详情页
 * @param {string} id - 参考数据ID
 */
const goToRefer = (id) => {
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
 * 获取关联对象列表
 * @param {Object} param - 查询参数
 * @param {number} param.pageSize - 每页条数
 * @param {number} param.pageNum - 当前页码
 */
const getGobjList = (param) => {
  const query = {
    search: searchName.value,
    assetsId: route.params.id,
    pageSize: param.pageSize ? param.pageSize : 10,
    pageNum: param.pageNum ? param.pageNum : 1,
  }
  QueryAssociation(query).then(res => {
    if (res.code == 200) {
      total.value = res.total;
      objList.value = res.rows;
      tableLoading.value = false;
    } else {
      ElMessage({
        message: res.msg,
        type: 'error'
      });
    }
  })
}

// 锚点跳转函数（使用hook）
const goAnchor = (index) => useGoAnchor(index, eleRefs) 
// 滚动监听器函数（使用hook）
const handleScroll = () => useHandleScroll(anchorRef) 

/**
 * 获取数据标准详情
 */
const getDetail = async () => {
  const assetsId = route.params.id;
  await QueryMetaStandardBaseDetail({ assetsId }).then(res => {
    if (res.code == 200) {
      secType.value = res.data.standardType;
      // 根据标准类型设置不同的锚点导航步骤
      stepData.value = res.data.standardType == '3' ? ['业务属性', '管理属性', '字典项', '关联对象'] : ['业务属性', '技术属性', '管理属性', '关联对象'];
      
      // 根据标准类型设置不同的数据结构
      if (secType.value == '1') {
        objData.headInfo = res.data.metaStandardBaseHeadDetailVo;
        objData.bodyInfo = res.data.metaStandardBaseBodyBaseInfoVo;
      } else if (secType.value == '2') {
        objData.headInfo = res.data.metaStandardCommonHeadDetailVo;
        objData.bodyInfo = res.data.metaStandardCommonBodyBaseInfoVo;
      } else {
        objData.headInfo = res.data.metaStandardRefHeadDetailVo;
        objData.bodyInfo = res.data.metaStandardRefBodyBaseInfoVo;
      }
      
      flag.value = true;
      loading.value = false;
    } else {
      ElMessage({
        message: res.msg,
        type: 'error'
      });
    }
  });
}

// 生命周期钩子：组件挂载后执行
onMounted(() => {
  getDetail(); // 获取数据标准详情
  getGobjList({ pageNum: 1, pageSize: 10 }) // 获取关联对象列表
})

// 生命周期钩子：组件卸载前执行
onUnmounted(() => {
  resetConfig(); // 重置锚点配置（来自hook）
  activedAnchorIndex.value = 0; // 重置激活的锚点索引
})
</script>
