<template>
  <!-- 条件组件容器 -->
  <!-- 根据主题类型和显示模式设置不同的样式类 -->
  <div class="top-head-con" :class="{'index-top-head':isWorkbenches,'index-pop-condition':them===1 && condition.length>=0,'condition2':them===2,'wid100':!isWorkbenches&&indexCardInfo.length>1}">
    
    <!-- 指标卡标题 -->
    <!-- 在多组件模式或显示指标名称时显示 -->
    <div class="card-info-title" v-if="them===2 || showIndexName">{{ indexName||baseInfo.indexName }}</div>
    
    <div>
      <!-- 顶部操作栏 -->
      <div class="index-header">
        
        <!-- 单组件模式的条件选择区域 -->
        <div class="pop-condition">
          
          <!-- 条件选择下拉菜单 -->
          <!-- 在单组件模式、有条件数据且非手机端时显示 -->
          <el-tooltip placement="top" effect="dark" :content="getLangLabel('RP0001-136')" v-if="them===1 && condition.length>0 && !isPhone">
            <span>
              <el-popover
                placement="bottom-start"
                trigger="click"
                width="auto"
                popper-class="pop-condition-popover"
                @show="showPopover"
                :teleported="true"
              >
                <template #reference>
                  <span class="icon iconfont icon-chooseCondition"></span>
                </template>
                <template #default>
                  <ConditionSelect :them="them" :condition="condition" :indexCardInfo="indexCardInfo"/>
                </template>
              </el-popover>
            </span>
          </el-tooltip>
          
          <!-- 手机端显示的条件选择图标 -->
          <span class="icon iconfont icon-chooseCondition" style="cursor: default;" v-if="isPhone"></span>
          
          <!-- 无条件时也加载条件组件，保证查询条件组件发布加载事件 -->
          <template v-if="them===1 && condition.length===0">
            <ConditionSelect :condition="condition" :indexCardInfo="indexCardInfo" />
          </template>
        </div>
        
        <!-- 多组件模式的条件选择区域 -->
        <div>
          <ConditionSelect v-if="them===2 && !isPhone" :them="them" :condition="condition" :indexCardInfo="indexCardInfo" />
        </div>
        
        <!-- 基础信息按钮 -->
        <!-- 在工作台非预览模式、报表或工作台设置页面显示 -->
        <!-- <span style="cursor: pointer;" @click="handleOpenBasic" v-if="(isWorkbenches && !isPreview) || isReport || isWorkbenchesSet"><i class="iconfont icon-u1642 icon-infotip"></i></span> -->
        
        <!-- 工作台模式的下拉菜单 -->
        <span v-if="(isWorkbenches && !isPreview) || isWorkbenchesSet" class="more-list">
          <el-dropdown placement="bottom-end" popper-class="dropdown-menu" trigger="click" ref="dropdownRef" @visible-change="handleVisible" :teleported="true">
            <img src="@/assets/images/tianhe/u1511.svg" width="16" height="16" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="deleteComp"><el-button link type="danger">{{getLangLabel('WB-INDEX-0071')}}</el-button></el-dropdown-item>
                <el-dropdown-item @click="relatedReports"><el-button link type="primary">{{getLangLabel('WB-INDEX-0072')}}</el-button></el-dropdown-item>
                <el-dropdown-item @click="relatedIndexCard"><el-button link type="primary">{{getLangLabel('WB-INDEX-0073')}}</el-button></el-dropdown-item>
                <el-dropdown-item @click.stop="handleOpenChooseUser"><el-button link type="primary">{{getLangLabel('WB-INDEX-0074')}}</el-button></el-dropdown-item>
                <el-dropdown-item @click.stop="showFeedback"><el-button link type="primary">{{getLangLabel('WB-INDEX-0075')}}</el-button></el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </span>
        
        <!-- 报表模式的下拉菜单 -->
        <span v-if="isReport" class="more-list">
          <el-dropdown placement="bottom-end" popper-class="dropdown-menu" :teleported="false">
            <img src="@/assets/images/tianhe/u1511.svg" width="16" height="16" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="relatedReports"><el-button link type="primary">{{getLangLabel('WB-INDEX-0072')}}</el-button></el-dropdown-item>
                <el-dropdown-item @click="addToWorkbench" v-if="layout?.findIndex(el=>el.langConfigId == indexCardInfo.langConfigId) == -1"><el-button link type="primary">{{getLangLabel('WB-INDEX-0039')}}</el-button></el-dropdown-item>
                <el-dropdown-item disabled v-else><el-button link type="primary" disabled>{{getLangLabel('WB-INDEX-0076')}}</el-button></el-dropdown-item>
                <el-dropdown-item @click.stop="handleOpenChooseUser"><el-button link type="primary">{{getLangLabel('WB-INDEX-0074')}}</el-button></el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </span>
      </div>
    </div>
    
    <!-- 子组件引用 -->
    <select-user ref="selectRef" />
    <basic-info-dialog ref="basicInfoRef" :status="(isWorkbenches && !isPreview) || isReport || isWorkbenchesSet" />
    <report-dialog ref="reportRef" />
    <index-card-dialog ref="indexCardRef" />
  </div>
