<template>
  <!-- 字典标签组件容器 -->
  <div>
    <!-- 遍历字典选项数组 -->
    <template v-for="(item, index) in options">
      <!-- 当当前值包含在选项值中时显示标签 -->
      <template v-if="values.includes(item.value)">
        <span :key="item.value" :index="index" :class="statusClass">
          {{ item.label + " " }}
        </span>
      </template>
    </template>
    <!-- 当未找到匹配项且设置了显示值时，显示原始值 -->
    <template v-if="unmatch && showValue">
      {{ unmatchArray }}
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 字典标签组件
 * @description 根据字典值显示对应的标签，支持单个值或数组值，提供状态样式
 * @version 2.0.0
 */
import { computed, PropType } from 'vue';

// 定义字典数据选项的类型
interface DictDataOption {
  value: string | number;
  label: string;
}



// 定义组件属性
const props = defineProps({
  /**
   * 字典选项数据
   * @type {DictDataOption[]}
   * @default null
   */
  options: {
    type: Array as PropType<DictDataOption[]>,
    default: null,
  },
  /**
   * 当前值
   * @type {number | string | Array<number | string>}
   */
  value: [Number, String, Array] as PropType<number | string | Array<number | string>>,
  /**
   * 当未找到匹配的数据时，是否显示原始值
   * @type {boolean}
   * @default true
   */
  showValue: {
    type: Boolean as PropType<boolean>,
    default: true,
  },
});
/**
 * 计算状态样式类
 * @returns {string} 状态样式类名
 */
const statusClass = computed(()=>{
  if (props.value !== null && typeof props.value !== "undefined") {
    if (props.value == '12') {
      return 'success'
    }
    else if (props.value == '22'){
      return 'danger'
    }
    else if (props.value == '11'){
      return 'waring'
    }
    else if (props.value == '21'){
      return 'waring'
    }
    else if (props.value == '00'){
      return 'default'
    }
  } else {
    return ''
  }
})

/**
 * 格式化值为数组
 * @returns {Array<string>} 格式化后的数组值
 */
const values = computed(() => {
  if (props.value !== null && typeof props.value !== "undefined") {
    return Array.isArray(props.value) ? props.value : [String(props.value)];
  } else {
    return [];
  }
});

/**
 * 判断是否有未匹配的值
 * @returns {boolean} 是否有未匹配的值
 */
const unmatch = computed(() => {
  if (props.value !== null && typeof props.value !== "undefined") {
    // 传入值为非数组
    if (!Array.isArray(props.value)) {
      if (props.options.some((v) => v.value == props.value)) {
        return false;
      }
      return true;
    }
    return true;
  }
  // 没有value不显示
  return false;
});

/**
 * 计算未匹配的值数组
 * @returns {string} 未匹配值的字符串表示
 */
const unmatchArray = computed(() => {
  // 记录未匹配的项
  const itemUnmatchArray: Array<string | number> = [];
  if (props.value !== null && typeof props.value !== "undefined") {
    // 传入值为非数组
    if (!Array.isArray(props.value)) {
      itemUnmatchArray.push(props.value);
    } else {
      // 传入值为Array
      props.value.forEach((item) => {
        if (!props.options.some((v) => v.value == item)) {
          itemUnmatchArray.push(item);
        }
      });
    }
  }
  // 没有value不显示
  return handleArray(itemUnmatchArray);
});

/**
 * 处理数组为字符串
 * @param {Array<string | number>} array - 要处理的数组
 * @returns {string} 处理后的字符串
 */
const handleArray = (array: Array<string | number>) => {
  if (array.length === 0) return "";
  return array.reduce((pre, cur) => {
    return pre + " " + cur;
  });
}
</script>

<style lang="scss" scoped>
/* 字典标签状态样式 */
.success,
.danger,
.waring,
.default {
  &:before {
    display: inline-block;
    vertical-align: middle;
    margin: -1px 8px 0 0;
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 6px;
  }
}
/* 成功状态 - 绿色 */
.success::before {
  background-color: #00ba03;
}
/* 危险状态 - 红色 */
.danger::before {
  background-color: #e60012;
}
/* 警告状态 - 蓝色 */
.waring::before {
  background-color: #1e62ff;
}
/* 默认状态 - 灰色 */
.default::before {
  background-color: #a2a3a5;
}
</style>
