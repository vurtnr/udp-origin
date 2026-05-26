<template>
  <div class="com-text">
    <!--操作按钮：在访问页面隐藏-->
    <div class="component-config" v-if="!isRedirectReport">
      <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" @visible-change="handleVisible">
        <img src="../../../../assets/images/tianhe/u1511.svg" width="16" height="16" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleDelete"><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item>
            <el-dropdown-item @click.stop="showFeedback"><el-button link type="primary">{{getLangLabel('WB-INDEX-0075')}}</el-button></el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <div class="com-text-content">
      <!-- 文本编辑功能：在访问页面隐藏 -->
      <el-popover ref="popoverRef" :visible="visible" popper-class="text-set-popover" placement="bottom-start" :offset="0" :show-arrow="false" :width="280" v-if="editable && !isRedirectReport">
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
          <el-input v-model="text" :placeholder="`${getLangLabel('WB-INDEX-0084')}`" :style="inputStyle" @change="editText" @blur="editText" />
        </template>
      </el-popover>
      <p :style="styleclass" v-if="!editable || isRedirectReport">
        {{ text }}
        <!-- 编辑图标：在访问页面隐藏 -->
        <i class="iconfont icon-mingchengbianji" @click="editable = !editable;visible = true;" v-if="!isRedirectReport"></i>
      </p>
    </div>
  </div>
</template>
<script setup>
import { ElPopover } from 'element-plus';
import eventBus from '@/utils/eventBus';
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
const route = useRoute();
const isRedirectReport = route.name === 'redirectReport'|| route.name === 'workbenchesIndex'; //报表详情页路由（只读模式）

const emit = defineEmits(['delete','change']);

const props = defineProps({
  info: {
    type: Object,
  }
})

const editable = ref(false);   //编辑
const fonts = ref([
  { name: 'Arial', value: 'arial,helvetica,sans-serif' },
  { name: '宋体', value: 'simsun,serif' },
  { name: '黑体', value: 'SimHei,sans-serif' },
  { name: '微软雅黑', value: 'Microsoft YaHei,Helvetica Neue,PingFang SC,sans-serif' },
  { name: 'Times New Roman', value: 'times new roman,times' }
]);                   //字体类型
const sizes = ref([
  { name: '12px', value: '12px' },
  { name: '14px', value: '14px' },
  { name: '16px', value: '16px' },
  { name: '18px', value: '18px' },
  { name: '20px', value: '20px' },
  { name: '24px', value: '24px' },
  { name: '28px', value: '28px' }
]);      //字体大小
const text = ref('');
const styleclass = ref({
  fontFamily: 'Arial',
  fontSize: '14px',
  fontWeight: 'normal'
});   //字体风格
const visible = ref(false);
const popoverRef = ref(ElPopover);  //弹窗ref
const inputStyle = computed(() => {
  return {
    '--font-family': styleclass.value.fontFamily,
    '--font-size': styleclass.value.fontSize,
    '--font-weight': styleclass.value.fontWeight
  }
})   //样式

const editText = () => {
  props.info.info.text = text.value;
  emit('change',props.info.info);
  editable.value = !editable.value;
}
/**改变字体大小*/
const updateStyleSize = () => {
  props.info.info.styleclass = styleclass.value;
  emit('change',props.info.info);
  visible.value = false;
  editable.value = false;
}
/**改变字体风格*/
const updateStyleFont = () => {
  props.info.info.styleclass = styleclass.value;
  emit('change',props.info.info);
  visible.value = false;
  editable.value = false;
}
/** 改变字体粗细*/
const updateStyleBold = () => {
  styleclass.value.fontWeight = styleclass.value.fontWeight == 'bold' ? 'normal' : 'bold';
  props.info.info.styleclass = styleclass.value;
  emit('change',props.info.info);
  visible.value = false;
  editable.value = false;
}
const handleDelete = () => {
  emit('delete',props.info.i);
}

const showFeedback = () => {
  eventBus.emit('showFeedbackDialog', {moduleId : '1'});
};

const handleVisible = (visible) => {
  if (visible) {
    exitFullscreen();
  }
};

const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

onMounted(() => {
  console.log(props.info,'props.info=====');
  if (props.info.info.text) {
    text.value = props.info.info.text;
  }
  if (props.info.info.styleclass) {
    styleclass.value = props.info.info.styleclass;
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
  height: 100%;
  overflow: hidden;
  padding: 0;
  //background: #fff;
  box-sizing: border-box;
  border-radius: 12px;
  //box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);
  .com-text-content {
    display: flex;
    align-items: center;
    width: 100%;
    height: 100%;
    .el-input {
      width: 100%;
      height: 100%;
      :deep(.el-input__wrapper) {
        box-shadow: unset;
      }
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
    >img {
      outline: none;
    }
  }
}
</style>

