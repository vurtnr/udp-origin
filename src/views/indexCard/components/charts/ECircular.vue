<template>
  <div class="card-chart-container" v-loading="dataLoading">
    <!-- ========== 卡片头部 ========== -->
    <div class="card-header">
      <!-- ========== 卡片标题 ========== -->
      <div class="card-title">{{title}}{{!!unit?`（${unit}）`:''}}</div>
      <!-- ========== 插槽区域 ========== -->
      <slot></slot>
      <!-- ========== 删除按钮插槽 ========== -->
      <slot name="delete"></slot>
    </div>
    <!-- ========== 错误状态显示 ========== -->
    <div class="errorTip" v-if="isDataError" :style="{width: '100%', height: '90%'}">{{isDataErrorText}}</div>
    <!-- ========== ECharts图表容器 ========== -->
    <div ref="barCardRef"  class="echart-card"  :style="{width: '100%', height: !isPhone ? `${offsetHeight||200}px`:'200px'}"></div>
  </div>
</template>
<script setup lang="ts">
// ========== 导入依赖模块 ==========
/**
 * ECharts图表库导入
 * @description 用于创建各种图表的可视化库，支持环形图、饼图、柱状图等多种图表类型
 */
import * as echarts from 'echarts';

/**
 * Vue响应式API导入
 * @description Vue 3的响应式系统API和类型定义，用于实现数据响应式、组件生命周期管理和DOM操作
 */
import {ComponentInternalInstance, ref, computed, onMounted, onUnmounted, watch, nextTick} from "vue";

/**
 * Vue路由钩子导入
 * @description Vue Router的路由钩子函数，用于获取当前路由信息和判断页面状态
 */
import { useRoute } from 'vue-router';

/**
 * 事件总线工具导入
 * @description 用于组件间通信的事件总线，支持跨组件事件发布和订阅
 */
import eventBus from "@/utils/eventBus";

/**
 * 条件处理工具导入
 * @description 用于处理查询条件的工具函数，合并多个条件并构建API查询参数
 */
import getCondition from "@/views/indexCard/components/charts/conditionIns";

/**
 * 数据接口API导入
 * @description 获取数据索引列表的API接口，用于根据条件查询图表数据
 */
import {getDataIndexList} from "@/api/dataIndex";

/**
 * Lodash工具库导入（深拷贝等功能）
 * @description 提供各种实用工具函数，包括深拷贝、数据处理等功能
 */
import _ from "lodash";

/**
 * 统计API导入
 * @description 记录用户操作统计数据的API接口，用于分析用户行为
 */
import {addHomepageStatistics} from "@/api/marketManage/marketManage";

// ========== 获取当前组件实例 ==========
/**
 * 获取当前组件实例
 * @description 通过getCurrentInstance获取Vue组件实例，用于访问组件内部的方法和属性
 * @returns {ComponentInternalInstance} Vue组件内部实例对象，包含proxy等属性
 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
// ========== 事件定义 ==========
/**
 * 组件事件定义
 * @description 定义组件向父组件发送的事件类型
 */
const emits = defineEmits(['deleteComp']);

// ========== Props属性定义 ==========
/**
 * 组件属性定义
 * @description 定义组件接收的所有外部参数，用于配置图表数据和显示行为
 */
const props = defineProps({
  /**
   * 卡片信息：包含标题、数据源、配置等信息
   * @description 包含图表的标题、数据源、配置等信息的对象
   */
  cardInfo: {
    type: Object,
    default: () => {
      return {}
    }
  },
  /**
   * 查询条件数组：用于数据过滤和查询
   * @description 包含数据查询的过滤条件数组
   */
  condition:{
    type: Array,
    default: () => [],
  },
  /**
   * 索引卡信息：包含组件在索引卡中的位置和状态
   * @description 指标卡在页面中的位置信息和状态数据
   */
  indexCardInfo:{
    type: Object,
    default: () => {
    }
  },
  /**
   * 目标标识：用于区分不同的使用场景
   * @description 用于区分不同使用场景的标识符，如缩略图模式等
   */
  target:{
    type: String,
    required: false,
  },
  /**
   * 是否为手机端：影响图表显示和交互方式
   * @description 布尔值，用于判断当前是否为移动端设备，影响图表的显示和交互方式
   */
  isPhone:{
    type: Boolean,
    default: false
  }
});
// ========== 响应式数据 ==========
/**
 * 响应式数据定义
 * @description 使用Vue 3的ref和computed创建的响应式数据，用于追踪数据变化并自动更新视图
 */

