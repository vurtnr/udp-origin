<template>
  <!-- 排行榜容器 -->
  <div class="top-rank-container" v-loading="dataLoading">
    <!-- 卡片头部区域 - 包含标题和操作按钮 -->
    <div class="card-header">
      <div class="card-title">{{ title }}</div>
      <!-- 插槽 - 用于插入自定义内容 -->
      <slot></slot>
      <!-- 删除按钮插槽 -->
      <slot name="delete"></slot>
    </div>
    
    <!-- 错误提示区域 - 当数据集异常时显示 -->
    <div class="errorTip" v-if="isDataError" :style="{width: '100%', height: '90%'}">{{isDataErrorText}}</div>
    
    <!-- 排行榜列表区域 - 当有数据时显示真实数据 -->
    <div class="top-rank-list" v-if="topRankList.length>0">
      <!-- 排行榜项 - 循环渲染每一条排行榜数据 -->
      <div class="top-rank-item" v-for="(item, index) in topRankList" v-if="topRankList.length>0" :key="index">
        <!-- 左侧区域 - 排名索引和名称 -->
        <span class="top-rank-item-left">
          <!-- 排名索引 - 前三名显示特殊图标 -->
          <span class="top-rank-item-index" :class="['top-rank-item-index-' + (index + 1)]">{{ index <= 2 ? '' : index + 1 }}</span>
          <!-- 项目名称和变化趋势箭头 -->
          <span class="top-rank-item-name">
            {{ item[rankFiledName] }}
            <!-- 变化趋势图标 - 根据箭头字段显示不同颜色和箭头 -->
            <span :class="['top-rank-hb', item[arrowFiledName] ==='1' ? 'icon iconfont icon-green' : '',item[arrowFiledName] ==='-1' ? 'icon iconfont icon-red' : ''] ">{{item[arrowFiledName] ==='0'?'-':''}}</span>
          </span>
        </span>
        
        <!-- 右侧区域 - 数值和进度条 -->
        <span class="top-rank-item-right">
          <!-- 显示度量值和单位 -->
          <span>{{ item[measureFiledName]}} {{!!unit?`(${unit})`:''}}</span>
          
          <!-- 悬浮提示组件 - 显示完成率信息 -->
          <el-tooltip content="Top center" placement="top" effect="light">
            <template #content>
              <ul>
                <li>
                  <!-- 完成率显示 - 处理字符串和数值两种格式 -->
                  <span v-if="typeof item[rateName] === 'string'">{{(item[rateName]).includes('%')?item[rateName]:(item[rateName]*100)+'%'}}</span>
                  <span v-else>{{item[rateName]}}%</span>
                </li>
              </ul>
            </template>
            
            <!-- 进度条区域 -->
            <div v-if="!!item[rateName]">
              <!-- 字符串格式的进度条 -->
              <div v-if="typeof item[rateName] === 'string'">
                <el-progress  :percentage="!!item[rateName]?item[rateName].replace('%',''):''" :show-text="false" v-if="(item[rateName]).includes('%')"/>
                <el-progress  :percentage="item[rateName]*100" :show-text="false" v-else/>
              </div>
              <!-- 数值格式的进度条 -->
              <div v-else>
                <el-progress  :percentage="item[rateName]*100" :show-text="false"/>
              </div>
            </div>
            <!-- 无完成率时显示灰色背景 -->
            <span class="bgGray" style="width:100px" v-else ></span>
          </el-tooltip>
        </span>
      </div>
      
      <!-- 无数据时的显示 -->
      <div class="no-data" v-else><span>{{ getLangLabel('DATA-MARKET-0007') }}</span></div>
    </div>
    
    <!-- 默认排行榜列表 - 当无数据时显示示例数据 -->
    <div class="top-rank-list" v-else>
      <!-- 默认排行榜项 - 循环渲染默认数据 -->
      <div class="top-rank-item" v-for="(item, index) in defalutTopRankList" :key="index">
        <!-- 左侧区域 - 排名索引和名称 -->
        <span class="top-rank-item-left">
          <!-- 排名索引 - 前三名显示特殊图标 -->
          <span class="top-rank-item-index" :class="['top-rank-item-index-' + (index + 1)]">{{ index <= 2 ? '' : index + 1 }}</span>
          <!-- 项目名称和变化趋势箭头 -->
          <span class="top-rank-item-name">
            {{ item.name }}
            <span :class="['top-rank-hb', item.hb > 0 ? 'icon iconfont icon-green' : 'icon iconfont icon-red'] "></span>
          </span>
        </span>
        
        <!-- 右侧区域 - 数值和进度条 -->
        <span class="top-rank-item-right">
          <!-- 显示数值 -->
          <span>{{ item.num}}</span>
          <!-- 进度条显示 -->
          <el-progress :percentage="item.value" :show-text="false" />
        </span>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import {ComponentInternalInstance, ref, computed, onMounted, watch} from "vue";
