import request from '@/utils/request';

/*内容管理*/

// 内容类型
export function GetContentClasses() {
  return request({
    url: `/system/dict/data/typeByCdn?dictType=activity_type`,
    method: 'get'
  });
}

//查询活动信息列表
export function GetServiceList(params) {
  return request({
    url: `dataProduct/dgService/serviceList`,
    method: 'get',
    params: params
  });
}

//管理看板发布管理列表多语言版本
export function GetServiceListLang(params) {
  return request({
    url: `dataProduct/dgService/serviceListLang`,
    method: 'get',
    params: params
  });
}

export function serviceManagerList(params) {
  return request({
    url: `dataProduct/dgService/serviceManagerList`,
    method: 'get',
    params: params
  });
}

//报表发布管理的列表多语言版本
export function serviceManagerListLang(params) {
  return request({
    url: `dataProduct/dgService/serviceManagerListLang`,
    method: 'get',
    params: params
  });
}

export function getApplyDetail(params) {
  return request({
    url: `dataProduct/dgService/getApplyDetail`,
    method: 'get',
    params: params
  });
}

export function cancelOffShelf(data) {
  return request({
    url: `dataProduct/dgService/cancelOffLine`,
    method: 'post',
    data: data
  });
}

//报表取消下架的多语言版本
export function cancelOffShelfLang(data) {
  return request({
    url: `dataProduct/dgService/cancelOffLineLang`,
    method: 'post',
    data: data
  });
}

//报表上架
export function OnOffShelf(params = {}) {
  return request({
    url: `dataProduct/dgService/serviceOnlineRef`,
    method: 'post',
    data: params
  });
}

//报表上架的多语言版本
export function OnOffShelfLang(params = {}) {
  return request({
    url: `dataProduct/dgService/serviceOnlineRefLang`,
    method: 'post',
    data: params
  });
}

export function confirmService(params = {}) {
  return request({
    url: `dataProduct/dgService/confirmService`,
    method: 'post',
    data: params
  });
}
//报表确认上架和确认下架的多语言接口
export function confirmServiceLang(params = {}) {
  return request({
    url: `dataProduct/dgService/confirmServiceLang`,
    method: 'post',
    data: params
  });
}

//下架
export function serviceOfflineRef(params = {}) {
  return request({
    url: `dataProduct/dgService/serviceOfflineRef`,
    method: 'post',
    data: params
  });
}

//报表下架的多语言版本
export function serviceOffLineRefLang(params = {}) {
  return request({
    url: `dataProduct/dgService/serviceOffLineRefLang`,
    method: 'post',
    data: params
  });
}

//内容删除
export function DelContent(id) {
  return request({
    url: `/dataProduct/dgActivityInfo/${id}`,
    method: 'DELETE'
  });
}
//查询卡片列表
export function QueryCardList(params = {}) {
  return request({
    url: `dataProduct/dgActivityInfo/query`,
    method: 'get',
    data: params
  });
}
//新增活动
export function addActivity(data = {}) {
  return request({
    url: `dataProduct/dgActivityInfo`,
    method: 'post',
    data: data
  });
}
//编辑活动
export function updateActivity(data = {}) {
  return request({
    url: `dataProduct/dgActivityInfo`,
    method: 'put',
    data: data
  });
}
export function updateData(params) {
  return request({
    url: `dataProduct/udpTianjiData/reportAllSync`,
    method: 'get',
    params: params
  });
}

export function editCateById(data) {
  return request({
    url: `dataProduct/dgService/editCateById`,
    method: 'post',
    data: data
  });
}

//报表标签管理的多语言版本
export function editCateByIdLang(data) {
  return request({
    url: `dataProduct/dgService/editCateByIdLang`,
    method: 'post',
    data: data
  });
}

export function getDetailById(id, opType) {
  return request({
    url: `dataProduct/dgService/getDgServiceRptDetailById/${id}/${opType}`,
    method: 'get'
  });
}

//报表详情的多语言
export function getDetailByIdLang(id, opType, busiId) {
  return request({
    url: `dataProduct/dgService/getDgServiceRptDetailByIdLang/${id}/${busiId}/${opType}`,
    method: 'get'
  });
}
export function getDgServiceOnlineDetailByIdLang(langConfigId, langType) {
  return request({
    url: `dataProduct/dgService/getDgServiceOnlineDetailByIdLang/${langConfigId}/${langType}`,
    method: 'get'
  });
}

export function queryGroupDetailList() {
  return request({
    url: '/dataProduct/udpYanshi/queryGroupDetailList',
    method: 'get'
  });
}
export function uploadFile(data) {
  return request({
    url: `system/minio/upload`,
    method: 'post',
    data: data
  });
}
export function uploadYonghongJar(data) {
  return request({
    url: `dataProduct/dgService/uploadJar`,
    method: 'post',
    data: data
  });
}

