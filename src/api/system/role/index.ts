import { UserVO } from '@/api/system/user/types';
import { UserQuery } from '@/api/system/user/types';
import { AxiosPromise } from 'axios';
import { RoleQuery, RoleVO, RoleDeptTree } from './types';
import request from '@/utils/request';
/**any为对象 */
export const listRole = (query: any) => {
  /** query - 角色查询参数对象，包含角色名称、状态等 */
  return request({
    url: '/system/role/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询角色详细
 */
export const getRole = (roleId: string | number): AxiosPromise<RoleVO> => {
  return request({
    url: '/system/role/' + roleId,
    method: 'get'
  });
};
/**
 * 获取默认角色
 */
export const getDefaultRole = () => {
  return request({
    url: '/system/role/getDefaultRole',
    method: 'get'
  });
};
/**
 * 新增角色any为对象
 */
export const addRole = (data: any) => {
  /** data - 角色信息对象，包含角色名称、权限等 */
  return request({
    url: '/system/role',
    method: 'post',
    data: data
  });
};

/**
 * 修改角色 any为对象
 * @param data
 */
export const updateRole = (data: any) => {
  /** data - 角色信息对象，包含角色ID、角色名称、权限等 */
  return request({
    url: '/system/role',
    method: 'put',
    data: data
  });
};

/**
 * 角色数据权限any为对象
 */
export const dataScope = (data: any) => {
  /** data - 角色数据权限对象，包含角色ID、部门ID等 */
  return request({
    url: '/system/role/dataScope',
    method: 'put',
    data: data
  });
};

/**
 * 角色状态修改
 */
export const changeRoleStatus = (roleId: string | number, status: string) => {
  const data = {
    roleId,
    status
  };
  return request({
    url: '/system/role/changeStatus',
    method: 'put',
    data: data
  });
};

/**
 * 删除角色
 */
export const delRole = (roleId: Array<string | number> | string | number) => {
  return request({
    url: '/system/role/' + roleId,
    method: 'delete'
  });
};

/**
 * 查询角色已授权用户列表
 */
export const allocatedUserList = (query: UserQuery): AxiosPromise<UserVO[]> => {
  return request({
    url: '/system/role/authUser/allocatedList',
    method: 'get',
    params: query
  });
};

/**
 * 查询角色未授权用户列表
 */
export const unallocatedUserList = (query: UserQuery): AxiosPromise<UserVO[]> => {
  return request({
    url: '/system/role/authUser/unallocatedList',
    method: 'get',
    params: query
  });
};

/**
 * 取消用户授权角色 any为对象
 */
export const authUserCancel = (data: any) => {
  /** data - 取消授权信息对象，包含角色ID和用户ID */
  return request({
    url: '/system/role/authUser/cancel',
    method: 'put',
    data: data
  });
};

/**
 * 批量取消用户授权角色 any为对象
 */
export const authUserCancelAll = (data: any) => {
  /** data - 批量取消授权信息对象，包含角色ID和用户ID列表 */
  return request({
    url: '/system/role/authUser/cancelAll',
    method: 'put',
    data: data
  });
};

/**
 * 授权用户选择 any为对象
 */
export const authUserSelectAll = (data: any) => {
  /** data - 授权用户信息对象，包含角色ID和用户ID列表 */
  return request({
    url: '/system/role/authUser/selectAll',
    method: 'post',
    data: data
  });
};
// 根据角色ID查询部门树结构
export const deptTreeSelect = (roleId: string | number): AxiosPromise<RoleDeptTree> => {
  return request({
    url: '/system/role/deptTree/' + roleId,
    method: 'get'
  });
};
// 2025-06-05日，新版角色管理 any为对象
export const saveRoleAll = (data: any) => {
  /** data - 新版角色管理信息对象，包含角色的所有配置 */
  return request({
    url: '/system/role/saveRoleAll',
    method: 'post',
    data: data
  });
};
/**any为对象 */
export const listRoleGroup = (query: any) => {
  /** query - 角色组查询参数对象，包含角色组名称、状态等 */
  return request({
    url: '/system/role/listRoleGroup',
    method: 'get',
    params: query
  });
};
/**any为对象 */
export const getRoleAuthList = (query: any) => {
  /** query - 角色授权列表查询参数对象，包含角色ID等 */
  return request({
    url: '/system/role/queryRoleAuthList',
    method: 'get',
    params: query
  });
};
/**any为对象 */
export const getRoleCombAuthList = (query: any) => {
  /** query - 角色组合授权列表查询参数对象，包含角色ID等 */
  return request({
    url: '/system/role/queryRoleCombinationAuthList',
    method: 'get',
    params: query
  });
};
/**any为对象 */
export const initCombAuthByRoleId = (query: any) => {
  /** query - 初始化组合授权查询参数对象，包含角色ID等 */
  return request({
    url: '/system/role/initCombinationAuthListByRoleId',
    method: 'get',
    params: query
  });
};
/**any为对象 */
export const getAllServiceList = (query: any) => {
  /** query - 服务列表查询参数对象，包含查询条件 */
  return request({
    url: '/system/role/getAllServiceList',
    method: 'post',
    data: query
  });
};
/**any为对象 */
export const getAllReportList = (query: any) => {
  /** query - 报告列表查询参数对象，包含查询条件 */
  return request({
    url: '/system/role/getAllReportList',
    method: 'post',
    data: query
  });
};
/**any为对象 */
export const getAllIndexList = (query: any) => {
  /** query - 指标列表查询参数对象，包含查询条件 */
  return request({
    url: '/system/role/getAllIndexList',
    method: 'post',
    data: query
  });
};
/**any为对象 */
export const getAllMeaList = (query: any) => {
  /** query - 度量列表查询参数对象，包含查询条件 */
  return request({
    url: '/system/role/getAllMeaList',
    method: 'post',
    data: query
  });
};
/**any为对象 */
export const delRoleGroup = (params: any) => {
  /** params - 删除角色组参数对象，包含角色组ID */
  return request({
    url: '/system/role/deleteRoleGroup',
    method: 'get',
    params: params
  });
};
/**any为对象 */
export const getDimMeaTreeData = (params: any) => {
  /** params - 维度度量树数据查询参数对象，包含查询条件 */
  return request({
    url: '/system/role/getDimMeaTreeData',
    method: 'get',
    params: params
  });
};
/**any为对象 */
export const saveRoleGroup = (params: any) => {
  /** params - 保存角色组参数对象，包含角色组名称、权限等 */
  return request({
    url: '/system/role/saveRoleGroup',
    method: 'post',
    data: params
  });
};
/**any为对象 */
export const getUsersByRoleGroup = (params: any) => {
  /** params - 角色组用户查询参数对象，包含角色组ID */
  return request({
    url: '/system/role/authUser/getUsersByRoleGroup',
    method: 'get',
    params: params
  });
};
/**any为对象 */
export const getUnselectUsersByRoleGroup = (params: any) => {
  /** params - 角色组未选择用户查询参数对象，包含角色组ID */
  return request({
    url: '/system/role/authUser/getUnselectUsersByRoleGroup',
    method: 'get',
    params: params
  });
};
/**any为对象 */
export const deleteUserInRoleGroup = (params: any) => {
  /** params - 删除角色组用户参数对象，包含角色组ID和用户ID */
  return request({
    url: '/system/role/authUser/deleteUserInRoleGroup',
    method: 'post',
    data: params
  });
};
/**any为对象 */
export const batchDeleteUserInRoleGroup = (params: any) => {
  /** params - 批量删除角色组用户参数对象，包含角色组ID和用户ID列表 */
  return request({
    url: '/system/role/authUser/batchDeleteUserInRoleGroup',
    method: 'post',
    data: params
  });
};
/**any为对象 */
export const grantUsersToRoleGroups = (params: any) => {
  /** params - 授予用户角色组权限参数对象，包含用户ID列表和角色组ID列表 */
  return request({
    url: '/system/role/authUser/grantUsersToRoleGroups',
    method: 'post',
    data: params
  });
};

/**
 * 同步天玑角色中的用户到永洪
 * @param params 角色id
 */
export const syncRoleUserToYongHong = (roleId: any) => {
  /** params - 角色id */
  return request({
    url: '/system/role/syncRoleUserToYongHong?roleId=' + roleId,
    method: 'get'
  });
};
