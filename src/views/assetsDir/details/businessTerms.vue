<template>
  <!-- 业务术语详情页面 -->
  <div v-loading="loading">
    <!-- 顶部信息卡片 -->
    <TopCard :data-source="objData?.headInfo" :id="route.params.id" :type="14" @getDetail="getDetail" class="column-2">
      <!-- 国标术语库模板 -->
      <template v-if="secType == '国标术语库'">
        <el-descriptions-item label="国标名称：">{{ objData?.headInfo?.gbName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="国标代码：">{{ objData?.headInfo?.gbCode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="分类：">{{ objData?.headInfo?.subjectDomain || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发布年度：">{{ objData?.headInfo?.publishYear || '-' }}</el-descriptions-item>
        <!-- <el-descriptions-item label="定义：" style="position: relative;">
          <span v-if="objData.headInfo.def" class="long-text-img" v-html="replaceTermImgSrc(objData.headInfo.def)" />
        </el-descriptions-item> -->
      </template>
      <!-- 集团术语库模板 -->
      <template v-if="secType == '集团术语库'">
        <el-descriptions-item label="所属主题分类：">{{ objData?.headInfo?.subjectDomainName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="权威定义部门：">{{ objData?.headInfo?.defDept || '-' }}</el-descriptions-item>
        <el-descriptions-item label="业务定义：" :span="2">
          <span v-if="objData.headInfo.def" class="long-text-img" v-html="replaceTermImgSrc(objData.headInfo.def)" />
        </el-descriptions-item>
      </template>
      <!-- 集团中英库模板 -->
      <template v-if="secType == '集团中英库'">
        <el-descriptions-item label="分类：">{{ objData?.headInfo?.subjectDomain || '-' }}</el-descriptions-item>
        <el-descriptions-item label="词性：">{{ objData?.headInfo?.property || '-' }}</el-descriptions-item>
        <!-- <el-descriptions-item label="中文缩略语：">{{ objData?.headInfo?.cnShort || '-' }}</el-descriptions-item>
        <el-descriptions-item label="英文缩略语：">{{ objData?.headInfo?.enShort || '-' }}</el-descriptions-item> -->
        <!-- <el-descriptions-item label="中文定义：">
          <nariTooltip :value="objData?.headInfo?.cnDef" :len="50" />
        </el-descriptions-item>
        <el-descriptions-item label="英文定义：">{{ objData?.headInfo?.enDef || '-' }}</el-descriptions-item> -->
        <!-- <el-descriptions-item label="定义：">
          <span v-if="objData.headInfo.def" class="long-text-img" v-html="replaceTermImgSrc(objData.headInfo.cnDef)" />
        </el-descriptions-item> -->
      </template>
      <!-- 外部术语库模板 -->
      <template v-if="secType == '外部术语库'">
        <el-descriptions-item label="来源：">{{ objData?.headInfo?.source || '-' }}</el-descriptions-item>
        <el-descriptions-item label="分类：">{{ objData?.headInfo?.subjectDomain || '-' }}</el-descriptions-item>
        <el-descriptions-item label="版本：">{{ objData?.headInfo?.ver || '-' }}</el-descriptions-item>
        <el-descriptions-item label="公布年度：">{{ objData?.headInfo?.publishYear || '-' }}</el-descriptions-item>
        <!-- <el-descriptions-item label="定义：">
          <span v-if="objData.headInfo.def" v-html="replaceTermImgSrc(objData.headInfo.def)" />
        </el-descriptions-item> -->
      </template>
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
        <div class="anchor-item" :ref="setRef">
          <!-- 基本信息卡片 -->
          <basicInfoCard :num="2" class="column-2">
            <!-- 国标术语库基本信息 -->
            <template v-if="secType == '国标术语库'">
              <el-descriptions-item label="国标名称：">{{ objData?.bodyInfo?.gbName || '-' }}</el-descriptions-item>
              <el-descriptions-item label="国标代码：">{{ objData?.bodyInfo?.gbCode || '-' }}</el-descriptions-item>
              <el-descriptions-item label="分类：">{{ objData?.bodyInfo?.subjectDomain || '-' }}</el-descriptions-item>
              <el-descriptions-item label="发布年度：">{{ objData?.bodyInfo?.publishYear || '-' }}</el-descriptions-item>
              <el-descriptions-item label="定义：" :span="2"><span class="long-text-img" v-if="objData.bodyInfo.def" v-html="replaceTermImgSrc(objData.bodyInfo.def)"></span></el-descriptions-item>
              <el-descriptions-item label="发布时间：">{{ objData?.bodyInfo?.publishTime || '-' }}</el-descriptions-item>
            </template>
            <!-- 集团术语库基本信息 -->
            <template v-if="secType == '集团术语库'">
              <el-descriptions-item label="术语编码：">{{ objData?.bodyInfo?.no || '-' }}</el-descriptions-item>
              <el-descriptions-item label="所属主题分类：">{{ objData?.bodyInfo?.subjectDomainName || '-' }}</el-descriptions-item>
              <el-descriptions-item label="英文缩写：">{{ objData?.bodyInfo?.enShort || '-' }}</el-descriptions-item>
              <el-descriptions-item label="同义词：">{{ objData?.bodyInfo?.synonym || '-' }}</el-descriptions-item>
              <el-descriptions-item label="业务定义：" :span="2">{{ objData?.bodyInfo?.def || '-' }}</el-descriptions-item>
              <el-descriptions-item label="权威定义部门：">{{ objData?.bodyInfo?.defDept || '-' }}</el-descriptions-item>
              <el-descriptions-item label="制定依据：">{{ objData?.bodyInfo?.according || '-' }}</el-descriptions-item>
              <el-descriptions-item label="发布源头：">{{ objData?.bodyInfo?.src || '-' }}</el-descriptions-item>
              <el-descriptions-item label="是否业务对象：">{{ objData?.bodyInfo?.ifBusObj || '-' }}</el-descriptions-item>
              <el-descriptions-item label="责任人：">{{ objData?.bodyInfo?.submitName || '-' }}（{{objData?.bodyInfo?.synonym || '-'}}）</el-descriptions-item>
              <el-descriptions-item label="发布时间：">{{ objData?.bodyInfo?.publishTime|| '-' }}</el-descriptions-item>
            </template>
            <!-- 集团中英库基本信息 -->
            <template v-if="secType == '集团中英库'">
              <el-descriptions-item label="分类：">{{ objData?.bodyInfo?.subjectDomain || '-' }}</el-descriptions-item>
              <el-descriptions-item label="词性：">{{ objData?.bodyInfo?.property || '-' }}</el-descriptions-item>
              <!-- <el-descriptions-item label="中文缩略语：">{{ objData?.bodyInfo?.cnShort || '-' }}</el-descriptions-item>
              <el-descriptions-item label="英文缩略语：">{{ objData?.bodyInfo?.enShort || '-' }}</el-descriptions-item> -->
              <!-- <el-descriptions-item label="中文定义：">{{ objData?.bodyInfo?.cnDef || '-' }}</el-descriptions-item> -->
              <!-- <el-descriptions-item label="英文定义：">{{ objData?.bodyInfo?.enDef || '-' }}</el-descriptions-item> -->
              <el-descriptions-item label="定义：" :span="2"><span class="long-text-img" v-if="objData.bodyInfo.cnDef" v-html="replaceTermImgSrc(objData.bodyInfo.cnDef)"></span></el-descriptions-item>
              <el-descriptions-item label="发布时间：">{{ objData?.bodyInfo?.publishTime|| '-' }}</el-descriptions-item>
            </template>
            <!-- 外部术语库基本信息 -->
            <template v-if="secType == '外部术语库'">
              <el-descriptions-item label="来源：">{{ objData?.bodyInfo?.source || '-' }}</el-descriptions-item>
              <el-descriptions-item label="分类：">{{ objData?.bodyInfo?.subjectDomain || '-' }}</el-descriptions-item>
              <el-descriptions-item label="版本：">{{ objData?.bodyInfo?.ver || '-' }}</el-descriptions-item>
              <el-descriptions-item label="公布年度：">{{ objData?.bodyInfo?.publishYear || '-' }}</el-descriptions-item>
              <el-descriptions-item label="定义：" :span="2"><span class="long-text-img" v-if="objData.bodyInfo.def" v-html="replaceTermImgSrc(objData.bodyInfo.def)"></span></el-descriptions-item>
              <el-descriptions-item label="发布时间：">{{ objData?.bodyInfo?.publishTime|| '-' }}</el-descriptions-item>
            </template>
          </basicInfoCard>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
// 导入工具函数
import { replaceTermImgSrc } from '@/utils'; // 替换术语图片路径的工具函数

// 导入组件
import TopCard from '../components/topCard.vue'; // 顶部信息卡片组件
import basicInfoCard from '../components/basicInfoCard.vue'; // 基本信息卡片组件
//import nariTooltip from '../components/nariTooltip.vue'; // 提示组件（暂未使用）

// 导入API接口
import { QueryMetaTermGroup } from '@/api/assetsDir'; // 查询术语详情的API接口

// 导入锚点相关的钩子函数
import { useGoAnchor, useHandleScroll, activedAnchorIndex, resetConfig } from '@/hooks/useAnchorScroll';

// 定义路由相关变量
const route = useRoute(); // 路由对象

// 定义响应式状态
const flag = ref(false); // 标记是否加载完成
const loading = ref(true); // 加载状态
const activeBtn = activedAnchorIndex; // 当前激活的锚点按钮索引
const stepData = reactive(['基本信息']); // 锚点导航数据
const anchorRef = ref(null); // 锚点容器引用
const secType = ref(''); // 术语库类型（国标术语库、集团术语库等）

// 定义数据对象
const objData = reactive({
  headInfo: {}, // 头部信息
  bodyInfo: {}, // 主体信息
});

// 定义DOM引用数组
const eleRefs = ref([]); // 锚点元素引用数组

/**
 * 设置DOM引用
 * @param {HTMLElement} el - DOM元素
 */
const setRef = (el) => {
  if (el) {
    eleRefs.value.push(el);
  }
}

/**
 * 锚点跳转函数
 * @param {number} index - 锚点索引
 */
const goAnchor = (index)=> useGoAnchor(index, eleRefs); // 调用锚点跳转钩子函数

/**
 * 滚动监听器
 */
const handleScroll = () => useHandleScroll(anchorRef); // 调用滚动监听钩子函数

/**
 * 获取术语详情数据
 */
const getDetail = async() => {
  const assetsId = route.params.id; // 获取路由参数中的资产ID
  await QueryMetaTermGroup(assetsId).then(res => {
    if(res.code == 200) {
      secType.value = res.data.databaseName; // 设置术语库类型
      
      // 根据不同的术语库类型设置不同的数据
      if(secType.value == '集团术语库') {
        objData.headInfo = res.data.metaTmGroupHeadDetailVo;
        objData.bodyInfo = res.data.metaTmGroupBodyDetailVo;
      }else if(secType.value == '外部术语库') {
        objData.headInfo = res.data.metaTmOnlineHeadDetailVo;
        objData.bodyInfo = res.data.metaTmOnlineBodyDetailVo;
      }else if(secType.value == '集团中英库') {
        objData.headInfo = res.data.metaTmCnenHeadDetailVo;
        objData.bodyInfo = res.data.metaTmCnenBodyDetailVo;
      }else {
        objData.headInfo = res.data.metaTmGbHeadDetailVo;
        objData.bodyInfo = res.data.metaTmGbBodyDetailVo;
      }
      
      objData.headInfo.flag = secType.value; // 设置头部信息的术语库类型标记
      flag.value = true; // 设置加载完成标记
      loading.value = false; // 关闭加载状态
    }else {
      // 请求失败时显示错误信息
      ElMessage({
        message: res.msg,
        type: 'error'
      });
    }
  })
}

// 组件挂载时获取详情数据
onMounted(() => {
  getDetail();
})

// 组件卸载时重置锚点配置
onUnmounted(() => {
  resetConfig(); // 重置锚点配置
  activedAnchorIndex.value = 0; // 重置激活的锚点按钮索引
})
</script>
<style lang="scss" scoped>
/**
 * 长文本图片样式
 * 用于处理术语定义中包含图片的情况，确保图片和文本正确换行和对齐
 */
.long-text-img {
  display: flex;
  align-items:start; // 顶部对齐
  flex-wrap: wrap; // 允许换行
  flex-flow:row wrap; // 行内换行
}
</style>