import { useRoute } from 'vue-router';
import eventBus from "@/utils/eventBus";
import _ from "lodash";
import getCondition from "@/views/indexCard/components/charts/conditionIns";
import {getDataIndexList} from "@/api/dataIndex";
import useLanguage from "@/configs/language";
import {addHomepageStatistics} from "@/api/marketManage/marketManage";

/**
 * @description 排行榜组件，用于显示数据集的排名信息
 * 支持实时数据查询、默认数据展示、变化趋势显示等功能
 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// 路由实例，用于判断当前页面是否为索引设置页面
const route = useRoute()

/**
 * @description 计算属性：判断当前是否为索引设置页面
 * @returns {boolean} 是否为索引设置页面
 */
const isIndexSetting = computed(() => route.name === 'indexCardSetting');

/**
 * @description 语言国际化hook，用于获取多语言标签
 */
const { getLangLabel } = useLanguage();

/**
 * @description Props定义：父组件传递的卡片信息和其他参数
 * @property {Object} cardInfo - 卡片基本信息
 * @property {Array} condition - 查询条件
 * @property {Object} indexCardInfo - 索引卡片信息
 * @property {String} target - 组件目标类型
 * @property {Boolean} isPhone - 是否为手机端
 */
const props = defineProps({
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  },
  condition:{
    type: Array,
    default: () => [],
  },
  indexCardInfo:{
    type: Object,
    default: () => {
    }
  },
  target:{
    type: String,
    required: false,
  },
  isPhone:{
    type: Boolean,
    default: false
  }
})

/**
 * @description 计算属性：获取卡片标题
 * @returns {string} 卡片标题文本
 */
const title = computed(() => props.cardInfo.title);

/**
 * @description 响应式变量：数据加载状态
 * @type {Ref<boolean>}
 */
const dataLoading = ref(false)

/**
 * @description 计算属性：获取数据集ID
 * @returns {string} 数据集ID
 */
const dataSetId = computed(() => props.cardInfo.info.dataSetId);

/**
 * @description 计算属性：获取排名字段名称
 * @returns {string} 排名字段名称
 */
const rankFiledName = computed(() => props.cardInfo.info.rankFiledName);

/**
 * @description 计算属性：获取度量字段名称
 * @returns {string} 度量字段名称
 */
const measureFiledName = computed(() => props.cardInfo.info.measureFiledName);

/**
 * @description 计算属性：获取箭头字段名称（用于显示变化趋势）
 * @returns {string} 箭头字段名称
 */
const arrowFiledName = computed(() => props.cardInfo.info.arrowFiledName);

/**
 * @description 计算属性：获取排名数量
 * @returns {number} 排名数量
 */
const rankNum = computed(() => props.cardInfo.info.rankNum);

/**
 * @description 计算属性：获取排名数量名称
 * @returns {string} 排名数量名称
 */
const rankNumName = computed(() => props.cardInfo.info.rankNumName);

/**
 * @description 计算属性：获取完成率字段名称
 * @returns {string} 完成率字段名称
 */
const rateName = computed(() => props.cardInfo.info.rateName);

/**
 * @description 响应式变量：数据集是否异常状态
 * @type {Ref<boolean>}
 */
const isDataError = ref(false);

/**
 * @description 响应式变量：数据集异常错误信息
 * @type {Ref<string>}
 */
const isDataErrorText = ref('');

/**
 * @description 计算属性：获取单位信息
 * @returns {string} 单位信息
 */
const unit = computed(() => props.cardInfo.info.unit);

/**
 * @description 响应式变量：总数据量
 * @type {Ref<number>}
 */
const total = ref(0)

