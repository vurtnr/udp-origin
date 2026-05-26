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
export function GetContentsList(params) {
  return request({
    url: `dataProduct/dgActivityInfo/list`,
    method: 'get',
    params
  });
}

//内容上下架
export function OnOffShelf(params = {}) {
  return request({
    url: `dataProduct/dgActivityInfo/onOffShelf`,
    method: 'put',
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
    params: params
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

export function getDetailById(id, opType) {
  return request({
    url: `dataProduct/dgActivityInfo/${id}/${opType}`,
    method: 'get'
  });
}
export function getShowServiceList(params) {
  return request({
    url: `dataProduct/dgService/showServiceList`,
    method: 'get',
    params
  });
}
