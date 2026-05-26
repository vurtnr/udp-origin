<template>
  <div class="search-all-container">
    <div class="station-search-title">{{getLangLabel('DATA-MARKET-0080')}}</div>
    <div class="station-search-search">
      <el-input
        v-model="queryKey"
        style="width: 600px"
        size="large"
        :placeholder="getLangLabel('DATA-MARKET-0081')"
        class="station-search-input"
        maxlength="30"
        @keydown.enter="handleQuery"
      >
        <template #append>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleQuery"
            style="width: 100%;"
            >{{getLangLabel('DATA-HOMEPAGE-0003')}}</el-button
          >
        </template>
      </el-input>
    </div>
    <div ref="dataRef" class="search-all-con">
      <el-tabs v-model="activeName" @tab-change="handleClickTab">
        <el-tab-pane v-for="i in options" lazy :label="i.name" :name="i.id" :key="i.id">
          <div
            v-loading="i.loading"
            v-infinite-scroll="loadMord"
            :infinite-scroll-immediate="false"
            :infinite-scroll-distance="420"
            class="infinite-list"
          >
            <el-card class="station-search-box-card" v-for="i in i.pageData" :key="i.id" shadow="never">
              <span class="type-text" :class="`type-text-${i.type}`">{{getCardType(i)}}</span>
              <div class="box-card-content">
                <div class="subscribed">
                  <span v-if="i.authFlag=='1'" class="subscribed-status">{{getLangLabel('DATA-MARKET-0082')}}</span>
                  <!-- 指标卡使用特殊的图片-->
                  <div class="card-box-info" v-if="i.type==='3'">
                    <!--                    <h4>{{i.title}}</h4>-->
                    <img v-if="!!i.imageUrl" :src="i.imageUrl" alt="" />
                    <img v-else src="@/assets/images/tianhe/u2867.png" alt="" />
                    <!--                    <cardImage v-if="i.dataItemList" :showType="i.indexCardType"-->
                    <!--                            :title="i.indexCardName"-->
                    <!--                            :dataItemList="i.dataItemList"></cardImage>-->
                  </div>
                  <div class="report-con" v-if="i.type == '4'">
                    <p class="report-title" data-v-ed148cca="">{{i.title}}</p>
                    <img src="@/assets/report/reportBg.png" alt="" />
                  </div>
                  <div v-if="i.type!=='3' && i.type!=='4' && i.type!=='7'">
                    <img :src="i.imageUrl?i.imageUrl:defaultImg" />
                  </div>
                  <div v-if="i.type==='7'">
                    <el-carousel
                      :interval="5000"
                      arrow="always"
                      :autoplay="false"
                      class="scroll-cons"
                      :class="i.refBusiList.length === 1 || i.refBusiList.length === 0 ? 'refBusiList-one-list' : ''"
                    >
                      <el-carousel-item v-for="(item, key) in i.refBusiList" :key="key">
                        <h3 style="font-size: 12px; text-align: left;">{{ item.busiName }}</h3>
                        <img
                          style="width: 50%;display: block;margin: 0 auto;max-width: 100%;"
                          v-bind:src="item?.pcSmallImgUrl || item.pcImgUrl"
                          alt=""
                          v-if="!!item.pcImgUrl && item.busiType === '1'"
                        />
                        <img v-if="item.busiType === '0' || !item.pcImgUrl" src="@/assets/report/defaultImg.png" alt="" />
                      </el-carousel-item>
                      <h3 style="font-size: 12px; text-align: left;" v-if="i.refBusiList.length===0"></h3>
                      <img v-if="i.refBusiList.length===0" src="@/assets/report/defaultImg.png" alt="" />
                    </el-carousel>
                  </div>
                </div>
                <div class="search-detail-list">
                  <div>
                    <el-link :style="i.type =='4' && 'cursor: default;'" :underline="false" @click="i.type !='4' && goToDetail(i)">
                      <span v-html="getQueryKey(i.title)"></span>
                    </el-link>
                    <el-tag type="primary" v-if="i.label" v-for="l in i.label.split(',')" v-html="getQueryKey(l)"></el-tag>
                    <!--
                    <el-tag effect="dark" type="primary" v-if="i.type==='2' && i.authFlag=='1'" class="subscribed-status">已订阅</el-tag>
