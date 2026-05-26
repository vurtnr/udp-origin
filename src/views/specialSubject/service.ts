import request from "@/utils/request";

export function getLabelList() {
  return request({
    url: 'dataProduct/udpTopic/getLabelList',
    method: 'get'
  });
}

export function getTopicList(param: any) { // any - 查询参数对象 (Object<{labelId?: string, pageSize?: number, pageNum?: number}>)  
  return request({
    url: 'dataProduct/udpTopic/list',
    method: 'get',
    params: param
  });
}
