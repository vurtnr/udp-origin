import request from '@/utils/request';

// 查询栏目列表
export const getColumnList = (data) => {
  return request({
    url: '/dataProduct/udpActivityColumn/listActivityColumn',
    method: 'get',
    params: data
  });
};

// 保存栏目
export const saveColumn = (data) => {
  return request({
    url: '/dataProduct/udpActivityColumn/saveActivityColumn',
    method: 'post',
    data: data
  });
};

// 更新栏目
export const updColumn = (data) => {
  return request({
    url: '/dataProduct/udpActivityColumn/updateActivityColumn',
    method: 'post',
    data: data
  });
};

// 删除栏目
export const deleteColumn = (data) => {
  return request({
    url: '/dataProduct/udpActivityColumn/delActivityColumn',
    method: 'post',
    data: data
  });
};

// 校验栏目是否重名
export const checkRepeatName = (data) => {
  return request({
    url: '/dataProduct/udpActivityColumn/checkRepeatName',
    method: 'get',
    params: data
  });
};
