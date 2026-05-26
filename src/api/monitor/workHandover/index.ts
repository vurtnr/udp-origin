import request from '@/utils/request';
import { WorkHandoverQuery, WorkHandoverVO, WorkHandoverForm } from './types';
import { AxiosPromise } from 'axios';

// 查询移交日志列表
export function list(query: WorkHandoverQuery): AxiosPromise<WorkHandoverVO[]> {
  return request({
    url: '/system/handOverLog/list',
    method: 'get',
    params: query
  });
}

/**
 * 保存工作移交
 */
export const saveWorkHandover = (data: WorkHandoverForm): AxiosPromise<any> => {
  /** @returns AxiosPromise<any> - 保存工作移交的响应数据 */
  return request({
    url: '/system/operlog',
    data,
    method: 'post'
  });
};