/**
 * 卡片标题：从cardInfo中提取并支持单位显示
 * @description 计算属性，从cardInfo中提取图表标题
 */
const title = computed(() => props.cardInfo.title);

/**
 * 单位：从cardInfo.info中提取，用于显示在标题后
 * @description 计算属性，从cardInfo中提取数据的单位信息
 */
const unit=computed(() => props.cardInfo.info.unit);

/**
 * ECharts图表容器引用：用于初始化和操作图表实例
 * @description DOM元素引用，指向图表容器的HTML元素
 */
const barCardRef = ref<HTMLDivElement | null>(null);

/**
 * ECharts图表实例：存储图表对象，支持销毁和重新创建
 * @description ECharts图表实例对象，用于控制图表的显示和交互
 */
let myChart: echarts.ECharts | null = null;

// ========== 状态数据 ==========
/**
 * 状态数据定义
 * @description 非响应式数据，用于存储组件内部状态和临时变量
 */

/**
 * 是否显示数据标签：从cardInfo.info.isTags获取
 * @description 计算属性，控制是否在图表上显示数据标签
 */
const isTags=computed(() => props.cardInfo.info.isTags);

// ========== 错误状态 ==========
/**
 * 错误状态定义
 * @description 用于处理数据加载失败、API错误等异常情况的响应式数据
 */

/**
 * 数据错误状态：用于判断数据集是否删除等异常状态
 * @description 响应式布尔值，标识当前是否存在数据错误
 */
const isDataError=ref(false);

/**
 * 错误信息文本：显示具体的错误描述
 * @description 响应式字符串，存储具体的错误信息内容
 */
const isDataErrorText=ref('');

// ========== 数据源配置 ==========
/**
 * 数据源配置定义
 * @description 配置图表数据源的相关参数，包括数据集ID、维度名称等
 */

/**
 * 数据集ID：从cardInfo.info.dataSetId获取，用于数据查询
 * @description 计算属性，标识当前图表使用的数据集ID
 */
const dataSetId=computed(() => props.cardInfo.info.dataSetId);

/**
 * 维度名称：从cardInfo.info.dimName获取，用于数据分组
 * @description 计算属性，定义数据分组和展示的维度名称
 */
const dataDimName=computed(() => props.cardInfo.info.dimName);

// ========== 扇形图配置 ==========
/**
 * 扇形图配置定义
 * @description 专门用于环形图和饼图的配置参数
 */

/**
 * 扇区分组名称：从cardInfo.info.sectorGroupName获取
 * @description 计算属性，定义扇形图的分组维度名称
 */
const sectorGroupName=computed(() => props.cardInfo.info.sectorGroupName);

/**
 * 扇区取值名称：从cardInfo.info.sectorValueName获取
 * @description 计算属性，定义扇形图的数值维度名称
 */
const sectorValueName=computed(() => props.cardInfo.info.sectorValueName);

// ========== 路由和页面状态 ==========
/**
 * 路由和页面状态定义
 * @description 用于判断当前页面状态和路由信息的响应式数据
 */

/**
 * 路由对象实例
 * @description Vue Router的路由实例，用于获取当前路由信息
 */
const route = useRoute();

/**
 * 是否为索引卡设置页面：根据路由名称判断
 * @description 计算属性，判断当前是否为索引卡设置页面
 */
const isIndexSetting = computed(() => route.name === 'indexCardSetting');

// ========== 数据存储 ==========
/**
 * 数据存储定义
 * @description 用于存储组件数据和状态的响应式变量
 */

/**
 * 所有指标列表：存储从API获取的完整数据
 * @description 响应式数组，存储从API获取的完整原始数据
 */
const allIndexList=ref([]);

/**
 * X轴数据：用于图表显示的数据数组
 * @description 响应式数组，存储处理后的图表数据
 */
const xAxisData=ref([]);

/**
 * 数据加载状态：控制加载提示的显示
 * @description 响应式布尔值，控制加载提示的显示状态
 */
