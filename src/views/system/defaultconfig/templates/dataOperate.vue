<template>
  <div class="data-operate-container">
    <!--操作按钮区域 (Operation Buttons Area)-->
    <!--用于放置操作按钮的插槽，支持动态插入操作控件-->
    <div class="opr-btns-cont">
      <slot name="tempateOprBtns" />
    </div>
    
    <!--占位符显示区域 (Placeholder Display Area)-->
    <!--当没有数据时显示默认模板，提供友好的空状态提示-->
    <default-tmp v-if="sourceDataCpu.length==0||sourceDataCpu?.tagsInfo?.length == 0"></default-tmp>
    
    <!--主要数据展示内容 (Main Data Display Content)-->
    <!--当有数据时显示轮播图和标签页结构-->
    <div class="data-operate pos-relative" v-else>
      <!--标签页容器 (Tab Container)-->
      <!--使用Element Plus的el-tabs组件实现标签页切换功能-->
      <el-tabs v-model="activeName" type="card" @tab-change="tabChange">
        <!--动态生成标签页项 (Dynamically Generated Tab Items)-->
        <!--遍历分组后的活动报表数据，为每个分组创建标签页-->
        <el-tab-pane v-for="item in groupedActRptList" :label="item.signName" :name="item.id">
          <!--轮播图容器 (Carousel Container)-->
          <!--显示活动报表的轮播图展示，支持自动播放和手动控制-->
          <el-carousel
            ref="carousel"
            height="320px"
            width="100%"
            :indicator-position="getActRptGroups()?.length > 1 ? 'outside':'none'"
            :autoplay="true"
            :arrow="getActRptGroups()?.length > 1?'hover':'never'"
          >
            <!--轮播图项 (Carousel Items)-->
            <!--每3个活动报表为一组进行轮播展示-->
            <el-carousel-item v-for="(item,index) in getActRptGroups()" :key="index">
              <!--活动报表列表 (Activity Report List)-->
              <!--使用flex布局展示多个活动报表的卡片信息-->
              <ul :class="['carouse-main',{'one-center': item.length===1}]">
                <li v-for="actItem in item">
                  <!--单个活动报表卡片 (Single Activity Report Card)-->
                  <div class="carouse-con">
                    <!--活动图片 (Activity Image)-->
                    <!--显示活动的图片，支持多个图片源路径-->
                    <img :src="actItem.imgFileUrl||actItem.actImgUrl" class="content-img"/>
                    
                    <!--活动标题 (Activity Title)-->
                    <!--显示活动的名称，使用单行省略样式处理长标题-->
                    <p class="title line-clamp-1">{{ actItem.busActiveName }}</p>
                    
                    <!--活动描述 (Activity Description)-->
                    <!--显示活动的描述信息，使用三行省略样式处理长文本-->
                    <p class="abstract line-clamp-3">{{ letterShow(actItem.busActiveDesc) }}</p>
                    
                    <!--团队信息 (Team Information)-->
                    <!--显示活动负责人或团队名称-->
                    <p class="peo line-clamp-1">团队:{{ actItem.termUserName }}</p>
                    
                    <!--操作按钮组 (Action Button Group)-->
                    <!--提供查看报表和作品介绍两个操作按钮-->
                    <p>
                      <!--查看报表按钮 (View Report Button)-->
                      <!--跳转到报表详情页面查看具体报表内容-->
                      <el-button type="primary" @click.prevent="visitReport(actItem.dataRptId)">查看报表</el-button>
                      
                      <!--作品介绍按钮 (Work Introduction Button)-->
                      <!--跳转到活动详情页面查看作品介绍-->
                      <el-button type="primary" plain @click.prevent="visitDetail(actItem.busActiveId)">作品介绍</el-button>
                    </p>
                  </div>
                </li>
              </ul>
            </el-carousel-item>
          </el-carousel>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts" name="DataOperate">
/**
 * 数据运营组件脚本部分
 * @description 实现数据运营展示的核心功能逻辑
 * @description 提供标签页切换、轮播展示、数据分组等完整功能
 * @description 支持动态数据加载和交互式用户界面
 * @description 处理活动报表的展示和跳转逻辑
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能说明：
 * 1. 数据展示：通过标签页和轮播图形式展示活动报表数据
 * 2. 交互功能：支持标签页切换、轮播控制、页面跳转等交互
 * 3. 数据处理：对原始数据进行分组、格式化、筛选等处理
 * 4. 导航功能：提供查看报表和作品介绍两种跳转方式
 * 5. 响应式布局：根据数据量自动调整布局和显示方式
 * 
 * 数据流向：
 * - 父组件传入：sourceData (活动报表数据源)
 * - 子组件传出：change (标签页切换事件)、initData (数据初始化事件)
 * - 内部数据：activeName (当前激活标签页)、groupedActRptList (分组后的数据)
 * - 外部调用：visitReport (查看报表)、visitDetail (查看详情)
 */

