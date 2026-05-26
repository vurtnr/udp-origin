/**
 * 菜单树形结构类型
 */
export interface DeptTreeOption {
  id: string;
  label: string;
  parentId: string;
  weight: number;
  children?: DeptTreeOption[];
}

export interface RoleDeptTree {
  checkedKeys: string[];
  depts: DeptTreeOption[];
}

export interface RoleVO extends BaseEntity {
  indexIds: any;   /**any数组 - 指标ID数组，实际为字符串或数字数组 */
  reportIds: any;  /**any数组 - 报告ID数组，实际为字符串或数字数组 */
  stateIds: any;   /**any数组 - 状态ID数组，实际为字符串或数字数组 */
  roleId: string | number;
  roleName: string;
  roleKey: string;
  roleSort: number;
  dataScope: string;
  menuCheckStrictly: boolean;
  deptCheckStrictly: boolean;
  status: string;
  delFlag: string;
  remark?: any;   /**any字符串 - 备注信息，实际为字符串类型 */
  flag: boolean;
  menuIds?: Array<string | number>;
  deptIds?: Array<string | number>;
  admin: boolean;
}

export interface RoleQuery extends PageQuery {
  roleName?: string;
  status?: string;
  orderByColumn?: string;
  isAsc?: string;
}

export interface RoleForm {
  roleName: string;
  roleSort: number;
  status: string;
  expiryType: string;
  expiryTime: string;
  createTime: any;  /**创建时间，实际为字符串或日期类型*/
  menuCheckStrictly: boolean;
  deptCheckStrictly: boolean;
  remark: string;
  isDefault: string;
  dataScope?: string;
  roleId: string | undefined;
  menuIds: Array<string | number>;
  deptIds: Array<string | number>;
  stateIds: Array<string | number>;
  reportIds: Array<string | number>;
  indexIds: Array<string | number>;
}
