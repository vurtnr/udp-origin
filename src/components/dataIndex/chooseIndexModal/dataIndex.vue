<template>
  <!-- 数据指标选择组件容器 -->
  <div class="content">
    <!-- 顶部搜索区域 -->
    <div class="content-class">
      <!-- 分类选择区域（注释掉） -->
      <!-- <el-radio-group v-model="tagId" size="large" @change="handleCheckClasses">
        <el-radio-button v-for="item in classTypeList" :key="item.id" :label="item.name" :value="item.id" /> 
      </el-radio-group> -->
      <!-- 指标搜索输入框 -->
      <el-input
        v-model.trim="queryParams.indexName"
        :placeholder="getLangLabel('WB-INDEX-0035')"
        class="input-with-query"
        @keyup.enter="$event.target.blur()"
        @blur="searchTableList"
        style="width: 270px;margin-left:auto"
      >
        <template #append>
          <el-button :icon="Search" @click="searchTableList" />
        </template>
      </el-input>
    </div>
    <div class="content-body">
      <div class="content-body__search" :class="lang == 'en' && 'lang-en'">
        <p>
          <span>{{getLangLabel('DATA-MARKET-0004')}}：</span>
          <span v-if="tagId == '1'">
            <el-tag
              v-for="item in categoryLevel1List"
              :key="item.id"
              :class="(tagId1.includes(item.id) && tagId1 !== '') || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id, '1',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel11List"
              :key="item.id"
              :class="(tagId1.includes(item.id) && tagId1 !== '') || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id,'1',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '2'">
            <el-tag
              v-for="item in categoryLevel50List"
              :key="item.id"
              :class="(tagId1.includes(item.id) && tagId1 !== '') || (item.id == '' && level1All)  ? 'selected':''"
              @click="handleSelect(item.id,'1',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
        <p>
          <span>{{getLangLabel('DATA-MARKET-0005')}}：</span>
          <span v-if="tagId == '1'">
            <el-tag
              v-for="item in categoryLevel21List"
              :class="(tagId2.includes(item.id) && tagId2 !== '') || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '0'">
            <el-tag
              v-for="item in categoryLevel20List"
              :class="(tagId2.includes(item.id) && tagId2 !== '') || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
          <span v-if="tagId == '2'">
            <el-tag
              v-for="item in categoryLevel53List"
              :class="(tagId2.includes(item.id) && tagId2 !== '') || (item.id == '' && level2All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '2',item.path)"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
        <p v-if="tagId == '0'">
          <span>{{getLangLabel('DATA-MARKET-0006')}}：</span>
          <span
            ><el-tag
              v-for="item in categoryLevel30List"
              :class="(tagId3.includes(item.id) && tagId3 !== '') || (item.id == '' && level3All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '3')"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
        <p v-if="tagId == '2'">
          <span>{{getLangLabel('DATA-MARKET-0006')}}：</span>
          <span
            ><el-tag
              v-for="item in categoryLevel54List"
              :class="(tagId3.includes(item.id) && tagId3 !== '') || (item.id == '' && level3All) ? 'selected':''"
              :key="item.id"
              @click="handleSelect(item.id, '3')"
              >{{ item.name }}</el-tag
            >
          </span>
        </p>
      </div>
      <div
        class="content-body__list"
        :class="[reportList.length == 0 ? 'empty' : '',tagId == '0' ? 'height2':'height1']"
        v-loading="reportListLoading"
      >
        <ul class="card-index-list" v-infinite-scroll="load" :infinite-scroll-distance="20" v-if="reportList.length > 0">
          <li v-for="(item,index) in reportList" :key="index">
            <div class="card-wrap-bg">
              <Tooltip :mouseLeaveDelay="0" :mouseEnterDelay="0.5" :title="item.indexName" v-if="item.indexName.length > 20">
                <p @click="chooseCardDetail(item)">{{ item.indexName.slice(0, 20) + '...' }}</p>
              </Tooltip>
              <p @click="chooseCardDetail(item)" v-else>{{ item.indexName }}</p>
              <div class="scalc-card card-index-info" @click="chooseCardDetail(item)">
                <img :src="item?.indexPcSmallImg || item.indexPcImg" alt="" v-if="item.indexPcImg" />
                <template v-else>
                  <img src="@/assets/images/tianhe/no-fm.png" alt="" v-if="theme == 'blue' || theme == 'black'" />
                  <img src="@/assets/images/theme-green/no-fm.png" alt="" v-if="theme == 'green'" />
                  <img src="@/assets/images/theme-orange/no-fm.png" alt="" v-if="theme == 'orange'" />
                  <img src="@/assets/images/theme-red/no-fm.png" alt="" v-if="theme == 'red'" />
                </template>
              </div>
              <div class="related-card">
                <template v-if="pageType==='addIndex2WorkBenches' || pageType==='workbench'">
                  <el-button
                    type="primary"
                    @click="chooseCardType(item)"
                    v-if="layout.findIndex((el:any)=>el.langConfigId == item.langConfigId) ==-1"
                    >{{getLangLabel('WB-INDEX-0039')}}</el-button
                  >
                  <el-button type="primary" disabled v-else>{{getLangLabel('WB-INDEX-0040')}}</el-button>
                </template>
                <template v-if="pageType==='reportConfig'">
                  <el-button type="primary" @click="chooseCardType(item)" v-if="true">{{getLangLabel('WB-INDEX-0041')}}</el-button>
                  <el-button type="primary" disabled v-else>{{getLangLabel('WB-INDEX-0040')}}</el-button>
                </template>
                <el-button
                  type="primary"
                  disabled
                  v-if="pageType==='indexConfig' && props.ids.findIndex(el=>el == item.id) >-1"
                  >{{getLangLabel('WB-INDEX-0042')}}</el-button
                >
                <el-button
                  type="primary"
                  @click="chooseCardType(item)"
                  v-if="pageType==='indexConfig' && props.ids.findIndex(el=>el == item.id) ==-1"
                  >{{getLangLabel('WB-INDEX-0043')}}</el-button
                >
              </div>
            </div>
          </li>
        </ul>
        <template v-if="reportList.length == 0 && !reportListLoading">
          <p><img src="../../../assets/images/tianhe/nodata.png" style="width: 100px;height: 100px;" /></p>
          <p>{{getLangLabel('WB-INDEX-0044')}}</p>
        </template>
      </div>
    </div>
    <!-- <Modal
      v-model:visible="chooseIndexItemVisible"
      :title="getLangLabel('WB-INDEX-0045')"
      :footer="null"
      centered
      :width="1205"
      :bodyStyle="{'height':'710px','overflow-y':'auto'}"
      destroyOnClose
      :maskClosable="false"
    >
      <card-index-item :cardInfo="currentCard" :pageType="pageType" />
    </Modal> -->
    <basic-info-dialog ref="basicInfoRef" from="indexCard" :appendToBody="false" />
  </div>
