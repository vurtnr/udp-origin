<template>
  <!-- 主容器 (Main Container) -->
  <!-- 报表制作指导的完整容器，包含操作按钮和指导内容 -->
  <div class="solid-outer">
    <!-- 操作按钮区域 (Operation Buttons Area) -->
    <!-- 提供可自定义的操作按钮插槽，支持外部传入的按钮组件 -->
    <div class="opr-btns-cont">
      <slot name="tempateOprBtns" />
    </div>
    
    <!-- 展示内容区域 (Display Content Area) -->
    <!-- 显示报表制作的完整指导流程，包括标题、步骤列表和分割线 -->
    <div class="solid-compontent">
      <!-- 指导标题 (Guide Title) -->
      <!-- 显示报表制作指导的主题标题 -->
      <p class="name">如何制作一张我自己的报表</p>
      
      <!-- 步骤内容列表 (Steps Content List) -->
      <!-- 使用v-for循环渲染制作报表的各个步骤 -->
      <ul class="content">
        <li v-for="(item, idx) in data" :class="item.class" :key="idx">
          <!-- 步骤图片容器 (Step Image Container) -->
          <!-- 显示每个步骤的配图说明 -->
          <div>
            <img :src="item.img" class="img" />
          </div>
          
          <!-- 步骤编号 (Step Number) -->
          <!-- 显示步骤的序号，仅在有按钮时显示 -->
          <div class="num" v-if="item.btn!==''">
            <span>{{item.num}}</span>
          </div>
          
          <!-- 步骤按钮 (Step Button) -->
          <!-- 显示步骤的主要操作按钮 -->
          <div class="btn" v-if="item.btn!==''">{{item.btn}}</div>
          
          <!-- 步骤描述 (Step Description) -->
          <!-- 显示步骤的详细说明文字 -->
          <div class="desc" v-if="item.desc!==''">{{item.desc}}</div>
          
          <!-- 跳转链接 (Jump Link) -->
          <!-- 提供跳转到相关功能页面的链接 -->
          <p class="link" v-if="item.link!==''" @click="jump(idx)">{{item.link}}</p>
          
          <!-- 备用链接样式 (备用链接样式) -->
          <!-- 保留的备用样式，已注释 -->
          <!-- <p class="link rect" style="cursor:unset" v-if="item.link!=='' && item.num == '3'">{{item.link}}</p> -->
        </li>
      </ul>
      
      <!-- 分割线 (Divider Line) -->
      <!-- 在步骤列表下方添加装饰性分割线 -->
      <p class="line"></p>
    </div>
  </div>
</template>

<script lang="ts" setup>
/**
 * 报表制作指导组件脚本部分
 * @description 提供完整的报表制作流程指导功能
 * @description 展示从数据准备到报表发布的三个主要步骤
 * @description 支持步骤间的跳转和导航功能
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 流程指导：展示报表制作的完整流程
 * 2. 步骤导航：提供跳转到具体功能页面的链接
 * 3. 视觉展示：通过图片和文字说明引导用户
 * 4. 交互跳转：点击链接可跳转到对应的功能模块
 * 
 * 数据流向：
 * - 外部数据：通过props接收步骤数据
 * - 路由跳转：通过router实现页面导航
 * - 用户交互：响应用户的点击事件进行跳转
 */

// ====================================================================
// 静态图片资源导入 (Static Image Resources Import)
// ====================================================================
import one from '../../../../assets/images/tianhe/step1.png'; // 步骤1：基础数据准备图标
import two from '../../../../assets/images/tianhe/step2.png'; // 步骤2：数据报表制作图标
import three from '../../../../assets/images/tianhe/step3.png'; // 步骤3：数据报表发布图标
import arrow from '../../../../assets/images/tianhe/arrow.png'; // 步骤间连接的箭头图标

// ====================================================================
// 路由实例获取 (Router Instance Acquisition)
// ====================================================================
const router = useRouter(); // 获取Vue Router实例，用于页面跳转

// ====================================================================
// 步骤数据定义 (Steps Data Definition)
// ====================================================================
/**
 * 报表制作步骤数据
 * @description 定义报表制作的三个主要步骤及其相关信息
 * @description 包括步骤图片、按钮文字、描述说明、编号和跳转链接
 */
