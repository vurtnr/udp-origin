import request from '@/utils/request';

export function getUserGrantDetailList(params) {
  return request({
    url: `/dataProduct/userGrant/queryUserGrantDetail`,
    method: 'get',
    params: params
  });
}
export function getUserNickName(params) {
  return request({
    url: `/dataProduct/userGrant/getUserNickName`,
    method: 'get',
    params: params
  });
}

// 查询用户维度权限清单
export function queryUserDimDetail(params) {
  return request({
    url: `dataProduct/userGrant/queryUserDimDetail`,
    method: 'get',
    params: params
  });
}

// 用户权限回收
export function cancelUserGrant(data) {
  return request({
    url: `dataProduct/userGrant/cancelUserGrant`,
    method: 'post',
    data: data
  });
}