</template>
<script lang="ts" setup>
/**
 * 数据指标选择组件
 * @description 用于选择数据指标卡，支持搜索、分类筛选和分页加载
 */
import { defineEmits, defineProps, ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Search } from '@element-plus/icons-vue';
import BasicInfoDialog from "@/views/indexCard/components/comps/basicInfoDialog.vue";
// import cardIndexItem from '../components/cardIndexItem.vue';
import {
  getIndexRootCategoryReport, getDataIndexNoAuthLang, listIndexMarketNoAuthCategoryLang, listMarketCategoryNew,
  getIndexForHomePageLang, getIndexForReportLang
} from '@/api/dataIndex';
import useHomeStore from '@/store/modules/home';
import useSettingsStore from '@/store/modules/settings';
import useLanguage from "@/configs/language";
import _ from 'lodash';

// 获取国际化标签
const { getLangLabel } = useLanguage();
// 导入分类语言API
import { listCategoryLang } from "@/api/classes";

// 当前语言
const lang = localStorage.getItem('userLang') || 'zh-cn';
// 分类语言映射
let dgCategoryLangMap: any = null;
const props = defineProps({
  /**
   * 页面类型
   * @description 用于区分不同页面的使用场景
   */
  pageType: {
    type: String,
    default: ''
  },
  /**
   * 已选择的指标ID列表
   */
  ids: {
    type: Array,
    required: false,
    default: () => []
  },
  /**
   * 布局信息
   */
  layout: {
    type: Object,
    default: () => null,
  }
});
// 定义事件发射器
const emit = defineEmits(['chooseCard']);
// 路由实例
const route = useRoute();
// 首页存储
const homeStore = useHomeStore();
// 当前主题
const theme = computed(() => { return useSettingsStore().theme; });

