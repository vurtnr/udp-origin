import request from '@/utils/request';

//查询业务标签、组织标签下拉选
export function GetUdpCategoryTree(params) {
  return request({
    url: `dataProduct/dgCategory/dgcategoryTreeLang`,
    method: 'get',
    params
  });
}
export function getUdpIndexCategoryList(params) {
  return request({
    url: `dataProduct/udpIndexCategory/indexCategoryTree`,
    method: 'get',
    params
  });
}

export function getApproveSubReport(data) {
  return request({
    url: `dataProduct/udpReport/approveSubReport`,
    method: 'post',
    data: data
  });
}
export function changeSubReportStatus(data) {
  return request({
    url: `dataProduct/udpReport/changeSubReportStatus`,
    method: 'post',
    data: data
  });
}

//查询标签根节点
export function GetRootUdpCategory() {
  return request({
    url: `dataProduct/udpCategory/listRootUdpCategory`,
    method: 'get'
  });
}

//查询根节点下层级关系
export function GetUdpCategoryByLevel(params) {
  return request({
    url: `dataProduct/udpCategory/listUdpCategoryByLevel`,
    method: 'get',
    params
  });
}

//查询我发布的报告列表
export function GetMyCreateReport(params) {
  return request({
    url: `dataProduct/udpReport/listMyCreateReport`,
    method: 'get',
    params
  });
}

//获取报告管理列表的多语言版本
export function GetMyCreateReportLang(params) {
  return request({
    url: `dataProduct/udpReport/listMyCreateReportLang`,
    method: 'get',
    params
  });
}

//查询我订阅的报告列表
export function GetMySubscribeReport(params) {
  return request({
    url: `dataProduct/udpReport/listSubscribeReport`,
    method: 'get',
    params
  });
}

//更新报告基本信息
export function updateReportBasicInfo(data = {}) {
  return request({
    url: `dataProduct/udpReport/updateReportBasicInfo`,
    method: 'post',
    data: data
  });
}

//更新报告基本信息
export function updateReportBasicInfoLang(data = {}) {
  return request({
    url: `dataProduct/udpReport/updateReportBasicInfoLang`,
    method: 'post',
    data: data
  });
}

//保存报告基本信息
export function saveReportBasicInfo(data = {}) {
  return request({
    url: `dataProduct/udpReport/saveReportBasicInfo`,
    method: 'post',
    data: data
  });
}

//保存报告基本信息的多语言版本
export function saveReportBasicInfoLang(data = {}) {
  return request({
    url: `dataProduct/udpReport/saveReportBasicInfoLang`,
    method: 'post',
    data: data
  });
}

//上架或下架报告
export function onlineOrOffReport(data = {}) {
  return request({
    url: `dataProduct/udpReport/onlineOrOffReport`,
    method: 'post',
    data: data
  });
}

//报告上架或者下架的多语言版本
export function onlineOrOffReportLang(data = {}) {
  return request({
    url: `dataProduct/udpReport/onlineOrOffReportLang`,
    method: 'post',
    data: data
  });
}

//删除报告
export function delReport(data = {}) {
  return request({
    url: `dataProduct/udpReport/delReport`,
    method: 'post',
    data: data
  });
}

//删除报告的多语言版本
export function delReportLang(data = {}) {
  return request({
    url: `dataProduct/udpReport/delReportLang`,
    method: 'post',
    data: data
  });
}

export function queryServiceTagList(params) {
  return request({
    url: `dataProduct/dgCategory/dgcategoryTreeLang`,
    method: 'get',
    params: params
  });
}
export function offLineLang(data = {}) {
  return request({
    url: `dataProduct/udpReport/confirmServiceLang`,
    method: 'post',
    data: data
  });
}

export function queryIndexTagList(params) {
  return request({
    url: `dataProduct/udpIndexCategory/indexCategoryTree`,
    method: 'get',
    params: params
  });
}
//我订阅的报告查询条件--查询根节点
export function getTagList(params) {
  return request({
    url: `dataProduct/udpCategory/listRootUdpCategory`,
    method: 'get',
    params: params
  });
}
//我订阅的报告--查询根节点下一级二级节点
export function getCategoryLevelList(params) {
  return request({
    url: `dataProduct/udpCategory/listUdpCategoryByLevel`,
    method: 'get',
    params: params
  });
}

//查询我订阅的报告页面
export function getMySubscribeReport(params) {
  return request({
    url: `dataProduct/udpReport/listSubscribeReport`,
    method: 'get',
    params: params
  });
}

//查询报告周期列表
export function getReportCycleList(params) {
  return request({
    url: `dataProduct/udpReport/listReportCycle`,
    method: 'get',
    params: params
  });
}

//获取报告周期的列表的多语言版本
export function getReportCycleListLang(params) {
  return request({
    url: `dataProduct/udpReport/listReportCycleLang`,
    method: 'get',
    params: params
  });
}