/**
 * @description 响应式变量：查询参数对象
 * @type {Ref<Object>}
 * @property {number} pageSize - 页面大小
 * @property {number} pageNum - 页码
 */
const queryParams = ref<any>({pageSize:5, pageNum:1})

/**
 * @description 响应式变量：表格数据
 * @type {Ref<Array>}
 */
const tableData = ref([])

/**
 * @description 响应式变量：默认排行榜列表（用于显示示例数据）
 * @type {Ref<Array>}
 * @property {string} name - 组件库名称
 * @property {number} value - 进度条数值
 * @property {number} hb - 变化趋势值
 * @property {string} num - 显示数值
 */
const defalutTopRankList = ref<any>([
  {
    name: 'A组件库',
    value: 100,
    hb: +13,
    num: '3,739'
  },
  {
    name: 'B组件库名称',
    value: 80,
    hb: -18,
    num: '3,500'
  },
  {
    name: 'C组件库',
    value: 60,
    hb: +13,
    num: '2,000'
  },
  {
    name: 'D组件库',
    value: 40,
    hb: -18,
    num: '1,545'
  },
  {
    name: 'E组件库',
    value: 30,
    hb: +13,
    num: '1,500'
  }
])

/**
 * @description 响应式变量：排行榜数据列表
 * @type {Ref<Array>}
 */
const topRankList = ref<any>([])

/**
 * @description 获取指标值的异步函数
 * @description 根据查询条件获取排名数据，支持分页和数据集过滤
 * @param {Object} conditionItem - 查询条件对象
 * @returns {Promise<void>}
 */
const getIndexVal = async (conditionItem: any) => {
  // 构建查询条件
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  
  // 构建API请求参数
  const params = [{
    configOrNot: isIndexSetting.value ? "1" : '0',
    conditionList: condition,
    datasetId: dataSetId.value,
    needPage: 1,
    pageNum: 1,
    pageSize: rankNum.value,
  }]

  // 调用API获取数据
  await getDataIndexList(params).then((res: any) => {
    if (res.code == 200) {
      const {success, dataList} = res.data[0];
      
      if (success === '0') {
        // 数据集异常处理
        dataLoading.value = false;
        isDataError.value = true;
        isDataErrorText.value = dataList[0]['数据']
      } else {
        // 正常数据处理
        topRankList.value = res.data[0]?.dataList || [];
        total.value = res.data[0]?.total;
        dataLoading.value = false;
      }
    }
  }).catch((err) => {
    console.log(err)
  })
}

/**
 * @description 更新组件数据的异步函数
 * @description 根据数据集ID和查询条件更新排行榜数据
 * @param {Object} conditionItem - 查询条件对象
 * @returns {Promise<void>}
 */
const updateComponentData = async (conditionItem: any) => {
  // 设置加载状态
  dataLoading.value = true;

  // 检查是否有数据集ID
  if (!!dataSetId.value) {
    // 获取指标数据
    getIndexVal(conditionItem)
  } else {
    // 重置状态和数据
    dataLoading.value = false;
    topRankList.value = []
  }
}

/**
 * @description 事件总线监听：数据集变更事件
 * @description 当数据集发生变更时清空排行榜数据
 * @param {string|number} id - 数据集ID
 */
eventBus.on('changeDataSet', (id: any) => {
  topRankList.value = [];
});

/**
 * @description 组件初始化标记
 * @type {boolean}
 */
let isInit = false;

/**
 * @description 判断是否为查看报告页面
 * @type {boolean}
 */
const isViewReport = route.path.includes('viewReport');

/**
 * @description 组件挂载后的初始化逻辑
 * @description 设置事件监听器和初始化数据加载
 */
