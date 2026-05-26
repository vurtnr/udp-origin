<template>
  <!-- ==================== 条件选择器主容器 ==================== -->
  <div class="condition-select">
    <!-- ==================== 3个及以上条件时的展示区域（折叠模式） ==================== -->
    <template v-if="condition.length >= 3">
      <!-- 前两个条件直接平铺显示 -->
      <div v-for="(i, index) in condition.slice(0,2)" :key="index" class="condition-list">
        <!-- 维度名称显示 -->
        {{ i.dimName }}：
        <!-- 条件下拉选择器 - 支持多选或单选，根据配置自动调整宽度 -->
        <el-select v-model="i.conditionValue" 
                   :multiple="i.isMultiple" 
                   :style="{width: i.isMultiple?'260px':'150px'}" 
                   collapse-tags
                   collapse-tags-tooltip 
                   :max-collapse-tags="2" 
                   :teleported="false"
                   @change="val => doQuery(val, i)">
          <!-- 条件下拉选项 -->
          <el-option v-if="data[index]?.data" 
                     v-for="(item, _index) in data[index]?.data" 
                     :key="_index" 
                     :label="item.label"
                     :value="item.value"></el-option>
        </el-select>
      </div>
      <!-- 更多条件的折叠展开提示区域 -->
      <el-tooltip placement="top" effect="dark" :content="getLangLabel('WB-INDEX-0079')">
        <span style="margin-left: 16px;">
          <!-- 更多条件弹窗触发按钮 -->
          <el-popover
            placement="bottom-end"
            trigger="click"
            width="auto"
            popper-class="more-condition-popover"
            @show="showPopover"
            :teleported="true"
          >
            <!-- 弹窗触发图标 -->
            <template #reference>
              <span class="icon iconfont icon-chooseCondition"></span>
            </template>
            <!-- 弹窗内容：显示剩余的条件选择器 -->
            <template #default>
              <div v-for="(i, index) in condition.slice(2,condition.length)" :key="index" class="condition-list">
                <!-- 维度名称显示 -->
                {{ i.dimName }}：
                <!-- 条件下拉选择器 -->
                <el-select v-model="i.conditionValue" 
                           :multiple="i.isMultiple" 
                           :style="{width: i.isMultiple?'260px':'150px'}" 
                           collapse-tags
                           collapse-tags-tooltip 
                           :max-collapse-tags="2" 
                           :teleported="false"
                           @change="val => doQuery(val, i)">
                  <!-- 条件下拉选项 -->
                  <el-option v-if="data[2+index]?.data" 
                             v-for="(item, _index) in data[2+index]?.data" 
                             :key="_index" 
                             :label="item.label"
                             :value="item.value"></el-option>
                </el-select>
              </div>
            </template>
          </el-popover>
        </span>
      </el-tooltip>
    </template>
    <!-- ==================== 少于3个条件时的展示区域（平铺模式） ==================== -->
    <template v-else>
      <div v-for="(i, index) in condition" :key="index" class="condition-list">
        <!-- 维度名称显示 -->
        {{ i.dimName }}：
        <!-- 条件下拉选择器 -->
        <el-select v-model="i.conditionValue" 
                   :multiple="i.isMultiple" 
                   :style="{width: i.isMultiple?'260px':'150px'}" 
                   collapse-tags
                   collapse-tags-tooltip 
                   :max-collapse-tags="2" 
                   :teleported="false"
                   @change="val => doQuery(val, i)">
          <!-- 条件下拉选项 -->
          <el-option v-if="data[index]?.data" 
                     v-for="(item, _index) in data[index]?.data" 
                     :key="_index" 
                     :label="item.label"
                     :value="item.value">
          </el-option>
        </el-select>
      </div>
    </template>
  </div>
</template>

<script setup>
// ==================== 模块导入说明 ====================
// 从Vue导入ref（响应式引用）和watch（监听器）函数
import { ref, watch } from 'vue';
// 导入API函数：获取条件下拉值列表
import { listConditionDropValue } from "@/api/dataIndex";
// 导入事件总线：用于组件间通信
import bus from "@/utils/eventBus";
// 导入事件总线（重复导入，可能是为了兼容不同用法）
import eventBus from "@/utils/eventBus";
// 导入国际化语言配置
import useLanguage from "@/configs/language";
// 解构获取语言标签函数
const { getLangLabel } = useLanguage();

// ==================== Props定义：父组件传入的数据 ====================
const props = defineProps({
  // 条件配置数组，包含各个维度的配置信息
  condition: {
    type: Array,
    default: () => [],
  },
  // 指标卡信息对象，包含相关配置数据
  indexCardInfo: {
    type: Object,
    default: () => ({}),
  },
  // 主题类型：1=单组件显示漏洞，2=多组件查询条件平铺
  them: {
    type: Number,
    default: 2 
  },
});