</template>
<script setup>
/* ========== 导入依赖模块 ========== */
// 事件总线
import eventBus from "@/utils/eventBus";
// 指标卡设置状态管理
import indexCardSettingStore from "@/store/modules/indexCardSetting";
// 条件选择组件
import ConditionSelect from "@/views/indexCard/components/ConditionSelect.vue";
// 用户选择组件
import SelectUser from "../../../system/workbenches/templates/selectUser.vue";
// 基础信息对话框
import BasicInfoDialog from "../comps/basicInfoDialog.vue";
// 报表对话框
import ReportDialog from "../comps/reportDialog.vue";
// 指标卡对话框
import IndexCardDialog from "../comps/indexCardDialog.vue";
// Vue响应式API
import {reactive} from "vue";
// Element Plus消息框
import {ElMessageBox} from "element-plus";
// Lodash工具库
import _ from "lodash";
// 主页状态管理
import useHomeStore from '@/store/modules/home';
// API接口
import {addIndexToHomePage, getDefaultHomePage} from "@/api/system/home";
// 布局设置
import layoutSetting from "@/views/system/workbenches/layoutSetting";

/* ========== 获取当前组件实例 ========== */
const { proxy } = getCurrentInstance();

/* ========== 状态管理实例 ========== */
const homeStore = useHomeStore();
const store = indexCardSettingStore();

/* ========== 语言国际化 ========== */
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();

/* ========== Props属性定义 ========== */
// ========== Props属性定义 ==========
/**
 * 组件属性定义
 * @description 定义组件接收的所有外部参数，用于配置查询条件和显示行为
 */
const props = defineProps({
  /**
   * 查询条件数据
   * @description 存储当前组件的查询条件配置项数组
   */
  condition: {
    type: Array,
    default: () => [],
  },
  /**
   * 指标卡信息
   * @description 包含指标卡的基本信息、配置参数等
   */
  indexCardInfo: {
    type: Object,
    default: () => {
    }
  },
  /**
   * 主题类型
   * @description 1=单组件显示模式，2=多组件查询条件平铺模式
   */
  them: {
    type: Number,
    default: 2
  },
  /**
   * 布局基础信息
   * @description 工作台或报表页面的布局配置信息
   */
  layoutBaseInfo: {
    type: Object,
    default: () => {
    }
  },
  /**
   * 组件信息
   * @description 当前组件在布局中的详细信息数组
   */
  comInfo: {
    type: Array,
    default: () => [],
  },
  /**
   * 基础信息
   * @description 指标卡的基础配置信息，如名称、描述等
   */
  baseInfo: {
    type: Object,
    default: () => {
    }
  },
  /**
   * 是否显示指标名称
   * @description 控制是否在组件中显示指标卡名称
   */
  showIndexName: {
    type: Boolean,
    default: false
  },
  /**
   * 是否为手机端
   * @description 标识当前运行环境是否为移动端设备
   */
  isPhone: {
    type: Boolean,
    default: false
  }
});

// ========== 路由和页面状态 ==========
/**
 * 获取当前路由信息
 * @description 用于判断当前页面类型，动态显示不同的操作按钮和菜单
 */
const route = useRoute();

/**
 * 工作台模式标识
 * @description 判断当前是否在Index页面（工作台主页面）
 */
const isWorkbenches = route.name === 'Index';

/**
 * 工作台设置模式标识
 * @description 判断当前是否在系统工作台配置页面（添加或编辑工作台）
 */
const isWorkbenchesSet = route.name === 'add-workbenches' || route.name === 'edit-workbenches';

/**
 * 报表页面标识
 * @description 判断当前是否在报表相关页面（查看、编辑、添加报表）
 */
const isReport = route.path === '/viewReport/see' || route.path === '/report/edit' || route.path === '/report/add';

