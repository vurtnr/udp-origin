import { GroupIdEnums } from '@/enums/AssetsClassesEnum';
/* 生成标签属性 */
export function useGenerateTagProps(groupId: number) {
  const classesTagModel = { className: '', label: '' };
  switch (groupId) {
    case GroupIdEnums.BUSINESS_OBJECT:
      classesTagModel.className = 'yellow';
      classesTagModel.label = '业务对象';
      break;
    case GroupIdEnums.LOGICAL_ENTITY:
      classesTagModel.className = 'blue';
      classesTagModel.label = '逻辑实体';
      break;
    case GroupIdEnums.DATA_STANDARD:
      classesTagModel.className = 'purple';
      classesTagModel.label = '数据标准';
      break;
    case GroupIdEnums.BUSINESS_METRICS:
      classesTagModel.className = 'orange';
      classesTagModel.label = '业务指标';
      break;
    case GroupIdEnums.BUSINESS_TERMS:
      classesTagModel.className = 'green';
      classesTagModel.label = '业务术语';
      break;
    case GroupIdEnums.DATA_SERVICE:
      classesTagModel.className = 'lightblue';
      classesTagModel.label = '数据服务';
      break;
  }
  return classesTagModel;
}

/* 生成详情url */
export function useGenerateDetailUrl(id: string, groupId: number) {
  let url = '';
  switch (groupId) {
    case GroupIdEnums.BUSINESS_OBJECT:
      url = `/assets-dir/details/business-object/${id}`;
      break;
    case GroupIdEnums.LOGICAL_ENTITY:
      url = `/assets-dir/details/logical-entity/${id}`;
      break;
    case GroupIdEnums.DATA_STANDARD:
      url = `/assets-dir/details/data-standard/${id}`;
      break;
    case GroupIdEnums.BUSINESS_METRICS:
      url = `/assets-dir/details/business-metrics/${id}`;
      break;
    case GroupIdEnums.BUSINESS_TERMS:
      url = `/assets-dir/details/business-terms/${id}`;
      break;
    case GroupIdEnums.DATA_SERVICE:
      url = `/assets-dir/details/data-service/${id}`;
      break;
  }
  return url;
}

export function useSecretLevelTagProps(id: string) {
  const classesTagModel = { className: '', label: '' };
  switch (id) {
    case '1':
      classesTagModel.className = 'blue';
      classesTagModel.label = '外部公开';
      break;
    case '2':
      classesTagModel.className = 'orange';
      classesTagModel.label = '内部公开';
      break;
    case '3':
      classesTagModel.className = 'red';
      classesTagModel.label = 'A级商业秘密';
      break;
    case '4':
      classesTagModel.className = 'purple';
      classesTagModel.label = 'AA级商业秘密';
      break;
    case '5':
      classesTagModel.className = 'red';
      classesTagModel.label = 'AAA级商业秘密';
      break;
  }
  return classesTagModel;
}
