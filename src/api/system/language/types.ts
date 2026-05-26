// 国际化列表
export interface LanguageQuery extends PageQuery {
  code?: string | number;
  enUs?: string;
  zhCn?: string;
}

export interface LanguageVo {
  id: string | number;
  code: string | number;
  enUs: string | null;
  zhCn: string | null;
}

export interface LanguageForm {
  id?: string | number;
  code: string | number;
  enUs: string;
  zhCn: string;
}
