<template>
  <!-- 季度选择器组件 -->
  <ElPopover
    ref="quarterPopover"
    :visible="pickerVisible"
    trigger="click"
    popper-class="quarter-popover el-date-picker"
    transition="el-zoom-in-top"
    :width="width"
  >
    <!-- 输入框引用模板 -->
    <template #reference>
      <ElInput
        class="el-date-editor"
        :prefix-icon="Calendar"
        :clearable="clearable"
        v-model="displayValue"
        :placeholder="placeholder"
        @click="pickerVisible = true"
        @clear="clearModelValue"
      >
      </ElInput>
    </template>
    <!-- 选择器弹出面板 -->
    <div v-click-outside="closePopover" class="el-date-picker">
      <!-- 年份选择头部 -->
      <div class="el-date-picker__header el-date-picker__header--bordered">
        <span role="button" class="el-date-picker__prev-btn">
          <button type="button" aria-label="前一年" class="el-picker-panel__icon-btn" @click="getPrevYear">
            <ElIcon><DArrowLeft /></ElIcon>
          </button>
        </span>
        <span role="button" class="el-date-picker__header-label">{{ year }}年</span>
        <span role="button" class="el-date-picker__next-btn">
          <button type="button" aria-label="后一年" class="el-picker-panel__icon-btn" @click="getNextYear">
            <ElIcon><DArrowRight /></ElIcon>
          </button>
        </span>
      </div>
      <!-- 季度选择表格 -->
      <div class="el-picker-panel__content" style="margin: 10px 15px">
        <table class="quarter-table" @click="handleTableClick">
          <tbody>
            <tr>
              <td class="available" :class="getCellStyle(0)">
                <a class="cell">Q1</a>
              </td>
              <td class="available" :class="getCellStyle(1)">
                <a class="cell">Q2</a>
              </td>
            </tr>
            <tr>
              <td class="available" :class="getCellStyle(2)">
                <a class="cell">Q3</a>
              </td>
              <td class="available" :class="getCellStyle(3)">
                <a class="cell">Q4</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </ElPopover>
</template>

<script lang="ts" setup>
// 导入所需组件和工具函数
import {
  ElPopover,
  ElInput,
  ElIcon,
  dayjs,
  ClickOutside as vClickOutside,
} from "element-plus";
import { Calendar, DArrowLeft, DArrowRight } from "@element-plus/icons-vue";
import { computed, ref, watch } from "vue";
import { hasClass } from "element-plus/es/utils/dom/style";

/**
 * 获取指定月份的天数
 * @param year 年份
 * @param month 月份
 * @returns 该月份的天数
 */
const getDayCountOfMonth = function (year: number, month: number) {
  if (isNaN(+month)) return 31;
  return new Date(year, +month + 1, 0).getDate();
};

/**
 * 修改日期对象的年、月、日
 * @param date 原始日期对象
 * @param y 年份
 * @param m 月份
 * @param d 日期
 * @returns 修改后的日期对象
 */
const modifyDate = function (date: Date, y: number, m: number, d: number) {
  return new Date(
    y,
    m,
    d,
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds()
  );
};

/**
 * 修改日期的年份和月份，并确保日期在有效范围内
 * @param date 原始日期对象
 * @param year 年份
 * @param month 月份
 * @returns 修改后的日期对象
 */
const changeYearMonthAndClampDate = function (
  date: Date,
  year: number,
  month: number
) {
  const monthDate = Math.min(date.getDate(), getDayCountOfMonth(year, month));
  return modifyDate(date, year, month, monthDate);
};

/**
 * 格式化日期对象
 * @param date 日期对象
 * @param format 格式化字符串
 * @returns 格式化后的日期字符串
 */
const formatDate = function (date: Date, format: string) {
  if (!date) return "";
  return dayjs(date).format(format);
};

/**
 * 生成指定长度的数组
 * @param n 数组长度
 * @returns 生成的数组
 */
const range = function (n: number) {
  return Array.from({ length: n }).map((_, n: number) => n);
};

/**
 * 获取指定日期的下一天
 * @param date 原始日期
 * @param amount 天数偏移量
 * @returns 偏移后的日期
 */
