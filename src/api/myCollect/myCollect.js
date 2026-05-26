import request from '@/utils/request';

/*收藏*/
export function collect(data) {
  return request({
    url: `dataProduct/udpCollectInfo/collect`,
    method: 'post',
    data: data
  });
}
//我的收藏-报表列表
export function getStatementCollectList(params) {
  return request({
    url: `/dataProduct/udpCollectInfo/getStatementCollectListLang`,
    method: 'get',
    params: params
  });
}

//我的收藏-报告列表
export function getReportCollectList(params) {
  return request({
    url: `/dataProduct/udpCollectInfo/getReportCollectListLang`,
    method: 'get',
    params: params
  });
}
//查询指标卡片收藏列表
export function getIndexCollectList(params) {
  return request({
    url: `/dataProduct/udpCollectInfo/getIndexCollectListLang`,
    method: 'get',
    params: params
  });
}
//查询内容收藏列表
export function getActivityCollectList(params) {
  return request({
    url: `/dataProduct/udpCollectInfo/getActivityCollectList`,
    method: 'get',
    params: params
  });
}
// 查询栏目列表
export const getColumnList = (data) => {
  return request({
    url: '/dataProduct/udpActivityColumn/listActivityColumn',
    method: 'get',
    params: data
  });
};
