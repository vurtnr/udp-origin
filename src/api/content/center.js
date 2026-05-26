import request from '@/utils/request';

/*内容中心*/

// 内容类型
export function GetContentClasses() {
  return request({
    url: `/system/dict/data/typeByCdn?dictType=activity_type`,
    method: 'get'
  });
}

//查询活动信息列表
export function GetContentsList(
  params = {
    activityTitle,
    activityType,
    activityStatus,
    createStartTime,
    createEndTime,
    onShelfStartTime,
    onShelfEndTime,
    pageSize,
    pageNum
  }
) {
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
    method: 'post',
    params
  });
}
