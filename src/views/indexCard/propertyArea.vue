<template>
  <!--配置区域容器 - 指标卡属性配置的主要容器-->
  <div class="property-area-button">
    <!--基础配置面板切换按钮 - 用于切换到基础属性配置面板-->
    <div @click="current='basic'">基础</div>
    <!--数据配置面板切换按钮 - 用于切换到数据属性配置面板-->
    <div @click="current='data'">数据</div>
  </div>
  
  <!--基础属性配置面板 - 包含工作卡尺寸、数据集管理、组件选择等配置选项-->
  <div v-if="current==='basic'">
    <!--基础属性配置容器 - 基础配置的具体内容区域-->
    <div>
      <!--工作卡尺寸设置区域 - 配置工作台中指标卡的基础尺寸信息-->
      <div>工作卡尺寸</div>
      <div>
        <!--宽度输入框 - 设置指标的宽度尺寸-->
        <el-input style="width: 100px;" :value="state?.layout[0]?.w"></el-input>
        <!--尺寸分隔符 - 宽度和高度之间的连接符-->
        -
        <!--高度输入框 - 设置指标的高度尺寸-->
        <el-input style="width: 100px;" :value="state?.layout[0]?.h"></el-input>
        <!--尺寸说明文字 - 说明工作台中指标卡最小可拖拽尺寸限制-->
        <div>工作台中指标卡最小可拖拽尺寸</div>
      </div>
      
      <!--数据集管理区域 - 提供数据集的创建和管理功能入口-->
      <div style="margin-top: 20px">数据集管理</div>
      <!--数据集管理按钮 - 点击进入数据集管理页面-->
      <el-button type="primary">数据集管理</el-button>
      
      <!--组件选择区域 - 提供图表组件的选择和添加功能-->
      <div style="margin-top: 20px">组件选择</div>
      <!--图表组件类别标题 - 标识图表组件选择区域-->
      <div>图表组件</div>
      <!--图表组件列表 - 动态渲染所有可用的图表组件选项-->
      <span style="padding: 5px" v-for="item in chartsList" @click="addComp(item)">
        <!--组件标题 - 显示组件的名称-->
        {{ item.title }}
      </span>
      
      <!--辅助组件类别标题 - 标识辅助组件选择区域-->
      <div style="margin-top: 20px">辅助组件</div>
      <!--辅助组件列表 - 动态渲染所有可用的辅助组件选项（如文本框等）-->
      <span style="padding: 5px" v-for="item in assistantList" @click="addComp(item)">
        <!--辅助组件标题 - 显示辅助组件的名称-->
        {{ item.title }}
      </span>
      
      <!--关联报表设置区域 - 提供关联报表的配置功能-->
      <div style="margin-top: 20px">关联报表</div>
      <!--添加关联报表按钮 - 点击添加与当前指标卡关联的报表-->
      <el-button type="primary">添加关联报表</el-button>
    </div>
  </div>
  
  <!--数据属性配置面板 - 包含指标卡数据相关的配置选项-->
  <div v-if="current==='data'">
    <!--数据配置容器 - 数据配置的具体内容区域-->
    <div>
      <!--标题设置区域 - 配置指标卡显示的标题文字-->
      <div>标题</div>
      <div>
        <!--标题输入框 - 双向绑定到当前选中组件的标题属性-->
        <el-input v-model="item.title"></el-input>
      </div>
    </div>
  </div>
</template>

<script setup>
// ================ 导入模块区域 ================
// 导入指标卡设置状态管理模块 - 用于管理指标卡配置相关的全局状态
import indexCardSettingStore from "@/store/modules/indexCardSetting";

// ================ 状态管理区域 ================
// 创建指标卡设置Store实例 - 用于访问和修改指标卡配置状态
const store = indexCardSettingStore();

// ================ 计算属性区域 ================
// 当前选中组件信息计算属性 - 获取当前正在配置的组件对象
const item = computed(() => {
  // 从Store中获取当前选中的组件信息
  return store.getCurrentComp;
})

// ================ 事件定义区域 ================
// 定义组件自定义事件 - 用于向父组件传递事件
const emits = defineEmits(['addCompToCanvas']);

// ================ Props定义区域 ================
// 定义组件接收的外部属性
const propes = defineProps({
  // 状态对象 - 包含布局数据等配置信息
  state: {
    type: Object,
    default: () => {
    },
  },
});

// ================ 当前面板状态管理 ================
// 当前配置面板计算属性 - 管理当前激活的配置面板（基础/数据）
const current = computed({
  get() {
    // 从Store中获取当前选中的面板
    return store.getCurrentTab;
  },
  set(value) {
    // 将新的面板值保存到Store中
    store.setCurrentTab(value);
  }
});

// ================ 图表组件数据定义 ================
// 可用图表组件列表 - 定义所有可添加的图表组件类型和属性
const chartsList = ref([
  {
    // 柱状图组件配置
    id: '22', 
    name: 'Barchart', 
    title: '柱状图',  // 组件显示标题
    x: 0, y: 0,      // 初始位置坐标
    w: 6, h: 4,      // 默认宽高尺寸
    i: '1',          // 组件唯一标识
    static: false,   // 是否为静态组件
    minW: 4, minH: 2, // 最小宽高限制
    isOne: false,    // 是否为单值组件
    info: {},        // 组件详细信息对象
  },
  {
    // 折线图组件配置
    id: '33', 
    name: 'Linechart', 
    title: '折线图',  // 组件显示标题
    x: 0, y: 0,      // 初始位置坐标
    w: 6, h: 4,      // 默认宽高尺寸
    i: '2',          // 组件唯一标识
    static: false,   // 是否为静态组件
    minW: 4, minH: 2, // 最小宽高限制
    isOne: false,    // 是否为单值组件
    info: {},        // 组件详细信息对象
  },
]);

// ================ 辅助组件数据定义 ================
// 可用辅助组件列表 - 定义所有可添加的辅助组件类型和属性
const assistantList = ref([
  {
    // 文本组件配置
    id: '7', 
    name: 'Text', 
    title: '文本',     // 组件显示标题
    x: 0, y: 0,       // 初始位置坐标
    w: 4, h: 4,       // 默认宽高尺寸
    i: '7',           // 组件唯一标识
    static: false,    // 是否为静态组件
    minW: 2, minH: 2, // 最小宽高限制
    isOne: false,     // 是否为单值组件
    info: {},         // 组件详细信息对象
  },
]);

// ================ 核心功能函数 ================
// 添加组件到画布函数 - 当用户点击组件选项时触发
const addComp = (item) => {
  // 向父组件发射添加组件事件，传递组件配置信息
  emits('addCompToCanvas', item);
}
</script>

<style scoped lang="scss">
/* ================ 配置区域按钮样式 ================ */
/* 属性配置面板切换按钮容器样式 */
.property-area-button {
  /* 绝对定位 - 将按钮固定在右上角位置 */
  position: absolute;
  /* 距离顶部30px的距离 */
  top: 30px;
  /* 距离右侧10px的距离 */
  right: 10px;
}
</style>