const data = ref([
  {
    img: one, // 基础数据准备步骤图片
    btn: '基础数据准备', // 步骤按钮显示文字
    desc: '通过数据市场-数据商品中查找需要的数据，提出申请，在我的已开通中获取数据连接信息。', // 步骤详细说明
    num: '1', // 步骤编号
    link: '获取基础数据>', // 跳转链接文字
    class: '' // CSS类名
  },
  {
    img: arrow, // 箭头图标（分隔符）
    btn: '',
    desc: '',
    num: '2',
    link: '',
    class: 'arrow-img' // 特殊样式类，用于箭头显示
  },
  {
    img: two, // 数据报表制作步骤图片
    btn: '数据报表制作',
    desc: '通过数据市场-应用中选择制作报表的工具，跳转到对应工具中引用已获取的数据进行分析，制作报表。',
    num: '2',
    link: '制作数据报表>',
    class: ''
  },
  {
    img: arrow, // 箭头图标（分隔符）
    btn: '',
    desc: '',
    num: '4',
    link: '',
    class: 'arrow-img'
  },
  {
    img: three, // 数据报表发布步骤图片
    btn: '数据报表发布',
    desc: '通过我发布的报表，选择已做好的报表，进行发布上架，其他用户可在数据市场-数据报表中查看到并申请使用。',
    num: '3',
    link: '进行报表上架>',
    class: ''
  }
]);

// ====================================================================
// 跳转处理函数 (Jump Handler Function)
// ====================================================================
/**
 * 处理步骤跳转逻辑
 * @description 根据用户点击的步骤索引，跳转到对应的功能页面
 * @description 使用window.open打开新窗口，保持当前页面不跳转
 * @param idx 步骤索引，用于确定跳转到哪个页面
 */
const jump = (idx: number) => {
  if (idx == 0) {
    // 跳转到数据市场-数据商品页面
    const href = router.resolve({
      name:'dataMarket',
      query: { type: 2 }, // type=2 表示数据商品页面
    }).href;
    window.open(href, "_blank"); // 在新窗口打开
  } else if (idx == 2) {
    // 跳转到数据市场-应用页面
    const href = router.resolve({
      name:'dataMarket',
      query: { type: 3 }, // type=3 表示数据应用页面
    }).href;
    window.open(href, "_blank");
  } else if (idx == 4) {
    // 跳转到我的报表页面
    const href = router.resolve({
      path:'/subscription/my-report', // 我的报表页面路径
      query: {type:'sheet',name: 'second'}, // 传递查询参数
    }).href;
    window.open(href, "_blank");
  }
};

</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* ====================================================================
   主容器样式定义 (Main Container Style Definitions)
   ==================================================================== */

/**
 * 外层主容器样式
 * @description 控制整个组件的外层布局和背景色
 * @description 使用弹性布局实现内容居中显示
 * @description 设置浅蓝色背景突出内容区域
 */
.solid-outer {
  width: 100%;
  height: auto;
  background-color: #f9fbff; // 浅蓝色背景
  display: flex;
  justify-content: center; // 水平居中对齐
}

/**
 * 组件内容容器样式
 * @description 控制内容区域的位置和背景色
 * @description 设置相对定位便于内部元素定位
 * @description 使用白色背景突出内容
 */
.solid-compontent {
  position: relative; // 相对定位
  width: 100%;
  padding: 0 80px; // 左右内边距
  background-color: #fff; // 白色背景
}

/**
 * 段落样式重置
 * @description 移除段落的默认外边距
 * @description 确保自定义样式的精确控制
 */
p {
  margin: 0;
}

/* ====================================================================
   步骤列表样式定义 (Steps List Style Definitions)
   ==================================================================== */

/**
 * 步骤内容容器样式
 * @description 控制步骤列表的整体布局
 * @description 设置列表宽度和内边距
 */
.content {
  width: 100%;
  padding: 0 20px; // 左右内边距
}

/**
 * 列表元素样式重置
 * @description 移除列表的默认样式
 * @description 设置左浮动布局
 */
ul,
li {
  list-style: none; // 移除列表样式
  margin: 0;
  float: left; // 左浮动
}

/**
 * 步骤列表容器样式
 * @description 使用弹性布局实现步骤的水平分布
 * @description 设置列表项之间的间距和对齐方式
 */
ul {
  display: flex;
  justify-content: space-between; // 两端对齐
  align-items: flex-start; // 顶部对齐
}

/* ====================================================================
   标题和分割线样式定义 (Title and Divider Style Definitions)
   ==================================================================== */

/**
 * 指导标题样式
 * @description 设置主标题的字体、大小和颜色
 * @description 使用居中对齐突出重要性
 * @description 设置合适的上下边距
 */
.name {
  width: 100%;
  text-align: center; // 文字居中
  margin: 40px auto 25px auto; // 上下边距
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC';
  font-weight: 650; // 字体粗细
  font-size: 32px; // 字体大小
  color: #171a1d; // 深色文字
}

/**
 * 装饰分割线样式
 * @description 使用背景图片创建装饰性分割线
 * @description 设置绝对定位相对于内容容器
 * @description 位于步骤列表下方
 */
