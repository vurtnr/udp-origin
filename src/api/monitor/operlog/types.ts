export interface OperLogQuery extends PageQuery {
  // title: string;
  // operName: string;
  // businessType: string;
  // status: string;
  // orderByColumn: string;
  // isAsc: string;
  userNum: string;
  userName: string;
  businessType: string;
  title: string;
  timeOrder: string | null | number;
  startTime: any;
  endTime: any;
}

export interface OperLogVO extends BaseEntity {
  operId: string | number;
  tenantId: string;
  title: string;
  businessType: number;
  businessTypes: number[] | undefined;
  method: string;
  requestMethod: string;
  operatorType: number;
  operName: string;
  deptName: string;
  operUrl: string;
  operIp: string;
  operLocation: string;
  operParam: string;
  jsonResult: string;
  status: number;
  errorMsg: string;
  operTime: string;
  costTime: number;
}

export interface OperLogForm {
  operId?: any;
  tenantId?: string | number;
  title?: string;
  loingInfo?: string;
  businessType?: number;
  businessTypes?: number[] | undefined;
  method?: string;
  requestMethod?: string;
  operatorType?: number;
  operName?: string;
  deptName?: string;
  operUrl?: string;
  operIp?: string;
  operLocation?: string;
  operParam?: string;
  jsonResult?: string;
  status?: number;
  errorMsg?: string;
  operTime?: string;
  costTime?: number;
}