-->
                  </div>
                  <div
                    class="table-desc"
                    v-if="i.type==='2'"
                    v-html="`${getLangLabel('DATA-SEARCH-0082')}:`+getQueryKey(i.tableNameEn,false)+`| ${getLangLabel('DATA-SEARCH-0083')}:`+getQueryKey(i.goodsCategory,false)"
                  ></div>
                  <div class="table-desc" v-html="getQueryKey(i.description)"></div>
                  <div class="table-desc desc1" v-if="i.caliber">
                    {{getLangLabel('DATA-MARKET-0084')}}：
                    <span v-html="getQueryKey(i.caliber)"></span>
                  </div>
                  <div class="table-desc desc2" v-if="i.type==='1'">
                    <!--                    <p><img src="../../../assets/images/tianhe/u320.svg" width="16" height="16" /><span>开发者</span><span>{{ i.dataOwner || '-' }}</span></p>
                    <p><img src="../../../assets/images/tianhe/u320.svg" width="16" height="16" /><span>owner</span><span>{{ i.dataOwner || '-' }}</span></p>-->
                  </div>
                  <div class="table-desc desc2" v-if="i.type==='2' || i.type==='3'">
                    <p>
                      <img src="../../../assets/images/tianhe/u320.svg" width="16" height="16" /><span>owner</span
                      ><span>{{ i.dataOwner || '-' }}</span>
                    </p>
                  </div>
                  <!-- <div class="table-desc desc2" v-if="i.type==='6'">
                    <p><img src="../../../assets/images/tianhe/u439.svg" width="16" height="16" /><span>来源</span><span>{{ i.dataOwner || '-' }}</span></p>
                  </div> -->
                  <div class="table-desc desc2" v-if="i.type==='5'">
                    <template v-if="i.refFormName">
                      <p>
                        <img src="../../../assets/images/tianhe/u396.svg" width="16" height="16" /><span>{{getLangLabel('DATA-MARKET-0085')}}</span
                        ><span
                          ><el-link
                            :underline="false"
                            type="primary"
                            @click="openReportUrl(i.refFormId)"
                            v-html="getQueryKey(i.refFormName)"
                          ></el-link
                        ></span>
                      </p>
                    </template>
                    <template v-if="i.publishTime">
                      <p>
                        <img src="../../../assets/images/tianhe/u289.svg" width="16" height="16" /><span>{{getLangLabel('DATA-MARKET-0086')}}</span
                        ><span>{{ i.publishTime }}</span>
                      </p>
                    </template>
                  </div>
                  <div v-if="!!(i.refCombinationList)" class="refCombination-list">
                    {{getLangLabel('DATA-SEARCH-0087')}}：
                    <ul>
                      <li v-for="refItem in i.refCombinationList" @click="jumpReportDetail(refItem)">{{refItem.combinationName}}</li>
                    </ul>
                  </div>
                  <div class="box-card-content-handle">
                    <!-- 0：全部；1：报表；2：商品；3：指标卡；4、报告；5、内容；6：应用-->
                    <el-link v-if="i.type=='1' && i.authFlag=='1'" :underline="false" type="primary" @click="visitReport(i)">
                      <img src="../../../assets/images/tianhe/u357.svg" height="20" width="20" />{{getLangLabel('DATA-MARKET-0015')}}
                    </el-link>
                    <el-link v-if="i.type=='7' && i.authFlag=='0'" :underline="false" type="primary" @click="visitCombination(i)">
                      <img src="../../../assets/images/tianhe/u357.svg" height="20" width="20" />{{getLangLabel('DATA-MARKET-0015')}}
                    </el-link>
                    <el-link v-if="i.type=='7' && i.authFlag=='1'" :underline="false" type="primary" @click="appendCombination(i)">
                      <img src="../../../assets/images/tianhe/u357.svg" height="20" width="20" />{{getLangLabel('RP0001-139')}}
                    </el-link>
                    <el-link v-if="i.type=='7' && i.authFlag=='2'" :underline="false" type="primary" @click="appendCombination(i)">
                      <img src="../../../assets/images/tianhe/u357.svg" height="20" width="20" />{{getLangLabel('DATA-COMMON-0095')}}
                    </el-link>
                    <!--                    <el-link v-if="i.type=='1'" :underline="false" type="primary" @click="visitReportDetail(i)">
                      <img src="../../../assets/images/tianhe/u378.svg" height="20" width="20" />查看详情
                    </el-link>-->
                    <!--                    <el-link v-if="i.type=='4' && i.authFlag=='0'" :underline="false" type="primary" @click="applyReport(i)">
                      <img src="../../../assets/images/tianhe/u323.svg" height="20" width="20" />申请报告
                    </el-link>-->
                    <el-link v-if="i.type=='4' && i.authFlag=='1'" :underline="false" type="primary" @click="goToReportDetail(i)">
                      <img src="../../../assets/images/tianhe/u357.svg" height="20" width="20" />{{getLangLabel('DATA-MARKET-0016')}}
                    </el-link>
                    <el-link v-if="i.type=='3' && i.authFlag=='0'" :underline="false" type="primary" @click="reqService(i)">
                      <img src="../../../assets/images/tianhe/u323.svg" height="20" width="20" />{{getLangLabel('DATA-MARKET-0036')}}
                    </el-link>
                    <el-link v-if="i.type=='3'" :underline="false" type="primary" @click="goToIndexDetail(i,'1')">
                      <img src="../../../assets/images/tianhe/u378.svg" height="20" width="20" />{{getLangLabel('DATA-SEARCH-0088')}}
                    </el-link>
                    <el-link v-if="i.type=='2' && i.authFlag=='0'" :underline="false" type="primary" @click="applyGood(i)">
                      <img src="../../../assets/images/tianhe/u323.svg" height="20" width="20" />{{getLangLabel('DATA-SEARCH-0089')}}
                    </el-link>
                    <el-link v-if="i.type=='2'" :underline="false" type="primary" @click="viewGood(i,'1')">
                      <img src="../../../assets/images/tianhe/u378.svg" height="20" width="20" />{{getLangLabel('DATA-MARKET-0014')}}
                    </el-link>
                    <el-link v-if="i.type=='6'" type="primary" :underline="false" @click="toApp(i)">
                      <img src="../../../assets/images/tianhe/u434.svg" width="20" height="20" />{{getLangLabel('DATA-SEARCH-0090')}}
                    </el-link>
                  </div>
                </div>
              </div>
            </el-card>
            <div v-if="!i.loading && i.data?.length===0" style="text-align: center" class="empty-no-data">
              {{getLangLabel('DATA-SEARCH-0091')}}
            </div>
            <div v-if="!i.loading && (i.pageData?.length>0 && i.pageData?.length===i.data?.length)" class="no-more">
              <span>———</span>{{getLangLabel('DATA-SEARCH-0091')}}<span>———</span>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    <!--    报告申请-->
    <el-dialog
      v-model="applyVisible"
      @close="cancel"
      title="订阅申请"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
      width="500px"
    >
      <el-form>
        <el-form-item label="报告名称" class="mar-r-0">
          <el-input v-model="reportInfo.title" disabled></el-input>
        </el-form-item>
        <el-form-item label="申请说明" class="mar-r-0" required>
          <el-input
            v-model="applyDesc"
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 8 }"
            maxlength="200"
            show-word-limit
            placeholder="请输入"
            clearable
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取消</el-button>
          <el-button type="primary" @click="submitForm">提交申请 </el-button>
        </div>
      </template>
    </el-dialog>
    <!--    指标卡申请-->
    <el-dialog
      v-model="applyIndexVisible"
      @close="unReqService"
      title="订阅申请"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
      width="500px"
    >
      <el-form>
        <el-form-item label="指标卡名称" class="mar-r-0">
          <el-input v-model="indexInfo.name" disabled></el-input>
        </el-form-item>
        <el-form-item label="申请说明" class="mar-r-0" required>
          <el-input
            v-model="indexApplyDesc"
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 8 }"
            maxlength="200"
            show-word-limit
            placeholder="请输入"
            clearable
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="unReqService">取消</el-button>
          <el-button type="primary" @click="submitIndexForm">提交申请 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import cardImage from '@/components/dataIndex/components/cardImage.vue';
