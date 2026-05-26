<template>
  <!-- 业务对象详情页面 -->
  <div v-loading="loading">
    <!-- 顶部信息卡片 -->
    <TopCard :data-source="objData?.metaBoHeadDetailVo" :id="route.params.id" :type="9" @getDetail="getDetail" class="column-2">
      <el-descriptions-item label="所属主题域：">{{ objData?.metaBoHeadDetailVo?.subjectDomain || '-' }}</el-descriptions-item>
      <el-descriptions-item label="数据分类：">{{ objData?.metaBoHeadDetailVo?.dataCategory || '-' }}</el-descriptions-item>
      <el-descriptions-item label="权威数据源：">{{ objData?.metaBoHeadDetailVo?.businessSystem || '-' }}</el-descriptions-item>
      <el-descriptions-item label="数据Owner：">{{ objData?.metaBoHeadDetailVo?.dataOwner || '-' }}</el-descriptions-item>
      <el-descriptions-item label="业务含义：">
        <nariTooltip :value="objData?.metaBoHeadDetailVo?.businessImplication" />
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
        <!-- 关联关系部分 -->
        <div class="anchor-item" :ref="setRef">
          <h5>
            关联关系
            <el-tooltip placement="bottom-start" popper-class="anchor-tip">
              <template #content>
                <p>资产关联关系</p>
                <p>1. 展示资产间的关联关系，包括直接关联的关系和间接关联的关系</p>
                <p>2. 通过资产关联关系能帮助用户从全局的视角掌握资产全局脉路情况、快速了解资产的来龙去脉，满足用户查数，用数的诉求</p>
              </template>
              <svg-icon icon-class="title-tip" @mouseenter="visible = true" @mouseleave="visible = false" />
            </el-tooltip>
          </h5>
<!--          <TreeNode v-if="flag" :activeType="9" :nodeData="objData?.metaBoBodyDetailVo?.assetsLineageVo" />-->
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
// 导入组件
import TopCard from '../components/topCard.vue'; // 顶部信息卡片组件
//import basicInfoCard from '../components/basicInfoCard.vue'; // 基本信息卡片组件
import nariTooltip from '../components/nariTooltip.vue'; // 自定义文本溢出提示组件

// 导入工具函数
import { QueryMetaBoDetail } from '@/api/assetsDir'; // 查询业务对象详情API
import { useGoAnchor, useHandleScroll, activedAnchorIndex, resetConfig } from '@/hooks/useAnchorScroll'; // 锚点滚动相关钩子

// 导入Vue相关
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';

// 路由实例
const route = useRoute();

// 响应式数据
const visible = ref(true); // 提示框可见状态
const flag = ref(false); // 标记数据是否加载完成
const loading = ref(true); // 加载状态
const activeBtn = activedAnchorIndex; // 当前激活的锚点按钮索引
const stepData = reactive(['关联关系']); // 锚点步骤数据
const anchorRef = ref(null); // 锚点容器引用

// 业务对象详情数据
const objData = ref({
  metaBoHeadDetailVo: {}, // 头部信息
  metaBoBodyDetailVo: {
    metaBoBodyBaseInfoVo: {}, // 基本信息
    assetsLineageVo: {
      relationViewData:[], // 关联关系节点数据
      relationViewLineData:[] // 关联关系连线数据
    }
  }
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

// 锚点跳转函数
const goAnchor = (index) => useGoAnchor(index, eleRefs);

// 滚动监听器函数
const handleScroll = () => useHandleScroll(anchorRef);

/**
 * 查询业务对象明细数据
 */
const getDetail = async() => {
  const assetsId = route.params.id; // 获取路由参数中的资产ID
  await QueryMetaBoDetail({assetsId}).then(res => {
    if(res.code == 200) {
      objData.value = JSON.parse(JSON.stringify(res.data)); // 深拷贝保存详情数据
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