const dataLoading=ref(false);

// ========== 颜色调色板 ==========
/**
 * 颜色调色板定义
 * @description 预定义的图表颜色配置，采用现代化和谐配色方案
 */

/**
 * 旧版颜色配置（已注释）
 * @description 之前版本的颜色配置，现已停用，保留作为参考
 */
//const colors= ['#5482F0','#54C5EF','#23D9C0','#67CA5B','#C2D754','#EFCB55','#F3A245','#EB6D69','#E851A7','#D469D3','#935DE5','#676CDC','#86A0EF','#80A6EE','#80D3F3','#64E1CE','#8FD685','#C9E06C','#EBD385','#F0B66A','#EC8F8B','#E87CB9','#DB90DB','#A980ED','#7D82DE'];

/**
 * 新版颜色配置：采用蓝色系为主的和谐配色方案
 * @description 环形图专用的现代化配色方案，包含20种和谐颜色
 */
const colors = ['#5B8FF9','#5AD8A6','#5E7092','#F6BD15','#6F5EF9','#6CC8EC','#945FB9','#FF9844','#1D9493','#FF99C3','#90C4FE','#95F6DA','#9CB0D0','#FDE729','#A997FE','#B0F3FD','#CB96E7','#FDC666','#02BDBC','#FCC2E2'];

// ========== 默认空数据配置 ==========
/**
 * 默认空数据配置定义
 * @description 当没有数据或数据加载失败时显示的默认数据结构
 */

/**
 * 环形图空数据：当没有数据或数据加载失败时显示的默认数据结构
 * @description 响应式引用，存储环形图的默认空数据格式
 */
const getEmptyData=ref(
  [
    // 数据项1：名称"A"，数值120
    {name:"A",value:120},
    // 数据项2：名称"B"，数值200
    {name:'B',value:200},
    // 数据项3：名称"C"，数值150
    {name:'C',value:150}
    ]
);

