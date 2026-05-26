import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { RouteRecordRaw } from 'vue-router';

// 获取路由 any对象类型
export function getRouters(params:any): AxiosPromise<RouteRecordRaw[]> {
  /** params - 路由查询参数对象 */
  return request({
    url: '/system/menu/getRouters',
    method: 'get',
    params,
  });
}