export function errorCorrection(data) {
  return request({
    url: `dataProduct/dgService/errorCorrection`,
    method: 'post',
    data: data
  });
}
export function updateServe(data) {
  return request({
    url: `dataProduct/dgService/saveDgServiceRef`,
    method: 'post',
    data: data
  });
}

//多语言版本
export function updateServeLang(data) {
  return request({
    url: `dataProduct/dgService/saveDgServiceRefLang`,
    method: 'post',
    data: data
  });
}

// 删除报表
export function delService(params) {
  return request({
    url: `/dataProduct/dgService/${params}`,
    method: 'DELETE'
  });
}

//删除报表的多语言版本
export function delServiceLang(params) {
  return request({
    url: `/dataProduct/dgService/removeLang/${params}`,
    method: 'DELETE'
  });
}

export function getCateList(params) {
  return request({
    url: `dataProduct/dgCategory/tree`,
    method: 'get',
    params: params
  });
}

export function getDgCategoryList(params) {
  return request({
    url: `dataProduct/dgCategory/dgcategoryTree`,
    method: 'get',
    params: params
  });
}

export function getAttrList() {
  return request({
    url: `dataProduct/attrManage/list`,
    method: 'get'
  });
}
export function getDictList(params) {
  return request({
    url: `system/dict/data/list`,
    method: 'get',
    params: params
  });
}
export function queryServiceOrigin(params) {
  return request({
    url: `dataProduct/udpTianjiData/queryServiceOrigin`,
    method: 'get',
    params: params
  });
}
//查询永洪报表详情页面树
export function getCategoryTree(params) {
  return request({
    url: `dataProduct/dgCategory/dgcategoryTreeDy`,
    method: 'get',
    params: params
  });
}

export function getCategoryTreeNew(params) {
  return request({
    url: `dataProduct/dgService/queryComNavigationList`,
    method: 'get',
    params: params
  });
}

export function getCategoryTreeBy(params) {
  return request({
    url: `dataProduct/dgService/queryServiceComRelList`,
    method: 'get',
    params: params
  });
}

export function shareToTianxun(data) {
  return request({
    url: `dataProduct/dgService/shareToTianxun`,
    method: 'post',
    data: data
  });
}
export function sendVisitLog(data) {
  return request({
    url: `dataProduct/udpVisitLog/add`,
    method: 'post',
    data: data
  });
}
export function addReportStatistics(data) {
  return request({
    url: `dataProduct/udpTrackingPoint/addReportStatistics`,
    method: 'post',
    data: data
  });
}
export function addHomepageStatistics(data) {
  return request({
    url: `dataProduct/udpTrackingPoint/addHomepageStatistics`,
    method: 'post',
    data: data
  });
}

export function addPageStatistics(data) {
  return request({
    url: `dataProduct/udpTrackingPoint/addPageStatistics`,
    method: 'post',
    data: data
  });
}
export function addSearchStatistics(data) {
  return request({
    url: `dataProduct/udpTrackingPoint/addSearchStatistics`,
    method: 'post',
    data: data
  });
}
export function addFormStatistics(data) {
  return request({
    url: `dataProduct/udpTrackingPoint/addFormStatistics`,
    method: 'post',
    data: data
  });
}
export function insertOperLog(data) {
  return request({
    url: `dataProduct/udpTrackingPoint/addReportPptStatistics`,
    method: 'post',
    data: data
  });
}

export function getRefGroups(params) {
  return request({
    url: `dataProduct/dgService/queryRefGroup`,
    method: 'get',
    params: params
  });
}

//生成报表的版本号
export function generateServiceVersion(params) {
  return request({
    url: `dataProduct/dgService/generateServiceVersion`,
    method: 'get',
    params: params
  });
}

//查询报表的更新记录
export function listUpdateRecord(params) {
  return request({
    url: `dataProduct/dgService/listServiceUpdateRecord`,
    method: 'get',
    params: params
  });
}

//查询维度列表
export function getDimList() {
  return request({
    url: `dataProduct/udpDImMea/getDimList`,
    method: 'get'
  });
}

export function getSubDimMeaTreeList(id) {
  return request({
    url: `dataProduct/udpDImMea/getSubDimMeaTreeList?serviceId=${id}`,
    method: 'get'
  });
}
//获取组合详情信息列表
export function queryCombinationDetailList(params) {
  return request({
    url: '/dataProduct/udpYanshi/queryCombinationDetailList',
    method: 'get',
    params: params
  });
}

//获取组合的管理列表
export function getCombinationInfoManage(params) {
  return request({
    url: `dataProduct/udpCombination/listCombinationInfoManage`,
    method: 'get',
    params: params
  });
}