import {Edit, View} from '@element-plus/icons-vue'
import {getCardList, subIndex, subReport, getCardListTwo} from "@/api/dataMarket/dataMarket";
import {overallSearch} from "@/api/system/home";
import {ComponentInternalInstance, ref} from "vue";
import {useGenerateDetailUrl} from "@/hooks/useContent";
import {getToken} from "@/utils/auth";
import defaultImg from '@/assets/report/defaultImg.png';
import goInto from '@/assets/report/goInto.png';
import {encrypt} from "@/utils/jsencrypt";
import {openWindowInBrowser} from "@/utils";
import useLanguage from "@/configs/language";
import { addSearchStatistics} from "@/api/marketManage/marketManage";
const { getLangLabel } = useLanguage();
const router = useRouter()
const route = useRoute()
const queryKey = ref(route.query.queryKey || '');

function applyGood(info) {
  window.open(info.applyGoodsUrl + getToken(), '_blank');
}
function viewGood(info,opType) {
  if('1' == opType){
    console.log('查看商品====viewGood', info);
    //记录操作日志
    addSearchStatistics({busiType:'2',opType:'1',busiId:info.id})
  }
  window.open(info.detailPageUrl + getToken(), '_blank');
}

router.replace({query: {}});
let queryKeyStr = '';
const activeName = ref('0')
const options = ref([]);
const dataRef = ref(null);
const loading = ref(false);
const lang = localStorage.getItem('userLang')||'zh-cn';
const getQueryKey = (text,sub=true) => {
  if (!text) {
    return '';
  }

  const value = queryKeyStr;

  if (text.length >= 50 && sub) {
    return text.substring(0, 50).replace(new RegExp(value, 'gi'), '<span style="color: red;background-color: yellow">' + value + '</span>') + '...';
  }
  //先截取text中queryKey前后30个字符
  if(text > 30){
    text = text.substring(text.indexOf(value) - 15, text.indexOf(value) + 15);
  }
  //将text中包含queryKey的替换成<span style="color: red">queryKey</span>
  return text.replace(new RegExp(value, 'gi'), '<span style="color: red;background-color: yellow">' + value + '</span>');
};

