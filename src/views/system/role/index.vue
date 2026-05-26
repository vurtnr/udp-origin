<template>
  <!-- ==================== 角色管理页面主容器 ==================== -->
  <div class="my-subscription">
    <!-- 页面标题卡片组件 -->
    <TitleCard :use-title="route.meta.title" title-desc></TitleCard>
    
    <!-- ==================== 主内容区域容器 ==================== -->
    <div class="user-table merge-panel">
      <div class="content">
        <div class="content-class">
          <!-- ==================== 功能描述区域 ==================== -->
          <!-- 
            <el-radio-group v-model="activeName" size="large" @change="handleClick">
              <el-radio-button label="角色" value="role" />
              <el-radio-button label="角色组" value="roleGroup" />
            </el-radio-group> 
          -->
          <!-- 角色组功能暂时注释 -->
          
          <!-- ==================== 页面主体内容区域 ==================== -->
          <div class="content-body">
            <!-- ==================== 页面说明文字 ==================== -->
            <div class="sub-title-sty">
              <!-- 信息图标 -->
              <i class="iconfont icon-xinxi-quan"></i>
              <!-- 功能描述文本 -->
              <span>系统角色管理，支持角色和角色组的新增、修改、删除，支持对菜单、报表、指标卡、报告、维值等功能进行授权，支持对角色和角色组分配用户</span>
            </div>
            
            <!-- ==================== 角色管理组件 ==================== -->
            <!-- 当激活名称为'role'时显示角色管理组件 -->
            <role-manage v-if="activeName == 'role'"></role-manage>
            
            <!-- ==================== 角色组管理组件（暂时隐藏） ==================== -->
            <!-- 当激活名称为'roleGroup'时显示角色组管理组件，当前设置为隐藏 -->
            <role-group-manage v-if="false"></role-group-manage>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="Role">
/**
 * ==================== 角色管理页面脚本 ====================
 * 功能：系统角色管理主入口页面，支持角色和角色组管理功能
 * 集成角色管理组件和角色组管理组件，支持选项卡切换
 * 
 * 功能特性：
 * 1. 角色管理：提供角色的增删改查功能
 * 2. 角色组管理：支持角色分组管理和权限分配
 * 3. 选项卡切换：支持角色和角色组管理界面切换
 * 4. 路由集成：根据URL参数自动设置初始选项卡
 * 5. 权限控制：支持基于权限的组件显示控制
 * 6. 响应式布局：适配不同屏幕尺寸的界面布局
 * 
 * 组件属性：
 * - 无外部Props传入
 * 
 * 事件处理：
 * - handleClick：选项卡切换事件处理
 * 
 * 数据字段：
 * - activeName：当前激活的选项卡名称
 * 
 * API接口：
 * - 无直接API调用
 * 
 * 技术特点：
 * - Vue 3 Composition API 语法
 * - Element Plus UI组件库集成
 * - 响应式数据管理
 * - 路由查询参数集成
 * - 组件化架构设计
 */

// ==================== 导入模块和组件 ====================
import RoleManage from './components/RoleManage.vue'          // 角色管理组件
import RoleGroupManage from './components/RoleGroupManage.vue'  // 角色组管理组件

// ==================== 获取组件实例和路由信息 ====================
const { proxy } = getCurrentInstance()              // 获取当前组件实例
const route = useRoute()                            // 获取路由信息对象

// ==================== 响应式数据定义 ====================
/**
 * 当前激活的选项卡名称
 * 控制显示角色管理还是角色组管理界面
 */
const activeName = ref('role')                      // 默认激活'角色'选项卡

// ==================== 事件处理方法 ====================
/**
 * 选项卡切换事件处理
 * 切换当前激活的选项卡
 * @param {string} tab - 目标选项卡名称
 */
const handleClick = async(tab) => {
  activeName.value = tab;                          // 更新当前激活的选项卡名称
};

// ==================== 生命周期钩子 ====================
/**
 * 组件挂载时初始化
 * 根据URL参数设置初始激活的选项卡
 */
onMounted(() => {
  // 从路由查询参数中获取tab值
  const tab = proxy.$route.query.tab;
  // 如果存在tab参数则使用该值，否则默认为'role'
  activeName.value = tab ? tab : 'role';
});
</script>