//删除组合
export function delCombinationInfo(data = {}) {
  return request({
    url: `/dataProduct/udpCombination/deleteCombinationInfo`,
    method: 'post',
    data: data
  });
}

//组合上架
export function combinationOnline(params = {}) {
  return request({
    url: `dataProduct/udpCombination/combinationOnline`,
    method: 'post',
    data: params
  });
}

//组合下架
export function combinationOffline(params = {}) {
  return request({
    url: `dataProduct/udpCombination/combinationOffline`,
    method: 'post',
    data: params
  });
}

//获取报表和报告列表
export function listServiceAndReport(params) {
  return request({
    url: `dataProduct/udpCombination/listServiceAndReport`,
    method: 'get',
    params: params
  });
}

//获取组合的详情
export function getCombinationDetail(params) {
  return request({
    url: `dataProduct/udpCombination/getCombinationDetail`,
    method: 'get',
    params: params
  });
}

//获取组合的上下架管理列表
export function getListCombinationApply(params) {
  return request({
    url: `/dataProduct/udpCombination/listCombinationApply`,
    method: 'get',
    params: params
  });
}

//组合更新标签
export function updateCombinationLabels(params = {}) {
  return request({
    url: `dataProduct/udpCombination/updateCombinationLabel`,
    method: 'post',
    data: params
  });
}

//获取组合审批详情
export function getCombinationApplyDetails(params = {}) {
  return request({
    url: `dataProduct/udpCombination/getCombinationApplyDetail`,
    method: 'get',
    params: params
  });
}

//组合上下架审核
export function updateCombinationApprove(params = {}) {
  return request({
    url: `dataProduct/udpCombination/combinationApprove`,
    method: 'post',
    data: params
  });
}

//组合取消下架
export function cancelCombinationOffline(data) {
  return request({
    url: `dataProduct/udpCombination/cancelCombinationOffline`,
    method: 'post',
    data: data
  });
}

//组合取消上架
export function cancelCombinationOnline(data) {
  return request({
    url: `dataProduct/udpCombination/cancelCombinationOnline`,
    method: 'post',
    data: data
  });
}

//获取组合的详情-内容列表
export function getCombinationDetailReportLists(params = {}) {
  return request({
    url: `dataProduct/udpCombination/getCombinationDetailReportList`,
    method: 'get',
    params: params
  });
}

//组合订阅时查询维度维值树型结构-多语言
export function getSubDimMeaTreeListLang(data) {
  return request({
    url: `dataProduct/udpDImMea/getSubDimMeaTreeListLang`,
    method: 'post',
    data: data
  });
}

//组合订阅
export function subCombination(data) {
  return request({
    url: `dataProduct/udpCombination/subCombination`,
    method: 'post',
    data: data
  });
}
//组合详情中--获取报告详情
export function getReportInfo(params = {}) {
  return request({
    url: `dataProduct/udpReport/getOnLineReportInfoByLangId`,
    method: 'get',
    params: params
  });
}
export function queryBpmFlow(params = {}) {
  return request({
    url: `dataProduct/udpCombination/queryBpmFlow`,
    method: 'get',
    params: params
  });
}

export function getApprovelnfo(params = {}) {
  return request({
    url: `dataProduct/udpCombination/getApproveInfo`,
    method: 'get',
    params: params
  });
}


export function checkYongHongAuthFlag(data) {
  return request({
    url: `dataProduct/dgService/checkYongHongAuthFlag`,
    method: 'post',
    data: data
  });
}


export function cancelOnlineLang(params = {}) {
  return request({
    url: `dataProduct/dgService/cancelOnlineLang`,
    method: 'post',
    data: params
  });
}

// 检查用户是否为报表组合应用域负责人
export function checkCombinationSuperior(data) {
  return request({
    url: `dataProduct/udpCombination/checkCombinationSuperior`,
    method: 'post',
    data: data
  });
}
export function checkIndexSuperior(data) {
  return request({
    url: `dataProduct/udpIndexNew/checkIndexSuperior`,
    method: 'post',
    data: data
  });
}
// 查询审批人信息
export function queryApprove(params = {}) {
  return request({
    url: `dataProduct/udpApprove/queryApprove`,
    method: 'get',
    params: params
  });
}

// 查询筛选器
export function queryUpdAdsDimBaseInfo(params = {}) {
  return request({
    url: `dataProduct/updAdsDimBaseInfo/list`,
    method: 'get',
    params: params
  });
}

// 根据指标卡查询筛选器
export function batchQueryFilterRel(params = {}) {
  return request({
    url: `dataProduct/dimfilter/batchQueryFilterRel`,
    method: 'get',
    params: params
  });
}
//筛选器搜索
export function startFilter(data) {
  return request({
    url: `dataProduct/dimfilter/startFilter`,
    method: 'post',
    data: data
  });
}