// 分类类型列表
const classTypeList = ref<any>([]);  /** any为对象类型 */
// 查询参数
const queryParams = ref<any>({    /** any为对象类型 */
  labelId: '', // 标签ID
  indexName: '', // 指标名称
  pageSize: 9, // 每页数量
  pageNum: 1, // 当前页码
  labelIds: '' // 标签ID列表
});
/**
 * 布局计算属性
 * @description 根据页面类型返回不同的布局配置
 * - addIndex2WorkBenches: 使用props传入的布局
 * - 其他页面类型: 使用首页存储中的布局
 */
const layout = computed(() => {
  // return props.layout;
  if(props.pageType == 'addIndex2WorkBenches') {
  return props.layout;
  } else {
    return homeStore.layout;
  }
});

// 标签路径相关变量
const tagId1Path = ref(''); // 一级标签路径
const tagId2Path = ref(''); // 二级标签路径

// 标签ID相关变量
const tagId = ref(''); // 标签ID
const tagId1 = ref([]); // 一级标签ID
const tagId2 = ref([]); // 二级标签ID
const tagId3 = ref([]); // 三级标签ID

// 级别全选状态
const level1All = ref(true); // 一级分类全选
const level2All = ref(true); // 二级分类全选
const level3All = ref(true); // 三级分类全选

// 分页相关变量
const pageDisabled = ref(false); // 是否禁用分页加载

// 分类列表相关变量
const categoryLevel1List = ref<any>([]);   /** 一级分类列表 */
const categoryLevel11List = ref<any>([]);   /** 一级分类列表1 */
const categoryLevel12List = ref<any>([]);   /** 一级分类列表2 */
const categoryLevel3List = ref<any>([]);   /** 三级分类列表 */
const categoryLevel21List = ref<any>([]);   /** 二级分类列表1 */
const categoryLevel20List = ref<any>([]);   /** 二级分类列表2 */
const categoryLevel30List = ref<any>([]);   /** 三级分类列表2 */
const categoryLevel50List = ref<any>([]);   /** 五级分类列表1 */
const categoryLevel53List = ref<any>([]);   /** 五级分类列表2 */
const categoryLevel54List = ref<any>([]);   /** 五级分类列表3 */

// 报告列表相关变量
const reportList = ref<any>([]);  /** 指标卡列表数据 */
const reportListLoading = ref(true); // 指标卡列表加载状态

// 组件引用
const basicInfoRef = ref(BasicInfoDialog); // 基础信息对话框引用

// 当前选中的指标卡详情
const currentCard=ref({})
// const chooseIndexItemVisible=ref(false)
// const sortActionCode = reactive(['ascending', 'descending']);
// const sortParams = reactive<any>({
//   pvNumber: {
//     loop: 0,
//     order: ''
//   },
//   publishTime: {
//     loop: 0,
//     order: ''
//   }
// });

// const handleSizeChange = async (val: number) => {
//   queryParams.value.pageSize = val;
//   await getDataMarketIndexApi(queryParams.value);
// };

/**
 * 初始化数据源
 * @description 清空报告列表、重置分页和加载状态
 */
const initDataSource = ()=>{
  reportList.value = [];
  pageDisabled.value =false;
  queryParams.value.pageNum = 1;
};

/**
 * 处理当前页码变化
 * @description 增加页码并加载更多数据
 */
const handleCurrentChange = async () => {
  queryParams.value.pageNum = queryParams.value.pageNum + 1;
  await getDataMarketIndexApi(queryParams.value);
};

/**
 * 加载更多数据
 * @description 当可以加载更多数据时，调用handleCurrentChange方法
 */
