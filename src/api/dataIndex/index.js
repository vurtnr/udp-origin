import request from '@/utils/request';

//查询市场管理-指标列表
export function GetIndexManageList(params) {
  return request({
    url: `dataProduct/udpIndexNew/listIndexManage`,
    method: 'get',
    params
  });
}

//指标卡上架管理列表的多语言版本
export function GetIndexManageListLang(params) {
  return request({
    url: `dataProduct/udpIndexNew/listIndexManageLang`,
    method: 'get',
    params
  });
}

//更新指标基本信息
export function updateIndexInfo(data = {}) {
  return request({
    url: `dataProduct/udpIndex/updateIndexInfo`,
    method: 'post',
    data: data
  });
}

//上架或下架指标
export function onlineOrOffIndex(data = {}) {
  return request({
    url: `dataProduct/udpIndexNew/onlineOrOffIndex`,
    method: 'post',
    data: data
  });
}

//指标上架或下架的多语言版本
export function onlineOrOffIndexLang(data = {}) {
  return request({
    url: `dataProduct/udpIndexNew/onlineOrOffIndexLang`,
    method: 'post',
    data: data
  });
}

//获取指标详情
export function getIndexDetail(params) {
  return request({
    url: `dataProduct/udpIndexNew/getIndexDetail`,
    method: 'get',
    params: params
  });
}

//获取指标详情
export function getIndexDetailLang(params) {
  return request({
    url: `dataProduct/udpIndexNew/getIndexDetailLang`,
    method: 'get',
    params: params
  });
}

//删除指标
export function deleteIndexInfo(params) {
  return request({
    url: `dataProduct/udpIndexNew/deleteIndexInfo`,
    method: 'get',
    params: params
  });
}

//删除指标卡的多语言版本
export function deleteIndexInfoLang(params) {
  return request({
    url: `dataProduct/udpIndexNew/deleteIndexInfoLang`,
    method: 'get',
    params: params
  });
}

//根据工号或者姓名模糊查询用户
export function getListUser(params) {
  return request({
    url: `dataProduct/udpIndex/listUserByNameOrNick`,
    method: 'get',
    params: params
  });
}

//获取指标目录的根节点
export function getIndexRootCategory(params) {
  return request({
    url: `dataProduct/udpIndexCategory/listRootUdpIndexCategory`,
    method: 'get',
    params: params
  });
}

//获取报告中指标目录的根节点
export function getIndexRootCategoryReport(params) {
  return request({
    url: `dataProduct/udpIndexCategory/listRootUdpIndexCategory`,
    method: 'get',
    params: params
  });
}

//根据层级关系查询指标的标签
export function getIndexCategoryByLevel(params) {
  return request({
    url: `dataProduct/udpIndexCategory/listUdpIndexCategoryByLevel`,
    method: 'get',
    params: params
  });
}

//查询数据市场指标的的标签信息
export function listMarketCategory(params) {
  return request({
    url: `dataProduct/udpIndexCategory/listIndexMarketCategory`,
    method: 'get',
    params: params
  });
}

export function listMarketCategoryNew(params) {
  return request({
    url: `dataProduct/udpIndexCategory/listSubscribeIndexCategoryTag`,
    method: 'get',
    params: params
  });
}

//数据市场获取指标卡标签的汇总接口的多语言版本
export function listMarketCategoryLang(params) {
  return request({
    url: `dataProduct/udpIndexCategory/listIndexMarketCategoryLang`,
    method: 'get',
    params: params
  });
}

//根据层级关系查询指标的标签-报告
export function getIndexCategoryByLevelReport(params) {
  return request({
    url: `dataProduct/udpIndexCategory/listUdpIndexCategoryByLevel`,
    method: 'get',
    params: params
  });
}
export function getIndexCategoryNoAuthByLevelReport(params) {
  return request({
    url: `dataProduct/udpIndexCategory/listUdpIndexCategoryNoAuthByLevel`,
    method: 'get',
    params: params
  });
}

//数据市场获取指标列表
export function getDataMarketIndex(params) {
  return request({
    url: `dataProduct/udpIndexNew/listDataMarketIndex`,
    method: 'get',
    params: params
  });
}

//数据市场获取指标信息的多语言版本
export function getDataMarketIndexLang(params) {
  return request({
    url: `dataProduct/udpIndexNew/listDataMarketIndexLang`,
    method: 'get',
    params: params
  });
}

//获取指标列表-报告
export function getDataIndexReport(params) {
  return request({
    url: `dataProduct/udpIndexNew/listSubscribeIndex`,
    method: 'get',
    params: params
  });
}

