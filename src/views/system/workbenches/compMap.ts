/**
 * 工作台组件映射配置文件
 * 定义工作台中各种组件的动态导入映射关系
 * 用于实现组件的动态加载和渲染
 */

// ==================== 导入依赖和工具函数 ====================
import {markRaw} from "vue"; // 导入Vue的markRaw函数，用于标记对象为非响应式
import { defineAsyncComponent } from "vue"; // 导入Vue的异步组件定义函数

// ==================== 组件模板导入 ====================
// 导入各种组件模板，用于组件映射配置
import News from "./templates/news.vue";      // 新闻资讯组件模板
import Image from "./templates/image.vue";    // 图片展示组件模板
import Text from "./templates/text.vue";      // 文本组件模板
import Report from "./templates/report.vue";  // 报表组件模板
import StateBoard from "./templates/stateBoard.vue";  // 状态看板组件模板
import IFrame from "./templates/iFrame.vue";  // iframe嵌入组件模板
import StateNew from "./templates/stateNew.vue";  // 状态新组件模板
import MyCollect from "./templates/myCollect.vue";  // 我的收藏组件模板
import Tool from "./templates/tool.vue";      // 工具组件模板
import Filter from "./templates/filter.vue";      // 筛选组件模板



// ==================== 组件映射对象定义 ====================
/**
 * 组件映射对象 - 将组件类型名称映射到对应的Vue组件实例
 * 使用markRaw标记为原始对象，避免Vue的响应式系统追踪
 * 提高性能，避免不必要的响应式开销
 */
const compMap = {
  // 基础组件映射
  'News': markRaw(News),        // 新闻资讯组件
  'Image': markRaw(Image),      // 图片展示组件
  'Text': markRaw(Text),        // 文本组件
  'Report': markRaw(Report),    // 报表组件
  'StateBoard': markRaw(StateBoard),  // 状态看板组件
  'IFrame': markRaw(IFrame),    // iframe嵌入组件
  
  // 异步组件映射 - 使用动态导入以优化性能和减少初始加载时间
  'CardCombination': markRaw(defineAsyncComponent(() => import("@/views/indexCard/cardCombination.vue"))),
  
  // 扩展组件映射
  'StateNew': markRaw(StateNew),  // 状态新组件
  'MyCollect': markRaw(MyCollect),  // 我的收藏组件
  'Tool': markRaw(Tool),        // 工具组件
  'Filter': markRaw(Filter),        // 筛选组件
}

// ==================== 导出组件映射对象 ====================
// 导出组件映射对象，供工作台组件动态加载使用
export default compMap;