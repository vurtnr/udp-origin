import request from '@/utils/request';

// 查询消息列表
export const getMessageList = (data) => {
  return request({
    url: '/dataProduct/notificationCenter/listNotification',
    method: 'get',
    params: data
  });
};

// 批量删除消息
export const deleteMessage = (data) => {
  return request({
    url: '/dataProduct/notificationCenter/batchDelNotification',
    method: 'post',
    data: data
  });
};

// 批量已读消息
export const readMessage = (data) => {
  return request({
    url: '/dataProduct/notificationCenter/batchReadNotification',
    method: 'post',
    data: data
  });
};
