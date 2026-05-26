import request from '@/utils/request';

// 查询工具列表
export function getHomepageTool(params) {
  return request({
    url: `dataProduct/udpHomepageTool/queryHomepageTool`,
    method: 'get',
    params: params
  });
}

// 删除工具
export function delHomePageTool(params) {
  return request({
    url: `dataProduct/udpHomepageTool/delete`,
    method: 'get',
    params: params
  });
}

// 保存/修改工具
export function saveHomePageTool(data) {
  return request({
    url: `dataProduct/udpHomepageTool/save`,
    method: 'post',
    data
  });
}

// 查询工具详情
export function getHomepageToolDetail(params) {
  return request({
    url: `dataProduct/udpHomepageTool/getHomepageToolDetail`,
    method: 'get',
    params: params
  });
}
