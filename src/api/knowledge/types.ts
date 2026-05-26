/**
 * 列表入参
 */
export interface knowQuery {
  knowledgeType: string | number;
}

/**
 * 列表
 */
export interface knowVO {
  zoneId?: string;
  zoneType?: string;
  name?: string;
  redirectUrl?: string;
  knowledgeType?: string;
  status?: string;
  orderNum?: number;
  createDept?: string | number;
  createBy?: string | number;
  createTime?: string;
}

/**
 * 知识链接
 */
export interface urlFormVO {
  redirectUrl: string;
}

export interface knowUrlVO {
  zoneId: string;
  zoneType: string | number;
  redirectUrl: string;
}

export interface knowUrlInfo extends PageQuery {
  zoneType: string | number;
}

export interface knowSortList {
  zoneId: string | undefined;
  orderNum: number;
}