.line {
  position: absolute; // 绝对定位
  top: 304px; // 距离顶部位置
  width: calc(100% - 160px); // 计算宽度（左右边距各80px）
  height: 1px; // 线条高度
  background: url(../../../../assets/images/tianhe/u318.png) no-repeat; // 分割线背景图片
  z-index: 1; // 设置层级
}

/* ====================================================================
   步骤项样式定义 (Step Item Style Definitions)
   ==================================================================== */

/**
 * 步骤项容器样式
 * @description 控制单个步骤项的布局和尺寸
 * @description 使用列布局垂直排列元素
 * @description 设置项目在容器中的对齐方式
 */
li {
  width: 22%; // 占容器宽度的22%
  display: flex;
  flex-direction: column; // 垂直排列
  justify-content: flex-start; // 顶部对齐
  align-items: center; // 居中对齐

  /**
   * 步骤项内部div容器样式
   * @description 为步骤项内部的div设置下边距
   */
  div {
    margin-bottom: 16px; // 下边距
  }
  
  /**
   * 步骤图片样式
   * @description 设置步骤配图的固定尺寸
   */
  .img {
    width: 160px;
    height: 160px; // 正方形图片
  }
  
  /**
   * 步骤编号样式
   * @description 设置圆形编号的背景和文字样式
   * @description 使用主题色背景突出重要性
   */
  .num {
    z-index: 2; // 较高层级确保显示在分割线上方
    width: 24px;
    height: 24px; // 正方形尺寸
    line-height: 24px; // 垂直居中
    border-radius: 23px; // 圆形边框
    box-sizing: border-box;
    background-color: var(--el-color-primary); // 主题色背景
    color: #fff; // 白色文字
    
    /**
     * 编号文字样式
     * @description 设置编号文字的显示方式
     */
    span {
      display: inline-block; // 行内块元素
      width: 100%;
      text-align: center; // 居中对齐
    }
  }
  
  /**
   * 步骤按钮样式
   * @description 设置主要操作按钮的外观
   * @description 使用主题色背景和圆角设计
   */
  .btn {
    width: 128px;
    height: 32px;
    padding: 0px 16px 0px 16px; // 左右内边距
    border-radius: 100px; // 圆形按钮
    background-color: var(--el-color-primary); // 主题色背景
    box-sizing: border-box;
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-size: 16px; // 字体大小
    font-weight: 550; // 字体粗细
    color: #fff; // 白色文字
    text-align: center; // 文字居中
    line-height: 32px; // 行高与容器高度相等，实现垂直居中
  }
  
  /**
   * 步骤描述样式
   * @description 设置步骤说明文字的外观
   * @description 使用合适的宽度和行高确保可读性
   */
  .desc {
    width: 310px; // 固定宽度
    height: 38px; // 固定高度
    box-sizing: border-box;
    font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
    color: #171a1d; // 深色文字
    text-align: center; // 文字居中
    line-height: normal; // 默认行高
    margin-bottom: 37px; // 下边距
    font-size: 14px; // 字体大小
  }

  /**
   * 跳转链接样式
   * @description 设置可点击跳转链接的外观
   * @description 使用主题色突出可点击性
   */
  .link {
    box-sizing: border-box;
    font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
    color: var(--el-color-primary); // 主题色链接
    text-align: center; // 文字居中
    line-height: normal; // 默认行高
    cursor: pointer; // 鼠标指针样式
    font-size: 14px; // 字体大小
    margin-bottom: 24px; // 下边距
  }
}

/* ====================================================================
   箭头和特殊样式定义 (Arrow and Special Style Definitions)
   ==================================================================== */

/**
 * 箭头图片容器样式
 * @description 为箭头图标设置特殊的上边距
 * @description 调整箭头在步骤列表中的垂直位置
 */
.arrow-img {
  margin-top: 62px; // 上边距，调整箭头位置
  
  /**
   * 箭头图片样式
   * @description 设置箭头图片的固定尺寸
   */
  img {
    width: 91px;
    height: 60px; // 宽高比例协调的箭头尺寸
  }
}

/**
 * 备用链接样式（已保留未使用）
 * @description 保留的备用链接样式，可能用于特殊场景
 * @description 设置边框背景和特殊颜色搭配
 */
.rect {
  width: 318px;
  padding: 3px 0;
  border-radius: 5px;
  border: 1px solid var(--el-color-primary); // 主题色边框
  background-color: #edf5ff; // 浅蓝色背景
  box-sizing: border-box;
  font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
  color: var(--el-color-primary); // 主题色文字
  text-align: center;
  line-height: 28px;
}

</style>