function toApp(into) {
  window.open(into.applyUrl, '_blank')
}
function openRefStatement(info) {
  window.open(info.refFormUrl, '_blank')
}
//查询指标项
getCardListTwo({"type": "function,function1"}).then((res) => {
  if(lang == 'en'){
    options.value = res.data.map(item => {
      return {
        id: item.id,
        name: item.englishName // 使用 englishName 作为新的 name
      };
    });
  }else {
    options.value = res.data;
  }

  // 添加"全部"选项 - Add "All" option
  options.value.unshift({id: '0', name: `${getLangLabel('DATA-MARKET-0008')}`});

  // 重新排列选项顺序 - Rearrange option order
  const lastItem = options.value.pop();
  options.value.splice(1, 0, lastItem);

  // 执行初始查询 - Execute initial query
  queryData();
});

/**
 * 测试数据对象 - Test data object
 * 用于开发调试的示例数据 - Sample data for development and debugging
 */
const obj = {
  type: '1',//0：全部；1：报表；2：商品；3：指标卡；4、报告；5、内容；6：应用
  title: '光伏采购计划分析报表',
  label: '人力,薪资',
  description: '具备N型电池高转换效率、高双面率、低温度系数、低衰减等优良特性，同时基于先进的210产品技术平台。将为公司带来新的收入增长点，促进公司营收新突破',
  authFlag: '1',
  caliber: '口径内容展示区域文本信息',
  refFormUrl: 'https://www.baidu.com',//关联报表url - Reference report url
  imageUrl: 'https://ts1.cn.mm.bing.net/th/id/R-C.57384e4c2dd256a755578f00845e60af?rik=uy9%2bvT4%2b7Rur%2fA&riu=http%3a%2f%2fimg06file.tooopen.com%2fimages%2f20171224%2ftooopen_sy_231021357463.jpg&ehk=whpCWn%2byPBvtGi1%2boY1sEBq%2frEUaP6w2N5bnBQsLWdo%3d&risl=&pid=ImgRaw&r=0',
  subTitle: '子标题,公司收入新的增长点',
  activityColumnName: '资讯内容-数据运营',
};

// 码表和数据的对应关系 - Code table and data correspondence
// {码表:数据} - {Code table: data}
// 0：全部；1：报表；2：商品；3：指标卡；4、报告；5、内容；6：应用, 7组合
const relation = {'0': '0', '1': '1', '2': '2', '4': '4', '3': '3', '7':'7'};

/**
 * 查询数据函数 - Query data function
 * 根据当前激活的标签页和搜索关键词查询数据 - Query data based on currently active tab and search keyword
 */
const queryData = () => {
  const _activeName = activeName.value;
  let find = options.value.find((item) => item.id == _activeName);
  find.loading = true;
  loading.value = true

  overallSearch({keyword: queryKey.value, type: relation[activeName.value]}).then((res) => {
    queryKeyStr = queryKey.value;
    options.value.forEach((item) => {
      if (item.id == _activeName) {
        item.data = (item.data ?? []).concat(res.data);
        item.pageData = item.data.slice(0, 20);
        item.keyword = queryKey.value;
      }
    })
  }).finally(() => {
    loading.value = false
    find.loading = false;
  })
}

/**
 * 加载更多数据函数 - Load more data function
 * 实现无限滚动加载更多数据 - Implement infinite scroll to load more data
 */
const loadMord = () => {
  options.value.forEach((item) => {
    if (item.id == activeName.value) {
      if (item.pageData.length === item.data.length) {
        return;
      }
      if (item.pageData.length < item.data.length) {
        item.pageData = item.pageData.concat(item.data.slice(item.pageData.length, item.pageData.length + 20));
      }
    }
  })
}

/**
 * 标签页切换处理函数 - Tab change handler function
 * 处理标签页切换时的逻辑 - Handle logic when switching tabs
 * @param {string} tab - 切换到的标签页 - Tab to switch to
 * @param {Event} event - 事件对象 - Event object
 */
const handleClickTab = (tab, event) => {
  let find = options.value.find(i => i.id == activeName.value);
  if (find.loading) {
    return;
  }
  if ((find.keyword ?? '') != queryKey.value) {
    handleQuery();
  }
  if ((find.keyword ?? '') === queryKey.value && (find.data ?? []).length === 0) {
    handleQuery();
  }
}

/**
 * 搜索处理函数 - Search handler function
 * 处理搜索操作，清空当前数据并重新查询 - Handle search operation, clear current data and requery
 */
const handleQuery = () => {
  // 清空当前数据 - Clear current data
  options.value.forEach((item) => {
    if (item.id == activeName.value) {
      item.data = [];
      item.pageData = [];
    }
  });
  // 重新查询数据 - Requery data
  queryData();
}

/**
 * 跳转详情页面函数 - Jump to detail page function
 * 根据内容类型跳转到对应的详情页面 - Jump to corresponding detail page based on content type
 * @param {Object} item - 内容项 - Content item
 */
