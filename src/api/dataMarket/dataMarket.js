import request from '@/utils/request';

/*我的订阅*/

export function getSslfAddress(params) {
  return request({
    url: `dataProduct/dgService/ssdcpPlatformAddress`,
    method: 'get',
    params: params
  });
}
export function getTagList(params) {
  return request({
    url: `dataProduct/dgCategory/selectAuthDgCategoryTags`,
    method: 'get',
    params: params
  });
}

export function getCategoryLevelList(params) {
  return request({
    url: `dataProduct/dgCategory/selectAuthDgCategoryTagsLevel`,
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
export function listMarketCategoryNew(params) {
  return request({
    url: `dataProduct/dgCategory/listMarketDgCategoryTagNewLang`,
    method: 'get',
    params: params
  });
}
export function getShowServiceList(params) {
  return request({
    url: `dataProduct/dgService/showServiceListLang`,
    method: 'get',
    params: params
  });
}

export function getCardList(params) {
  return request({
    url: `dataProduct/functionDict/list`,
    method: 'get',
    params: params
  });
}

export function getCardListTwo(params) {
  return request({
    url: `dataProduct/functionDict/listTwo`,
    method: 'get',
    params: params
  });
}

export function getApplicationList(params) {
  return request({
    url: `dataProduct/udpDataApply/list`,
    method: 'get',
    params: params
  });
}
export function subReport(data) {
  return request({
    url: `dataProduct/udpReport/subReport`,
    method: 'post',
    data: data
  });
}
export function subService(data) {
  return request({
    url: `dataProduct/dgService/subService`,
    method: 'post',
    data: data
  });
}
export function subIndex(data) {
  return request({
    url: `dataProduct/udpIndexNew/subIndex`,
    method: 'post',
    data: data
  });
}

// 检查用户是否为指标卡应用域负责人
export function checkIndexSuperior(data) {
  return request({
    url: `dataProduct/udpIndexNew/checkIndexSuperior`,
    method: 'post',
    data: data
  });
}

export function UpdateCollect(data) {
  return request({
    url: `dataProduct/udpCollectInfo/collect`,
    method: 'post',
    data: data
  });
}

// 查询指标关联得报表信息
export function getListRefForm(params) {
  return request({
    url: `dataProduct/udpIndexNew/listRefForm`,
    method: 'get',
    params: params
  });
}

// 查询指标卡关联的指标卡信息
export function getListRefCard(params) {
  return request({
    url: `dataProduct/udpIndexNew/listRefCard`,
    method: 'get',
    params: params
  });
}

export function getServRefCard(params) {
  return request({
    url: `dataProduct/dgService/listRefIndexCard`,
    method: 'get',
    params: params
  });
}

//保存操作日志
export function saveMarketVisitLog(data) {
  return request({
    url: `dataProduct/udpVisitLog/saveMarketVisitLog`,
    method: 'post',
    data: data
  });
}

//查询操作日志
export function getMarketVisitLog(params) {
  return request({
    url: `dataProduct/udpVisitLog/getMarketVisitLog`,
    method: 'get',
    params: params
  });
}


export function checkYongHongAuthFlag(data) {
  return request({
    url: `dataProduct/udpIndexNew/checkYongHongAuthFlag`,
    method: 'post',
    data: data
  });
}
