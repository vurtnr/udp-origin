const getCondition = (condition: Array<any>, conditionItem: any, datasetId: any, cardInfo: any) => { // condition: Array<any> - 查询条件数组；conditionItem: any - 查询条件项；datasetId: any - 数据集ID；cardInfo: any - 卡片信息
  function extracted() {
    //关联查询条件
    let refCondition = cardInfo.info.condition as Array<string> || [];
    //取查询条件和关联查询条件的交集
    return condition.filter((item: any) => !!item.functionField && item.functionField.length > 0 && refCondition.includes(item.dim)).map((item: any) => { // any - 查询条件项
      return item.functionField.filter((f: any) => !!f.selectValue && f.datasetId === datasetId).map((f: any) => { // any - 函数字段项
        return {
          field: f.selectValue,
          operator: item.isMultiple ? 'in' : '=',
          value: item.isMultiple ? item.conditionValue.join(',') : item.conditionValue,
        }
      })
    }).flat();
  }

  if (!!conditionItem && !!conditionItem.functionField?.find((item: any) => item.datasetId === datasetId)) { // any - 函数字段项
    //如果是单个的查询条件修改 则判断是否影响当前图表
    return extracted().filter((item: any) => {return !!item.value}); // any - 过滤后的查询条件项 // any - 过滤后的查询条件项
  } else if (!!condition && condition.length > 0) {
    //查询条件整体加载完成
    return extracted().filter((item: any) => {return !!item.value});
  } else {
    return [];
  }
};

export default getCondition;