// ==================== 事件定义：向父组件暴露的事件 ====================
const emits = defineEmits(['doQuery']);

// ==================== 响应式数据定义 ====================
// 存储各个条件下拉选择器的数据
const data = ref([]);

// ==================== 路由和页面状态 ====================
// 获取当前路由信息
const route = useRoute();
// 判断是否为工作台页面
const isWorkbenches = route.name === 'Index';

// ==================== 组件初始化函数 ====================
/**
 * 初始化条件数据
 * 如果条件数组为空，发送初始化事件
 * 遍历所有条件，获取对应的下拉数据
 */
const init = () => {
  // 如果条件为空，发送初始化事件
  if (!props.condition || props.condition.length === 0) {
    bus.emit('initCondition', {indexCardInfo: props.indexCardInfo});
  }
  // 为每个条件获取数据
  let map = props.condition.map((i, _index) => {
    return getData(i, _index);
  });
  // 等待所有数据获取完成后发送初始化完成事件
  Promise.all(map).then(() => {
    console.log('查询条件初始化完成')
    bus.emit('initCondition', { indexCardInfo: props.indexCardInfo });
  });
};

// ==================== 获取条件下拉数据函数 ====================
/**
 * 根据条件配置获取下拉选择数据
 * @param {Object} i - 条件配置对象
 * @param {Number} _index - 条件在数组中的索引
 */
const getData = async (i, _index) => {
  // 如果配置了SQL语句，则通过API获取数据
  if (i.sql) {
    await listConditionDropValue({indexId: i.indexId, sql: i.sql}).then(res => {
      if (res.code === 200 && res.data && res.data.length > 0) {
        // 将API返回的数据转换为下拉选项格式
        let flat = res.data.map(i => Object.values(i))
                          .filter(i => !!i[0])
                          .map(i => {
                            return {label: i[0], value: i[0]};
                          }).flat();
        // 更新组件数据
        data.value[_index] = {
          type: 'select',
          name: i.name,
          isMultiple: i.isMultiple || false,
          data: flat,
          condition: i
        };
        // 设置默认值
        if (!i.conditionValue || !flat.find(i => i.value === i.conditionValue)) {
          if (i.isMultiple) {
            // 多选时设置为所有可选值
            let values = flat.map(f => f.value);
            i.conditionValue = [...values];
          } else {
            // 单选时设置为第一个值
            i.conditionValue = flat[0]?.value || null;
          }
          /* 注释掉的代码：工作台页面的特殊处理
          if (isWorkbenches) {
            doQuery(null, i);
          }*/
        }
      }
    });
  }
  return Promise.resolve();
};

// ==================== 执行查询函数 ====================
/**
 * 条件改变时触发查询
 * @param {any} value - 选择的值
 * @param {Object} item - 条件配置对象
 */
const doQuery = (value, item) => {
  // 通过事件总线发送查询事件
  eventBus.emit('doQuery', { conditionItem: item, indexCardInfo: props.indexCardInfo });
};

// ==================== 弹窗显示处理函数 ====================
/**
 * 处理更多条件弹窗显示时的逻辑
 * 如果当前处于全屏状态，则退出全屏
 */
const showPopover = () => {
  exitFullscreen();
}

// ==================== 退出全屏函数 ====================
/**
 * 退出浏览器全屏模式
 */
const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

// ==================== 监听器定义 ====================
// 监听条件数组变化，自动重新初始化
watch(() => props.condition, (newVal, oldVal) => {
  init();
}, { immediate: true });

// ==================== 生命周期钩子 ====================
onMounted(() => {
  // 移除之前的事件监听器
  bus.off('reloadCondition');
  // 注册重新加载条件的事件监听器
  bus.on('reloadCondition', (index) => {
    init();
  })
})
</script>

<style lang="scss">
// ==================== 条件选择器主容器样式 ====================
.condition-select{
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  // 除了第一个条件列表外，其他都设置左边距
  .condition-list:not(:first-child) {
    margin-left: 16px;
  }
  // 下拉选择器样式优化
  .el-select{
    z-index: 10000; // 设置高层级避免被遮挡
    .el-popper{
      // 优化选择器内部文本显示
      .el-select__selected-item{
        .el-select__tags-text {
          max-width: inherit; // 限制最大宽度避免撑开容器
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      }
    }
    // 进一步优化选中项文本显示
    .el-select__selected-item{
      .el-select__tags-text{
        max-width: 45px; // 限制最大宽度避免撑开容器
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
    }
  }
}

// ==================== 更多条件弹窗样式 ====================
.more-condition-popover {
  display: flex;
  flex-wrap: wrap;
  gap: 16px; // 条件之间的间距
  max-width: 630px; // 弹窗最大宽度限制
}

</style>