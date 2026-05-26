function useAssetsType(assetsType: string) {
  const typeModel = { className: '', label: '' };
  switch (assetsType) {
    case 'T001':
      typeModel.className = 'yellow';
      typeModel.label = '业务对象';
      break;
    case 'T002':
      typeModel.className = 'blue';
      typeModel.label = '逻辑实体';
      break;
    case 'T003':
      typeModel.className = 'orange';
      typeModel.label = '业务指标';
      break;
    case 'T004':
      typeModel.className = 'green';
      typeModel.label = '业务术语';
      break;
    case 'T005':
      typeModel.className = 'purple';
      typeModel.label = '数据标准';
      break;
    case 'T006':
      typeModel.className = 'lightblue';
      typeModel.label = '数据服务';
      break;
  }
  return typeModel;
}
export default useAssetsType;