// ========== 初始化ECharts配置选项 ==========
// 环形图配置对象：包含完整的ECharts图表配置参数
let option = ref({
  // ========== 标题配置 ==========
  // 图表标题：通常隐藏，使用外部标题显示
  title: {   
    // 标题文本：设置为"环形图"
    text: "环形图",
    // 是否显示：false - 隐藏内置标题，使用外部自定义标题
    show: false,
    // 标题文字样式
    textStyle: {
      // 文字颜色：深灰色
      color: "#333",
      // 字体样式： normal - 正常字体样式
      fontStyle: "normal",
      // 字体粗细： normal - 正常粗细
      fontWeight: "normal",
      // 字体族： sans-serif - 无衬线字体
      fontFamily: "sans-serif",
      // 字体大小：18px
      fontSize: 18
    }
  },
  // ========== 颜色配置 ==========
  // 图表颜色：使用预定义的调色板
  color: colors,
  
  // ========== 图例配置 ==========
  // 图形图例：显示数据系列的名称和颜色
  legend: {    
    // 是否显示图例：true - 显示图例组件
    show: true,
    // 图例宽度：90% - 占容器宽度的90%
    width: "90%",
    // 图例位置：居中对齐
    left: "center",
    // 边框宽度：0 - 无边框
    borderWidth: 0,  
    // 图例文字样式
    textStyle: {
      // 文字颜色：中灰色
      color: "#646c9a",
      // 字体大小：13px
      fontSize: 13
    },
    // 图例图标样式（已注释）
    //icon: "circle",
    // 图例项宽度：14px
    itemWidth: 14,
    // 图例项高度：9px
    itemHeight: 9,
    // 图例右边界距离：0
    right: 0,
    // 图例顶部距离：0
    top: 0,
    // 图例内边距：[上下, 左右]
    padding: [10, 32],
    // 图例项间距：8px
    itemGap: 8,
  },
  
  // ========== 提示框配置 ==========
  // 鼠标悬浮提示：显示数据项的详细信息
  tooltip: {   
    // 是否显示提示框：true - 鼠标悬浮时显示
    show: true,
    // 触发类型：'item' - 数据项触发
    trigger: 'item',
    // 提示框内容格式化（简化版本）
    //formatter: "{a} <br/>{b} : {c}",
    // 提示框内容：显示名称和数值
    formatter: "{b} : {c}",
    // 提示框位置：'inside' - 在图形内部
    position: 'inside',
    // 提示框背景色：白色
    backgroundColor: '#fff',
    // 边框宽度：1px
    borderWidth: 1,
    // 边框圆角：0 - 直角
    borderRadius: 0,
    // 边框颜色：浅灰色
    borderColor: '#ebebeb',
    // 内边距：7px
    padding: 7,
    // 文字样式
    textStyle: {
      // 文字颜色：中灰色
      color: '#646c9a',
      // 字体大小：13px
      fontSize: 13,
    }
  },
  
  // ========== 图形元素配置 ==========
  // 图形元素：在图表中心添加文字
  graphic: { 
    // 元素类型：'text' - 文本元素
    type: 'text', 
    // 位置：居中对齐
    left: 'center',
    // 垂直位置：40% - 距离顶部的百分比
    top: '40%',
    // 文本样式
    style: {
      // 文本内容：空字符串，可动态设置
      text: '',
      // 文本对齐：居中对齐
      textAlign: 'center',
      // 文字颜色：中灰色
      fill: '#676767', 
      // 文本宽度：30px
      width: 30,
      // 文本高度：30px
      height: 30,
      // 字体大小：16px
      fontSize: 16,
      // 字体族：微软雅黑
      fontFamily: "Microsoft YaHei",
      // 溢出处理：'truncate' - 截断显示
      overflow: 'truncate',
    }
  },
  
  // ========== 数据系列配置 ==========
  // 饼图系列：环形图的核心数据配置
  series:
    {
      // 图表类型：'pie' - 饼图
      type: "pie",
      // 选择模式（已注释）
      //selectedMode: 'multiple',
      // 环形半径：['内半径百分比', '外半径百分比'] - 创建环形效果
      radius: ['54%', '66%'],
      // 饼图中心点位置：['水平位置', '垂直位置']
      center: ['50%', '57%'],
      // 中心点位置（无图例版本，已注释）
      // centerNoLegend: ['50%', '50%'],
      // 饼图项间距：15px
      itemGap: 15,
      // 饼图项样式
      itemStyle: {
        normal: {
          // 边框颜色：白色
          borderColor: '#fff',
          // 边框宽度：0 - 无边框
          borderWidth: 0,
        }
      },
      // 系列名称：空字符串
      name: "",
      
      // ========== 标签配置 ==========
      // 数据标签：显示在饼图外部的文字
      label: {
        // 是否显示标签：根据isTags属性控制
        show: isTags,
        // 标签距离：空字符串 - 使用默认值
        distance: "",
        // 标签格式化：显示名称和数值
        formatter: '{b}：{c}',
        // 字体大小：13px
        fontSize:13,
        // 文字颜色：深灰色
        color: "#666",
        // 标签线条样式
        lineStyle: {
          // 线条宽度：1px
          width: 1,
          // 线条颜色：浅灰色
          color: '#999'
        },
        // 标签位置（重要）：'outside' - 外部显示
        position: 'outside',
        // 标签与引导线距离：5px
        distanceToLabelLine: 5  // 标签与引导线距离
      },
      
      // ========== 引导线配置 ==========
      // 标签引导线：连接饼图和标签的线条
      labelLine: {
        // 是否显示引导线：根据isTags属性控制
        show: isTags,
        // 引导线长度：1 - 使用默认值
        length:1
      },
      
      // 数据源：null - 初始为空，后续通过API获取数据填充
      data: null
    }
  }
);

// ========== 响应式观察器 ==========
// ResizeObserver实例：用于监听容器尺寸变化，实现图表自适应
let resizeObserver: ResizeObserver | null = null;
// 容器高度：存储图表容器的高度值，响应式更新
let offsetHeight = ref(200);

// ========== 事件处理函数 ==========
// 删除组件函数：显示确认对话框并触发删除事件
/**
 * 删除组件函数：显示确认对话框，用户确认后删除组件
 * @param i - number: 组件索引，用于标识要删除的组件
 * 功能描述：弹出确认对话框，提示用户确认删除操作，确认后触发deleteComp事件
 */
