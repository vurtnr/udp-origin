import request from '@/utils/request';

// 查询数据源列表
export const getDataSourceList = (data) => {
  return request({
    url: '/dataProduct/newIndexDatasource/listNewIndexDatasource',
    method: 'get',
    params: data
  });
};

// 保存数据源
export const saveDataSource = (data) => {
  return request({
    url: '/dataProduct/newIndexDatasource/saveNewIndexDatasource',
    method: 'post',
    data: data
  });
};

// 更新数据源
export const updDataSource = (data) => {
  return request({
    url: '/dataProduct/newIndexDatasource/updateNewIndexDatasource',
    method: 'post',
    data: data
  });
};

// 删除数据源
export const deleteDataSource = (data) => {
  return request({
    url: '/dataProduct/newIndexDatasource/deleteNewIndexDatasource',
    method: 'post',
    data: data
  });
};

//获取数据源详情
export const getDataSourceDetail = (data) => {
  return request({
    url: '/dataProduct/newIndexDatasource/getNewIndexDatasource',
    method: 'get',
    params: data
  });
};
