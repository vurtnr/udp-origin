<template>
  <!-- 卡片头部背景容器 -->
  <div class="card-header-bg">
    <!-- 卡片头部内容区域 -->
    <div class="card-header">
      <span>期间：</span>
      <!-- 周期类型选择器（季度/年） -->
      <div style="width: 100px">
        <el-select v-model="cycleType" placeholder="请选择" @change="changeCycleType">
          <el-option v-for="i in cycleTypeOpts" :label="i.label" :value="i.value" :key="i.value"></el-option>
        </el-select>
      </div>
      <!-- 周期值选择器（具体季度或年份） -->
      <div style="width: 150px">
        <el-select v-model="cycleValue" placeholder="请选择" @change="queryIndexValue">
          <el-option v-for="i in cycleOpts" :label="i" :value="i" :key="i"></el-option>
        </el-select>
      </div>
      <!--暂时隐藏的组织选择器-->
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
// 导入Vue组合式API
import { ref, computed, onMounted } from 'vue';

/**
 * 卡片头部组件
 * 用于选择周期类型和周期值的筛选组件
 */

// 定义组件属性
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

// 定义组件事件
const emits = defineEmits(['change']);

// 组件状态管理
const cardInfoRef = ref(props.cardInfo); // 卡片信息响应式引用
const cycleType = ref(); // 周期类型（quarter/year）
const cycleTypeOpts = [ // 周期类型选项
  {label: '季度', value: 'quarter'},
  {label: '年', value: 'year'}
];
const cycleValue = ref(''); // 周期值（如2023Q1或2023）

// 获取当前日期信息
const date = new Date();
const year = date.getFullYear(); // 当前年份
const _quarter = Math.floor((date.getMonth() + 3) / 3); // 当前季度

// 周期选项列表
const cycleOpts = ref([]); // 动态生成的周期选项

// 生成季度选项（如2023Q1, 2023Q2, 2023Q3, 2023Q4）
const quarters = [];
for (let i = 1; i <= 4; i++) {
  quarters.push(`${year}Q${i}`);
}

// 生成年份选项（当前年和上一年）
const years = [year.toString(), (year - 1).toString()];

// 初始化周期选项为季度
cycleOpts.value = quarters;

/**
 * 变更周期类型
 * @param {string} val - 周期类型值（quarter/year）
 */
const changeCycleType = (val) => {
  // 根据选择的周期类型设置默认周期值
  if (val === 'quarter') {
    cycleValue.value = quarters[_quarter - 1];
  } else {
    cycleValue.value = years[0];
  }
  
  // 初始化周期选项列表
  initCycleOpts();
  
  // 查询指标值
  queryIndexValue();
};

/**
 * 初始化周期选项列表
 */
const initCycleOpts = () => {
  if (cycleType.value === 'quarter') {
    cycleOpts.value = quarters;
  } else {
    cycleOpts.value = [year.toString(), (year - 1).toString()];
  }
};

// 组织数据（暂时隐藏）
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

// 组织选择相关状态
const orgLv1 = ref(orgData[0].name); // 一级组织
const orgChildrenData = computed(() => orgData.find(i => i.name === orgLv1.value)?.children); // 二级组织列表（根据一级组织动态计算）
const orgLv2 = ref(orgChildrenData.value[0].name); // 二级组织

/**
 * 变更一级组织
 * @param {string} val - 一级组织名称
 */
const changeOrgLv1 = (val) => {
  // 重置二级组织为新一级组织的第一个子组织
  orgLv2.value = orgChildrenData.value[0].name;
  
  // 查询指标值
  queryIndexValue();
};

/**
 * 查询指标值
 * @param {string} val - 周期值（可选）
 */
const queryIndexValue = (val) => {
  // 构建查询参数
  const params = {
    dataType: props.cardInfo.dataType,
    cycleType: cycleType.value,
    cycleValue: cycleValue.value,
  };
  
  // 打印查询参数
  console.log('选择条件后查询指标值', params);
  
  // 触发change事件，传递查询参数
  emits('change', params);
};

// 组件挂载后执行
onMounted(() => {
  // 设置默认周期类型为季度
  cycleType.value = 'quarter';
  
  // 设置默认周期值为第一个季度
  cycleValue.value = quarters[0];
  
  // 初始化周期选项
  initCycleOpts();
  
  // 查询指标值
  queryIndexValue();
})
</script>
<style scoped lang="scss">
/** 卡片头部样式 */
.card-header-bg {
  //background: rgb(201, 37, 243);
  margin-bottom: 20px;
  //padding: 20px 0;
}

.card-header {
  //background: rgb(174, 193, 241);
  font-size: 14px;
  display: flex;
  align-items: center;
  color: #171A1D;
  
  // 深度选择器：修改Element Plus组件样式
  :deep(.el-select__selected-item) {
    font-size: 14px;
    color: #000;
  }
  
  // 头部选择器容器样式
  > div {
    margin-right: 20px;
  }
}
</style>