/**
 * 预览模式标识
 * @description 判断当前页面是否为预览模式，隐藏某些操作按钮
 */
const isPreview = route.query.type === 'preview';

// ========== 响应式数据 ==========
/**
 * 指标卡名称计算属性
 * @description 从状态管理中获取当前指标卡的显示名称
 */
const indexName = computed(() => store.getIndexName);

/**
 * 布局数据计算属性
 * @description 从主页状态管理中获取当前的布局配置数据
 */
const layout = computed(() => {return homeStore.layout});

// ========== 事件定义 ==========
/**
 * 组件事件定义
 * @description 定义组件向父组件发送的事件类型
 */
const emits = defineEmits(['deleteIndexCard']);

// ========== 状态数据 ==========
/**
 * 布局设置状态
 * @description 深拷贝布局设置配置，用于响应式状态管理
 */
let state = reactive(_.cloneDeep(layoutSetting));

// ========== 组件引用 ==========
/**
 * 用户选择组件引用
 * @description 用于打开用户选择对话框
 */
const selectRef = ref(SelectUser);

/**
 * 基础信息对话框引用
 * @description 用于显示指标卡的基础信息对话框
 */
const basicInfoRef = ref(BasicInfoDialog);

/**
 * 报表对话框引用
 * @description 用于显示关联报表的对话框
 */
const reportRef = ref(ReportDialog);

/**
 * 指标卡对话框引用
 * @description 用于显示关联指标卡的对话框
 */
const indexCardRef = ref(IndexCardDialog);

/**
 * 下拉菜单组件引用
 * @description 用于控制下拉菜单的显示状态
 */
const dropdownRef = ref();

// ========== 事件处理函数 ==========

/**
 * 打开基础信息对话框
 * @description 点击基础信息按钮时触发，显示指标卡的详细信息
 */
const handleOpenBasic = () => {
  // 先退出全屏模式（如果处于全屏状态）
  exitFullscreen();
  // 打开基础信息对话框，传入指标卡的语言配置ID
  basicInfoRef.value.show(props.indexCardInfo.langConfigId);
};

/**
 * 打开用户选择对话框
 * @description 点击用户选择按钮时触发，用于配置用户权限
 */
const handleOpenChooseUser = () => {
  // 调试信息：输出组件引用
  console.log('selectRef.value', selectRef.value);
  // 先退出全屏模式（如果处于全屏状态）
  exitFullscreen();
  // 打开用户选择对话框，传入指标卡ID和模块类型
  selectRef.value.show(props.indexCardInfo.langConfigId,'index');
};

/**
 * 显示弹出层时的事件处理
 * @description 当弹出层（如条件选择器）显示时，自动退出全屏模式
 */
const showPopover = () => {
  // 退出全屏模式，确保弹出层能正常显示
  exitFullscreen();
};

/**
 * 退出全屏模式
 * @description 检查当前是否处于全屏状态，如果是则退出
 */
const exitFullscreen = () => {
  let full = document.fullscreenElement;
  // 如果当前处于全屏状态，则退出全屏
  if (full) {
    document.exitFullscreen();
  }
};

/* ========== 跨页面通信 ========== */
// BroadcastChannel用于跨页面通信
const channel = new BroadcastChannel('my-channel');
//const channelB = new BroadcastChannel('my-channel1');

/**
 * 添加到工作台
 * @description 通过BroadcastChannel向其他页面发送添加指标卡到工作台的指令
 */
const addToWorkbench = () => {
  // 发送跨页面消息，传递指标卡信息
  channel.postMessage(JSON.stringify(props.indexCardInfo));
  // 原有API调用逻辑已注释，使用BroadcastChannel替代
  // addIndexToHomePage({indexId: props.indexCardInfo.id}).then(res => {
  //   if (res.code === 200) {
  //     ElMessageBox.alert(`${getLangLabel('WB-INDEX-0077')}！`, `${getLangLabel('WB-INDEX-0054')}`, {
  //       confirmButtonText: `${getLangLabel('WB-INDEX-0055')}`,
  //       type: 'success'
  //     });
  //   } else {
  //     ElMessageBox.alert(`${getLangLabel('WB-INDEX-0078')}！${res.msg}`, `${getLangLabel('WB-INDEX-0054')}`, {
  //       confirmButtonText: `${getLangLabel('WB-INDEX-0055')}`,
  //       type: 'warning'
  //     });
  //   }
  // })
};