// ====================================================================
// Vue 核心库导入 (Vue Core Library Imports)
// ====================================================================
import {defineProps, defineEmits} from 'vue'; // Vue 3的Props和Emits定义

// ====================================================================
// 自定义钩子函数导入 (Custom Hook Functions Import)
// ====================================================================
import { useGenerateDetailUrl } from '@/hooks/useContent'; // 生成详情页面URL的钩子函数

// ====================================================================
// 组件导入 (Component Imports)
// ====================================================================
import DefaultTmp from './defaultTmp.vue'; // 默认模板组件，用于空数据状态显示

// ====================================================================
// API 接口导入 (API Interface Import)
// ====================================================================
import {getHomePageInfo} from "@/api/system/home"; // 获取首页信息的API接口

// ====================================================================
// 路由功能导入 (Router Function Import)
// ====================================================================
const router = useRouter(); // Vue Router实例，用于页面跳转和路由操作

// ====================================================================
// Props 属性定义 (Props Property Definitions)
// ====================================================================
const props = defineProps({
  /**
   * 源数据对象
   * @description 从父组件传入的活动报表数据源
   * @description 包含标签信息、分组数据、活动详情等
   */
  sourceData: {
    type: Object,
    default: ()=> { return [] }
  },
});

// ====================================================================
// 事件定义 (Event Definitions)
// ====================================================================
let emit = defineEmits(['change', 'initData']); // 定义组件向父组件发送的事件

// ====================================================================
// 响应式数据状态管理 (Reactive Data State Management)
// ====================================================================

/**
 * 当前激活的标签页名称
 * @description 用于控制当前显示的标签页
 * @description 响应式数据，支持标签页切换
 */
const activeName = ref(null);

/**
 * 文本截断显示函数
 * @description 对长文本进行截断处理，超出50字符显示省略号
 * @description 用于优化文本显示效果，避免布局混乱
 * 
 * @param text - 待处理的文本字符串
 * @returns 截断后的文本字符串
 */
const letterShow = (text: string) => {
  if (text?.length > 50) {
    return text.slice(0, 50) + '...';
  } else {
    return text;
  }
};

/**
 * 计算属性：处理后的源数据
 * @description 对从父组件传入的源数据进行响应式处理
 * @description 同步activeName状态并返回完整数据对象
 */
const sourceDataCpu = computed(() => {
  activeName.value = props.sourceData.activeName; // 同步激活标签页名称
  return props.sourceData; // 返回完整的源数据
});

// ====================================================================
// 数据分组处理函数 (Data Grouping Processing Functions)
// ====================================================================

/**
 * 计算属性：分组后的活动报表列表
 * @description 对活动报表数据进行分组处理
 * @description 每3个活动报表为一组，支持轮播展示
 * @description 同时保持标签页的分组信息
 * 
 * @returns 分组后的活动报表数据，包含标签页信息和轮播分组
 */
const groupedActRptList = computed(() => {
  const result = [];
  const list = sourceDataCpu.value.tagsInfo || []; // 获取标签信息列表
  
  // 遍历每个标签分组
  for (let i = 0; i < list.length; i++) {
    // 对当前标签的活动报表列表进行3分组处理
    const group = list[i].actRptList.reduce((acc, item, index) => {
      const groupIndex = Math.floor(index / 3); // 计算当前项属于第几组
      
      // 初始化当前组数组
      if (!acc[groupIndex]) {
        acc[groupIndex] = [];
      }
      
      // 将当前活动报表添加到对应组中
      acc[groupIndex].push(item);
      return acc;
    }, []);
    
    // 组合标签信息和轮播分组数据
    result.push({ 
      signName: list[i].signName, // 标签页显示名称
      id: list[i].id, // 标签页唯一标识
      actRptGroups: group // 轮播分组数据
    });
  }
  
  return result; // 返回完整的分组结果
});

/**
 * 获取当前标签页的轮播分组数据
 * @description 根据当前激活的标签页获取对应的轮播分组
 * @description 用于轮播图组件的数据绑定
 * 
 * @returns 当前标签页的轮播分组数组，如果没有则返回空数组
 */