//查询是否有重复的周期
export function checkRepeatCycle(params) {
  return request({
    url: `dataProduct/udpReport/checkRepeatCycle`,
    method: 'get',
    params: params
  });
}

//复制周期值
export function copyReportCycle(data = {}) {
  return request({
    url: `dataProduct/udpReport/copyReportCycle`,
    method: 'post',
    data: data
  });
}

//复制周期的多语言版本
export function copyReportCycleLang(data = {}) {
  return request({
    url: `dataProduct/udpReport/copyReportCycleLang`,
    method: 'post',
    data: data
  });
}

//启用或者停用周期
export function enableOrNotCycle(data = {}) {
  return request({
    url: `dataProduct/udpReport/enableOrNotCycle`,
    method: 'post',
    data: data
  });
}

//启用/禁用周期的多语言版本
export function enableOrNotCycleLang(data = {}) {
  return request({
    url: `dataProduct/udpReport/enableOrNotCycleLang`,
    method: 'post',
    data: data
  });
}

//删除周期的多语言版本
export function delReportCycleLang(data = {}) {
  return request({
    url: `dataProduct/udpReport/delReportCycleLang`,
    method: 'post',
    data: data
  });
}

//删除周期值
export function delReportCycle(data = {}) {
  return request({
    url: `dataProduct/udpReport/delReportCycle`,
    method: 'post',
    data: data
  });
}

//查询市场管理、数据市场的报告列表
export function getOnlineReport(params) {
  return request({
    url: `dataProduct/udpReport/listOnlineReport`,
    method: 'get',
    params: params
  });
}
export function getListReportManage(params) {
  return request({
    url: `dataProduct/udpReport/listReportManage`,
    method: 'get',
    params: params
  });
}

//报告上架管理列表的多语言版本
export function getListReportManageLang(params) {
  return request({
    url: `dataProduct/udpReport/listReportManageLang`,
    method: 'get',
    params: params
  });
}

export function cancelOffShelf(data) {
  return request({
    url: `dataProduct/udpReport/cancelOffLine`,
    method: 'post',
    data: data
  });
}

//报告取消下架的多语言版本
export function cancelOffShelfLang(data) {
  return request({
    url: `dataProduct/udpReport/cancelOffLineLang`,
    method: 'post',
    data: data
  });
}


export function getApplyDetail(params) {
  return request({
    url: `dataProduct/udpReport/getApplyDetail`,
    method: 'get',
    params: params
  });
}
export function confirmService(params = {}) {
  return request({
    url: `dataProduct/udpReport/confirmService`,
    method: 'post',
    data: params
  });
}

//报告确认上架或下架的多语言版本
export function confirmServiceLang(params = {}) {
  return request({
    url: `dataProduct/udpReport/confirmServiceLang`,
    method: 'post',
    data: params
  });
}

//检查报告是否被锁住
export function checkReportLock(params) {
  return request({
    url: `dataProduct/udpReport/checkReportLock`,
    method: 'get',
    params: params
  });
}

//获取周期支持的语言类型
export function getListCycleLang(params) {
  return request({
    url: `dataProduct/udpReport/listCycleLang`,
    method: 'get',
    params: params
  });
}

//释放报告的锁
export function releaseReportLock(params) {
  return request({
    url: `dataProduct/udpReport/releaseReportLock`,
    method: 'get',
    params: params
  });
}

//组合报表保存
export function addCombinationInfo(data = {}) {
  return request({
    url: `/dataProduct/udpCombination/addCombinationInfo`,
    method: 'post',
    data: data
  });
}

//更新组合信息
export function updateCombinationInfo(data = {}) {
  return request({
    url: `/dataProduct/udpCombination/updateCombinationInfo`,
    method: 'post',
    data: data
  });
}

export function copySingleAllReport(data = {}) {
  return request({
    url: `dataProduct/udpReport/copySingleAllReport`,
    method: 'post',
    data: data
  });
}



// 获取报告不可见页面列表, reportId, cycleId
export function getListReportShowPage(params) {
  return request({
    url: `dataProduct/udpReport/listReportShowPage`,
    method: 'get',
    params
  });
}

// 更新报告不可见到可见 reportId, cycleId, updateTime
export function updateReportPageToShow(data) {
  return request({
    url: `dataProduct/udpReport/updateReportPageToShow`,
    method: 'post',
    data
  });
}

// 获取报告修改页面列表 reportId, cycleId, year, month, day, pageId
export function getListReportUpdPage(data) {
  return request({
    url: `dataProduct/udpReport/listReportUpdPage`,
    method: 'post',
    data
  });
}
// 恢复更改的页面 versionId
export function restoreUpdPage(data) {
  return request({
    url: `dataProduct/udpReport/restoreUpdPage`,
    method: 'post',
    data
  });
}