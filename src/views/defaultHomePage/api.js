/**
 * 文件名称：api.js
 * 文件描述：默认首页相关API请求函数集合
 * 创建时间：
 * 最后修改：
 */

// 导入请求工具
import request from '@/utils/request';

/**
 * 查询首页数据
 * @param {number} swiperId - 轮播图ID，默认值为0
 * @returns {Promise} 返回请求Promise对象
 */
export function getEftPortalData(swiperId = 0) {
  return request({
    url: `/dataProduct/portalManage/getEftPortalData/${swiperId}`,
    method: 'get'
  });
}


//------------end-----------------

/**
 * 获取资产汇总信息
 * @returns {Promise} 返回请求Promise对象
 */
export const summaryCard = () => {
  return request({
    url: '/metaAssets/homePage/summary',
    method: 'get'
  });
};

/**
 * 获取领域数据资产信息
 * @returns {Promise} 返回请求Promise对象
 */
export const domainAssets = () => {
  return request({
    url: '/metaAssets/homePage/domainAssets',
    method: 'get'
  });
};

/**
 * 获取数据动态信息
 * @returns {Promise} 返回请求Promise对象
 */
export const getHotTopAssetsList = () => {
  return request({
    url: '/metaAssets/metaDocument/hotTopAssetsList',
    method: 'get'
  });
};

/**
 * 获取知识专区列表
 * @param {Object} query - 查询参数对象
 * @returns {Promise} 返回请求Promise对象
 */
export function getKnowList(query) {
  return request({
    url: '/onestop/osKnowledgeZone/list',
    method: 'get',
    params: query
  });
}
