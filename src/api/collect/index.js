import request from '@/utils/request';

// 逻辑实体收藏列表
export function metaLogicCollectList(params) {
  return request({
    url: `/metaAssets/daAssetsCollect/metaLogicCollectList?pageNum=${params.pageNum}&pageSize=${params.pageSize}&code=${params.code}`,
    method: 'get'
  });
}
// 业务指标收藏列表
export function metaKpiCollectList(params) {
  return request({
    url: `/metaAssets/daAssetsCollect/metaKpiCollectList?pageNum=${params.pageNum}&pageSize=${params.pageSize}&code=${params.code}&name=${params.name}&type=${params.type}&baseLevel=${params.baseLevel}`,
    method: 'get'
  });
}
// 数据标准收藏列表
export function metaStandardCollectList(params) {
  return request({
    url: `/metaAssets/daAssetsCollect/metaStandardCollectList?pageNum=${params.pageNum}&pageSize=${params.pageSize}&code=${params.code}&name=${params.name}&type=${params.type}&baseLevel=${params.baseLevel}`,
    method: 'get'
  });
}
//业务术语收藏列表
export function metaTermCollectList(params) {
  return request({
    url: `/metaAssets/daAssetsCollect/metaTermCollectList?pageNum=${params.pageNum}&pageSize=${params.pageSize}&code=${params.code}&name=${params.name}&type=${params.type}`,
    method: 'get'
  });
}
//业务对象收藏列表
export function metaBoCollectList(params) {
  return request({
    url: `/metaAssets/daAssetsCollect/metaBoCollectList?pageNum=${params.pageNum}&pageSize=${params.pageSize}&code=${params.code}&name=${params.name}`,
    method: 'get'
  });
}
//数据服务收藏列表
export const queryServiceCollectList = (query) => {
  return request({
    url: '/dataProduct/dgServiceCollect/list',
    method: 'get',
    params: query
  });
};
// 场景包收藏列表
export function queryThSceneCollectList(query) {
  return request({
    url: `/dataProduct/thSceneCollect/list`,
    method: 'get',
    params: query
  });
}
// 资产取消收藏
export function daAssetsCollect(params) {
  return request({
    url: `/metaAssets/daAssetsCollect/${params}`,
    method: 'DELETE'
  });
}
// 服务取消收藏
export function daServCollect(params) {
  return request({
    url: `/dataProduct/dgServiceCollect/collect/${params}`,
    method: 'DELETE'
  });
}
// 场景包取消收藏
export function daThSceneCollect(thSceneId) {
  return request({
    url: `/dataProduct/thSceneCollect/collect/${thSceneId}`,
    method: 'DELETE'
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
