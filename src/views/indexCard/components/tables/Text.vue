<template>
  <div class="com-text">
    <!-- <span class="delete-btn" @click="handleDelete">
      <img src="@/assets/images/tianhe/u1939.svg" width="24" height="24" />
    </span> -->
    <slot name="delete"></slot>
    <!--操作按钮-->
    <!-- <div class="component-config">
      <el-dropdown placement="bottom-start" popper-class="dropdown-menu">
        <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleDelete"><el-button link type="danger">删除组件</el-button></el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div> -->
    <div class="com-text-content">
      <el-popover ref="popoverRef" :visible="visible" popper-class="text-set-popover" placement="bottom-start" :offset="0" :show-arrow="false" :width="280" v-if="editable">
        <div style="display: flex;align-items: center;gap: 10px;">
          <el-select v-model="styleclass.fontFamily" @change="updateStyleFont">
            <el-option
              v-for="(font, index) in fonts"
              :key="index"
              :value="font.value"
              :label="font.name">
            </el-option>
          </el-select>
          <el-select v-model="styleclass.fontSize" @change="updateStyleSize">
            <el-option
              v-for="(item, index) in sizes"
              :key="index"
              :value="item.value"
              :label="item.name">
            </el-option>
          </el-select>
          <button @click="updateStyleBold">B</button>
        </div>
        <template #reference>
          <el-input v-model="text" placeholder="请输入" :style="inputStyle" @change="editText" @blur="editText" />
        </template>
      </el-popover>
      <p :style="styleclass" v-if="!editable">
        {{ text }}
        <i class="iconfont icon-mingchengbianji" @click="editable = !editable;visible = true;" v-if="isIndexCardSetting"></i>
      </p>
    </div>

  </div>
</template>
<script setup>
/**
 * Text组件 - 文本编辑显示组件
 * 功能概述：
 * 1. 提供可编辑的文本输入和显示功能
 * 2. 支持字体样式配置（字体类型、字体大小、粗细）
 * 3. 集成Element Plus的Popover组件实现编辑工具栏
 * 4. 支持只读模式和编辑模式切换
 * 5. 支持删除功能和数据变更事件
 */

// 导入Element Plus的Popover组件
import { ElPopover } from 'element-plus';

// 组件事件定义 - 组件向外暴露的事件
const emit = defineEmits(['delete','change']);

// Props定义 - 组件接收的外部参数
const props = defineProps({
  cardInfo: {
    type: Object,
    description: "卡片信息对象，包含配置和数据信息"
  },
  isIndexCardSetting: {
    type: Boolean,
    default: false,
    description: "是否为索引卡片设置页面"
  }
})

// 响应式数据定义
const editable = ref(false); // 编辑状态标识，控制文本是否可编辑
const fonts = ref([ // 字体选项数组
  { name: 'Arial', value: 'arial,helvetica,sans-serif' },
  { name: '宋体', value: 'simsun,serif' },
  { name: '黑体', value: 'SimHei,sans-serif' },
  { name: '微软雅黑', value: 'Microsoft YaHei,Helvetica Neue,PingFang SC,sans-serif' },
  { name: 'Times New Roman', value: 'times new roman,times' }
]);
const sizes = ref([ // 字体大小选项数组
  { name: '12px', value: '12px' },
  { name: '14px', value: '14px' },
  { name: '16px', value: '16px' },
  { name: '18px', value: '18px' },
  { name: '20px', value: '20px' },
  { name: '24px', value: '24px' },
  { name: '28px', value: '28px' }
]);
const text = ref(''); // 文本内容
const styleclass = ref({ // 样式配置对象
  fontFamily: 'Arial', // 字体类型
  fontSize: '14px', // 字体大小
  fontWeight: 'normal' // 字体粗细
});
const visible = ref(false); // Popover显示状态
const popoverRef = ref(ElPopover); // Popover组件引用

// 计算属性 - 输入框样式
const inputStyle = computed(() => {
  return {
    '--font-family': styleclass.value.fontFamily,
    '--font-size': styleclass.value.fontSize,
    '--font-weight': styleclass.value.fontWeight
  }
})

/**
 * 编辑文本函数
 * @description 处理文本编辑完成后的逻辑
 */
const editText = () => {
  // 更新卡片信息中的标题
  props.cardInfo.info.title = text.value;
  // 触发数据变更事件
  emit('change',props.cardInfo.info);
  // 退出编辑模式
  editable.value = !editable.value;
}

/**
 * 更新字体大小样式
 * @description 改变字体大小配置并保存到卡片信息中
 */
const updateStyleSize = () => {
  // 保存样式配置到卡片信息
  props.cardInfo.info.styleclass = styleclass.value;
  // 触发数据变更事件
  emit('change',props.cardInfo.info);
  // 隐藏编辑工具栏
  visible.value = false;
  // 退出编辑模式
  editable.value = false;
}

/**
 * 更新字体类型样式
 * @description 改变字体类型配置并保存到卡片信息中
 */
const updateStyleFont = () => {
  // 保存样式配置到卡片信息
  props.cardInfo.info.styleclass = styleclass.value;
  // 触发数据变更事件
  emit('change',props.cardInfo.info);
  // 隐藏编辑工具栏
  visible.value = false;
  // 退出编辑模式
  editable.value = false;
}

/**
 * 更新字体粗细样式
 * @description 切换字体粗细（normal/bold）并保存到卡片信息中
 */
const updateStyleBold = () => {
  // 切换字体粗细状态
  styleclass.value.fontWeight = styleclass.value.fontWeight == 'bold' ? 'normal' : 'bold';
  // 保存样式配置到卡片信息
  props.cardInfo.info.styleclass = styleclass.value;
  // 触发数据变更事件
  emit('change',props.cardInfo.info);
  // 隐藏编辑工具栏
  visible.value = false;
  // 退出编辑模式
  editable.value = false;
}

/**
 * 删除组件函数
 * @description 触发删除组件事件
 */
const handleDelete = () => {
  emit('deleteComp',props.cardInfo.i);
}

/**
 * 组件挂载后的初始化逻辑
 * @description 从卡片信息中加载文本内容和样式配置
 */
onMounted(() => {
  console.log(props.cardInfo,'props.cardInfo=====');
  // 如果卡片信息中有标题，设置为当前文本
  if (props.cardInfo.info.title) {
    text.value = props.cardInfo.info.title;
  }
  // 如果卡片信息中有样式配置，设置为当前样式
  if (props.cardInfo.info.styleclass) {
    styleclass.value = props.cardInfo.info.styleclass;
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-input__inner) {
  font-size: var(--font-size) !important;
  font-family: var(--font-family) !important;
  font-weight: var(--font-weight) !important;
}
.com-text {
  position: relative;
  z-index: 1000;
  height: 80%;
  padding: 0;
  background: #fff;
  box-sizing: border-box;
  border-radius: 5px;
  //box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);
  .com-text-content {
    display: flex;
    align-items: center;
    width: 100%;
    height: 100%;
    .el-input {
      width: 100%;
      height: 100%;
    }
    >p {
      margin: 0;
      padding: 8px 12px;
      .icon-mingchengbianji {
        margin-left: 10px;
        font-size: 16px;
        color: #999;
        cursor: pointer;
      }
    }
  }
}

.component-config {
  position: absolute;
  right: 20px;
  top: 8px;
  z-index: 99999;
  display: flex;
  justify-content: flex-end;
  .el-dropdown {
    margin-top: 3px;
  }
}
.delete-btn {
  position: absolute;
  right: -12px;
  top: -12px;
  cursor: pointer;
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
</style>

