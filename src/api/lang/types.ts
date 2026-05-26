export interface languageList {
  resourceId: string;
  langType: string;
  langValue: string | null;
}
export interface langQuery extends PageQuery {
  keyword: string;
  classify:string;
  type:string;
  refPage:string;
}

export interface langVO extends BaseEntity {
  resourceId:string;
  resourceName:string;
  resourceClassifyLabel?:string;
  resourceTypeLabel:string;
  resourceRefPageLabel:string;
  updateTime:string;
  languageList:languageList[];
}

export interface langForm {
  resourceId:string;
  resourceName:string;
  resourceClassifyLabel?:string;
  resourceTypeLabel:string;
  resourceRefPageLabel:string;
  updateTime:string;
  languageList:languageList[];
}
