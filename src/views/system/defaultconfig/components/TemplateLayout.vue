<template>
  <!--占位-->
  <div class="template-layout">
    <ul class="operate-comps">
      <li v-for="comp in templateListFront " :key="comp.name" @mousedown="dragStarOpr($event, comp)">
        <el-tooltip class="box-item" effect="dark" :content="comp.dictLabel" placement="right">
          <img :src="comp.icon" :alt="comp.dictLabel" />
        </el-tooltip>
      </li>
    </ul>
  </div>
</template>

<script setup name="TemplateLayout" lang="ts">
/**
 * 模板布局组件
 * @description 提供可拖拽的模板组件列表，支持拖拽操作功能
 * @description 从后端获取模板分类数据，动态渲染可拖拽的组件列表
 * @description 支持模板图标的动态加载和组件信息的展示
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 模板管理：从后端获取模板分类数据，动态生成可拖拽组件列表
 * 2. 图标系统：根据模板类型动态加载对应的图标资源
 * 3. 拖拽功能：支持拖拽操作，将模板组件拖拽到指定区域
 * 4. 工具提示：提供鼠标悬停提示，显示模板的详细信息
 * 5. 事件传递：向父组件传递拖拽事件和相关数据
 * 
 * 数据流向：
 * - 后端数据：typeByCdn (模板分类数据)
 * - 模板配置：TEMPLATE_COFIG (模板配置映射)
 * - 事件传出：dragOpr (拖拽操作事件)
 */

// ====================================================================
// 配置和类型导入 (Configuration and Type Imports)
// ====================================================================
import { TEMPLATE_COFIG } from '../config'; // 模板配置文件，定义模板类型和显示组件的映射关系
import { typeByCdn } from '@/api/system/defaultConfig'; // 默认配置API接口，获取模板分类数据

// ====================================================================
// 图标资源导入 (Icon Resources Import)
// ====================================================================
import containerIcon from '@/assets/images/thumbnail/container_icon.svg'; // 占位符容器图标
import com_style1_icon from '@/assets/images/thumbnail/container_icon.svg'; // 数据运营模板图标
import com_style2_icon from '@/assets/images/thumbnail/container_icon.svg'; // 纯资讯模板图标
import com_style3_icon from '@/assets/images/thumbnail/container_icon.svg'; // 数据报表模板图标
import com_style4_icon from '@/assets/images/thumbnail/container_icon.svg'; // 数据报告模板图标

// ====================================================================
// 响应式数据 (Reactive Data)
// ====================================================================

/**
 * 前端模板列表数据
 * @description 存储从后端获取的模板分类数据，包含每个模板的基本信息
 */
const templateListFront = ref<any>([]); // 模板列表数组，包含模板ID、名称、图标等信息

// ====================================================================
// 事件定义 (Event Definitions)
// ====================================================================

/**
 * 组件事件定义
 * @description 向父组件暴露拖拽操作相关事件
 */
const emit = defineEmits({
  /**
   * 拖拽操作事件
   * @param value 拖拽的模板组件数据对象
   */
  dragOpr: (value: any) => true // 验证函数，确保传入的参数有效
});

// ====================================================================
// 拖拽操作方法 (Drag Operation Methods)
// ====================================================================

/**
 * 开始拖拽操作
 * @description 处理鼠标按下事件，初始化拖拽操作并向父组件传递数据
 * @param event 鼠标事件对象，包含鼠标位置等信息
 * @param box 拖拽的模板组件数据对象
 */
const dragStarOpr = (event: DragEvent, box: any) => {
  // 打印调试信息（开发阶段使用）
  console.log('拖拽事件目标：', event.target);
  console.log('拖拽模板数据：', box.dictLabel);
  console.log('显示组件：', box.displayComp);
  
  // 向父组件传递拖拽操作和模板数据
  emit('dragOpr', box);
};

// ====================================================================
// 图标获取方法 (Icon Retrieval Methods)
// ====================================================================

/**
 * 根据模板名称获取对应的图标
 * @description 根据不同的模板类型返回相应的图标资源
 * @param name 模板名称标识符
 * @returns {string} 图标资源的路径地址
 */
const getIcon = (name: string): string => {
  let icon = ''; // 默认图标路径
  
  // 根据模板名称匹配对应的图标
  switch (name) {
    case '占位符':
      icon = containerIcon; // 占位符容器图标
      break;
    case '数据运营':
      icon = com_style1_icon; // 数据运营模板图标
      break;
    case '纯资讯':
      icon = com_style2_icon; // 纯资讯模板图标
      break;
    case '数据报表':
      icon = com_style3_icon; // 数据报表模板图标
      break;
    case '数据报告':
      icon = com_style4_icon; // 数据报告模板图标
      break;
    default:
      // 未匹配的模板类型使用默认图标
      icon = containerIcon;
      console.warn(`未知的模板类型: ${name}，使用默认图标`);
      break;
  }
  
  return icon;
};

// ====================================================================
// 数据获取方法 (Data Retrieval Methods)
// ====================================================================

/**
 * 获取模板分类数据
 * @description 从后端API获取模板分类数据，并处理数据映射和图标绑定
 * @description 组件初始化时调用，加载可用的模板类型列表
 */
const getTypeByCdnApi = async () => {
  try {
    // 调用后端API获取模板分类数据
    const { data } = await typeByCdn('portal_tmp_type');
    
    // 处理返回的数据，为每个模板项添加额外的属性
    data.forEach((item: any) => {
      // 扩展模板项数据，添加显示属性
      templateListFront.value.push({
        ...item, // 保留原有的模板数据
        
        // 添加模板的显示属性
        active: false, // 模板是否处于激活状态
        icon: getIcon(item.dictLabel), // 根据模板类型获取对应的图标
        displayComp: TEMPLATE_COFIG[item.dictCode].displayComp // 模板配置中定义的显示组件
      });
    });
    
    console.log('模板列表数据加载完成：', templateListFront.value);
  } catch (error) {
    console.error('获取模板分类数据失败：', error);
    // 处理错误情况，可以显示错误提示或使用默认数据
    templateListFront.value = [];
  }
};

// ====================================================================
// 组件生命周期 (Component Lifecycle)
// ====================================================================

/**
 * 组件挂载后初始化
 * @description 组件挂载时自动加载模板分类数据
 */
onMounted(() => {
  // 加载模板分类数据
  getTypeByCdnApi();
});

</script>
<style lang="scss" scoped>
.template-layout {
  margin-bottom: 21px;
}

.operate-comps {
  box-shadow: 1px 1px 4px rgba(91, 90, 90, 0.5);
  width: 42px;
  height: auto;
  list-style: none;
  display: flex;
  flex-direction: column;
  padding: 0;
  background-color: #fff;
  border-radius: 22px;
  align-items: center;
  margin: 0;
  padding-top: 28px;
  li {
    width: 20px;
    height: 20px;
    margin-bottom: 42px;
    cursor: pointer;
  }
  img {
    width: 20px;
    height: 20px;
  }
}
</style>