const goToDetail = (item) => {
  // 记录操作日志 - Record operation log
  addSearchStatistics({busiType:item.type,opType:'0',busiId:item.id})

  if (item.type == '1') {
    visitReportDetail(item);
  }
  if (item.type == '2') {
    viewGood(item,'2');
  }
  if (item.type == '3') {
    goToIndexDetail(item,'2');
  }
  if (item.type == '4') {
    goToReportDetail(item);
  }
  if (item.type == '5') {
    goToContentDetail(item);
  }
  if (item.type == '6') {
    toApp(item);
  }
  if(item.type == '7') {
    goToCombinationDetail(item);
  }
}

/**
 * 跳转组合详情
 * @param item
 */
const goToCombinationDetail = (item: any) => {
  const { langConfigId, langType } = item;
  const href = router.resolve({
    path: '/combinationDetails',
    query: { langConfigId: langConfigId,from:'search',langType,opType:'0'},
  }).href;
  window.open(href, "_blank");
}

/**
 * 打开报表URL函数 - Open report URL function
 * @param {string} id - 报表ID - Report ID
 */
const openReportUrl = (id) => {
  const href = router.resolve({
    path: '/subscription/detail',
    query: { id: id, pageType: 'market' },
  }).href;
  window.open(href, "_blank");
}

/**
 * 访问报表详情函数 - Visit report detail function
 * @param {Object} item - 报表信息 - Report information
 */
const visitReportDetail = (item) => {
  const href = router.resolve({
    path: '/subscription/detail'
  }).href;
  window.open(href+'?id=' + item.langConfigId + '&pageType=market&opType=0', '_blank')
}

/**
 * 访问报表函数 - Visit report function
 * 访问报表内容 - Visit report content
 * @param {Object} item - 报表信息 - Report information
 */
const visitReport = (item) => {
  const params:any = encrypt(JSON.stringify({ id: item.langConfigId+'',path:'1'}));
  const href = router.resolve({
    path: `/subscription/redirect-report`,
    query: { p: params}
  }).href;
  window.open(href, "_blank");
}

/**
 * 访问组合详情
 * @param item 组合信息
 */
const visitCombination = (data: any) => {
  const findData = data.refBusiList.filter(item => item.authFlag === '2')[0]
  if (!findData) {
    return
  }

  if(findData.busiType === '1') {
    const params: any = encrypt(JSON.stringify({ id: findData.langConfigId + '', langType: findData.langType }));
    const href = router.resolve({
      path: `/subscription/redirect-report`,
      query: { p: params }
    }).href;
    window.open(href, "_blank");
  } else if(findData.busiType === '0') {
    const { busiId, cycleId, cycleValue, langConfigId, langType} = findData;

    // 加密参数并打开报告
    const params = encrypt(JSON.stringify({
      reportId: busiId,
      cycleId: cycleId,
      cycleValue: cycleValue,
      langConfigId: langConfigId,
      queryType: '1',
      langType: langType,
      saveType: 'see',
      form: 'dataMark'
    }));
    const href = router.resolve({
      path: `/viewReport/see`,
      query: { p: params}
    }).href;
    window.open(href, "_blank");
  }
}

/**
 * 追加权限
 * @param data 组合详情
 */
const appendCombination = (data: any) => {
  const href = router.resolve({
    path: `/system/combinationSub`,
    query: {
      langConfigId: data.langConfigId,
      combinationName: data.title
    }
  }).href;
  window.open(href, "_blank");
}

/**
 * 申请报告相关变量 - Report application related variables
 */
const applyVisible = ref(false);
const reportInfo = ref<any>({});
const applyDesc = ref('');

/**
 * 申请报告函数 - Apply report function
 * @param {Object} info - 报告信息 - Report information
 */
const applyReport = (info: any) => {
  reportInfo.value = info;
  applyVisible.value = true;
}

/**
 * 取消申请函数 - Cancel application function
 */
const cancel = () => {
  reportInfo.value = {};
  applyVisible.value = false;
  applyDesc.value = ''
}

/**
 * 获取当前组件实例 - Get current component instance
 */
const {proxy} = getCurrentInstance() as ComponentInternalInstance;

/**
 * 提交表单函数 - Submit form function
 * 提交报告申请表单 - Submit report application form
 */
const submitForm = async () => {
  if (applyDesc.value == '') {
    proxy?.$modal.msgError("请输入申请说明");
    return;
  }

  // 调用提交订阅申请接口 - Call submit subscription application interface
  let params = {
    reportId: reportInfo.id,
    applyDesc: applyDesc.value
  };
  const result = await subReport(params);
  if (result.code == 200) {
    proxy?.$modal.msgSuccess('提交申请成功！');
    cancel();
  }
}

/**
 * 跳转到报告详情页函数 - Jump to report detail page function
 * @param {Object} info - 报告信息 - Report information
 */
