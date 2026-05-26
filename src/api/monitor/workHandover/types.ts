export interface WorkHandoverQuery extends PageQuery {
  userType: string;
  userNum: string;
  userName: string;
  deptId: string;
  approveStatus: string;
  orderBy: string | null | number;
  handOverTime: any;
}

export interface WorkHandoverVO extends BaseEntity {
  operId?: any;
  heirNum?: string | number;
  title?: string;
  heirName?: string;
  heirSubsidiaryOrg?: string;
  recipientNum?: number | string;
  recipientName?: string;
  recipientSubsidiaryOrg?: string;
  status?: number;
  operTime?: string;
}
/**any为数组 */
export interface WorkHandoverForm {
  id: string;
  handoverType: string;
  userId: string;
  userName: string;
  deptName: string;
  targetUserId: string;
  targetUserName: string;
  targetDeptName: string;
  createTime: string;
  approveStatus: string;
  apiServerNums: number;
  apiServerList: any;
  dataSetServerNums: number;
  dataSetServerList: any;
}