export function getDataIndexNoAuth(params) {
  return request({
    url: `dataProduct/udpIndexNew/listDataMarketIndexNoAuth`,
    method: 'get',
    params: params
  });
}

//指标卡配置关联指标卡弹窗-多语言
export function getDataIndexNoAuthLang(params) {
  return request({
    url: `dataProduct/udpIndexNew/listDataMarketIndexNoAuthLang`,
    method: 'get',
    params: params
  });
}

// 工作台查询指标卡弹框
export function getIndexForHomePageLang(params) {
  return request({
    url: `dataProduct/udpIndexNew/listSubscribeIndexForHomePageLang`,
    method: 'get',
    params: params
  });
}
// 报告查询指标卡弹框
export function getIndexForReportLang(params) {
  return request({
    url: `dataProduct/udpIndexNew/listSubscribeIndexForReportLang`,
    method: 'get',
    params: params
  });
}

//获取实时指标值-报告
export function getCalcIndexValue(data = {}) {
  return request({
    url: `dataProduct/udpIndex/calcIndexValue`,
    method: 'post',
    data: data
  });
}
export function getCalcHomePageIndexValue(params) {
  return request({
    url: `/dataProduct/udpIndex/calcHomePageIndexValue`,
    method: 'get',
    params: params
  });
}
export function saveTmpSubInfo(data = {}) {
  return request({
    url: `dataProduct/udpSubscribe/subscribeBusiness`,
    method: 'post',
    data: data
  });
}
export function getScheduledInfo(params) {
  return request({
    url: `dataProduct/udpIndexNew/getScheduledInfo`,
    method: 'get',
    params: params
  });
}
export function cancelOffIndex(params) {
  return request({
    url: `dataProduct/udpIndexNew/cancelOffIndex`,
    method: 'get',
    params: params
  });
}

//指标取消定时下架的多语言版本
export function cancelOffIndexLang(params) {
  return request({
    url: `dataProduct/udpIndexNew/cancelOffIndexLang`,
    method: 'get',
    params: params
  });
}

//指标配置获取取数的商品目录
export function getProductTree() {
  return request({
    url: `dataProduct/udpIndex/getAssetCatalog`,
    method: 'get'
  });
}

//选择数据商品列表
export function getPublishProducts(data = {}) {
  return request({
    url: `dataProduct/udpIndex/getPublishProducts`,
    method: 'post',
    data: data
  });
}

//获取指标配置的group by值
export function getListGroupByValue(data = {}) {
  return request({
    url: `dataProduct/udpIndex/listGroupByValue`,
    method: 'post',
    data: data
  });
}

//指标配置获取指标值
export function calcConfigIndexValue(data = {}) {
  return request({
    url: `dataProduct/udpIndex/calcConfigIndexValue`,
    method: 'post',
    data: data
  });
}

//保存指标配置的信息
export function saveIndexInfo(data = {}) {
  return request({
    url: `dataProduct/udpIndex/saveIndexInfo`,
    method: 'post',
    data: data
  });
}

// 新版指标卡保存基本信息
export function saveIndexBasicInfo(data = {}) {
  return request({
    url: `dataProduct/udpIndexNew/saveIndexInfo`,
    method: 'post',
    data: data
  });
}

// 保存指标卡基本信息的多语言版本
export function saveIndexBasicInfoLang(data = {}) {
  return request({
    url: `dataProduct/udpIndexNew/saveIndexInfoLang`,
    method: 'post',
    data: data
  });
}

export function saveIndexDescNew(data = {}) {
  return request({
    url: `dataProduct/udpIndexNew/saveIndexDesc`,
    method: 'post',
    data: data
  });
}

//保存指标卡详情的多语言版本
export function saveIndexDescLang(data = {}) {
  return request({
    url: `dataProduct/udpIndexNew/saveIndexDescLang`,
    method: 'post',
    data: data
  });
}

export function getIndexDetailNew(params = {}) {
  return request({
    url: `dataProduct/udpIndexNew/getIndexDetail`,
    method: 'get',
    params: params
  });
}

export function getIndexDetailOnLine(params = {}) {
  return request({
    url: `dataProduct/udpIndexNew/getIndexDetailOnLine`,
    method: 'get',
    params: params
  });
}

//获取已上架的指标卡详情-多语言
export function getIndexDetailOnLineLang(params = {}) {
  return request({
    url: `dataProduct/udpIndexNew/getIndexDetailOnLineLang`,
    method: 'get',
    params: params
  });
}

