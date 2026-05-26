/**
 * tablesMap.ts - 表格组件映射配置文件
 * 
 * 功能概述：
 * 1. 导入并管理所有的表格相关Vue组件
 * 2. 提供组件类型到组件实例的映射关系
 * 3. 使用markRaw标记组件为原始对象，优化性能
 * 4. 作为组件注册和使用的统一入口
 */

// 导入排行榜组件
import TopRank from "./TopRank.vue";

// 导入基础卡片组件
import Card from "./Card.vue";

// 导入线型图表卡片组件
import CardWithLine from "./CardWithLine.vue";

// 导入饼图卡片组件
import CardWithPie from "./CardWithPie.vue";

// 导入柱状图卡片组件
import CardWithBar from "./CardWithBar.vue";

// 导入进度条组件
import Progress from "./Progress.vue";

// 导入Vue的markRaw函数，用于标记对象为原始对象
import {markRaw} from "vue";

/**
 * 组件映射对象
 * @description 将组件类型名称映射到对应的Vue组件实例
 * 使用markRaw标记组件为原始对象，避免Vue的响应式系统处理，提升性能
 * 
 * @property {Object} TopRank - 排行榜组件
 * @property {Object} Card - 基础卡片组件
 * @property {Object} CardWithLine - 线型图表卡片组件
 * @property {Object} CardWithPie - 饼图卡片组件
 * @property {Object} CardWithBar - 柱状图卡片组件
 * @property {Object} Progress - 进度条组件
 */
const map = {
  // 排行榜组件映射
  'TopRank': markRaw(TopRank),
  
  // 基础卡片组件映射
  'Card': markRaw(Card),
  
  // 线型图表卡片组件映射
  'CardWithLine': markRaw(CardWithLine),
  
  // 饼图卡片组件映射
  'CardWithPie': markRaw(CardWithPie),
  
  // 柱状图卡片组件映射
  'CardWithBar': markRaw(CardWithBar),
  
  // 进度条组件映射
  'Progress': markRaw(Progress),
};

/**
 * 默认导出组件映射对象
 * @description 供其他模块导入使用，通过组件类型名称获取对应的组件实例
 * @example
 * import componentMap from './tablesMap';
 * const Component = componentMap['TopRank'];
 */
export default map;