<template>
  <!-- 我的订阅页面主容器 -->
  <div class="my-subscription">
    <!-- 内容区域 -->
    <div class="content data-report-list">
      <div class="content-body">
        <!-- 搜索筛选区域 -->
        <div class="content-body__search" :class="lang == 'en' && 'lang-en'">
          <p>
            <!-- 标签标题 -->
            <span>{{tag}}：</span>
            <!-- 标签筛选列表 -->
            <span>
              <el-tag
                v-for="item in typeList"
                :key="item.code"
                :class="item.code===queryParam.labelId ? 'selected':''"
                @click="queryParam.labelId = item.code;query();"
                >{{ item.name }}</el-tag
              >
            </span>
          </p>
        </div>
        
        <!-- 报告列表展示区域 -->
        <div
          class="content-body__list"
          v-loading="dataLoading"
          :class="[cardList.length == 0 ? 'empty' : '']"
        >
          <!-- 卡片式报告列表 -->
          <div class="card-index-list" v-if="cardList.length > 0 && !dataLoading">
            <!-- 单个报告卡片 -->
            <div v-for="i in cardList" class="card-list-item" :class="{ 'item4': i.reportVersionType =='0' }" @click="openUrl(i)">
              <div class="panel-highlight-service">
                <!-- 报告标题 -->
                <h3>
                  <!-- 长标题的tooltip显示 -->
                  <el-tooltip v-if="i.title?.length > 10">
                    <template #content>
                      <span class="high-text" style="max-width:300px" v-html="i.title" />
                    </template>
                    <span class="long-text" v-html="i.title" />
                  </el-tooltip>
                  <!-- 短标题直接显示 -->
                  <span v-else class="long-text" v-html="i.title" />
                </h3>
                
                <!-- 组织标签列表 -->
                <ol style="height: 24px;">
                  <li v-for="(tag, index) in i.orgLabelNames?.split(',')" :key="index" class="tag-line tag-line__blue">{{ tag }}</li>
                </ol>
                
                <!-- 报告预览图片区域 -->
                <div class="img-box">
                  <!-- 自定义报告展示 -->
                  <div class="report-con" v-if="i.reportType == '0'">
                    <p class="report-title" data-v-ed148cca="">{{i.title}}</p>
                    <img src="@/assets/report/reportBg.png" alt="" />
                  </div>
                  <!-- 标准报告展示（有缩略图） -->
                  <div class="defalut-report-info" v-else-if="i.reportType == '1' && !!i.pcImgUrl">
                    <img :src="i.pcImgUrl" alt="" />
                  </div>
                  <!-- 标准报告展示（默认图片） -->
                  <div class="defalut-report-info" v-else>
                    <img src="../../assets/report/defaultImg.png" alt="" />
                  </div>
                  <!-- 新报告标识 -->
                  <span v-if="i.newFlag == '1'"><img src="../../assets/images/tianhe/new.svg" /></span>
                </div>
                
                <!-- 报告描述信息 -->
                <div class="inner-content">
                  <p class="desc">{{ i.desc }}</p>
                  <p class="desc-item">
                    <!-- 自定义报告的周期信息 -->
                    <span v-if="i.reportType == '0' && i.reportVersionType =='0'">
                      <span>{{getLangLabel('DATA-MARKET-0012')}}：</span>
                      <span>{{ i.cycleValue || '--' }}</span>
                    </span>
                    <!-- 更新时间信息 -->
                    <span v-if="i.reportType == '0'">
                      <!-- 主题图标（根据当前主题选择不同颜色） -->
                      <img src="../../assets/images/tianhe/u109.svg" v-if="theme == 'blue' || theme == 'black'" />
                      <img src="../../assets/images/theme-green/u109.svg" v-if="theme == 'green'" />
                      <img src="../../assets/images/theme-orange/u109.svg" v-if="theme == 'orange'" />
                      <img src="../../assets/images/theme-red/u109.svg" v-if="theme == 'red'" />
                      <span>{{getLangLabel('DATA-MARKET-0013')}}：</span>
                      <span>{{i.updateTime || '--'}}</span>
                    </span>
                  </p>
                </div>
                
                <!-- 卡片底部操作区域 -->
                <div class="card-list-item__footer">
                  <el-button type="primary" @click="openUrl(i)">{{getLangLabel('DATA-MARKET-0015')}}</el-button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 空数据状态显示 -->
          <div class="content-body__list empty" v-if="cardList?.length == 0 && !dataLoading">
            <img src="../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" />
            <p>{{ getLangLabel('DATA-COMMON-0104') }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * 导入模块依赖
 */
import {getLabelList, getTopicList} from "@/views/specialSubject/service";  // 专题报告相关API服务
import useSettingsStore from '@/store/modules/settings';                    // 系统设置状态管理
import { queryServiceTagList} from '@/api/dataReport/report';               // 服务标签列表API
import { encrypt } from '@/utils/jsencrypt';                               // 加密工具
import useLanguage from "@/configs/language";                              // 国际化语言配置
const { getLangLabel } = useLanguage();                                     // 获取语言标签方法
const router = useRouter();                                                // 路由实例

/**
 * 响应式数据定义
 */
// 当前语言环境
const lang = ref(localStorage.getItem('userLang')||'zh-cn');
// 标签标题
const tag = ref('');    
// 标签筛选列表
const typeList = ref([]);  
// 报告卡片列表数据
const cardList = ref([]);  
// 查询参数对象
const queryParam = {
  labelId: '',     // 标签ID筛选条件
  pageSize: 9999,  // 每页数量（设置为很大以获取所有数据）
  pageNum: 1,      // 页码
}
// 数据加载状态
const dataLoading = ref(true);
// 当前主题（计算属性）
const theme = computed(() => { return useSettingsStore().theme });

/**
 * 获取标签标题的方法
 * 从服务标签列表中获取第二个标签的标题作为页面标题
 */
const initTagName = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    tag.value = res.data[1].title;
  }
};