//指标卡配置数据集管理获取数据源列表
export function getDataSourceList() {
  return request({
    url: `dataProduct/newIndexDatasource/listDataSourceOfDataset`,
    method: 'get'
  });
}

//指标卡配置数据集管理-新增数据集
export function saveIndexDataset(data = {}) {
  return request({
    url: `/dataProduct/udpIndexNew/saveIndexDataset`,
    method: 'post',
    data: data
  });
}

//指标卡配置查询指标卡的数据集列表
export function getDataSetList(params) {
  return request({
    url: `/dataProduct/udpIndexNew/listNewIndexDataset`,
    method: 'get',
    params: params
  });
}

//删除指标卡配置查询指标卡的数据集列表
export function delDataSet(data = {}) {
  return request({
    url: `/dataProduct/udpIndexNew/deleteIndexDataset`,
    method: 'post',
    data: data
  });
}

//获取图表组件数据
export function getComponentData(params) {
  return request({
    url: `/dataProduct/udpIndexNew/listNewIndexDataset`,
    method: 'get',
    params: params
  });
}

//指标卡配置获取更新记录
export function getUpdateRecord(params) {
  return request({
    url: `/dataProduct/udpIndexNew/listIndexUpdateRecord`,
    method: 'get',
    params: params
  });
}

//指标卡配置获取-获取关联指标列表
export function getIndicatorLisInfo(params) {
  return request({
    url: `/dataProduct/udpIndexNew/listIndicatorInfoTree`,
    method: 'get',
    params: params
  });
}

/**
 * 校验sql是否合法
 * @param params
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function checkIndexSql(params) {
  return request({
    url: '/dataProduct/udpIndexNew/checkIndexSql',
    method: 'post',
    data: params
  });
}

/**
 * 查询指标卡配置查询条件时的维度列表
 * @param params
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function listIndicatorDim(params) {
  return request({
    url: '/dataProduct/udpIndexNew/listIndicatorDim',
    method: 'get',
    params: params
  });
}

/**
 * 查询数据集数据
 * @param params
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function calcIndexValue(params) {
  return request({
    url: '/dataProduct/udpIndexNew/calcIndexValue',
    method: 'get',
    params: params
  });
}

/**
 * 获取指标卡查询条件下拉框的值
 * @param params
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function listConditionDropValue(params) {
  return request({
    url: '/dataProduct/udpIndexNew/listConditionDropValue',
    method: 'post',
    data: params
  });
}

/**
 * 解析数据集中的查询列信息
 * @param params
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function listSqlSelectField(params) {
  return request({
    url: '/dataProduct/udpIndexNew/listSqlSelectField',
    method: 'get',
    params: params
  });
}
//指标卡配置获取维度信息
export function getDataDimList(params) {
  return request({
    url: `/dataProduct/udpIndexNew/listSqlSelectField`,
    method: 'get',
    params: params
  });
}
//获取指标的值
export function getDataIndexList(data = {}, source = {}) {
  return request({
    url: `/dataProduct/udpIndexNew/calcIndexValue`,
    method: 'post',
    cancelToken: source.token,
    data: data
  });
}

//更新指标卡数据集
export function updateIndexDatasetList(data = {}) {
  return request({
    url: `/dataProduct/udpIndexNew/updateIndexDataset`,
    method: 'post',
    data: data
  });
}

//数据市场获取组合
export function getMarketCombinationList(params) {
  return request({
    url: `dataProduct/udpCombination/listMarketCombination`,
    method: 'get',
    params: params
  });
}

//获取数据市场组合的标签汇总
export function listMarketCombinationCategoryTag(params) {
  return request({
    url: `dataProduct/dgCategory/listMarketCombinationCategoryTag`,
    method: 'get',
    params: params
  });
}

//指标卡配置-获取指标卡标签的汇总接口的多语言版本
export function listIndexMarketNoAuthCategoryLang(params) {
  return request({
    url: `dataProduct/udpIndexCategory/listIndexMarketNoAuthCategoryLang`,
    method: 'get',
    params: params
  });
}
export function listDataMarketIndexTagNum(params) {
  return request({
    url: `dataProduct/udpIndexNew/listDataMarketIndexTagNum`,
    method: 'get',
    params: params
  });
}

export function listMarketCombinationTagNum(params) {
  return request({
    url: `dataProduct/udpCombination/listMarketCombinationTagNum`,
    method: 'get',
    params: params
  });
}