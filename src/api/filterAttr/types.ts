/**
 * 筛选属性查询参数类型 any数字类型
   页码，数字类型
   每页条数，数字类型
 */
export interface FilterAttrDefQuery {
  pageNum: any; 
  pageSize: any; 
  attrName: string;
}

/**
 * 筛选属性视图对象
 */
export interface FilterAttrDefVO extends BaseEntity {
  id?: number;
  attrCode?: string;
  attrName: string;
  attrDesc: string;
}

export interface FilterAttrDefForm {
  id?: number;
  attrCode?: string;
  attrName: string;
  attrDesc: string;
}
