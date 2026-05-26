import request from '@/utils/request';
import { langQuery, langVO, langForm } from './types';
import { AxiosPromise } from 'axios';

// 查询操作日志列表
export function list(query: langQuery): AxiosPromise<langVO[]> {
  return request({
    url: '/dataProduct/multiLanguage/listMultiLanguageManage',
    method: 'get',
    params: query
  });
}

//编辑保存 any对象类型
export function saveListInfo(data:any) {
  /** data - 语言信息对象，包含需要更新的语言管理数据 */
  return request({
    url: '/dataProduct/multiLanguage/updateMultiLanguageManage',
    method: 'post',
    data: data
  });
}


