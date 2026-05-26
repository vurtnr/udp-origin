import request from '@/utils/request';

// 查询报表分组列表
export const getDgServiceGroupList = (data) => {
  return request({
    url: '/dataProduct/dgServiceGroup/listDgServiceGroup',
    method: 'get',
    params: data
  });
};

// 保存报表分组
export const saveDgServiceGroup = (data) => {
  return request({
    url: '/dataProduct/dgServiceGroup/saveDgServiceGroup',
    method: 'post',
    data: data
  });
};

// 更新报表分组
export const updateDgServiceGroup = (data) => {
  return request({
    url: '/dataProduct/dgServiceGroup/updateDgServiceGroup',
    method: 'post',
    data: data
  });
};

// 删除报表分组
export const deleteDgServiceGroup = (data) => {
  return request({
    url: '/dataProduct/dgServiceGroup/deleteDgServiceGroup',
    method: 'post',
    data: data
  });
};