const nextDate = function (date: Date, amount = 1) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
};

/**
 * 获取指定日期的前一年
 * @param date 原始日期
 * @param amount 年份偏移量
 * @returns 偏移后的日期
 */
const prevYear = function (date: Date, amount = 1) {
  const year = date.getFullYear();
  const month = date.getMonth();
  return changeYearMonthAndClampDate(date, year - amount, month);
};

/**
 * 获取指定日期的后一年
 * @param date 原始日期
 * @param amount 年份偏移量
 * @returns 偏移后的日期
 */
const nextYear = function (date: Date, amount = 1) {
  const year = date.getFullYear();
  const month = date.getMonth();
  return changeYearMonthAndClampDate(date, year + amount, month);
};

/**
 * 组件属性定义
 */
const props = withDefaults(
  defineProps<{
    format: string;
    modelValue: string;
    disabled?: boolean;
    valueFormat?: string;
    width?: string;
    clearable?: boolean;
    placeholder?: string;
    disabledDate: (val: Date) => boolean;
  }>(),
  {
    /**
     * 季度弹出框宽度
     */
    width: "324px",
    /**
     * 显示在输入框中的格式，引入季度：Q（阿拉伯数字）、q（中文数字）
     */
    format: "",
    modelValue: "",
    /**
     * 输出值的格式 这里采用dayjs来格式化
     */
    valueFormat: "",
    /**
     * 是否可清除
     */
    clearable: false,
    placeholder: "请选择季度",
    /**
     * 禁用日期
     */
    disabledDate: (val: Date) => false,
  }
);

/**
 * 响应式变量定义
 */
// 选择器可见状态
const pickerVisible = ref(false);
// 当前日期
const date = ref();
// 当前年份
const year = computed(() => date.value.getFullYear());
// 当前季度
const quarter = ref();
// 季度文本显示
const quarterText = ["Q1", "Q2", "Q3", "Q4"];

/**
 * 关闭弹出框
 */
const closePopover = () => {
  pickerVisible.value = false;
};
/**
 * 解析模型值为日期对象
 */
const parsedValue = computed(() => {
  if (!props.modelValue) {
    return new Date();
  }
  if (props.valueFormat) {
    // 处理季度格式的valueFormat
    return valueFormatQuarter(props.modelValue);
  }

  // 非时间格式且未设置valueFormat，再尝试转换时间
  return new Date(props.modelValue);
});

/**
 * 处理季度格式的valueFormat
 * @param date 日期字符串
 * @returns 转换后的日期对象
 */
const valueFormatQuarter = (date: string) => {
  if (props.valueFormat.includes('Q') || props.valueFormat.includes('q')) {
      // valueFormat 格式为YYYYQQ或YYYYqq时，做以下处理
      const mon = parseInt(date?.slice(date.length - 1, date.length)) * 3;
      const str = date?.slice(0, 4) + mon;
      return dayjs(str).add(8, 'h').toDate()
  } else {
      // 认为valueFormat是正常YYYYMMDD或YYYYMM类型
      return dayjs(date).add(8, 'h').toDate()
  }
}

/**
 * 输入框显示值
 */
const displayValue = computed({
  get: () => {
    if (!props.modelValue) return null;
    // 季度，从0开始
    const quarter = ~~(parsedValue.value.getMonth() / 3);
    let fDate = formatDate(parsedValue.value, props.format);
    fDate = fDate
      .replace(/Q/, quarter + 1 + "")
      .replace(/q/, quarterText[quarter]);
    return fDate;
  },
  set: () => {},
});

/**
 * 监听模型值变化
 */
watch(
  () => props.modelValue,
  (val) => {
    if (props.valueFormat) {
      // 处理季度格式的valueFormat
      date.value = val ? valueFormatQuarter(val) : new Date();
      quarter.value = ~~(valueFormatQuarter(val).getMonth()/3) + 1;
    } else {
      date.value = val ? parsedValue.value : new Date();
      quarter.value = ~~(parsedValue.value.getMonth() / 3) + 1;
    }
  },
  {
    immediate: true,
  }
);

/**
 * 清除选择值
 */
