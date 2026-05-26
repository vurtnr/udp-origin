import request from '@/utils/request';
import { LanguageQuery, LanguageForm } from './types';

// 查询国际化列表
export function listSysLanguage(query: LanguageQuery) {
  return request({
    url: '/system/sysLanguage/list',
    method: 'get',
    params: query
  });
}

// 查询国际化详细
export function getSysLanguage(id: string | number | (string | number)[]) {
  return request({
    url: '/system/sysLanguage/' + id,
    method: 'get'
  });
}

// 新增国际化
export function addSysLanguage(data: LanguageForm) {
  return request({
    url: '/system/sysLanguage',
    method: 'post',
    data: data
  });
}

// 修改国际化
export function updateSysLanguage(data: LanguageForm) {
  return request({
    url: '/system/sysLanguage',
    method: 'put',
    data: data
  });
}

// 删除国际化
export function delSysLanguage(id: string | number | (string | number)[]) {
  return request({
    url: '/system/sysLanguage/' + id,
    method: 'delete'
  });
}

// 国际化字典表
export function getLangMessage(data: { lang: string }) {
  return request({
    url: '/system/sysLanguage/getLang',
    method: 'get',
    params: data
  });
}
