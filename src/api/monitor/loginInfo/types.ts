export interface LoginInfoVO {
  infoId: string | number;
  tenantId: string | number;
  userName: string;
  status: string;
  ipaddr: string;
  loginLocation: string;
  browser: string;
  os: string;
  msg: string;
  loginTime: string;
}
/**any为字符串类型 */
export interface LoginInfoQuery extends PageQuery {
  ipaddr: string;
  userNum: string;
  userName: string;
  status: string;
  startTime: any;
  endTime: any;
  timeOrder: any;
}