const goToReportDetail = (info: any) => {
  const {id: reportId, cycleId, cycleValue, langType, langConfigId} = info;
  const href = router.resolve({
    path: '/viewReport/see',
    query: {p: encrypt(JSON.stringify({reportId: reportId,
      cycleId: cycleId,
      queryType: '1',
      cycleValue: cycleValue,
      langType: langType,
      langConfigId,
      saveType: 'see'}))}
  }).href;
  window.open(href, "_blank");
}

/**
 * 申请指标卡相关变量 - Indicator card application related variables
 */
const applyIndexVisible = ref(false);
const indexInfo = ref<any>({});
const indexApplyDesc = ref('');

/**
 * 申请服务函数 - Apply service function
 * @param {Object} info - 服务信息 - Service information
 */
const reqService = info => {
  const {id, langConfigId, title} = info
  indexInfo.value.id = langConfigId
  indexInfo.value.name = title
  applyIndexVisible.value = true
}

/**
 * 取消申请服务函数 - Cancel apply service function
 */
const unReqService = () => {
  indexInfo.value = {};
  indexApplyDesc.value = ''
  applyIndexVisible.value = false
}

/**
 * 提交指标卡申请表单函数 - Submit indicator card application form function
 */
const submitIndexForm = async () => {
  if (indexApplyDesc.value == '') {
    ElMessage.info('请输入申请说明');
    return;
  }

  // 调用提交订阅申请接口 - Call submit subscription application interface
  let params = {
    indexLangConfigId: indexInfo.value.id,
    applyDesc: indexApplyDesc.value
  };
  const result = await subIndex(params);
  if (result.code == 200) {
    // 判断是否为应用域负责人自动开通权限的情况（msg为1表示已自动开通）
    if (result.msg == 1 || result.msg == '1') {
      // 弹出提示框告知用户已自动开通权限
      ElMessageBox.alert('您是该应用域负责人，已为您自动开通该应用访问权限！', '申请结果通知', {
        confirmButtonText: '确定',
        callback: () => {
          unReqService();
          // 刷新页面
          window.location.reload();
        }
      });
    } else if (result.msg === 2 || result.msg === '2') {
      ElMessageBox.alert('您的申请已提交，请耐心等待审核结果！', '申请结果通知', {
        confirmButtonText: '确定',
        callback: () => {
          unReqService();
          // 刷新页面
          window.location.reload();
        }
      });
    } else {
      ElMessage.success('操作成功');
      unReqService();
    }
  }
}

/**
 * 跳转到指标卡详情页函数 - Jump to indicator card detail page function
 * @param {Object} info - 指标卡信息 - Indicator card information
 * @param {string} opType - 操作类型 - Operation type
 */
const goToIndexDetail = (info: any,opType?: string) => {
  // 记录操作日志 - Record operation log
  if('1' == opType){
    // 记录操作日志 - Record operation log
    addSearchStatistics({busiType:'3',opType:'1',busiId:info.id})
  }

  const {id, langConfigId,langType} = info;
  const href = router.resolve({
    path: '/index/detail',
    query: {id: id, from: 'stationSearch',langConfigId:langConfigId,langType:langType},
  }).href;

  // 打开新的页面到href这个页面 - Open new page to href
  window.open(href, "_blank");
};

/**
 * 跳转到内容详情页函数 - Jump to content detail page function
 * @param {Object} param - 内容信息 - Content information
 */
const goToContentDetail = ({activityType, id}) => {
  const url = useGenerateDetailUrl(Number(activityType), id,'0')
  let _newUrl = window.location.href.replace(/\/station-search/,'')
  window.open(`${_newUrl}${url}`,"_blank")
}

/**
 * 跳转到报表详情函数 - Jump to report detail function
 * @param {Object} item - 报表信息 - Report information
 */
const jumpReportDetail=(item)=>{
  openWindowInBrowser('/combinationDetails?langConfigId='+item.langConfigId+'&from=marketCombination'+'&opType=0'+'&langType='+item.langType)
}

/**
 * 获取卡片类型函数 - Get card type function
 * 获取搜索内容的类型名称 - Get search content type name
 * @param {Object} info - 内容信息 - Content information
 * @returns {string} 类型名称 - Type name
 */
const getCardType=(info:any)=>{
  const foundItem = options.value.find(item => item.id == info.type);
  return foundItem?.name; // 如果找到返回name，否则返回undefined - Return name if found, otherwise return undefined
}

/**
 * 组件挂载时执行的生命周期钩子 - Component mounted lifecycle hook
 * 设置页面标题 - Set page title
 */
onMounted(()=>{
  document.title = getLangLabel('DATA-MENU-04');
})
</script>

<style scoped lang="scss">
/**
 * 样式导入 - Style Imports
 */
@import '@/assets/styles/variables.module.scss';

/**
 * 内容类型标签样式 - Content Type Label Styles
 */