onMounted(() => {
  // 如果是索引设置页面，立即更新组件数据
  if (isIndexSetting.value) {
    updateComponentData(null);
  }
  
  // 情况1：变更查询条件后查询数据
  eventBus.on('doQuery', (param) => {
    // 缩略图模式且在报告编辑或查看页面时不执行查询
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    
    const {conditionItem, indexCardInfo} = param as any;
    
    // 检查是否为当前组件的查询条件变更
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件变更====doQuery2323', conditionItem, indexCardInfo, props.indexCardInfo);
      updateComponentData(conditionItem);

      // 记录操作日志
      addHomepageStatistics({busiType: '2', opType: '3', busiId: indexCardInfo.id})
    }
  });
  
  // 情况2：所有查询条件加载完查询数据
  eventBus.on('initCondition', (param) => {
    // 已初始化且在报告编辑或查看页面时不重复查询
    if (isInit && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    
    const {indexCardInfo} = param as any;
    
    // 检查是否为当前组件的初始化完成
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件初始化完成', props.indexCardInfo.i);
      updateComponentData(null);
      isInit = true;
    }
  });
  
  // 监听卡片信息变化的旧值
  let oldValue: any = _.cloneDeep(props.cardInfo.info);
  
  /**
   * @description 监听卡片信息数据变化
   * @description 当卡片信息发生变化时重新加载数据
   * @param {Object} newVal - 新的卡片信息
   * @param {Object} oldVal - 旧的卡片信息
   */
  watch(() => props.cardInfo.info, (newVal, oldVal) => {
    // 比较新旧值是否不同
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      oldValue = _.cloneDeep(newVal);
      updateComponentData(null);
    }
  }, {deep: true});
})
</script>
<style lang="scss" scoped>
.top-rank-container {
  height: 100%;
  >h3 {
    display: flex;
    justify-content: space-between;
    padding: 10px;
  }
  .top-rank-list {
    height: calc(100% - 64px);
    padding: 0 8px;
    margin: 0 8px 0 8px;
    overflow: auto;
    .no-data{
      height: calc(100% - 15px);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      &:before{
        content: "";
        display: inline-block;
        width: 55px;
        height: 55px;
        background: url("../../../../assets/public/noDataBg.png") left bottom no-repeat;
        background-size: 65px 65px;
      }
     span{
        color:#909399;
        font-size: 12px;
        height: 20px;
        line-height: 20px;
       display: block;
       text-align: center;
       margin: -10px 0 0 10px;
        //width: 55px;
        //height: 55px;
      }

    }
  }
  .top-rank-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 0 5px;
    padding-bottom: 5px;
    border-bottom:0.6px solid #f0f0f0;
    &:last-child {
      margin: 0;
    }
    &-left,&-right {
      display: flex;
      align-items: center;
      gap: 12px;
      .el-progress {
        width: 100px;
        :deep(.el-progress-bar__outer) {
          //background-color: transparent;
        }
      }
    }
    &-index {
      display: inline-block;
      width: 30px;
      height: 30px;
      line-height: 30px;
      background-color: #ededed;
      border: none;
      border-radius: 50%;
      text-align: center;
    }
    &-index-1 {
      width: 26px;
      height: 32px;
      line-height: 32px;
      background-color: transparent;
      background: url(../../../../assets/images/tianhe/top1.png) no-repeat;
      background-size: 100% 100%;
    }
    &-index-2 {
      width: 26px;
      height: 32px;
      line-height: 32px;
      background-color: transparent;
      background: url(../../../../assets/images/tianhe/top2.png) no-repeat;
      background-size: 100% 100%;
    }
    &-index-3 {
      width: 26px;
      height: 32px;
      line-height: 32px;
      background-color: transparent;
      background: url(../../../../assets/images/tianhe/top3.png) no-repeat;
      background-size: 100% 100%;
    }
  }
  .top-rank-hb {
    display: inline-block;
    margin-left: 10px;
    padding: 0 8px;
    font-weight: 500;
    border: none;
    border-radius: 16px;
    font-size: 12px;

   &.icon-green {
      color: #3a7646;
    }
    &.icon-red {
      color: #c23526;
    }
  }
}
.card-header{
  display: flex;
  justify-content: space-between;
  padding: 10px;
  position: relative;
  z-index: 100;
}
::-webkit-scrollbar {
  background-color: transparent;
  border-radius: 20px;
}
::-webkit-scrollbar-track {
  margin: 5px 0;
  background-color: transparent;
}
::-webkit-scrollbar-thumb {
  background-color: #c1c1c1;
}
.errorTip{
  position: absolute;
  left:0;
  top:0;
  z-index: 99;
  width: 100%;
  height: 100%;
  background: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
}
.bgGray{
  width: 100px;
  display: inline-block;
  background: #ebeef5;
  height: 6px;
  border-radius: 5px;
}
</style>