const getActRptGroups = () => {
  return groupedActRptList.value.find(item => item.id === activeName.value)?.actRptGroups || [];
};

// ====================================================================
// 页面跳转函数 (Page Navigation Functions)
// ====================================================================

/**
 * 查看报表功能
 * @description 跳转到报表详情页面查看具体报表内容
 * @description 在新窗口中打开报表页面，不影响当前页面状态
 * 
 * @param reportId - 报表的唯一标识符
 * @returns void
 */
const visitReport = (reportId: any) => {
  // 构建报表详情页面的路由信息
  const href = router.resolve({
    path: '/subscription/detail',
    query: { id: reportId, pageType: 'market' },
  }).href;
  
  // 在新窗口中打开报表页面
  window.open(href, "_blank");
};

/**
 * 作品介绍功能
 * @description 跳转到活动详情页面查看作品介绍
 * @description 在新窗口中打开活动详情页面，提供作品详细信息
 * 
 * @param id - 活动的唯一标识符
 * @returns void
 */
const visitDetail = (id: any) => {
  // 使用钩子函数生成活动详情页面的URL
  const url = useGenerateDetailUrl(1, id);
  
  // 构建详情页面的路由信息
  const href = router.resolve({
    path: url,
    query: {},
  }).href;
  
  // 在新窗口中打开活动详情页面
  window.open(href, "_blank");
};

// ====================================================================
// 事件处理函数 (Event Handling Functions)
// ====================================================================

/**
 * 标签页切换事件处理
 * @description 处理用户切换标签页的操作
 * @description 触发父组件的change事件，传递切换后的标签页信息
 * 
 * @param tab - 切换后的标签页标识
 * @returns void
 */
const tabChange = (tab: any) => {
  // 向父组件发送标签页切换事件
  emit('change', {
    type: 'tab', // 事件类型：标签页切换
    activeName: tab, // 当前激活的标签页名称
    dictValue: 'dataBus' // 数据字典值标识
  });
};

// ====================================================================
// 页面状态判断和初始化 (Page State Judgment and Initialization)
// ====================================================================

/**
 * 判断是否编辑系统默认首页
 * @description 通过路由参数判断当前是否在编辑系统默认首页
 * @description 用于控制初始化数据的加载逻辑
 */
const isSystemHomePageEdit = useRoute().params.id === '1';

/**
 * 判断是否正在浏览首页
 * @description 通过路由名称判断当前是否在首页浏览状态
 * @description 用于区分不同页面的数据加载策略
 */
const isIndex = useRoute().name === 'Index';

/**
 * 判断是否在预览模式
 * @description 通过路由查询参数判断当前是否在预览状态
 * @description 预览模式下不需要加载默认数据
 */
const isView = !!useRoute().query.from;

/**
 * 初始化数据加载
 * @description 如果不是编辑模式且不在预览状态，则加载默认首页数据
 * @description 获取系统默认首页的数据运营模块数据
 * 
 * 业务逻辑：
 * 1. 检查当前页面状态（编辑/浏览/预览）
 * 2. 在非编辑非预览状态下加载默认数据
 * 3. 解析JSON格式的页面配置数据
 * 4. 提取数据运营模块的特定数据
 * 5. 向父组件发送初始化数据事件
 */
if (!isSystemHomePageEdit && !isView) {
  getHomePageInfo({id: 1}).then(({code, data}) => {
    if (code === 200) {
      // 解析页面配置JSON数据
      let parse = JSON.parse(data.content);
      
      // 查找数据运营模块的配置信息
      let find = parse.find(i => i.element.dictValue === 'dataBus');
      
      console.log('默认首页数据运营数据', find.module.data);
      
      // 向父组件发送初始化数据事件
      emit('initData', {
        dictValue: 'dataBus', // 模块标识
        data: find.module.data // 模块数据
      });
    }
  });
}

</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/* ====================================================================
   主容器样式定义 (Main Container Style Definitions)
   ==================================================================== */

/**
 * 数据运营容器样式
 * @description 整个组件的主容器，控制整体布局和尺寸
 */
.data-operate {
  width: 100%;
  height: 415px;
  //margin-top: 50px;
}

/**
 * 相对定位容器样式
 * @description 为子元素提供相对定位的参考容器
 */
.pos-relative {
  position: relative;
}

/**
 * 操作按钮容器样式
 * @description 容纳操作按钮的容器，使用高z-index确保显示优先级
 */