const clearModelValue = () => {
  emit("update:modelValue", "");
  emit("change");
};

/**
 * 定义事件
 */
const emit = defineEmits(["update:modelValue","change"]);
/**
 * 处理表格点击事件
 * @param event 鼠标点击事件
 */
const handleTableClick = (event: MouseEvent) => {
  let target = event.target as HTMLElement;
  if (target.tagName === "A") {
    target = target.parentNode as HTMLTableCellElement;
  }
  if (target.tagName !== "TD") return;
  if (hasClass(target, "disabled")) return;
  const column = (target as HTMLTableCellElement).cellIndex;
  const row = (target.parentNode as HTMLTableRowElement).rowIndex;
  // 季度，从0开始
  const currentQuarter = row * 2 + column;
  // 季度开始月份，从0开始
  const month = currentQuarter * 3;
  let newDate: Date | string = new Date(year.value, month, 1);
  if (props.valueFormat) {
    newDate = formatDate(newDate, props.valueFormat);
  }
  quarter.value = currentQuarter + 1;
  emit("update:modelValue", newDate.toString());
  emit("change");
  pickerVisible.value = false;
};

/**
 * 获取上一年
 */
const getPrevYear = () => {
  date.value = prevYear(date.value);
};

/**
 * 获取下一年
 */
const getNextYear = () => {
  date.value = nextYear(date.value);
};

/**
 * 获取指定年份和季度的总天数
 * @param year 年份
 * @param quarter 季度
 * @returns 该季度的总天数
 */
const getDayCountOfQuarter = (year: number, quarter: number) => {
  switch (quarter) {
    case 0: // 第一季度包含二月，需要对是否闰年进行判断处理
      if ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) {
        return 91;
      } else {
        return 90;
      }
    case 1: // 第二季度
      return 91;
    case 2: // 第三季度
    case 3: // 第四季度
      return 92;
    default:
      return 92;
  }
};

/**
 * 获取指定年份和季度的所有日期
 * @param year 年份
 * @param quarter 季度
 * @returns 该季度的所有日期数组
 */
const datesInYearAndQuarter = (year: number, quarter: number) => {
  const numOfDays = getDayCountOfQuarter(year, quarter);
  const firstDay = new Date(year, quarter * 3, 1);
  return range(numOfDays).map((n: number) => nextDate(firstDay, n));
};

/**
 * 获取单元格样式
 * @param quarter 季度
 * @returns 单元格样式类名
 */
const getCellStyle = (quarter: number) => {
  const today = new Date();
  const date = parsedValue.value;

  return {
    // disabled:
    //   typeof props.disabledDate === "function"
    //     ? datesInYearAndQuarter(year.value, quarter).every(props.disabledDate)
    //     : false,
    // 当前选中的季度样式
    current:
      date.getFullYear() === year.value && ~~(date.getMonth() / 3) === quarter,
    // 今日所在季度样式
    quarter:
      today.getFullYear() === year.value &&
      ~~(today.getMonth() / 3) === quarter,
  };
}

defineExpose({
  displayValue,
  year,
  quarter,
});
</script>

<style>
/* 季度选择器样式 */
.quarter-popover {
  padding: 0 !important;
}

/* 季度表格样式 */
.quarter-table {
  border-collapse: collapse;
  width: 100%;
  margin: -1px;
  font-size: 12px;
}

/* 季度表格单元格样式 */
.quarter-table td {
  padding: 20px 3px;
  text-align: center;
  cursor: pointer;
}

/* 季度单元格内容样式 */
.quarter-table td .cell {
  display: block;
  height: 32px;
  margin: 0 auto;
  color: #606266;
  line-height: 32px;
}

/* 季度单元格悬停样式 */
.quarter-table td .cell:hover {
  color: #1890ff;
}

/* 当前选中季度样式 */
.quarter-table td.current:not(.disabled) .cell {
  color: #409eff;
}

/* 今日所在季度样式 */
.quarter-table td.quarter .cell {
  color: #409eff;
  font-weight: 700;
}

/* 禁用季度样式 */
.quarter-table td.disabled .cell {
  color: #c0c4cc;
  background-color: #f5f7fa;
  cursor: not-allowed;
}
</style>
