import request from '@/utils/request';
import { OperLogQuery, OperLogVO, OperLogForm } from './types';
import { AxiosPromise } from 'axios';

// 查询操作日志列表
export function list(query: OperLogQuery): AxiosPromise<OperLogVO[]> {
  return request({
    url: '/system/operlog/list',
    method: 'get',
    params: query
  });
}

/**
 * 查询详细
 */
export const detail = (id: string | number): AxiosPromise<OperLogForm> => {
  return request({
    url: '/system/operlog/' + id,
    method: 'get'
  });
};

// 删除操作日志
export function delOperlog(operId: string | number | Array<string | number>) {
  return request({
    url: '/system/operlog/' + operId,
    method: 'delete'
  });
}

// 清空操作日志
export function cleanOperlog() {
  return request({
    url: '/system/operlog/clean',
    method: 'delete'
  });
}