/**
 * 获取专题报告列表并处理跳转链接
 * 根据报告类型生成不同的跳转URL
 */
const query = () => {
  dataLoading.value = true;  // 开始加载数据
  let serv = getTopicList(queryParam);
  serv.then(res => {
    // 处理返回数据，为每个报告添加跳转链接
    cardList.value = res.rows.map(i => {
      return {
        ...i,  // 保留原有数据
        // 根据报告类型生成不同的跳转链接
        link: i.reportType == '0' ? 
          // 自定义报告跳转链接
          `/udp-platform-web/viewReport/see?reportId=${i.reportId}&cycleId=${i.cycleId}&langConfigId=${i.langConfigId}&queryType=1&from=dataMark`:
          // 标准报告跳转链接
          `/udp-platform-web/subscription/redirect-report?langConfigId=${i.langConfigId}&langType=${i.langType}`,
      }
    });
    console.log(111, cardList.value);
  }).finally(() => {
    dataLoading.value = false;  // 数据加载完成
  });
};

/**
 * 跳转到报告详情页面
 * @param {Object} data - 报告数据对象
 */
const openUrl = (data) => {
  if(data.reportType == '1') {
    // 标准报告跳转逻辑
    const params = encrypt(JSON.stringify({ id: data.langConfigId, langType: data.langType }));
    const href = router.resolve({
      path: `/subscription/redirect-report`,
      query: { p: params}
    }).href;
    window.open(href, "_blank");
  } else {
    // 自定义报告跳转逻辑
    const { reportId, cycleId, cycleValue, langConfigId, langType} = data;
    const params = encrypt(JSON.stringify({ 
      reportId: reportId,
      cycleId: cycleId,
      cycleValue: cycleValue,
      langConfigId: langConfigId,
      queryType: '1',
      langType: langType,
      saveType:'see',
      from:'dataMark' 
    }));
    const href = router.resolve({
      path: `/viewReport/see`,
      query: { p: params}
    }).href;
    window.open(href, "_blank");
  }
}

/**
 * 页面初始化方法
 * 在组件挂载后执行，获取初始数据
 */
onMounted(async() => {
  // 获取页面标题
  initTagName();
  /**获取标签列表 */
  await getLabelList().then(res => {
    typeList.value = res.data;
    // 在列表开头添加"全部"选项
    typeList.value.unshift({
      name: `${getLangLabel('DATA-MARKET-0008')}`,
      code: ""
    })
  });
  // 获取报告列表
  query();
  // 设置页面标题
  document.title = getLangLabel('DATA-MENU-03');
})
</script>

<style scoped lang="scss">
/**
 * 导入全局样式变量
 */
@import '@/assets/styles/variables.module.scss';

/**
 * 深度选择器样式覆盖 - 标题卡片样式
 * 设置标题卡片的宽度、高度和背景样式
 */
:deep(.title-card) {
  width: unset;
  height: 85px;
  background-image: unset !important;

  h5 {
    margin: 0;
    font-size: 20px;
    font-weight: 650;
    color: #171A1D;
  }
}

/**
 * 我的订阅页面主容器样式
 */
.my-subscription {
  // 页面边距设置（左右各移除260px偏移）
  margin: 0 -260px;
  padding: 0 260px;
  
  .content-body {
    padding: 0;
  }
}

/**
 * 内容区域通用样式
 */
