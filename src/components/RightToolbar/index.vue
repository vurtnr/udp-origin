<template>
  <!-- 右上角工具栏组件 -->
  <div class="top-right-btn" :style="style">
    <el-row>
      <!-- 搜索按钮：切换搜索框显示/隐藏 -->
      <el-tooltip class="item" effect="dark" :content="showSearch ? '隐藏搜索' : '显示搜索'" placement="top" v-if="search">
        <el-button circle icon="Search" @click="toggleSearch()" />
      </el-tooltip>
      <!-- 刷新按钮：刷新表格数据 -->
      <el-tooltip class="item" effect="dark" content="刷新" placement="top">
        <el-button circle @click="refresh()">
          <svg-icon icon-class="refresh-line" />
        </el-button>
      </el-tooltip>
      <!-- 显隐列按钮：打开列显示/隐藏配置对话框 -->
      <el-tooltip class="item" effect="dark" content="显隐列" placement="top" v-if="columns">
        <el-button circle icon="Menu" @click="showColumn()" />
      </el-tooltip>
    </el-row>
    <!-- 显隐列配置对话框 -->
    <el-dialog :title="title" v-model="open" append-to-body>
      <!-- 列显示/隐藏切换组件 -->
      <el-transfer :titles="['显示', '隐藏']" v-model="value" :data="columns" @change="dataChange"></el-transfer>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
// 导入Element Plus的TransferKey类型
import { TransferKey } from "element-plus";
// 导入Vue的PropType类型
import { PropType } from "vue";

// 定义组件属性
const props = defineProps({
    // 控制搜索框是否显示
    showSearch: {
        type: Boolean,
        default: true,
    },
    // 表格列配置数据
    columns: {
        type: Array as PropType<FieldOption[]>,
    },
    // 是否显示搜索按钮
    search: {
        type: Boolean,
        default: true,
    },
    // 间距配置
    gutter: {
        type: Number,
        default: 10,
    },
})

// 定义组件事件
const emits = defineEmits(['update:showSearch', 'queryTable']);

// 显隐列配置数据：存储当前隐藏的列ID
const value = ref<Array<number>>([]);
// 弹出层标题
const title = ref("显示/隐藏");
// 是否显示弹出层
const open = ref(false);

// 计算组件样式
const style = computed(() => {
    const ret: any = {};
    if (props.gutter) {
        ret.marginRight = `${props.gutter / 2}px`;
    }
    return ret;
});

/**
 * 切换搜索框显示状态
 */
function toggleSearch() {
    emits("update:showSearch", !props.showSearch);
}

/**
 * 刷新表格数据
 */
function refresh() {
    emits("queryTable");
}

/**
 * 处理显隐列变化
 * @param data 变化后的列数据
 */
function dataChange(data: TransferKey[]) {
    props.columns?.forEach((item) => {
        // 更新列的可见性状态
        item.visible = !data.includes(item.key);
    })
}

/**
 * 打开显隐列配置对话框
 */
const showColumn = () => {
    open.value = true;
}

/**
 * 组件挂载时初始化显隐列数据
 */
onMounted(() => {
    props.columns?.forEach((item) => {
        // 将初始隐藏的列添加到value数组中
        if (!item.visible) {
            value.value.push(item.key);
        }
    })
})
</script>

<style lang="scss" scoped>
/* 图标样式 */
.svg-icon {
  font-size: 18px;
}

/* 圆形按钮样式 */
.el-button.is-circle {
  border-radius: 4px;
}

/* 显隐列对话框中的转移按钮样式 */
:deep(.el-transfer__button) {
  border-radius: 50%;
  display: block;
  margin-left: 0px;
}

/* 第一个转移按钮的样式 */
:deep(.el-transfer__button:first-child) {
  margin-bottom: 10px;
}

/* 自定义转移组件样式 */
.my-el-transfer {
  text-align: center;
}
</style>
