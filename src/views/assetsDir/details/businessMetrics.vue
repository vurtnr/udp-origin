<template>
  <!-- 业务指标详情页面 -->
  <div v-loading="loading">
    <!-- 顶部信息卡片 -->
    <TopCard :data-source="objData?.headInfo" :id="route.params.id" :type="18" @getDetail="getDetail" class="column-2">
      <el-descriptions-item label="指标类型：">{{ objData?.headInfo?.indexTypeName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="所属主题域：">{{ objData?.headInfo?.subjectDomain || '-' }}</el-descriptions-item>
      <el-descriptions-item label="适用组织范围：">{{ objData?.headInfo?.applicationRange || '-' }}</el-descriptions-item>
      <el-descriptions-item label="标准级别：">{{ objData?.headInfo?.baseLevel || '-' }}</el-descriptions-item>
      <el-descriptions-item label="业务定义部门：">{{ objData?.headInfo?.ruleDepartment || '-' }}</el-descriptions-item>
      <el-descriptions-item label="指标含义：">
        <nariTooltip :value="objData?.headInfo?.indexMean" :len="44" />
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
        <!-- 业务属性部分 -->
        <div class="anchor-item" :ref="setRef">
          <h5>业务属性</h5>
          <basicInfoCard title="" class="column-3">
            <el-descriptions-item label="指标编号：">{{ objData?.bodyInfo?.boVo?.code || '-' }}</el-descriptions-item>
            <el-descriptions-item label="中文名称：">{{ objData?.bodyInfo?.boVo?.cname || '-' }}</el-descriptions-item>
            <el-descriptions-item label="英文名称：">{{ objData?.bodyInfo?.boVo?.ename || '-' }}</el-descriptions-item>
            <el-descriptions-item label="指标类型：">{{ objData?.bodyInfo?.boVo?.indexTypeName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="标准级别：">{{ objData?.bodyInfo?.boVo?.baseLevel || '-' }}</el-descriptions-item>
            <el-descriptions-item label="所属主题域：">{{ objData?.bodyInfo?.boVo?.subjectDomain || '-' }}</el-descriptions-item>
            <el-descriptions-item label="指标含义：">{{ objData?.bodyInfo?.boVo?.indexMean || '-' }}</el-descriptions-item>
            <el-descriptions-item label="指标计算规则：">{{ objData?.bodyInfo?.boVo?.countRule || '-' }}</el-descriptions-item>
            <el-descriptions-item label="数据来源：">{{ objData?.bodyInfo?.boVo?.datasource || '-' }}</el-descriptions-item>
            <el-descriptions-item label="指标单位：">{{ objData?.bodyInfo?.boVo?.indexUnit || '-' }}</el-descriptions-item>
            <el-descriptions-item label="统计对象范围：">{{ objData?.bodyInfo?.boVo?.objectRange || '-' }}</el-descriptions-item>
            <el-descriptions-item label="适用组织范围：">{{ objData?.bodyInfo?.boVo?.applicationRange || '-' }}</el-descriptions-item>
            <el-descriptions-item label="指标分类：">{{ objData?.bodyInfo?.boVo?.indexClass || '-' }}</el-descriptions-item>
            <el-descriptions-item label="维度：" :span="2">{{ objData?.bodyInfo?.boVo?.latitude || '-' }}</el-descriptions-item>
          </basicInfoCard>
          <el-divider />
        </div>
        
        <!-- 技术属性部分 -->
        <div class="anchor-item" :ref="setRef">
          <h5>技术属性</h5>
          <basicInfoCard title="" class="column-3">
            <el-descriptions-item label="数据长度：">{{ objData?.bodyInfo?.skillVo?.dataLength || '-' }}</el-descriptions-item>
            <el-descriptions-item label="数据精度：">{{ objData?.bodyInfo?.skillVo?.dataPrecision || '-' }}</el-descriptions-item>
            <el-descriptions-item label="取值范围：">{{ objData?.bodyInfo?.skillVo?.valueRange || '-' }}</el-descriptions-item>
            <el-descriptions-item label="数据类型：" :span="3">{{ objData?.bodyInfo?.skillVo?.dataType || '-' }}</el-descriptions-item>
          </basicInfoCard>
          <el-divider />
        </div>
        
        <!-- 管理属性部分 -->
        <div class="anchor-item" :ref="setRef" style="margin-bottom:300px">
          <h5>管理属性</h5>
          <basicInfoCard title="" class="column-3">
            <el-descriptions-item label="数据维护部门：">
              <nariTooltip :value="objData?.bodyInfo?.guanVo?.dataDepartment" :len="50" />
            </el-descriptions-item>
            <el-descriptions-item label="业务定义部门：">{{ objData?.bodyInfo?.guanVo?.ruleDepartment || '-' }}</el-descriptions-item>
            <el-descriptions-item label="数据管控部门：">{{ objData?.bodyInfo?.guanVo?.guanDepartment || '-' }}</el-descriptions-item>
            <el-descriptions-item label="生命周期状态：">{{ objData?.bodyInfo?.guanVo?.lifeCycle || '-' }}</el-descriptions-item>
            <el-descriptions-item label="制定依据：">{{ objData?.bodyInfo?.guanVo?.basic || '-' }}</el-descriptions-item>
          </basicInfoCard>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
// 导入组件
import TopCard from '../components/topCard.vue'; // 顶部信息卡片组件
import basicInfoCard from '../components/basicInfoCard.vue'; // 基本信息卡片组件
import nariTooltip from '../components/nariTooltip.vue'; // 自定义文本溢出提示组件

// 导入工具函数
import { openWindowInBrowser } from '@/utils'; // 打开浏览器新窗口工具
import { QueryMetaKpiAtomDetail } from '@/api/assetsDir'; // 查询业务指标详情API
import { useGoAnchor, useHandleScroll, activedAnchorIndex, resetConfig } from '@/hooks/useAnchorScroll'; // 锚点滚动相关钩子

// 导入Vue相关
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';

// 路由实例
const route = useRoute();

// 响应式数据
const flag = ref(false); // 标记数据是否加载完成
const loading = ref(true); // 加载状态
const activeBtn = activedAnchorIndex; // 当前激活的锚点按钮索引
const stepData = reactive(['业务属性', '技术属性', '管理属性']); // 锚点步骤数据
const anchorRef = ref(null); // 锚点容器引用

// 业务指标详情数据
const objData = reactive({
  headInfo: {}, // 头部信息
  bodyInfo: {
    boVo: {}, // 业务属性
    guanVo: {}, // 管理属性
    skillVo: {}, // 技术属性
    assetsLineageVo: {} // 资产 lineage 信息
  },
});

// 锚点元素引用列表
const eleRefs = ref([]);

/**
 * 保存锚点元素引用
 * @param {HTMLElement} el - DOM元素
 */
const setRef = (el) => {
  if (el) {
    eleRefs.value.push(el);
  }
}

/**
 * 跳转到逻辑实体详情页
 * @param {string} id - 逻辑实体ID
 */
const goToLogic = (id) => {
  const url = `/assets-dir/details/logical-entity/${id}`;
  openWindowInBrowser(url); // 在新窗口打开详情页
}

// 锚点跳转函数
const goAnchor = (index) => useGoAnchor(index, eleRefs);

// 滚动监听器函数
const handleScroll = () => useHandleScroll(anchorRef);

/**
 * 查询业务指标明细数据
 */
const getDetail = async() => {
  const assetsId = route.params.id; // 获取路由参数中的资产ID
  await QueryMetaKpiAtomDetail(assetsId).then(res => {
    if(res.code == 200) {
      // 根据指标类型处理数据
      if(res.data.indexType == '0') { // 原子指标
        objData.headInfo = res.data.metaKpiAtomHeadDetailVo;
        objData.bodyInfo.boVo = res.data.metaKpiAtomBodyDetailVo?.metaKpiAtomBodyBaseInfoVo?.metaKpiAtomBodyBaseBoVo;
        objData.bodyInfo.guanVo = res.data.metaKpiAtomBodyDetailVo?.metaKpiAtomBodyBaseInfoVo?.metaKpiAtomBodyBaseGuanVo;
        objData.bodyInfo.skillVo = res.data.metaKpiAtomBodyDetailVo?.metaKpiAtomBodyBaseInfoVo?.metaKpiAtomBodyBaseSkillVo;
        objData.bodyInfo.assetsLineageVo = res.data.metaKpiAtomBodyDetailVo?.assetsLineageVo;
      } else if(res.data.indexType == '1') { // 衍生指标
        objData.headInfo = res.data.metaKpiDerivativeHeadDetailVo;
        objData.bodyInfo.boVo = res.data.metaKpiDerivativeBodyDetailVo?.metaKpiDerivativeBodyBaseInfoVo?.metaKpiDerivativeBodyBaseBoVo;
        objData.bodyInfo.guanVo = res.data.metaKpiDerivativeBodyDetailVo?.metaKpiDerivativeBodyBaseInfoVo?.metaKpiDerivativeBodyBaseGuanVo;
        objData.bodyInfo.skillVo = res.data.metaKpiDerivativeBodyDetailVo?.metaKpiDerivativeBodyBaseInfoVo?.metaKpiDerivativeBodyBaseSkillVo;
        objData.bodyInfo.assetsLineageVo = res.data.metaKpiDerivativeBodyDetailVo?.assetsLineageVo;
      } else { // 复合指标
        objData.headInfo = res.data.metaKpiComplexHeadDetailVo;
        objData.bodyInfo.boVo = res.data.metaKpiComplexBodyDetailVo?.metaKpiComplexBodyBaseInfoVo?.metaKpiComplexBodyBaseBoVo;
        objData.bodyInfo.guanVo = res.data.metaKpiComplexBodyDetailVo?.metaKpiComplexBodyBaseInfoVo?.metaKpiComplexBodyBaseGuanVo;
        objData.bodyInfo.skillVo = res.data.metaKpiComplexBodyDetailVo?.metaKpiComplexBodyBaseInfoVo?.metaKpiComplexBodyBaseSkillVo;
        objData.bodyInfo.assetsLineageVo = res.data.metaKpiComplexBodyDetailVo?.assetsLineageVo;
      }
      flag.value = true; // 标记数据加载完成
      loading.value = false; // 关闭加载状态
    } else {
      ElMessage({
        message: res.msg,
        type: 'error'
      });
    }
  });
}

// 组件挂载时执行
onMounted(() => {
  getDetail(); // 获取详情数据
});

// 组件卸载时执行
onUnmounted(() => {
  resetConfig(); // 重置锚点配置
  activedAnchorIndex.value = 0; // 重置激活的锚点索引
});
</script>
<style lang="scss" scoped>
/**
 * 长文本省略样式
 * 用于控制文本在两行内显示，超出部分显示省略号
 */
.long-text {
  overflow : hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2; // 规定显示两行
  -webkit-box-orient: vertical;
}
</style>