const deleteComp = (i:number) => {
  // 使用代理对象显示确认对话框
  proxy?.$modal.confirm(`您确定要删除【${title.value}】吗?`).then(() => {
    // 用户确认后触发删除事件，传递组件索引
    emits('deleteComp', i);
  });
};

// ========== 数据获取函数 ==========
// 获取指标数据：通过API获取环形图所需的数据
/**
 * 获取指标数据函数：通过API获取环形图的指标数据
 * @param conditionItem - any: 查询条件项，用于构建API查询参数
 * 功能描述：根据当前组件的配置和查询条件，从API获取数据并更新图表显示
 */
const getIndexVal=async (conditionItem: any)=>{ // conditionItem: any - 查询条件项，用于构建查询参数
  // 构建查询条件：使用工具函数合并props中的条件和新的查询条件
  let condition = getCondition(props.condition, conditionItem, dataSetId.value, props.cardInfo);
  
  // 构建API请求参数：包含配置标识、条件和数据集ID
  const params=[{
    // 是否为配置模式：根据当前路由判断，索引卡设置页面为"1"，其他为"0"
    configOrNot:isIndexSetting.value?"1":'0',
    // 条件列表：包含过滤和查询条件
    conditionList:condition,
    // 数据集ID：用于指定数据源
    datasetId:dataSetId.value,
  }]

  // 异步调用API获取数据
  await getDataIndexList(params).then((res: any) => { // res: any - API响应结果，包含数据和状态信息
    // 检查API响应状态：200表示成功
    if(res.code == 200) {
      // 解构响应数据：success表示数据状态，dataList表示具体数据
      const {success,dataList}=res.data[0];
      
      // 数据获取失败处理
      if(success==='0'){
        // 关闭加载状态
        dataLoading.value=false;
        // 设置错误状态：显示数据获取失败信息
        isDataError.value=true;
        // 设置错误文本：显示具体的错误信息
        isDataErrorText.value=dataList[0]['数据']
      }
      // 数据获取成功处理
      else{
        // 更新数据列表：存储从API获取的完整数据
        allIndexList.value = res.data[0]?.dataList || [];
        // 关闭加载状态
        dataLoading.value=false;
        // 处理轴数据：将API数据转换为图表可用的格式
        getAxisData()
      }
    }
  }).catch((err) => {
    // 错误处理：记录错误信息到控制台
    console.log(err)
  })
}

// ========== 通用数据提取函数 ==========
// 提取JSON数组中特定键值的通用函数（支持去重）
/**
 * 提取JSON数组中特定键值的通用函数
 * @param arr - any[]: 数据数组，用于提取特定键值
 * @param key - number: 要提取的键
 * @param unique - boolean: 是否去重，true为去重，false为保留重复
 * @returns Set或Array: 去重时返回Set，保留重复时返回Array
 * 功能描述：从JSON数组中提取指定键的所有值，支持选择是否去重
 */
const extractValues=(arr:any, key:number, unique = true)=> { // arr: any[] - 数据数组，用于提取特定键值；key: number - 要提取的键
  // 输入验证：确保输入是数组且键值有效
  if (!Array.isArray(arr) || !key) return [];

  // 使用reduce函数遍历数组并提取值
  return arr.reduce((acc, obj: any) => { // any - 数组中的对象 // obj: any - 数组中的每个对象，用于提取键值
    // 安全访问对象属性：使用可选链操作符避免undefined错误
    const value = obj?.[key]; // 安全访问
    // 检查值是否有效且不为undefined
    if (value !== undefined) {
      // 根据unique参数决定是添加Set还是push到Array
      unique ? acc.add(value) : acc.push(value);
    }
    // 返回累积器
    return acc;
  }, unique ? new Set() : []);
}

// ========== 轴数据处理函数 ==========
// 处理和转换API数据为图表轴数据格式
/**
 * 轴数据处理函数：将API数据转换为环形图可用的数据格式
 * 功能描述：从allIndexList中提取数据，处理为环形图series.data所需的格式，并初始化图表
 */
const getAxisData=()=>{
  // 清空之前的轴数据
  xAxisData.value=[];
  
  // 提取数据：使用extractValues2函数获取扇形图数据，保留重复值
  xAxisData.value = JSON.stringify(extractValues2(allIndexList.value, sectorValueName.value, false)); // 保留重复
  
  // 更新图表配置：将处理后的数据设置到series.data中
  option.value.series.data=JSON.parse(xAxisData.value);
  
  // 初始化图表：使用更新后的配置重新渲染图表
  initChart(option.value)
}

