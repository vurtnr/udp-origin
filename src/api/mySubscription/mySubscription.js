import request from '@/utils/request';

/*我的订阅*/

export function getTagList(params) {
  return request({
    url: `dataProduct/dgCategory/selectApplyDgCategoryTags`,
    method: 'get',
    params: params
  });
}
export function getApplyCategoryLevelList(params) {
  return request({
    url: `dataProduct/dgCategory/selectApplyDgCategoryTagsLevel`,
    method: 'get',
    params: params
  });
}

export function listSubscribeDgCategoryTag(params) {
  return request({
    url: `dataProduct/dgCategory/listSubscribeDgCategoryTag`,
    method: 'get',
    params: params
  });
}

export function getCategoryList(params) {
  return request({
    url: `dataProduct/dgCategory/treeCategoryByParentId`,
    method: 'get',
    params: params
  });
}
export function getMySubReportList(params) {
  return request({
    url: `dataProduct/dgService/mySubReportlist`,
    method: 'get',
    params: params
  });
}

export function getMySubReportListLang(params) {
  return request({
    url: `dataProduct/dgService/mySubReportlistLang`,
    method: 'get',
    params: params
  });
}

export function queryOnlineReportApi(params) {
  return request({
    url: `dataProduct/dgService/onlineReportlist`,
    method: 'get',
    params: params
  });
}

//指标卡配置报表弹窗报表列表-多语言
export function queryOnlineReportApiLang(params) {
  return request({
    url: `dataProduct/dgService/onlineReportListLang`,
    method: 'get',
    params: params
  });
}


export function QueryGoodCardList(params) {
  return request({
    url: `dataProduct/udpTianjiData/getDataGoodsList`,
    method: 'get',
    params: params
  });
}
export function getJdbcInfo(params) {
  return request({
    url: `dataProduct/udpTianjiData/userJdbcInfo`,
    method: 'get',
    params: params
  });
}

export function listMarketCategory(params) {
  return request({
    url: `dataProduct/dgCategory/listMarketDgCategoryTag`,
    method: 'get',
    params: params
  });
}

//多语言的标签分类
export function listMarketCategoryLang(params) {
  return request({
    url: `dataProduct/dgCategory/listOnlineDgCategoryTag`,
    method: 'get',
    params: params
  });
}