.type-text{
  position: absolute;
  right: 20px;
  top:0;
  padding: 4px 16px;
  border: none;
  border-radius: 0 0 4px 4px;
  font-size: 13px;
  font-weight: 600;
  font-family: 'PingFangSC-Regular', 'PingFang SC';

  // 报表类型样式 - Report type style
  &.type-text-1{
    background: linear-gradient(270deg, rgba(85, 135, 255, 1) 0%, rgba(85, 135, 255, 1) 0%, rgba(30, 98, 255, 1) 100%, rgba(30, 98, 255, 1) 100%);
    color: #fff;
  }

  // 商品类型样式 - Product type style
  &.type-text-2{
    background: linear-gradient(270deg, rgba(85, 135, 255, 1) 0%, rgba(85, 135, 255, 1) 0%, rgba(30, 98, 255, 1) 100%, rgba(30, 98, 255, 1) 100%);
    color: #fff;
  }

  // 指标卡类型样式 - Indicator card type style
  &.type-text-3{
    background: linear-gradient(270deg, rgba(85, 135, 255, 1) 0%, rgba(85, 135, 255, 1) 0%, rgba(30, 98, 255, 1) 100%, rgba(30, 98, 255, 1) 100%);
    color: #fff;
  }

  // 报告类型样式 - Report type style
  &.type-text-4{
    background: linear-gradient(270deg, rgba(85, 135, 255, 1) 0%, rgba(85, 135, 255, 1) 0%, rgba(30, 98, 255, 1) 100%, rgba(30, 98, 255, 1) 100%);
    color: #fff;
  }

  // 内容类型样式 - Content type style
  &.type-text-5{
    background: linear-gradient(90deg, rgba(255, 106, 84, 1) 0%, rgba(255, 106, 84, 1) 2%, rgba(255, 173, 122, 1) 100%, rgba(255, 173, 122, 1) 100%);
    color: #fff;
  }

  // 应用类型样式 - Application type style
  &.type-text-6{
    background: linear-gradient(270deg, rgba(85, 135, 255, 1) 0%, rgba(85, 135, 255, 1) 0%, rgba(30, 98, 255, 1) 100%, rgba(30, 98, 255, 1) 100%);
    color: #fff;
  }

  // 应用类型样式 - Combination type style
  &.type-text-7{
    background: linear-gradient(270deg, rgba(85, 135, 255, 1) 0%, rgba(85, 135, 255, 1) 0%, rgba(30, 98, 255, 1) 100%, rgba(30, 98, 255, 1) 100%);
    color: #fff;
  }
}

.refBusiList-one-list {
  :deep(.el-carousel__arrow) {
    display: none;
  }
}

// 轮播图样式
.scroll-cons {
  height: 100%;

  h3 {
    height: 12px;
    margin-bottom: 6px;
    font-size: 12px;
    color: #333;
    font-weight: normal
  }

  :deep(.el-carousel__arrow--left) {
    left: 0;
  }

  :deep(.el-carousel__indicators) {
    display: none;
  }

  :deep(.el-carousel__arrow--right) {
    right: 0;
  }

  img {
    //width: 100%;
    //height: calc(100% - 40px);
    //object-fit: contain;
    border-radius: 15px;
  }
}

/**
 * 搜索输入框样式 - Search Input Styles
 */
.station-search-input{
  :deep(.el-input-group__append){
    min-width: 160px;
    height: 56px;
    padding: 0;
    color: #fff;
    font-size: 16px;
    background: var(--el-color-primary) url('../../../assets/images/icon_search.svg') 40px center no-repeat;
    background-size: 18px 18px;
    border-top-right-radius: 5px;
    border-bottom-right-radius: 5px;

    button{
      width: 100%;
      height: 100%;
    }
  }
}

/**
 * 搜索容器样式 - Search Container Styles
 */
.search-all-con{
  // 标签页项样式 - Tab item styles
  :deep(.el-tabs__item){
    padding:28px 20px!important;
    font-size: 16px;
    color: #333;

    &:hover{
      color: var(--el-color-primary);
    }
  }

  // 隐藏激活栏 - Hide active bar
  :deep(.el-tabs__active-bar){
    display: none;
  }

  // 标签页头部样式 - Tab header styles
  :deep(.el-tabs__header) {
    background: #fff;
  }

  // 标签页导航样式 - Tab navigation styles
  :deep(.el-tabs__nav){
    padding:0;
  }

  // 导航分割线样式 - Navigation divider style
  :deep(.el-tabs__nav-wrap:after){
    height: 1px;
    background: #eaebef;
  }

  // 激活标签页样式 - Active tab style
  :deep(.el-tabs__item.is-active){
    background: url("../../../assets/images/tab_selected_bg.png") left top no-repeat;
    background-size: 100% 100%;
    color: var(--el-color-primary);
  }
}

/**
 * 订阅状态容器样式 - Subscribed Status Container Styles
 */