// ========== 扇形图数据提取函数 ==========
// 专门用于环形图的数据提取函数，返回标准的数据格式
/**
 * 扇形图数据提取函数：专门为环形图提取数据，返回标准的数据格式
 * @param arr - any[]: 数据数组，用于提取特定键值
 * @param key - number: 要提取的键
 * @param unique - boolean: 是否去重，true为去重，false为保留重复
 * @returns Array: 环形图标准数据格式 [{name:..., value:...}, ...]
 * 功能描述：从JSON数组中提取扇形图数据，返回ECharts环形图可直接使用的数据格式
 */
const extractValues2=(arr:any, key:number, unique = true)=> { // arr: any[] - 数据数组，用于提取特定键值；key: number - 要提取的键
  // 输入验证：确保输入是数组且键值有效
  if (!Array.isArray(arr) || !key) return [];

  // 使用reduce函数遍历数组并提取环形图数据
  return arr.reduce((acc, obj) => {
    // 安全访问对象属性：使用可选链操作符避免undefined错误
    const value = obj?.[key]; // 安全访问
    
    // 检查值是否有效且不为undefined
    if (value !== undefined) {
      // 根据unique参数决定是添加Set还是push到Array
      if (unique) {
        // 去重模式：只添加值
        acc.add(value);
      } else {
        // 保留重复模式：构建环形图标准数据格式
        acc.push({
          // 名称：使用扇区分组名称
          "name":obj[sectorGroupName.value],
          // 数值：使用扇区取值名称对应的值
          'value':obj[sectorValueName.value]
        });
      }
    }
    // 返回累积器
    return acc;
  }, unique ? new Set() : []);
}

// ========== 组件数据更新函数 ==========
// 更新组件数据：根据条件获取新数据或显示空数据
/**
 * 组件数据更新函数：根据查询条件更新组件数据
 * @param conditionItem - any: 查询条件项，用于更新组件数据
 * 功能描述：根据是否有数据集ID决定是获取新数据还是显示默认空数据
 */
const updateComponentData=async (conditionItem: any)=>{ // conditionItem: any - 查询条件项，用于更新组件数据
  // 设置加载状态：显示加载提示
  dataLoading.value=true;

  // 判断是否有有效的数据集ID
  if(!!dataSetId.value){
    // 有数据集ID：调用API获取真实数据
    getIndexVal(conditionItem)
  }
  else{
    // 无数据集ID：显示空数据状态
    dataLoading.value=false;
    // 设置空数据：使用预定义的默认数据
    option.value.series.data=getEmptyData.value;
    // 初始化图表：使用空数据配置
    initChart(option.value)
  }
}

// ========== 图表初始化函数 ==========
// 初始化ECharts图表实例和响应式监听
/**
 * 图表初始化函数：初始化或更新ECharts图表实例
 * @param opts - any: ECharts配置选项，用于初始化图表
 * 功能描述：创建ECharts实例，设置图表配置，并监听容器尺寸变化实现自适应
 */
const initChart=(opts:any)=>{ // opts: any - ECharts配置选项，用于初始化图表
  // 检查图表容器是否存在
  if (barCardRef.value) {
    // 检查图表实例是否存在，不存在则创建
    if (!myChart) {
      // 初始化ECharts实例：使用图表容器DOM元素
      myChart = echarts.init(barCardRef.value);
    }
    
    // 清空图表：清除之前的数据和配置
    myChart.clear();
    
    // 使用nextTick确保DOM更新后再设置图表
    nextTick(()=>{
      // 设置图表配置：使用新的配置选项重新渲染图表
      myChart?.setOption(opts, true);
    })
    
    // ========== 响应式观察器 ==========
    // 初始化 ResizeObserver：监听容器尺寸变化
    resizeObserver = new ResizeObserver(() => { // entries: any[] - ResizeObserver回调参数，包含元素尺寸变化信息
      // 检查图表实例是否存在
      if (myChart) {
        // 计算新的容器高度：获取父元素高度减去固定偏移
        offsetHeight.value = <number>barCardRef.value?.parentElement?.parentElement?.offsetHeight-60; // parentElement: any - 父元素DOM对象
        
        // 调整图表大小：使图表适应新的容器尺寸
        myChart.resize();
      }
    });

    // 开始监听图表容器的大小变化
    resizeObserver.observe(barCardRef.value);
  }
}

