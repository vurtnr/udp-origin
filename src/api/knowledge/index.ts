import request from '@/utils/request';
import { knowQuery, knowVO, knowUrlVO, knowUrlInfo, knowSortList } from './types';

//知识专区列表
export function getKnowList(query: knowQuery) {
  return request({
    url: '/onestop/osKnowledgeZone/list',
    method: 'get',
    params: query
  });
}

// 新增保存
export function addKnowledge(query: knowVO) {
  return request({
    url: '/onestop/osKnowledgeZone',
    method: 'post',
    data: query
  });
}

// 更新
export function editKnowledge(query: knowVO) {
  return request({
    url: '/onestop/osKnowledgeZone',
    method: 'put',
    data: query
  });
}

// 删除
export function deleteKnowledge(zoneIds: string | undefined) {
  return request({
    url: `/onestop/osKnowledgeZone/${zoneIds}`,
    method: 'delete'
  });
}

// 查看知识链接
export function getKnowledgeSetting(query: knowUrlInfo) {
  return request({
    url: `/onestop/osKnowledgeSetting/list`,
    method: 'get',
    params: query
  });
}

//保存知识链接
export function setKnowledgeSetting(query: knowUrlVO) {
  return request({
    url: `/onestop/osKnowledgeSetting`,
    method: 'put',
    data: query
  });
}

//拖拽排序
export function sortKnowledge(query: Array<knowSortList>) {
  return request({
    url: `/onestop/osKnowledgeZone/sort`,
    method: 'put',
    data: query
  });
}