.subscribed {
  display: flex;
  align-items: center;
  position: relative;
  border: 1px solid #efeeee;
  border-radius: 5px;

  .subscribed-status{
    position: absolute;
    height: 64px;
    width: 64px;
    right: -5px;
    top: -2px;
    background-size: 100% 100%;
    text-indent: -5000px;
  }
}

/**
 * 页面标题样式 - Page Title Styles
 */
.station-search-title {
  margin-top: 40px;
  font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC', sans-serif;
  font-weight: 500;
  font-size: 36px;
  color: #000000;
}

/**
 * 搜索区域样式 - Search Area Styles
 */
.station-search-search {
  margin-bottom: 40px;
  margin-top: 5px;
}

/**
 * 搜索结果卡片样式 - Search Result Card Styles
 */
.station-search-box-card {
  position: relative;
  margin-bottom: 10px;
  background: url(../../../assets/images/tianhe/u278.png) no-repeat;
  background-size: 100% 100%;

  // 鼠标悬停效果 - Mouse hover effect
  &:hover {
    background: url(../../../assets/images/tianhe/u278_mouseOver.png) no-repeat;
    background-size: 105% 150%;
    background-position: -30px;
  }

  // 卡片主体样式 - Card body style
  :deep(.el-card__body) {
    height: 100%;
    padding: 20px !important;
  }

  // 卡片内容容器样式 - Card content container style
  .box-card-content {
    display: flex;
    gap: 40px;

    .subscribed {
      >div {
        width: 200px;
        height: 130px;
        object-fit: scale-down;

        >img {
          height: 100%;
          width: 100%;
          border-radius: 6px;
          object-fit: contain;
        }
      }
    }
  }

  // 操作按钮区域样式 - Action button area style
  .box-card-content-handle {
    position: absolute;
    bottom: 20px;
    right: 20px;

    .el-link {
      margin-left: 10px;
      line-height: 20px;
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: var(--el-color-primary);

      :deep(.el-link__inner) {
        display: flex;
        gap: 6px;
      }
    }
  }
}

/**
 * 卡片信息容器样式 - Card Info Container Styles
 */
.card-box-info{
  height: 100%;
  width: 100%;
  margin: 0;

  .card-item{
    transform: scale(0.75);
  }

  h4{
    margin:15px 0 0 15px;
    color: var(--el-color-primary);
    font-weight: bold;
  }
}

/**
 * 搜索详情列表样式 - Search Detail List Styles
 */
.search-detail-list {
  .el-link {
    line-height: 26px;
    font-size: 18px;
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
    font-weight: 500;
    color: #171a1d;
  }

  // 标签样式 - Tag styles
  .el-tag.el-tag--primary {
    height: 20px;
    margin-left: 6px;
    border: none;
    background-color: var(--el-color-bg-light);
    font-size: 12px;

    &:first-of-type {
      margin-left: 12px;
    }
  }

  // 订阅状态样式 - Subscribed status style
  :deep(.subscribed-status){
    margin-left: 10px;
  }

  // 表格描述样式 - Table description style
  .table-desc {
    height: 20px;
    margin: 20px 0;
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-weight: 400;
    font-size: 14px;
    color: #171a1d;

    &.desc1 {
      color: rgba(23, 26, 29, 0.6);
    }

    &.desc2 {
      margin-bottom: 0;
      display: flex;
      align-items: center;
      gap: 10px;

      >p {
        margin: 0;

        >span {
          margin-left: 6px;
          font-size: 12px;
          font-family: 'PingFangSC-Regular', 'PingFang SC';
          font-weight: 500;
          color: #333;

          &:first-of-type {
            color: rgba(23, 26, 29, 0.6);
          }
        }

        >img {
          margin-top: -2px;
        }

        .el-link {
          text-decoration: underline;
          font-size: 12px;
          color: var(--el-color-primary);
        }
      }
    }
  }
}

/**
 * 报告容器样式 - Report Container Styles
 */
.report-con{
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;

  .report-title{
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
    font-size: 12px;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-all;
    padding: 0 10px;
    text-align: center;
  }
}

/**
 * 空数据提示样式 - Empty Data Hint Styles
 */
.empty-no-data{
  background: url("../../../assets/images/tianhe/nodata.png") center top no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 230px;
}

/**
 * 没有更多数据样式 - No More Data Styles
 */
.no-more {
  width: 400px;
  margin: 20px auto !important;
  text-align: center;
  color: #171a1d99;

  >span {
    margin: 0 16px;
    color: #dcdfe6;
  }
}

/**
 * 关联组合列表样式 - Reference Combination List Styles
 */
.refCombination-list{
  display: flex;
  align-items: center;
  font-size: 12px;
  margin-top: 10px;

  ul{
    display: flex;
    align-items: center;
    margin-bottom: 0;

    li{
      color: var(--el-color-primary);
      text-decoration:underline;
      cursor: pointer;
      margin-right: 10px;
    }
  }
}
</style>
