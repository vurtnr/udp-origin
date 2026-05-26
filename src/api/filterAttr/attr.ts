import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { FilterAttrDefQuery, FilterAttrDefVO, FilterAttrDefForm} from './types';

// 查询筛选属性列表
export const filterAttrlist = (query?: FilterAttrDefQuery): AxiosPromise<FilterAttrDefVO[]> => {
return request({
    url: '/dataProduct/attrManage/list',
    method: 'get',
    params: query
});
};

// 新增筛选属性
export const addFilterAttr = (data: FilterAttrDefForm) => {
return request({
    url: '/dataProduct/attrManage',
    method: 'post',
    data: data
});
};

// 查询筛选属性详细
export const getFilterAttr = (id: number): AxiosPromise<FilterAttrDefVO> => {
return request({
    url: '/dataProduct/attrManage/' + id,
    method: 'get'
});
};
  
  
// 修改筛选属性
export const updateFilterAttr = (data: FilterAttrDefForm) => {
return request({
    url: '/dataProduct/attrManage',
    method: 'put',
    data: data
});
};

// 删除筛选属性
export const delFilterAttr = (id: number) => {
return request({
    url: '/dataProduct/attrManage/' + id,
    method: 'delete'
});
};
  