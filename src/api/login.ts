import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { LoginData, LoginResult, VerifyCodeResult, TenantInfo } from './types';
import { UserInfo } from '@/api/system/user/types';

/**
 * @param data {LoginData}
 * @returns
 */
export function login(data: LoginData): AxiosPromise<LoginResult> {
  const params = {
    tenantId: data.tenantId,
    username: data.username.trim(),
    password: data.password,
    code: data.code,
    uuid: data.uuid
  };
  return request({
    url: '/auth/login',
    headers: {
      isToken: false
    },
    method: 'post',
    data: params
  });
}

// 注册方法 any为对象类型
export function register(data: any) {
  /** data - 注册信息对象，包含租户ID、用户名、密码等 */
  return request({
    url: '/auth/register',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  });
}

/**
 * 注销
 */
export function logout() {
  return request({
    url: '/auth/logout',
    method: 'post'
  });
}

/*
 * AES签名获取
 */
export function aesAuth() {
  return request({
    url: '/auth/aes/sign'
  });
}

/**
 * 获取验证码
 */
export function getCodeImg(): AxiosPromise<VerifyCodeResult> {
  return request({
    url: '/code',
    headers: {
      isToken: false
    },
    method: 'get',
    timeout: 20000
  });
}

// 获取用户详细信息
export function getInfo(): AxiosPromise<UserInfo> {
  return request({
    url: '/system/user/getInfo',
    method: 'get'
  });
}

// 获取租户列表
export function getTenantList(): AxiosPromise<TenantInfo> {
  return request({
    url: '/auth/tenant/list',
    headers: {
      isToken: false
    },
    method: 'get'
  });
}
export function ssoLoginUrl(): AxiosPromise<any> {
  /** @returns AxiosPromise<any> - 包含SSO登录URL的响应数据 */
  return request({
    url: '/auth/ssoLoginUrl',
    headers: {
      isToken: false
    },
    method: 'get'
  });
}
/**any对象类型 */
export function ssoLogin(params: any): AxiosPromise<any> {
  return request({
    url: '/auth/ssoLogin',
    headers: {
      isToken: false
    },
    method: 'get',
    params: params
  });
}

// 获取默认语言
export const getLangCon = (params: any) => {
  /** params - 语言查询参数对象，包含语言配置ID等 */
  return request({
    url: 'dataProduct/multiLanguage/listMultiLanguage',
    method: 'get',
    params: params
  });
};

// 获取所有语言
export const getAllLangCon = () => {
  return request({
    url: '/dataProduct/multiLanguage/listOverallLanguage',
    method: 'get'
  });
};

export const getAllListOverallLanguageLang = () => {
  return request({
    url: '/dataProduct/multiLanguage/listOverallLanguageLang',
    method: 'get'
  });
};

// 获取周期支持的所有语言 any对象类型
export const listCycleLang = (params: any) => {
  /** params - 周期语言查询参数对象，包含langConfigId、reportId等 */
  return request({
    url: 'dataProduct/udpReport/listCycleLang',
    method: 'get',
    params: params
  });
};

// 获取指标支持的语言类型 any对象
export const listIndexLangType = (params: any) => {
  /** params - 指标语言类型查询参数对象，包含langConfigId等 */
  return request({
    url: '/dataProduct/udpIndexNew/listIndexLangType',
    method: 'get',
    params: params
  });
};