// ========== 尺寸变化监听器 ==========
// 监听组件尺寸变化，当尺寸改变时重新初始化图表

// 监听卡片宽度变化：卡片宽度改变时重新初始化图表
watch(() => props.cardInfo.w, (newVal, oldVal) => {
  // 只有在值真正改变时才重新初始化图表
  if (newVal !== oldVal) {
    // 重新初始化图表以适应新的宽度
    initChart(option.value)
  }
}, {deep: true})

// 监听卡片高度变化：卡片高度改变时重新初始化图表
watch(() => props.cardInfo.h, (newVal, oldVal) => {
  // 只有在值真正改变时才重新初始化图表
  if (newVal !== oldVal) {
    // 重新初始化图表以适应新的高度
    initChart(option.value)
  }
}, {deep: true})

// 监听索引卡高度变化：索引卡高度改变时重新初始化图表
watch(() => props.indexCardInfo.h, (newVal, oldVal) => {
  // 只有在值真正改变时才重新初始化图表
  if (newVal !== oldVal) {
    // 重新初始化图表以适应新的索引卡高度
    initChart(option.value)
  }
}, {deep: true})

// 防抖函数（可选优化）
const debounce = (fn: any, delay = 100) => { // any - 防抖函数
  let timer;
  return (...args: any[]) => { // any[] - 函数参数数组
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

// 定义尺寸更新方法（含防抖优化）
const updateWindowSize = () => {
  initChart(option.value)
};

// 绑定防抖后的更新方法
const debouncedUpdate = debounce(updateWindowSize);

let isInit = false;
const isViewReport = route.path.includes('viewReport');
onMounted(() => {
  window.addEventListener('resize', debouncedUpdate);
  if (isIndexSetting.value) {
    updateComponentData(null);
  }
  //情况1:变更查询条件后查询数据
  eventBus.on('doQuery', (param) => {
    if (props.target === 'thumbnail' && (route.name === 'reportEdit' || isViewReport)) {
      return;
    }
    const {conditionItem, indexCardInfo} = param as any; // param: any - 事件总线传递的参数，包含查询条件和索引卡信息
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件变更====doQuery555', conditionItem,indexCardInfo,props.indexCardInfo);
      updateComponentData(conditionItem);

      //记录操作日志
      addHomepageStatistics({busiType:'2',opType:'3',busiId:indexCardInfo.id})
    }
  });
  //情况2:所有查询条件加载完 查询数据
  eventBus.on('initCondition', (param) => {
    if (isInit && (route.name==='reportEdit' || isViewReport)) {
      return;
    }
    const {indexCardInfo} = param as any; // any - 事件总线传递的参数，包含索引卡信息
    if (indexCardInfo.i === props.indexCardInfo.i) {
      console.log('查询条件初始化完成',props.indexCardInfo.i);
      updateComponentData(null);
      isInit = true;
    }
  });
  let oldValue: any = _.cloneDeep(props.cardInfo.info); // any - 旧的卡片信息，用于比较变化
  //监听数据变化
  watch(() => props.cardInfo.info, (newVal, oldVal) => { // newVal: any - 新的卡片信息；oldVal: any - 旧的卡片信息
    console.info('监听到数据变化了吗---', newVal);
    if (JSON.stringify(newVal) !== JSON.stringify(oldValue)) {
      updateComponentData(null);
      oldValue = _.cloneDeep(newVal);
    }
  }, {deep: true});

  window.addEventListener('resize', ()=>initChart(option.value));

})
onUnmounted(()=> {
  window.removeEventListener('resize', ()=>initChart(option.value));
})
</script>

<style scoped lang="scss">
.card-chart-container {
  height: calc(100% + 4px);
  width: calc(100% + 3px);
  overflow: auto;
}
.card-header{
  display: flex;
  justify-content: space-between;
  padding: 10px;
  //position: relative;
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
.card-title{
  font-size: 16px;
  color: #666;
}
</style>