<!-- ==================== 角色管理页面全局样式 ==================== -->
<style lang="scss" >
/* ==================== 工具提示样式覆盖 ==================== */
.myTooltips {
  max-width: 400px;                               // 工具提示最大宽度
}
</style>

<!-- ==================== 角色管理页面局部样式 ==================== -->
<style lang="scss" scoped>
/* ==================== 导入全局变量样式 ==================== */
@import '@/assets/styles/variables.module.scss';

/* ==================== 主容器样式 ==================== */
.my-subscription {
  //height: 100vh;
  margin: 0 -260px;                               // 左右外边距抵消
  padding: 0 260px;                               // 左右内边距
}

/* ==================== 标题卡片样式覆盖 ==================== */
:deep(.title-card) {
  width: unset;                                   // 取消固定宽度
  background-image: unset !important;             // 取消背景图片
  
  h5 {
    font-weight: 650;                             // 标题字体粗细
    color: #171A1D;                               // 标题文字颜色
  }
}

/* ==================== 合并面板样式 ==================== */
.merge-panel {
  //margin-top: -65px;
  border: none;                                   // 无边框
  background: transparent;                        // 透明背景
}

/* ==================== 内容容器样式 ==================== */
:deep(.content) {
  width: 100%;                                    // 全宽度
  
  /* ==================== 内容分类容器 ==================== */
  .content-class {
    position: relative;                           // 相对定位
    width: 100%;                                  // 全宽度
    height: 56px;                                 // 固定高度
    padding: 0 16px;                              // 内边距
    border-radius: 6px 6px 0 0;                   // 圆角（仅上边）
    background-color: #fff;                       // 白色背景
    
    /* ==================== 单选按钮组样式覆盖 ==================== */
    .el-radio-group {
      /* 单选按钮基础样式 */
      .el-radio-button,
      .el-radio-button__inner {
        border: none;                             // 无边框
        font-size: 16px;                          // 字体大小
        color: #333;                              // 文字颜色
      }
      
      /* 单选按钮内部样式 */
      .el-radio-button__inner {
        padding: 20px 30px;                       // 内边距
      }
      
      /* 激活状态下的单选按钮样式 */
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        background-color: unset;                  // 取消背景色
        border-color: unset;                      // 取消边框色
        color: var(--el-color-primary);           // 使用主题色
        background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;  // 背景图片
        background-size: 100% 100%;               // 背景图片尺寸
      }
      
      /* 激活状态下单选按钮阴影覆盖 */
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        box-shadow: unset;                        // 取消阴影
      }
    }
  }
  
  /* ==================== 内容主体区域 ==================== */
  .content-body {
    //width: 100%;
    //height: calc(100vh - 275px);
    margin: 0 -16px;                              // 外边距抵消
    border-radius: 6px;                           // 圆角
    background-color: #fff;                       // 白色背景
    
    /* ==================== 搜索区域样式 ==================== */
    .content-body__search {
      padding: 0 16px 20px;                       // 内边距
      font-size: 14px;                            // 字体大小
      font-family: 'PingFangSC-Regular', 'PingFang SC';  // 字体族
      color: #171a1d;                             // 文字颜色
      
      /* 表单样式 */
      .el-form {
        margin: 12px 0 -6px;                      // 表单外边距
      }
      
      /* 单选按钮组样式 */
      .el-radio-group {
        margin-bottom: 16px;                      // 底部外边距
        
        .el-radio-button__inner {
          padding: 12px 20px;                     // 内边距
        }
        
        /* 激活状态下的单选按钮样式 */
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
          //background-color: unset;
          border-radius: 0;                       // 无圆角
          border-bottom: 2px solid var(--el-color-primary);  // 底部边框
          color: var(--el-color-primary);         // 主题色文字
          background: transparent;                // 透明背景
        }
      }
      
      /* 左侧区域样式 */
      .left {
        margin-bottom: 16px;                      // 底部外边距
      }
    }
  }
}

/* ==================== 图标样式 ==================== */
.iconfont.icon-xinxi-quan {
  margin: 0 5px;                                  // 左右外边距
  font-size: 14px;                                // 图标大小
  color: var(--el-color-primary);                 // 图标颜色（主题色）
}
</style>