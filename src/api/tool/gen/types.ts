export interface TableVO extends BaseEntity {
  createDept: number | string;
  tableId: string | number;
  tableName: string;
  tableComment: string;
  subTableName?: any;    /**any字符串 */
  subTableFkName?: any;  /**any字符串 */
  className: string;
  tplCategory: string;
  packageName: string;
  moduleName: string;
  businessName: string;
  functionName: string;
  functionAuthor: string;
  genType: string;
  genPath: string;
  pkColumn?: any;   /**any字符串 */
  columns?: any;   /**any数组 */
  options?: any;  /**any数组 */
  remark?: any;    /**any字符串 */
  treeCode?: any;   /**any字符串 */
  treeParentCode?: any;   /**any字符串 */
  treeName?: any;  /**any字符串 */
  menuIds?: any;   /**any数组 */
  parentMenuId?: any;  /**any字符串 */
  parentMenuName?: any;  /**any字符串 */
  tree: boolean;
  crud: boolean;
}

export interface TableQuery extends PageQuery {
  tableName: string;
  tableComment: string;
  dataName: string;
}

export interface DbColumnVO extends BaseEntity {
  createDept?: any;    /**any字符串 */
  columnId?: any;    /**any字符串 */
  tableId?: any;     /**any字符串 */
  columnName?: any;    /**any字符串 */
  columnComment?: any;  /**any字符串 */
  columnType?: any;     /**any字符串 */
  javaType?: any;     /**any字符串 */
  javaField?: any;   /**any boolean */
  isPk?: any;     /**any boolean */
  isIncrement?: any;   /**any boolean */
  isRequired?: any;   /**any boolean */
  isInsert?: any;   /**any boolean */
  isEdit?: any;    /**any boolean */
  isList?: any;    /**any boolean */
  isQuery?: any;   /**any boolean */ 
  queryType?: any;   /**any字符串 */
  htmlType?: any;    /**any字符串 */
  dictType?: any;   /**any字符串 */
  sort?: any;    /**any字符串 */
  increment: boolean;
  capJavaField?: any;
  usableColumn: boolean;
  superColumn: boolean;
  list: boolean;
  pk: boolean;
  insert: boolean;
  edit: boolean;
  query: boolean;
  required: boolean;
}

export interface DbTableVO {
  createDept?: any;   /**any字符串 */
  tableId?: any;    /**any字符串 */
  tableName: string;   
  tableComment: string;
  subTableName?: any;   /**any字符串 */
  subTableFkName?: any;  /**any字符串 */
  className?: any;   /**any字符串 */
  tplCategory?: any;    /**any字符串 */
  packageName?: any;   /**any字符串 */
  moduleName?: any;   /**any字符串 */  
  businessName?: any;   /**any字符串 */
  functionName?: any;   /**any字符串 */
  functionAuthor?: any;   /**any字符串 */
  genType?: any;   /**any字符串 */
  genPath?: any;   /**any字符串 */
  pkColumn?: any;   /**any字符串 */
  columns: DbColumnVO[];
  options?: any;     /**any数组 */
  remark?: any;     /**any字符串 */
  treeCode?: any;    /**any字符串 */
  treeParentCode?: any;   /**any字符串 */
  treeName?: any;    /**any字符串 */
  menuIds?: any;    /**any数组 */
  parentMenuId?: any;    /**any字符串 */
  parentMenuName?: any;   /**any字符串 */
  tree: boolean;
  crud: boolean;
}

export interface DbTableQuery extends PageQuery {
  tableName: string;
  tableComment: string;
}

export interface GenTableVO {
  info: DbTableVO;
  rows: DbColumnVO[];
  tables: DbTableVO[];
}

export interface DbColumnForm extends BaseEntity {
  createDept: number;
  columnId: string;
  tableId: string;
  columnName: string;
  columnComment: string;
  columnType: string;
  javaType: string;
  javaField: string;
  isPk: string;
  isIncrement: string;
  isRequired: string;
  isInsert?: any;   /**any boolean */
  isEdit: string;
  isList: string;
  isQuery?: any;    /**any boolean */
  queryType: string;
  htmlType: string;
  dictType: string;
  sort: number;
  increment: boolean;
  capJavaField: string;
  usableColumn: boolean;
  superColumn: boolean;
  list: boolean;
  pk: boolean;
  insert: boolean;
  edit: boolean;
  query: boolean;
  required: boolean;
}

export interface DbParamForm {
  treeCode?: any;   /**any boolean */
  treeName?: any;   /**any boolean */
  treeParentCode?: any;  /**any boolean */
  parentMenuId: string;
}

export interface DbTableForm extends BaseEntity {
  createDept?: any;   /**any boolean */
  tableId: string | string;
  tableName: string;
  tableComment: string;
  subTableName?: any;  /**any boolean */
  subTableFkName?: any;  /**any boolean */
  className: string;
  tplCategory: string;
  packageName: string;
  moduleName: string;
  businessName: string;
  functionName: string;
  functionAuthor: string;
  genType: string;
  genPath: string;
  pkColumn?: any;  /**any boolean */
  columns: DbColumnForm[];
  options: string;
  remark?: any;  /**any boolean */
  treeCode?: any;
  treeParentCode?: any;  /**any boolean */ 
  treeName?: any;  /**any boolean */
  menuIds?: any;  /**any 数组 */
  parentMenuId: string;
  parentMenuName?: any;   /**any boolean */
  tree: boolean;
  crud: boolean;
  params: DbParamForm;
}
