/*
 * @文件名称: api.js
 * @文件描述: 首页相关 API 接口定义
 * @作者:
 * @日期:
 */

// 导入请求工具
import request from '@/utils/request';
/**
 * 获取资产汇总数据
 * @returns {Promise} 返回资产汇总数据的 Promise 对象
 */
export const summaryCard = () => {
  return request({
    url: '/metaAssets/homePage/summary',
    method: 'get'
  });
};
/**
 * 获取领域数据资产列表
 * @returns {Promise} 返回领域数据资产列表的 Promise 对象
 */
export const domainAssets = () => {
  return request({
    url: '/metaAssets/homePage/domainAssets',
    method: 'get'
  });
};

/**
 * 获取热门数据动态列表
 * @returns {Promise} 返回热门数据动态列表的 Promise 对象
 */
export const getHotTopAssetsList = () => {
  return request({
    url: '/metaAssets/metaDocument/hotTopAssetsList',
    method: 'get'
  });
};

/**
 * 获取知识专区列表
 * @param {Object} query - 查询参数
 * @returns {Promise} 返回知识专区列表的 Promise 对象
 */
export function getKnowList(query) {
  return request({
    url: '/onestop/osKnowledgeZone/list',
    method: 'get',
    params: query
  });
}
