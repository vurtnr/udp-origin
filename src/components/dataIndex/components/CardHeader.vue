<template>
  <!-- 卡片头部组件 -->
  <div class="card-header-bg">
    <div class="card-header">
      <!-- 期间选择 -->
      <span>期间：</span>
      <!-- 周期类型选择（季度/年） -->
      <div style="width: 100px">
        <el-select v-model="cycleType" placeholder="请选择" @change="changeCycleType">
          <el-option v-for="i in cycleTypeOpts" :label="i.label" :value="i.value" :key="i.value"></el-option>
        </el-select>
      </div>
      <!-- 周期值选择 -->
      <div style="width: 150px">
        <el-select v-model="cycleValue" placeholder="请选择" @change="queryIndexValue">
          <el-option v-for="i in cycleOpts" :label="i" :value="i" :key="i"></el-option>
        </el-select>
      </div>
      <!-- 暂时隐藏的组织选择 -->
      <!--<span>组织：</span>
      <div style="width: 180px">
        <el-select v-model="orgLv1" placeholder="请选择" @change="changeOrgLv1">
          <el-option v-for="i in orgData" :label="i.name" :value="i.name" :key="i.name"></el-option>
        </el-select>
      </div>
      <div style="width: 180px">
        <el-select v-model="orgLv2" placeholder="请选择" @change="queryIndexValue">
          <el-option v-for="i in orgChildrenData" :label="i.name" :value="i.name" :key="i.name"></el-option>
        </el-select>
      </div>-->
    </div>
  </div>
</template>
<script lang="ts" setup>
/**
 * 卡片头部组件
 * 提供周期选择功能，支持季度和年度切换
 */
import { ref, computed, onMounted } from 'vue';

/**
 * 组件属性定义
 */
const props = defineProps({
  /**
   * 卡片信息对象
   */
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  }
});
/**
 * 响应式变量定义
 */
const cardInfo = ref(props.cardInfo); // 卡片信息引用
const emits = defineEmits(['change']); // 组件事件定义
const cycleType = ref(); // 周期类型（季度/年）
const cycleTypeOpts = [{label: '季度', value: 'quarter'}, {label: '年', value: 'year'}]; // 周期类型选项
const cycleValue = ref(''); // 周期值

// 获取当前日期信息
const date = new Date();
const year = date.getFullYear(); // 当前年份
const _quarter = Math.floor((date.getMonth() + 3) / 3); // 当前季度

const cycleOpts = ref([]); // 周期选项列表
const quarters = []; // 季度数组

// 生成今年的所有季度
for (let i = 1; i <= 4; i++) {
  quarters.push(`${year}Q${i}`);
}

const years = [year.toString(), (year - 1).toString()]; // 年份数组（今年和去年）
cycleOpts.value = quarters; // 默认显示季度选项
/**
 * 处理周期类型变化
 * @param val - 选中的周期类型
 */
const changeCycleType = (val) => {
  // 设置默认周期值
  if (val === 'quarter') {
    cycleValue.value = quarters[_quarter - 1];
  } else {
    cycleValue.value = years[0];
  }
  
  // 初始化周期选项
  initCycleOpts();
  
  // 查询指标值
  queryIndexValue();
};

/**
 * 初始化周期选项
 */
const initCycleOpts = () => {
  if (cycleType.value === 'quarter') {
    cycleOpts.value = quarters;
  } else {
    cycleOpts.value = [year.toString(), (year - 1).toString()];
  }
};
/**
 * 组织数据（暂时隐藏）
 */
const orgData = [
  {
    name: "集团",
    children: [
      {name: "集团合计"}
    ]
  },
  {
    name: "业务端",
    children: [
      {name: "SPBU业务"},
      {name: "非美国区"},
      {name: "美国区"},
      {name: "支架业务"},
      {name: "储能业务"},
      {name: "海外合资"},
      {name: "业务平台"},
      {name: "业务合计"}
    ]
  },
  {
    name: "解决方案业务端",
    children: [
      {name: "分布式"},
      {name: "国内电站"},
      {name: "ISBU"},
      {name: "新场景解决方案"},
      {name: "解决方案业务合计"}
    ]
  },
  {
    name: "平台端",
    children: [
      {name: "中央研究院"},
      {name: "BIPV"},
      {name: "HQ"},
      {name: "特殊事项"},
      {name: "平台合计"}
    ]
  }
];

const orgLv1 = ref(orgData[0].name); // 一级组织选择
const orgChildrenData = computed(() => orgData.find(i => i.name === orgLv1.value)?.children); // 二级组织数据
const orgLv2 = ref(orgChildrenData.value[0].name); // 二级组织选择

/**
 * 处理一级组织变化
 * @param val - 选中的一级组织
 */
const changeOrgLv1 = (val) => {
  // 默认选择第一个二级组织
  orgLv2.value = orgChildrenData.value[0].name;
  
  // 查询指标值
  queryIndexValue();
};

/**
 * 查询指标值
 * @param val - 选中的周期值
 */
const queryIndexValue = (val) => {
  const params = {
    dataType: props.cardInfo.dataType,
    cycleType: cycleType.value,
    cycleValue: cycleValue.value,
  };
  
  console.log('选择条件后查询指标值', params);
  emits('change', params); // 触发change事件
};


/**
 * 组件挂载后执行
 */
onMounted(() => {
  // 设置默认周期类型为季度
  cycleType.value = 'quarter';
  cycleValue.value = quarters[0];
  
  // 初始化周期选项
  initCycleOpts();
  
  // 查询指标值
  queryIndexValue();
})
</script>
<style scoped lang="scss">
/* 卡片头部背景样式 */
.card-header-bg {
  //background: rgb(201, 37, 243);
  margin-bottom: 20px;
  //padding: 20px 0;
}

/* 卡片头部样式 */
.card-header {
  //background: rgb(174, 193, 241);
  font-size: 14px;
  display: flex;
  align-items: center;
  color:#171A1D;
  
  /* 选择器样式 */
  :deep(.el-select__selected-item){
    font-size:14px;
    color:#000;
  }
  
  /* 子容器样式 */
  > div {
    margin-right: 20px;
  }
}
</style>
