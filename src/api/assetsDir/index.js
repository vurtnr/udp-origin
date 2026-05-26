import request from '@/utils/request';

// 热门关键词
export function GetHotWords() {
  return request({
    url: '/metaAssets/daHotwords/hotWords',
    method: 'get'
  });
}

// 资产类型和数量
export function GetAssetsClasses() {
  return request({
    url: '/metaAssets/metaDocument/collectAssetsCount',
    method: 'get'
  });
}

/**
 * 根据资产对象类型Id查询标签
 * @params {
 *  classesId: 资产对象类型Id
 * }
 */
export function QueryTreeStructByClassesId(params = {}) {
  return request({
    url: '/metaAssets/daTagDim/treeStructByClassesId',
    method: 'get',
    params
  });
}

/**
 * 根据资产对象类型Id查询标签
 * @params {
 *  classesId: 资产对象类型Id
 * }
 */
export function QueryTagDimListByClassesId(params = {}) {
  return request({
    url: '/metaAssets/daTagDim/tagDimListByClassesId',
    method: 'get',
    params
  });
}

/** 数据目录列表
 * @params {
 *  pageSize: 分页数量
 *  pageNum: 第几分页
 *  keyword: 搜索关键字
 *  classesId: 资产对象类型Id
 *  sort: 0:收藏量倒序，1:收藏正序,2:浏览量倒序，3:浏览量正序，4:发布时间倒序，5:发布时间正序
 * }
 * 缺少参数：
 * 标签筛选
 * 树过滤
 */
export function QueryAssetsCardList(data = {}) {
  return request({
    url: '/metaAssets/metaDocument/search',
    method: 'post',
    data
  });
}

/**
 * 最近浏览列表
 */
export function GetAssetsReviewList() {
  return request({
    url: '/metaAssets/daAssetsBrowse/assetsBrowse',
    method: 'get'
  });
}

/**
 * 热门资产列表
 */
export function GetAssetsHotList() {
  return request({
    url: '/metaAssets/metaDocument/hotAssetsList',
    method: 'get'
  });
}

// 业务对象详情接口
export const QueryMetaBoDetail = (params = {}) => {
  return request({
    url: '/metaAssets/metaBo/metaBoDetail',
    method: 'get',
    params
  });
};

// 添加收藏接口
export const addCollect = (data) => {
  return request({
    url: '/metaAssets/daAssetsCollect',
    method: 'post',
    data
  });
};

// 取消收藏接口
export const cancelCollect = (assetsId) => {
  return request({
    url: '/metaAssets/daAssetsCollect/' + assetsId,
    method: 'delete'
  });
};

// 逻辑实体详情接口
export const QueryMetaLogicDetail = (query) => {
  return request({
    url: '/metaAssets/metaLogic/metaLogicDetail',
    method: 'get',
    params: query
  });
};

// 业务术语详情接口
export const QueryMetaTermGroup = (id) => {
  return request({
    url: '/metaAssets/metaTermGroup/detail/' + id,
    method: 'get'
  });
};

// 业务指标详情接口
export const QueryMetaKpiAtomDetail = (id) => {
  return request({
    url: '/metaAssets/metaKpiAtom/metaKpiAtomDetail/' + id,
    method: 'get'
  });
};

// 数据标准详情接口
export const QueryMetaStandardBaseDetail = (query) => {
  return request({
    url: '/metaAssets/metaStandardBase/metaStandardBaseDetail',
    method: 'get',
    params: query
  });
};

// 数据标准详情-关联对象接口
export const QueryAssociation = (query) => {
  return request({
    url: '/metaAssets/metaStandardBase/association',
    method: 'get',
    params: query
  });
};

// 逻辑实体详情-业务元数据接口
export const QueryMetaBoList = (query) => {
  return request({
    url: '/metaAssets/metaLogic/businessMetaDataList',
    method: 'get',
    params: query
  });
};

// 逻辑实体详情-技术元数据表接口
export const QueryTecMetaTableList = (query) => {
  return request({
    url: '/metaAssets/metaLogic/tecMetaTableList',
    method: 'get',
    params: query
  });
};

// 逻辑实体详情-技术元数据视图接口
export const QueryTecMetaViewList = (query) => {
  return request({
    url: '/metaAssets/metaLogic/tecMetaViewList',
    method: 'get',
    params: query
  });
};

// 逻辑实体详情-发布数据服务
export const QueryServiceList = (query) => {
  return request({
    url: '/dataProduct/apiDataServer/metaPublishServerList',
    method: 'get',
    params: query
  });
};
