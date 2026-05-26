import request from '@/utils/request';

// 标签分类管理-报告
export const getReportTree = (data) => {
  return request({
    url: '/dataProduct/udpCategory/listUdpReportCategoryTree',
    method: 'get',
    params: data
  });
};

// 删除标签-报告
export const deleteReportLabel = (data) => {
  return request({
    url: '/dataProduct/udpCategory/delReportCategoryLabel',
    method: 'post',
    data: data
  });
};

// 新增标签-报告
export const addReportLabel = (data) => {
  return request({
    url: '/dataProduct/udpCategory/saveReportCategoryLabel',
    method: 'post',
    data: data
  });
};

// 更新标签-报告
export const updateReportLabel = (data) => {
  return request({
    url: '/dataProduct/udpCategory/updateReportCategoryLabel',
    method: 'post',
    data: data
  });
};

// 标签上移下移
export const moveReportLabel = (data) => {
  return request({
    url: '/dataProduct/udpCategory/sortReportCategoryLabel',
    method: 'post',
    data: data
  });
};

// 标签分类管理-指标
export const getIndexTree = (data) => {
  return request({
    url: '/dataProduct/udpIndexCategory/listUdpIndexCategoryTree',
    method: 'get',
    params: data
  });
};

export const getIndexTreeLang = (data) => {
  return request({
    url: '/dataProduct/udpIndexCategory/listUdpIndexCategoryTreeLang',
    method: 'get',
    params: data
  });
};

export const listDgFormCategoryTree = (data) => {
  return request({
    url: '/dataProduct/dgCategory/listDgFormCategoryTree',
    method: 'get',
    params: data
  });
};
export const listUdpReportCategoryTree = (data) => {
  return request({
    url: '/dataProduct/udpCategory/listUdpReportCategoryTree',
    method: 'get',
    params: data
  });
};
// 删除标签-指标
export const deleteIndexLabel = (data) => {
  return request({
    url: '/dataProduct/udpIndexCategory/delIndexCategoryLabel',
    method: 'post',
    data: data
  });
};

// 新增标签-指标
export const addIndexLabel = (data) => {
  return request({
    url: '/dataProduct/udpIndexCategory/saveIndexCategoryLabel',
    method: 'post',
    data: data
  });
};

// 更新标签-指标
export const updateIndexLabel = (data) => {
  return request({
    url: '/dataProduct/udpIndexCategory/updateIndexCategoryLabel',
    method: 'post',
    data: data
  });
};

// 标签上移下移
export const moveIndexLabel = (data) => {
  return request({
    url: '/dataProduct/udpIndexCategory/sortIndexCategoryLabel',
    method: 'post',
    data: data
  });
};

// 标签分类管理-报表
export const getDgFormTree = (data) => {
  return request({
    url: '/dataProduct/dgCategory/listDgFormCategoryTree',
    method: 'get',
    params: data
  });
};
export const listCategoryLang = (data) => {
  return request({
    url: '/dataProduct/dgCategory/listDgCategoryLang',
    method: 'get',
    params: data
  });
};
export const listDgCategoryForManageLang = (data) => {
  return request({
    url: '/dataProduct/dgCategory/listDgCategoryForManageLang',
    method: 'get',
    params: data
  });
};
// 删除标签-报表
export const deleteDgFormLabel = (data) => {
  return request({
    url: '/dataProduct/dgCategory/delFormCategoryLabel',
    method: 'post',
    data: data
  });
};

// 新增标签-报表
export const addDgFormLabel = (data) => {
  return request({
    url: '/dataProduct/dgCategory/saveFormCategoryLabel',
    method: 'post',
    data: data
  });
};

// 更新标签-报表
export const updateDgFormLabel = (data) => {
  return request({
    url: '/dataProduct/dgCategory/updateFormCategoryLabel',
    method: 'post',
    data: data
  });
};

// 标签上移下移
export const moveDgFormLabel = (data) => {
  return request({
    url: '/dataProduct/dgCategory/sortFormCategoryLabel',
    method: 'post',
    data: data
  });
};