:deep(.content) {
  width: 100%;
  margin: 20px 0;
  
  .content-body {
    width: 100%;
    border-radius: 6px;
    background-color: #fff;
    
    /**
     * 搜索筛选区域样式
     */
    .content-body__search {
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171a1d;
      
      // 英文语言环境下的样式调整
      &.lang-en {
        > p {
          > span:first-of-type {
            width: 135px;  // 增加标题宽度
          }
          > span:last-of-type {
            width: calc(100% - 155px);  // 调整内容区域宽度
          }
        }
      }
      
      > p {
        display: flex;
        align-items: baseline;
        padding: 12px 16px;
        margin: 0;
        &:last-of-type {
          border-bottom: 1px solid #f0f1f2;  // 底部边框分隔线
        }
        
        > span {
          &:first-of-type {
            // 标签标题样式
            width: 110px;
            font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
            font-weight: 500;
            font-size: 14px;
            color: #171a1d;
          }
          &:last-of-type {
            // 标签列表容器样式
            display: flex;
            align-items: center;
            gap: 10px;
            width: calc(100% - 100px);
            flex-wrap: wrap;
            
            .el-tag {
              // 标签项样式
              display: inline-block;
              height: 24px;
              line-height: 24px;
              padding: 0 8px;
              border: none;
              border-radius: 3px;
              background-color: #f7f8f9;
              font-size: 14px;
              font-family: 'PingFangSC-Regular', 'PingFang SC';
              color: rgba(23, 26, 29, 0.8);
              
              &.selected {
                // 选中状态标签样式
                background-color: var(--el-color-bg-light);
                color: var(--el-color-primary);
                border: 1px solid var(--el-button-hover-color);
              }
            }
          }
        }
      }
      
      // 列表样式重置
      ul,
      li {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      
      ul {
        margin-top: 16px;
        padding-right: 20px;
        text-align: right;
        
        li {
          display: inline-flex;
          align-items: center;
          height: 32px;
          line-height: 32px;
          margin-left: 12px;
          padding: 0 8px;
          border: 1px solid #ededed;
          border-radius: 6px;
          cursor: pointer;
          
          &:hover {
            border-color: var(--el-color-primary);
            color: var(--el-color-primary);
          }
        }
      }
    }
    
    /**
     * 报告列表区域样式
     */
    .content-body__list {
      padding: 20px 10px 0;
      overflow-y: auto;
      
      .long-text {
        cursor: default;
        overflow: inherit;
        display: inline-block !important;
        width: calc(100% - 40px);
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: pointer;
      }
      
      .card-index-list {
        // 卡片列表容器样式
        height: calc(100% - 40px);
        display: flex;
        flex-wrap: wrap;
        width: 100%;
      }
      
      .el-pagination {
        float: right;
        padding: 0 10px;
      }
      
      &.empty {
        // 空数据状态样式
        height: 480px;
        padding: 60px 0;
        justify-content: center;
        text-align: center;
        >p {
          width: 100%;
          font-size: 14px;
        }
      }
    }
  }
}

/**
 * 页面搜索区域样式（绝对定位）
 */
.content-class__search {
  position: absolute;
  right: 10px;
  top: 0;
  display: flex;
  align-items: center;
  margin-top: 14px;
  
  .input-with-query {
    width: 180px;
    margin-left: 10px;
  }
}

/**
 * Element Plus标签组件样式覆盖
 */
:deep(.el-tag){
  cursor: pointer;
}

/**
 * 选中状态样式
 */
.selected{
  background-color:var(--el-tag-text-color);
}

/**
 * 数据报告列表特定样式
 */
.data-report-list{
  :deep(.img-box){
    // 图片容器样式
    height: 190px;
    img{
      object-fit: contain;
      height: 100%;
      width: inherit;
    }
    >span {
      position: absolute;
      top: 0;
      left: 0;
    }
  }
}

/**
 * 内部内容区域样式
 */
.inner-content {
  width: 100%;
  p{
    padding: 0;
  }
}

/**
 * 报告容器样式（自定义报告展示）
 */
.report-con{
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  
  .report-title{
    // 报告标题覆盖层样式
    position: absolute;
    top:calc((100% - 56px)/2);
    left: 0;
    height: 60px;
    width: 100%;
    color: #fff;
    background: rgb(0,0,0,0.32);
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 16px;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-all;
    padding: 0 50px;
    text-align: center;
  }
}

/**
 * 卡片列表项样式
 */
.card-list-item {
  cursor: pointer;
  
  &.item4 {
    .desc-item {
      justify-content: space-between;
    }
  }
  
  .desc-item {
    justify-content: flex-end;
    height: 28px;
  }
  
  .tag-line {
    width: unset;
    overflow: unset;
    text-overflow: unset;
  }
}
</style>