.opr-btns-cont {
  position: relative;
  z-index: 1000;
  height: 36px;
}

/**
 * 图片容器样式
 * @description 控制图片元素的尺寸和布局
 */
.img-pos {
  width: 100%;
  height: 100%;
}

/**
 * 列表样式重置
 * @description 移除列表默认的样式设置
 */
ul {
  list-style: none;
}

/* ====================================================================
   Element Plus 组件样式重写 (Element Plus Component Style Override)
   ==================================================================== */

/**
 * 轮播图箭头按钮样式
 * @description 调整轮播图箭头按钮的位置和颜色
 */
:deep(.el-carousel__arrow) {
  top: 30%;
  color: #000;
  font-weight: 500;
}

/**
 * 轮播图容器样式
 * @description 设置轮播图容器的最小高度
 */
:deep(.el-carousel__container) {
  min-height: 700px;
}

/**
 * 单项目居中样式
 * @description 当轮播项只有一个时，内容居中显示
 */
.one-center{
   justify-content: center!important;
}

/* ====================================================================
   轮播图主体样式 (Carousel Main Styles)
   ==================================================================== */

/**
 * 轮播图主体列表样式
 * @description 控制轮播图内活动报表列表的布局和尺寸
 */
.carouse-main {
  display: flex;
  justify-content: flex-start;
  width: 100%;
  padding: 0 38px;

  /**
   * 活动报表卡片样式
   * @description 单个活动报表卡片的容器样式
   * @description 使用响应式宽度，每行最多显示3个卡片
   */
  li {
    width: calc((100% - 0px) / 3);
    //min-width: 440px;
    min-height: 204px;
    background-color: #fff;
    padding: 0 29px;
    //flex: 0.33;
  }

  /**
   * 轮播图内容容器样式
   * @description 包含活动图片、标题、描述和按钮的内容容器
   */
  .carouse-con {
    width: 100%;
    height: auto;
    margin: 7px;
    padding: 0 10px;
    background-color: #fff;

    /**
     * 图标样式
     * @description 活动图标的基础样式设置
     */
    i {
      width: 47px;
      height: 47px;
      margin: 0 12px;
      background-color: #333;
    }

    /**
     * 文本内容样式
     * @description 通用文本内容的样式设置
     */
    span {
      flex: 1;
      font-size: 14px;
      font-weight: 400;
      color: #333333;
    }
    
    /**
     * 内容图片样式
     * @description 活动图片的尺寸和边距设置
     */
    .content-img {
      //width: 224px;
      width: 100%;
      height: 248px;
      min-height: 204px;
      box-sizing: border-box;
      margin-top: 19px;
    }
    
    /**
     * 段落样式重置
     * @description 移除段落的默认边距，设置左对齐
     */
    p {
      text-align: left;
      margin: 0;
    }
    
    /**
     * 标题样式
     * @description 活动标题的字体、颜色和边距设置
     */
    .title {
      margin: 16px 0 17px 0;
      background-color: #ffffff;
      box-sizing: border-box;
      font-family: 'ArialMT', 'Arial', sans-serif;
      color: #333333;
      line-height: normal;
    }
    
    /**
     * 摘要和人员信息样式
     * @description 活动描述和团队信息的通用样式
     */
    .abstract,
    .peo {
      background-color: rgba(255, 255, 255, 0);
      box-sizing: border-box;
      font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
      color: rgba(23, 26, 29, 0.8);
      //line-height: 28px;
      font-size: 14px;
      // padding: 0px 0px 10px 0;
    }
    
    /**
     * 人员信息样式
     * @description 团队信息的特定样式设置
     */
    .peo {
      text-align: left;
     // margin-bottom: 16px;
      margin-bottom: 10px;
    }
    
    /**
     * 摘要样式
     * @description 活动描述的特定样式设置
     */
    .abstract {
      //width: 320px;
      width: 100%;
      margin-bottom: 10px;
    }
  }
}

/* ====================================================================
   占位符样式定义 (Placeholder Style Definitions)
   ==================================================================== */

/**
 * 尺寸占位符样式
 * @description 用于空数据状态或加载状态的占位符样式
 */