const load = () => {
  console.log('进来加载了--')

  if (pageDisabled.value) {
    handleCurrentChange();
  }
};

/**
 * 获取数据市场指标API
 * @param params 请求参数
 * @returns Promise<void>
 * @description 根据页面类型调用不同的API获取指标数据
 */
const getDataMarketIndexApi = async (params?: any) => {
  reportListLoading.value = true;
  queryParams.value.labelIds = [...tagId1.value,...tagId2.value,...tagId3.value].join(',')
  params = { ...params, ...queryParams.value, id: route.query.id };
  console.log(props.pageType,'props.pageType')
  const result = props.pageType == 'indexConfig' ? await getDataIndexNoAuthLang(params) : props.pageType == 'workbench' || props.pageType == 'addIndex2WorkBenches' ? await getIndexForHomePageLang(params) : await getIndexForReportLang(params);
  reportListLoading.value = false;
  if (result.code == 200) {
    if(result.total<9){
      reportList.value = result.rows;
    }
    else{
      reportList.value = reportList.value.concat(result.rows);
    }

    pageDisabled.value = !!result.total && reportList.value.length < result.total;

  }
};

/**
 * 查询标签列表API
 * @description 获取指标根分类报告数据，并设置分类类型列表
 */
const queryTagListApi = async () => {
  const res = await getIndexRootCategoryReport();
  if (res.code == 200) {
     /**any为对象类型 */
    res.data.map((tag:any)=>{
      tag.name = translateTagName(tag.id);
    });
    classTypeList.value = res.data;
    //如果classTypeList 长度大于0，取第一个对象
    if (classTypeList.value?.length > 0) {
      tagId.value = classTypeList.value[0].id;
      searchTableList();
    }
  }
};

/**
 * 搜索表格列表
 * @description 初始化数据源并获取数据市场指标
 */
const searchTableList = () => {
  initDataSource();
  getDataMarketIndexApi();
};

/**
 * 处理标签选择
 * @param id 标签ID
 * @param level 标签级别
 * @param path 标签路径
 * @description 处理一级、二级、三级标签的选择逻辑
 */