// channelB.onmessage = async(msg) => {
//   console.log('接收到消息=======9999',msg.data);
//   if(msg.data == 'repeat') {
//     ElMessageBox.alert('该组件已存在，请勿重复添加！', '提示', {
//       confirmButtonText: '确定',
//       type: 'warning'
//     });
//   } else if(msg.data == 'saveComp' || msg.data == 'deleteComp') {
//     await getDefaultHomePage().then(res => {
//       if (!!res.data) {
//         homeStore.setLayout(JSON.parse(res.data.content).layout)
//       }
//     });
//   } else {
//     homeStore.setLayout(JSON.parse(msg.data))
//   }
// };

/**
 * 下拉菜单显示状态变化处理
 * @description 处理工作台或报表页面下拉菜单的显示/隐藏状态变化
 * @param {boolean} visible - 是否显示
 */
const handleVisible = (visible) => {
  // 只有当下拉菜单显示时才退出全屏模式
  if (visible) {
    exitFullscreen();
  }
};

/**
 * 删除组件
 * @description 向父组件发送删除指标卡的事件通知
 */
const deleteComp = () => {
  // 触发删除事件，父组件监听此事件并执行删除操作
  emits('deleteIndexCard');
};

/**
 * 关联报表
 * @description 打开关联报表的对话框，查看或配置相关报表
 */
const relatedReports = () => {
  // 调试信息：输出布局基础信息
  console.log('todo关联报表', props.layoutBaseInfo);
  // 退出全屏模式（如果处于全屏状态）
  exitFullscreen();
  // 打开报表对话框，传入指标卡的语言配置ID
  reportRef.value.show(props.indexCardInfo.langConfigId);
};

/**
 * 关联指标卡
 * @description 打开关联指标卡的对话框，查看或配置相关指标卡
 */
const relatedIndexCard = () => {
  // 调试信息：输出布局基础信息
  console.log('todo关联报表', props.layoutBaseInfo);
  // 退出全屏模式（如果处于全屏状态）
  exitFullscreen();
  // 打开指标卡对话框，传入指标卡的语言配置ID
  indexCardRef.value.show(props.indexCardInfo.langConfigId);
};

/**
 * 显示反馈对话框
 * @description 打开用户反馈对话框，允许用户对当前指标卡提供反馈
 */
const showFeedback = () => {
  // 通过事件总线发送显示反馈对话框的事件
  eventBus.emit('showFeedbackDialog', {
    moduleId: '5',      // 模块ID：指标卡模块
    busiId: props.indexCardInfo.langConfigId,  // 业务ID：指标卡的语言配置ID
    type: '2'           // 反馈类型：建议反馈
  });
};

/* ========== 生命周期钩子 ========== */

/**
 * 组件挂载后执行
 */
onMounted(async() => {
  // 注释掉的原有数据加载逻辑
  // if(!isWorkbenchesSet) {
  //   await getDefaultHomePage().then(res => {
  //     if (!!res.data) {
  //       homeStore.setLayout(JSON.parse(res.data?.content||"{}")?.layout || []);
  //     }
  //   });
  // }
})

/**
 * 组件卸载前执行
 */
onUnmounted(() => {
  channel.close();
  //channelB.close();
});
</script>

<style lang="scss">
@import '@/assets/styles/variables.module.scss';
.index-header {
  width: 100%;
  display: flex;
  flex-wrap: nowrap;
  justify-content: end;
  align-items: center;
  gap: 10px;
  line-height: 24px;
  span {
    //margin:0 10px;
    display: flex;
    align-items: center;
  }
}
.top-head-con{
  //width:70%;
  display:flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  &.condition2{
    width: 100%;

  }
  &.wid100{
    width: 100%;
  }
  &.index-pop-condition{
    justify-content: end;
  }
  .icon-infotip{
    font-size: 24px;
    color: var(--el-color-primary);
  }
  .icon-chooseCondition{
    color: #6C757D;
    cursor: pointer;
  }
  .more-list{
    img{ outline: none }
  }
}
.el-popover.el-popper.pop-condition-popover{
  background-color: #f2f2f2;
  border-radius: 4px;
  box-shadow: 0px 0px 5px rgba(0, 0, 0, 0.34901960784313724);

  .condition-list{
    color: #171A1D;
    display: flex;
    align-items: center;
    .el-select__selected-item{
      color: #000;
    }
  }
  &.is-light>.el-popper__arrow:before{
    background-color: #f2f2f2;
  }
}
.card-info-title{
  font-size: 16px;
}
</style>