.size-postion {
  width: 100%;
  padding: 0 80px;
  min-height: 335px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  /**
   * 旋转图标样式
   * @description 用于动画效果的旋转图标
   */
  .trans {
    transform: rotate(180deg);
  }
  
  /**
   * 箭头按钮样式
   * @description 圆形箭头按钮的样式设置
   */
  .arrow {
    width: 32px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    border-radius: 32px;
    background-color: #ffffff;
    box-shadow: 0px 0px 2px 0px #000;
  }
  
  /**
   * 段落样式重置
   * @description 移除段落的默认边距和内边距
   */
  p {
    margin: 0;
    padding: 0;
  }

  /**
   * 项目块容器样式
   * @description 占位符项目块的容器样式
   */
  .item-block {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;

    /**
     * 项目图片样式
     * @description 占位符图片的尺寸设置
     */
    img {
      width: 224px;
      height: 136px;
      box-sizing: border-box;
    }
    
    /**
     * 矩形样式
     * @description 用于占位的矩形块样式
     */
    .rect {
      border-radius: 4px;
      background-color: #ffffff;
      box-sizing: border-box;
      box-shadow: 5px 5px 15px 0px #eaeaed;
    }
    
    /**
     * 标题矩形样式
     * @description 模拟标题的占位矩形样式
     */
    .title-rect {
      width: 160px;
      height: 14px;
      padding: 2px 2px 2px 2px;
    }
  }

  /**
   * 描述矩形样式
   * @description 模拟描述文本的占位矩形样式
   */
  .desc-rect {
    width: 180px;
    height: 25px;
    padding: 2px 2px 2px 2px;
  }

  /**
   * 主按钮样式
   * @description 模拟主按钮的占位样式
   */
  .btn-pri {
    width: 40px;
    height: 14px;
    padding: 2px 2px 2px 2px;
    border-radius: 4px;
    background-color: var(--el-color-primary);
    box-sizing: border-box;
    box-shadow: 5px 5px 15px 0px #eaeaed;
  }

  /**
   * 次要按钮样式
   * @description 模拟次要按钮的占位样式
   */
  .btn-plan {
    width: 40px;
    height: 14px;
    padding: 2px 2px 2px 2px;
    border-radius: 4px;
    background-color: #ffffff;
    box-sizing: border-box;
    box-shadow: 5px 5px 15px 0px #eaeaed;
  }
}

/* ====================================================================
   文本截断样式 (Text Clamp Styles)
   ==================================================================== */

/**
 * 单行文本截断样式
 * @description 超出容器宽度的文本显示省略号
 * @description 适用于标题等需要单行显示的文本
 */
.line-clamp-1 {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

/**
 * 三行文本截断样式
 * @description 超出3行高度的文本显示省略号
 * @description 适用于描述文本等多行显示需求
 */
.line-clamp-3 {
  height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

/* ====================================================================
   Element Plus 标签页样式重写 (Element Plus Tabs Style Override)
   ==================================================================== */

/**
 * 数据运营区域的标签页样式
 * @description 对Element Plus标签页组件的样式进行定制
 */
.data-operate {
  /**
   * 标签页容器样式
   * @description 设置标签页容器的背景色
   */
  :deep(.el-tabs) {
    background-color: #ffffff;
  }
  
  /**
   * 标签页内容区域样式
   * @description 标签页内容区域的样式设置
   */
  :deep(.el-tabs__content) {
    // 内容区域样式可根据需要添加
  }
  
  /**
   * 标签页头部样式
   * @description 标签页头部的容器样式和布局设置
   */
  :deep(.el-tabs__header) {
    width: 100%;
    min-height: 90px;
    border-bottom: unset; // 移除默认底部边框
    
    /**
     * 标签页导航滚动容器样式
     * @description 使用flex布局居中对齐标签导航
     */
    .el-tabs__nav-scroll {
      display: flex;
      justify-content: center;
      align-items: center;
      
      /**
       * 标签导航容器样式
       * @description 移除默认边框，添加自定义底部边框
       */
      .el-tabs__nav {
        border: unset;
        border-bottom: 1px solid #e5e5e5;
      }
      
      /**
       * 标签页项样式
       * @description 设置标签页项的字体、尺寸和内边距
       */
      .el-tabs__item {
        font-size: 28px;
        box-sizing: border-box;
        font-family: PingFangSC-Regular,PingFang SC,sans-serif;
        font-weight: 700;
        line-height: 56px;
        //padding:0;
        padding: 0 60px;
        border-left:0;
        
        /**
         * 激活状态标签页样式
         * @description 为激活状态的标签页添加底部指示线
         */
        &.is-active{
          &:after{
            content: "";
            display: inline-block;
            border-bottom: 2px solid var(--el-color-primary);
            width: calc(100% - 120px);
            height: 2px;
            position: absolute;
            bottom: -2px
          }
        }
      }
    }
  }
}

</style>