const handleSelect = async(id:any, level:any, path?:any) => {
  // 一级标签处理
  if (level == '1') {
    if (id) {
      // 检查标签是否已选中
      const index = tagId1.value.indexOf(id);
      if (index > -1) {
        // 如果已选中，移除标签
        tagId1.value.splice(index, 1);
      } else {
        // 如果未选中，添加标签
        tagId1.value.push(id);
      }
    } else {
      // 如果点击的是"全部"，清空所有标签
      tagId1.value = [];
    }
    // 更新全选状态
    level1All.value = id == '' ? true : false;
    // 如果标签列表为空，设置全选为true
    if (tagId1.value.length === 0) {
      level1All.value = true;
    }
    // 重新加载数据
    searchTableList();
  } 
  // 二级标签处理
  else if (level == '2') {
    if (id) {
      // 检查标签是否已选中
      const index = tagId2.value.indexOf(id);
      if (index > -1) {
        // 如果已选中，移除标签
        tagId2.value.splice(index, 1);
      } else {
        // 如果未选中，添加标签
        tagId2.value.push(id);
      }
    } else {
      // 如果点击的是"全部"，清空所有标签
      tagId2.value = [];
    }
    // 更新全选状态
    level2All.value = id == '' ? true : false;
    // 如果标签列表为空，设置全选为true
    if (tagId2.value.length === 0) {
      level2All.value = true;
    }
    // 重新加载数据
    searchTableList();
  } 
  // 三级标签处理
  else {
    if (id) {
      // 检查标签是否已选中
      const index = tagId3.value.indexOf(id);
      if (index > -1) {
        // 如果已选中，移除标签
        tagId3.value.splice(index, 1);
      } else {
        // 如果未选中，添加标签
        tagId3.value.push(id);
      }
    } else {
      // 如果点击的是"全部"，清空所有标签
      tagId3.value = [];
    }
    // 更新全选状态
    level3All.value = id == '' ? true : false;
    // 如果标签列表为空，设置全选为true
    if (tagId3.value.length === 0) {
      level3All.value = true;
    }
    // 重新加载数据
    searchTableList();
  }
  /** any 为对象 */
  if(categoryLevel20List.value.findIndex((item:any) => item.id =='') == -1){
    categoryLevel20List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`})
  }
  /** any 为对象 */
  if(categoryLevel30List.value.findIndex((item:any) => item.id =='') == -1){
    categoryLevel30List.value.unshift({id:'',path: '0/',name:`${getLangLabel('DATA-MARKET-0008')}`})
  }
}

/**
 * 重置搜索条件
 * @description 清空所有标签ID和查询参数
 */
const reset = () => {
  tagId.value = '';
  tagId1.value = [];
  tagId2.value = [];
  tagId3.value = [];
  queryParams.value.labelId = '';
  queryParams.value.reportType = '';
  queryParams.value.reportName = '';
  queryParams.value.pageNum = 1;
}

/**
 * 选择指标卡类型
 * @param {object} item - 指标卡数据
 * @description 触发选择卡片事件，将选中的指标卡数据传递给父组件
 */
const chooseCardType=(item:object)=>{
  emit("chooseCard", item)
}
/**
 * 查看指标卡详情
 * @param {any} item - 指标卡数据
 * @description 打开指标卡详情对话框
 */
const chooseCardDetail=(item:any)=>{
  basicInfoRef.value.show(item.langConfigId);
  currentCard.value=item;
}
/**
 * 翻译标签名称
 * @param {any} tagId - 标签ID
 * @returns {string} 翻译后的标签名称
 * @description 根据当前语言和标签ID获取翻译后的标签名称
 */
const translateTagName = (tagId:any)=>{
  if(dgCategoryLangMap['report_'+tagId]&&dgCategoryLangMap['report_'+tagId][lang]){
    return dgCategoryLangMap['report_'+tagId][lang];
  }
  return tagId;
}
/**
 * 解析标签名称
 * @param {any[]} levelList - 标签列表数组
 * @description 批量翻译标签名称
 */
const parseTagName = async (levelList:any)=>{
  for (let i = 0; i < levelList.length; i++){
    let tagList = levelList[i];
    tagList.map((tag:any)=>{
      tag.name = translateTagName(tag.id);
    })
  }
}

/**
 * 查询市场分类
 * @description 根据页面类型获取不同的市场分类数据
 */
const queryMarketCategory =  async () => {
  let res:any;
  if(props.pageType==='addIndex2WorkBenches' || props.pageType==='workbench') {
    res = await listMarketCategoryNew({type: 'homePage'});
  } else if(props.pageType==='reportConfig') {
    res = await listMarketCategoryNew({type: 'report'});
  } else {
    res = await listIndexMarketNoAuthCategoryLang({});
  }
  if(res.code == 200) {
    parseTagName([res.data.categoryLevel11List,res.data.categoryLevel12List,res.data.categoryLevel3List]);
    categoryLevel11List.value = [{id:'',path: '0/',name:getLangLabel('GG0053-1')}, ...res.data.categoryLevel11List];

    categoryLevel12List.value = [{id:'',path: '0/',name:getLangLabel('GG0053-1')}, ...res.data.categoryLevel12List];
    categoryLevel3List.value = [{id:'',path: '0/',name:getLangLabel('GG0053-1')}, ...res.data.categoryLevel3List];

    categoryLevel20List.value = categoryLevel12List.value;
    categoryLevel20List.value = _.uniqBy(categoryLevel20List.value, 'name');
    categoryLevel30List.value = categoryLevel3List.value;
    categoryLevel30List.value = _.uniqBy(categoryLevel30List.value, 'name');
  }
}

/**
 * 组件挂载后执行
 * @description 初始化组件数据，加载分类语言和指标数据
 */
onMounted(async () => {
  const res = await listCategoryLang();
  dgCategoryLangMap = res.data;
  reset();
  await queryTagListApi();
  await queryMarketCategory();
});
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/** 组件整体样式 */
.content {
  //width: 100%;
  height: 660px;
  margin: 0 -20px;
  padding: 0 16px;
  /** 顶部搜索区域样式 */
  .content-class {
    position: relative;
    width: 100%;
    text-align: right;
  }
  
  /** 主体内容区域样式 */
  .content-body {
    width: 100%;
    margin:0 0 20px 0;
    border-radius: 6px;
    background-color: #fff;
    
    /** 搜索筛选区域样式 */
    .content-body__search {
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171a1d;
      &.lang-en {
        >p {
          > span {
            &:first-of-type {
              width: 135px;
            }
            &:last-of-type {
              width: calc(100% - 175px);
            }
          }
        }
      }
      > p {
        display: flex;
        align-items: baseline;
        //padding: 12px 16px;
        margin: 0 0 12px 0;
        > span {
          &:first-of-type {
            width: 80px;
            text-align: right;
            line-height: 32px;
            font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
            font-weight: 500;
            font-size: 14px;
            color: #171a1d;
          }
          &:last-of-type {
            display: flex;
            align-items: center;
            gap: 10px;
            width: calc(100% - 100px);
            flex-wrap: wrap;
            .el-tag {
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
              cursor: pointer;
              &.selected {
                background-color: var(--el-color-bg-light);
                color: var(--el-color-primary);
                border: 1px solid var(--el-color-bg-light);
              }
            }
          }
        }
      }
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
    /** 指标卡列表区域样式 */
    .content-body__list {
      display: flex;
      flex-wrap: wrap;
      padding: 20px 0;
      border-top: 1px solid #e9eaeb;
      &.height1 {
        .card-index-list {
          //height: 470px;
          width: 100%;
          //overflow-y: auto;
        }
      }
      &.height2 {
        .card-index-list {
          //height: 380px;
          width: 100%;
          //overflow-y: auto;
        }
      }
      &.empty {
        //height: 425px;
        padding: 40px 0;
        justify-content: center;
        text-align: center;
        >p {
          width: 100%;
          //margin-top: -60px;
          font-size: 14px;
        }
      }
    }
  }
}

/** 指标卡列表样式 */
.card-index-list{
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  li{
    width: calc(33.33% - 12px);
   .card-wrap-bg{
     background: linear-gradient(to bottom,  #edf1f5 0%,#ffffff 20%); /* W3C, IE10+, FF16+, Chrome26+, Opera12+, Safari7+ */
   }
    background: linear-gradient(to bottom, #f3f5f8 0%,#ffffff 100%);

    border: 1px solid #E5E7EB;
    border-radius: 5px;

    p{
      padding: 20px 0 0 20px;
      cursor: pointer;
    }
    img{
      width:calc(100% - 40px);
      margin: 0 20px 15px 20px;
      height: 130px;
      object-fit: scale-down;
    }
  }
}

/** 指标卡信息样式 */
.card-index-info{
  //cursor: pointer;
  .item{color:var(--el-color-primary)}
  .index-card-name{
    color:var(--el-color-primary);
    font-size: 18px;
    font-weight: 600;
    margin: 20px 0 30px 20px;
  }
  :deep(.card-item){
    li{
      margin-top: 60px;
      &.card-type-0{
        margin-top: 10px;
      }
      .indexLabel3{ margin-bottom: 0 }
      &.card-type-1{
        margin-top: 30px;
      }
      &.card-type-2{
        margin-top: -10px;
        .compart-value{
          top: -10px;
          position: relative;
        }
        .index-value{
          margin-bottom: 0;
          padding-bottom: 0;
        }

      }
      &.card-type-4{
        margin-top: -15px;
      }
      &.card-type-3{
        margin-top: 15px;
        padding-top: 0;
      }
    }
  }
}
.mar-bom-0{
  margin-bottom: 0!important;
}
/** 相关操作按钮区域样式 */
.related-card{
  width:90%;
  margin: 0 auto 10px auto;
  .el-button{
    width: 100%;
    background: var(--el-color-bg-light);
    border-color:var(--el-color-bg-light);
    color:var(--el-color-primary);
    &:hover{
      background: var(--el-color-primary);
      border-color:var(--el-color-primary);
      color: #fff;
    }

  }
}
.content{
  position:relative;
  .content-class{
    position: absolute;
    right: 10px;
    top:0;
    width:280px;
  }
}

</style>
